import type { ApplicationAvailabilityStatus, ApplicationWindow, SchemeAvailability } from './scheme.types'

type RawScheme = {
  application?: { window?: ApplicationWindow | null }
  routes?: Array<{ label?: string; window?: ApplicationWindow | null }>
}

export function getApplicationWindows(source: RawScheme): ApplicationWindow[] {
  const windows: ApplicationWindow[] = []
  if (source.application?.window) windows.push(source.application.window)
  for (const route of source.routes ?? []) {
    if (route.window) windows.push({ ...route.window, label: route.label })
  }
  return windows.filter((window, index, all) => {
    const key = JSON.stringify(window)
    return all.findIndex((candidate) => JSON.stringify(candidate) === key) === index
  })
}

function parseDate(value?: string, endOfDay = false): number | null {
  if (!value) return null
  const indianDate = /^\d{4}-\d{2}-\d{2}$/.test(value)
    ? `${value}T${endOfDay ? '23:59:59.999' : '00:00:00'}+05:30`
    : value
  const parsed = Date.parse(indianDate)
  return Number.isNaN(parsed) ? null : parsed
}

export function getAvailabilityStatus(windows: ApplicationWindow[], now = new Date()): ApplicationAvailabilityStatus {
  if (!windows.length) return 'unknown'
  const nowMs = now.getTime()
  const dated = windows.filter((window) => parseDate(window.closesAt ?? window.date) !== null)
  if (!dated.length) return 'unknown'
  const openWindow = dated.some((window) => {
    const close = parseDate(window.closesAt ?? window.date, true)
    const open = parseDate(window.opensAt)
    return close !== null && close >= nowMs && (open === null || open <= nowMs)
  })
  if (openWindow) return 'open_until'
  const future = dated.some((window) => {
    const open = parseDate(window.opensAt ?? window.date)
    return open !== null && open > nowMs
  })
  return future ? 'upcoming' : 'expired'
}

export function buildAvailability(source: RawScheme, checkedAt = new Date()): SchemeAvailability {
  const windows = getApplicationWindows(source)
  const status = getAvailabilityStatus(windows, checkedAt)
  return {
    status,
    windows,
    reason: windows.length ? 'dated_window' : 'no_deadline_published',
    checkedAt: checkedAt.toISOString(),
  }
}

export function getAvailabilityLabel(status: ApplicationAvailabilityStatus): string {
  return status === 'open_until' ? 'open_until' : status
}
