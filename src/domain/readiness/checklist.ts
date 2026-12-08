import type { SchemeRecord } from '../scheme.types'
import type { EvaluationSubject, Language } from '../profile.types'
import type { DocumentCatalogEntry, DocumentTypeId } from '../document.types'
import { DOCUMENT_CATALOG, DOCUMENT_CATALOG_MAP } from '../../data/documentCatalog'
import { getDocumentGuide, getDocumentGuideId, type DocumentGuideId } from '../../data/documentGuideLookup'

export interface ChecklistItem {
  documentTypeId: DocumentTypeId
  name: string
  isReady: boolean
  isFromSample: boolean
  issuingAuthority?: string
  whereToGet: string[]
  guideId: DocumentGuideId
  schemeSteps?: string[]
}

export interface SchemeChecklist {
  schemeId: string
  schemeName: string
  departmentName: string
  subjectId: string
  subjectName: string
  items: ChecklistItem[]
  readyItems: ChecklistItem[]
  missingItems: ChecklistItem[]
  readyCount: number
  missingCount: number
  totalCount: number
  readinessRatio: number
  applicationUrl: string | null
  sourceUrl: string
  lastVerifiedAt: string | null
}

/** Documents included in automatic readiness; conditional guidance is shown separately. */
export function getTrackedDocuments(scheme: SchemeRecord) {
  return scheme.requiredDocuments.filter((requirement) => requirement.required)
}

export function getDocumentReadiness(scheme: SchemeRecord, confirmations: Record<string, boolean>) {
  const documents = getTrackedDocuments(scheme)
  return {
    readyCount: documents.filter(({ documentTypeId }) => Boolean(confirmations[documentTypeId])).length,
    totalCount: documents.length,
  }
}

/**
 * Pure function to construct a preparation checklist from a scheme,
 * the active subject, and user's confirmed documents.
 * Resolve route-specific guidance before falling back to the canonical guide.
 */
export function buildChecklist(
  scheme: SchemeRecord,
  subject: EvaluationSubject,
  documentConfirmations: Record<string, boolean> = {},
  language: Language = 'en'
): SchemeChecklist {
  const schemeName = scheme.name[language] ?? scheme.name.en
  const departmentName = scheme.department[language] ?? scheme.department.en
  const subjectName = subject.displayName

  const items: ChecklistItem[] = getTrackedDocuments(scheme).map((req) => {
    const guideId = getDocumentGuideId(req)
    const guide = getDocumentGuide(guideId, language)
    const catalogEntry = DOCUMENT_CATALOG_MAP[req.documentTypeId]
    const docName = guide?.title ?? catalogEntry?.name[language] ?? req.documentTypeId

    const isReady = Boolean(documentConfirmations[req.documentTypeId])
    const isFromSample = documentConfirmations[req.documentTypeId] === true

    const issuingAuthority = req.issuingAuthority?.[language] ?? guide?.issuer
    const schemeSteps = req.whereToGet?.[language]

    return {
      documentTypeId: req.documentTypeId,
      name: docName,
      isReady,
      isFromSample,
      issuingAuthority,
      whereToGet: schemeSteps?.length ? schemeSteps : guide?.steps ?? [],
      guideId,
      schemeSteps,
    }
  })

  const readyItems = items.filter((i) => i.isReady)
  const missingItems = items.filter((i) => !i.isReady)
  const totalCount = items.length
  const readyCount = readyItems.length
  const missingCount = missingItems.length
  const readinessRatio = totalCount === 0 ? 1 : readyCount / totalCount

  return {
    schemeId: scheme.id,
    schemeName,
    departmentName,
    subjectId: subject.subjectId,
    subjectName,
    items,
    readyItems,
    missingItems,
    readyCount,
    missingCount,
    totalCount,
    readinessRatio,
    applicationUrl: scheme.applicationUrl ?? null,
    sourceUrl: scheme.sourceUrl,
    lastVerifiedAt: scheme.lastVerifiedAt ?? null,
  }
}

export interface SchemeDocumentSummary {
  entry: DocumentCatalogEntry
  schemeCount: number
}

/**
 * Lists canonical documents referenced by at least one scheme in the catalog,
 * ordered by how many schemes need each document.
 */
export function summarizeCatalogDocuments(schemes: SchemeRecord[]): SchemeDocumentSummary[] {
  const counts = new Map<DocumentTypeId, number>()

  for (const scheme of schemes) {
    const seenInScheme = new Set<DocumentTypeId>()
    for (const req of scheme.requiredDocuments ?? []) {
      if (!seenInScheme.has(req.documentTypeId)) {
        seenInScheme.add(req.documentTypeId)
        counts.set(req.documentTypeId, (counts.get(req.documentTypeId) ?? 0) + 1)
      }
    }
  }

  return DOCUMENT_CATALOG.map((entry) => ({
    entry,
    schemeCount: counts.get(entry.id) ?? 0,
  }))
    .filter((item) => item.schemeCount > 0)
    .sort((a, b) => b.schemeCount - a.schemeCount)
}
