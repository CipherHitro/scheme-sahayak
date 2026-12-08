import { useMemo, useState } from 'react'
import { ArrowLeft, ArrowRight, CheckSquare, MagnifyingGlass, Square } from '@phosphor-icons/react'
import { Button } from '../../components/ui/Button'
import { PageListen } from '../../components/layout/PageListen'
import { DocumentGuideContent } from '../../components/domain/DocumentGuideContent'
import { SCHEMES_DATASET } from '../../data/schemes'
import { summarizeCatalogDocuments } from '../../domain/readiness/checklist'
import type { DocumentTypeId } from '../../domain/document.types'
import { useTranslation } from '../../i18n'
import { cn } from '../../lib/utils'

export interface DocumentsStepProps {
  selectedDocuments: Partial<Record<DocumentTypeId, boolean>>
  onToggleDocument: (docTypeId: DocumentTypeId) => void
  onClearAll: () => void
  onNext: () => void
  onBack: () => void
}

export function DocumentsStep({
  selectedDocuments,
  onToggleDocument,
  onClearAll,
  onNext,
  onBack,
}: DocumentsStepProps) {
  const { t, language } = useTranslation()
  const [searchQuery, setSearchQuery] = useState('')

  const catalogDocuments = useMemo(
    () => summarizeCatalogDocuments(SCHEMES_DATASET),
    []
  )

  const filteredDocuments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return catalogDocuments
    return catalogDocuments.filter(({ entry }) =>
      Object.values(entry.name).some((text) => text.toLowerCase().includes(q))
    )
  }, [catalogDocuments, searchQuery])

  const selectedCount = catalogDocuments.filter(
    ({ entry }) => Boolean(selectedDocuments[entry.id])
  ).length

  return (
    <div className="space-y-6">
      <header className="space-y-2">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <h1 className="text-2xl sm:text-3xl font-bold text-neel tracking-tight">
            {t.profile.documentsStepTitle}
          </h1>
          <PageListen variant="ghost" pageKey="profileDocuments" />
        </div>
        <p className="text-sm text-ink-2 leading-relaxed">
          {t.profile.documentsStepSubtitle}
        </p>
        <p className="text-xs text-ink-2">
          {t.profile.documentsStepDisclaimer}
        </p>
      </header>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-salt-2 border border-line rounded-[12px] p-3.5">
        <div className="flex items-center gap-3 flex-wrap">
          <span className="text-sm font-semibold text-neel">
            {t('profile.documentsSelectedCount', {
              count: selectedCount,
              total: catalogDocuments.length,
            })}
          </span>
          {selectedCount > 0 && (
            <button
              type="button"
              onClick={onClearAll}
              className="text-xs font-semibold text-neel underline hover:text-neel-700 cursor-pointer"
            >
              {t.profile.documentsClearAll}
            </button>
          )}
        </div>

        <label className="relative block sm:w-60">
          <span className="sr-only">{t.profile.documentsSearchPlaceholder}</span>
          <MagnifyingGlass
            className="size-4 text-ink-2 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.profile.documentsSearchPlaceholder}
            className="w-full min-h-10 pl-9 pr-3 text-sm bg-paper border border-line rounded-[8px] text-neel placeholder:text-ink-2/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neel"
          />
        </label>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5" role="group" aria-label={t.profile.documentsStepTitle}>
        {filteredDocuments.map(({ entry, schemeCount }) => {
          const isChecked = Boolean(selectedDocuments[entry.id])
          const label = entry.name[language] ?? entry.name.en

          return (
            <div key={entry.id} className="min-w-0">
              <button
                type="button"
                role="checkbox"
                aria-checked={isChecked}
                onClick={() => onToggleDocument(entry.id)}
                className={cn(
                  'w-full min-h-[56px] p-3.5 rounded-[12px] border text-left flex items-start gap-3 transition-colors cursor-pointer',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neel',
                  isChecked
                    ? 'bg-mor-soft/35 border-mor text-neel'
                    : 'bg-paper border-line text-neel hover:bg-salt'
                )}
              >
                <span className="pt-0.5 shrink-0" aria-hidden="true">
                  {isChecked ? (
                    <CheckSquare weight="fill" className="size-5 text-mor" />
                  ) : (
                    <Square className="size-5 text-ink-2" />
                  )}
                </span>
                <span className="min-w-0 flex-1 space-y-0.5">
                  <span className="block text-sm font-semibold leading-snug text-neel">{label}</span>
                  <span className="block text-xs text-ink-2">{t('profile.documentsSchemeCount', { count: schemeCount })}</span>
                </span>
              </button>
              {!isChecked && (
                <details className="px-3">
                  <summary className="min-h-12 cursor-pointer content-center text-sm font-semibold">{t.checklist.whereToGet}</summary>
                  <DocumentGuideContent id={entry.id === 'worker_registration_card' ? 'mine_worker' : entry.id} language={language} />
                </details>
              )}
            </div>
          )
        })}
      </div>

      <div className="flex items-center justify-between gap-3 pt-2">
        <Button
          variant="secondary"
          size="default"
          icon={<ArrowLeft />}
          onClick={onBack}
        >
          {t.common.back}
        </Button>

        <Button
          variant="primary"
          size="default"
          icon={<ArrowRight />}
          onClick={onNext}
        >
          {t.profile.reviewProfileBtn}
        </Button>
      </div>
    </div>
  )
}
