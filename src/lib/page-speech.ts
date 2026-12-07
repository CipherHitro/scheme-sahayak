import type { Language } from '../domain/profile.types'
import type { SchemeRecord } from '../domain/scheme.types'

/**
 * Splits long text into sentence-aware chunks under `limit` characters so
 * browser SpeechSynthesis engines do not silently truncate long passages.
 */
export function splitSpeechText(text: string, limit = 180): string[] {
  const parts: string[] = []
  let buffer = ''

  for (const unit of text.split(/(?<=[.!?।])\s+|\n+/u)) {
    const trimmed = unit.trim()
    if (!trimmed) continue

    for (const word of trimmed.split(/\s+/u)) {
      if (!word) continue
      if (buffer && buffer.length + word.length + 1 > limit) {
        parts.push(buffer)
        buffer = ''
      }
      buffer = buffer ? `${buffer} ${word}` : word
    }
  }

  if (buffer) {
    parts.push(buffer)
  }

  return parts
}

/**
 * Collects visible readable text lines from page containers while excluding
 * hidden elements, icons, dialogs, collapsed details bodies, and controls marked data-no-read.
 */
export function visiblePageText(...roots: (HTMLElement | null)[]): string[] {
  const pieces: string[] = []

  const visit = (node: Node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      pieces.push(node.textContent ?? '')
      return
    }
    if (!(node instanceof HTMLElement)) return
    if (
      node.matches(
        '[hidden], [aria-hidden="true"], [data-no-read], .sr-only, script, style, svg, dialog, [role="dialog"]',
      )
    ) {
      return
    }

    const style = getComputedStyle(node)
    if (style.display === 'none' || style.visibility === 'hidden') return

    const block = !style.display.startsWith('inline')
    if (block) pieces.push('\n')

    if (node instanceof HTMLSelectElement) {
      pieces.push(node.selectedOptions[0]?.textContent ?? '')
    } else if (node instanceof HTMLDetailsElement && !node.open) {
      const summary = node.querySelector('summary')
      if (summary) visit(summary)
    } else {
      node.childNodes.forEach(visit)
    }

    if (block) pieces.push('\n')
  }

  for (const root of roots) {
    if (root) visit(root)
  }

  return pieces
    .join('')
    .split(/\n+/)
    .map((line) => line.trim().replace(/\s+/g, ' '))
    .filter((line) => line && !/^https?:\/\/\S+$/u.test(line) && !/^[\p{P}\p{S}\s]+$/u.test(line))
}

/**
 * Joins extracted page lines into fluent speech text.
 */
export function joinSpeechLines(lines: string[]): string {
  return lines
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => (/[.!?।:;,]$/u.test(line) ? line : `${line}.`))
    .join(' ')
}

/**
 * Builds complete, localized spoken text for a SchemeRecord across all sections.
 */
export function buildSchemeSpeechText(scheme: SchemeRecord, language: Language = 'en'): string {
  const loc = (text?: Record<Language, string>) => text?.[language] ?? text?.en ?? ''
  const parts: string[] = [loc(scheme.name), loc(scheme.department)]

  const summary = loc(scheme.summary)
  const benefit = loc(scheme.benefitDescription)
  if (summary) parts.push(summary)
  if (benefit && benefit !== summary) parts.push(benefit)

  if (scheme.catalog) {
    for (const item of scheme.catalog.benefits ?? []) parts.push(loc(item))
    for (const item of scheme.catalog.eligibility ?? []) parts.push(loc(item))
    for (const item of scheme.catalog.documents ?? []) parts.push(loc(item))
    if (scheme.catalog.applicationChannel) parts.push(loc(scheme.catalog.applicationChannel))
  } else {
    for (const rule of scheme.rules) parts.push(loc(rule.label))
    for (const doc of scheme.requiredDocuments) parts.push(loc(doc.helpText))
  }

  const steps = scheme.applicationSteps[language] ?? scheme.applicationSteps.en ?? []
  for (const step of steps) parts.push(step)

  return joinSpeechLines(parts)
}
