import type { SchemeRecord } from './scheme.types'

export function matchesSchemeQuery(scheme: SchemeRecord, query: string): boolean {
  const normalize = (value: string) => value.normalize().toLowerCase().replace(/[-_\s]+/g, ' ').trim()
  const search = normalize(query)
  return !search || [scheme.id, ...Object.values(scheme.name)].some((value) => normalize(value).includes(search))
}
