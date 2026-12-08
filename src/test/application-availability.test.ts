import { describe, expect, it } from 'vitest'
import { buildAvailability, getAvailabilityStatus } from '../domain/application-availability'
import { SCHEMES_BY_ID, SCHEMES_DATASET } from '../data/schemes'

describe('application availability', () => {
  const now = new Date('2026-12-08T00:00:00+05:30')

  it('marks a dated window open until its deadline', () => {
    expect(getAvailabilityStatus([{ date: '2026-12-31' }], now)).toBe('open_until')
  })

  it('marks a dated window expired after the deadline', () => {
    expect(getAvailabilityStatus([{ date: '2026-11-30' }], now)).toBe('expired')
  })

  it('keeps a date-only deadline through the end of the day in India', () => {
    const windows = [{ date: '2026-12-31' }]
    expect(getAvailabilityStatus(windows, new Date('2026-12-31T23:59:59+05:30'))).toBe('open_until')
    expect(getAvailabilityStatus(windows, new Date('2027-01-01T00:00:00+05:30'))).toBe('expired')
  })

  it('preserves availability through validation for every scheme shown in the app', () => {
    expect(SCHEMES_DATASET.every(({ availability }) => availability !== undefined)).toBe(true)
    expect(SCHEMES_BY_ID.get('mysy')?.availability?.windows[0]).toMatchObject({
      closesAt: '2026-12-31T18:00:00+05:30',
      helpCentreVerificationDeadline: '2027-01-07',
    })
    expect(SCHEMES_BY_ID.get('pm-kisan')?.availability?.status).toBe('unknown')
  })

  it('keeps missing dates transparent instead of claiming year-round access', () => {
    expect(buildAvailability({}, now)).toMatchObject({
      status: 'unknown',
      reason: 'no_deadline_published',
    })
  })
})
