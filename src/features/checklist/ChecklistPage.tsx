import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowSquareOut,
  CheckCircle,
  WarningCircle,
  Printer,
  CaretDown,
  CaretUp,
  FileText,
  Scan,
} from '@phosphor-icons/react'
import { AppShell } from '../../components/layout/AppShell'
import { PageListen } from '../../components/layout/PageListen'
import { Button } from '../../components/ui/Button'
import { StateRecoveryCard } from '../../components/layout/StateRecoveryCard'
import { DotRow } from '../../components/domain/DotRow'
import { useJourney } from '../../app/journey-context'
import { SCHEMES_BY_ID } from '../../data/schemes'
import { buildSubject } from '../../domain/subject'
import { buildChecklist, type ChecklistItem } from '../../domain/readiness/checklist'
import { formatVerificationDate } from '../../components/domain/scheme-row-utils'
import { t } from '../../i18n'
import { cn } from '../../lib/utils'

export function ChecklistPage() {
  const { schemeId } = useParams<{ schemeId: string }>()
  const navigate = useNavigate()
  const journey = useJourney()
  const { currentProfile, activeSubjectId, documentConfirmations, confirmDocument } = journey
  const language = journey.language

  // State to track expanded "Where to get it" accordions
  const [expandedDocs, setExpandedDocs] = useState<Record<string, boolean>>({})

  // Deep-link recovery guard
  if (!currentProfile) {
    return (
      <AppShell singleColumn>
        <StateRecoveryCard
          requiredFor={t('recovery.checklist', undefined, language)}
          recoveryPath="/results"
          recoveryLabel={t('recovery.defaultLabel', undefined, language)}
        />
      </AppShell>
    )
  }

  // Find target scheme
  const scheme = schemeId ? SCHEMES_BY_ID.get(schemeId) : undefined
  if (!scheme) {
    return (
      <AppShell>
        <h1 className="text-xl font-bold mb-4">{t('catalog.schemeNotFound', undefined, language)}</h1>
        <Button onClick={() => navigate('/browse')}>{t('catalog.backToBrowse', undefined, language)}</Button>
      </AppShell>
    )
  }

  // Resolve active subject
  const activeMember = currentProfile.familyMembers.find((member) => member.id === activeSubjectId)
  const subject = buildSubject(currentProfile, scheme.beneficiaryScope === 'individual' ? activeMember?.id : undefined)

  // Construct pure checklist
  const checklist = buildChecklist(scheme, subject, documentConfirmations, language)

  const toggleExpand = (docTypeId: string) => {
    setExpandedDocs((prev) => ({
      ...prev,
      [docTypeId]: !prev[docTypeId],
    }))
  }

  const handlePrint = () => {
    if (typeof window !== 'undefined') {
      window.print()
    }
  }

  const handleOpenPortal = () => {
    const targetUrl = checklist.applicationUrl || checklist.sourceUrl
    if (typeof window !== 'undefined' && targetUrl) {
      window.open(targetUrl, '_blank', 'noopener,noreferrer')
    }
  }

  const allReady = checklist.totalCount > 0 && checklist.missingCount === 0

  return (
    <AppShell
      singleColumn
      bottomAction={
        <div className="flex flex-col sm:flex-row gap-3">
          <Button
            size="large"
            variant="secondary"
            icon={<Printer />}
            onClick={handlePrint}
            className="sm:w-auto"
          >
            {t('checklist.printChecklist', undefined, language)}
          </Button>

          <Button
            fullWidth
            size="large"
            variant="primary"
            icon={<ArrowSquareOut />}
            onClick={handleOpenPortal}
            className="flex-1"
          >
            {checklist.applicationUrl
              ? t('checklist.openOfficialPortal', undefined, language)
              : t('checklist.openSchemeInfo', undefined, language)}
          </Button>
        </div>
      }
    >
      <div className="space-y-6 max-w-[680px] mx-auto pb-12">
        {/* Navigation & Print Trigger */}
        <div className="flex items-center justify-between gap-3 flex-wrap no-print">
          <Button
            size="compact"
            variant="ghost"
            icon={<ArrowLeft />}
            onClick={() => navigate(schemeId ? `/schemes/${schemeId}` : '/results')}
          >
            {t('checklist.backToDetail', undefined, language)}
          </Button>

          <Button
            size="compact"
            variant="secondary"
            icon={<Printer />}
            onClick={handlePrint}
          >
            {t('checklist.printChecklist', undefined, language)}
          </Button>
        </div>

        {/* Screen Header */}
        <header className="space-y-1">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <h1 className="text-xl sm:text-2xl font-bold text-neel tracking-tight">
              {t('checklist.title', undefined, language)}: {checklist.schemeName}
            </h1>
            <PageListen variant="ghost" className="no-print" />
          </div>
          <p className="text-xs sm:text-sm text-ink-2">
            {t('checklist.subtitle', undefined, language)}
          </p>
        </header>

        {/* PRINT ONLY HEADER METADATA (Visible only in window.print) */}
        <div className="hidden print-only p-4 border border-line rounded mb-4 space-y-1 text-xs">
          <div className="font-bold text-sm text-neel">{t('checklist.title', undefined, language)}</div>
          <div><span className="font-semibold">{checklist.schemeName}</span></div>
          <div><span>{checklist.departmentName}</span></div>
          <div>{t('checklist.printedFor', undefined, language)}: <span className="font-semibold">{checklist.subjectName}</span></div>
          <div>{t('checklist.printGeneratedOn', undefined, language)}: <span>{new Date().toLocaleDateString(`${language}-IN`)}</span></div>
        </div>

        {/* 1. ONE DARK READINESS SUMMARY PANEL ONLY (AGENT.md Section 389) */}
        <div className="bg-neel text-paper rounded-[16px] p-5 sm:p-6 space-y-4 shadow-none">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-haldi uppercase tracking-wider">
              {t('checklist.summaryTitle', undefined, language)}
            </span>
            <span className="text-xs font-semibold text-neel-soft">
              {checklist.subjectName}
            </span>
          </div>

          <div className="space-y-2">
            <h2 className="text-xl sm:text-2xl font-bold text-paper tracking-tight">
              {checklist.totalCount > 0
                ? t('checklist.readinessCount', { ready: checklist.readyCount, total: checklist.totalCount }, language)
                : t('checklist.noTrackedDocuments', undefined, language)}
            </h2>

            {/* DotRow component for document readiness dots */}
            <div className="pt-1">
              <DotRow
                passedCount={checklist.readyCount}
                unknownCount={0}
                failedCount={checklist.missingCount}
                totalCount={checklist.totalCount}
                type="document"
                language={language}
                animate={false}
              />
            </div>

            <p className="text-xs sm:text-sm text-neel-soft/90 leading-relaxed pt-1">
              {t(allReady ? 'checklist.trackedReady' : 'catalog.checklistScope', undefined, language)}
            </p>
            {scheme.requiredDocuments.some((req) => !req.required) && (
              <p className="text-sm text-neel-soft">
                {t('checklist.conditionalScope', undefined, language)}
              </p>
            )}
          </div>
        </div>

        {scheme.catalog && (
          <section className="rounded-panel border border-line bg-paper p-5 space-y-2">
            <h2 className="text-lg font-semibold">{t('catalog.documentsFromSource', undefined, language)}</h2>
            {scheme.catalog.documents.length > 0 ? (
              <ul className="list-disc ps-5 space-y-1 text-ink-2">
                {scheme.catalog.documents.map((document) => <li key={document.en}>{document[language]}</li>)}
              </ul>
            ) : <p>{t('catalog.missingDocuments', undefined, language)}</p>}
          </section>
        )}

        {/* 2. READY DOCUMENTS GROUP */}
        {checklist.readyItems.length > 0 && (
          <div className="bg-paper border border-line rounded-[14px] overflow-hidden shadow-none">
            <div className="p-4 sm:p-5 border-b border-line bg-mor-soft/30 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CheckCircle weight="fill" className="size-5 text-mor shrink-0" />
                <h3 className="text-sm font-bold text-neel">
                  {t('checklist.readyCount', undefined, language)} ({checklist.readyCount})
                </h3>
              </div>
            </div>

            <div className="divide-y divide-line">
              {checklist.readyItems.map((item) => (
                <div key={item.documentTypeId} className="p-4 sm:p-5 flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-sm sm:text-base text-neel">
                        {item.name}
                      </span>
                      {item.isFromSample && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-mor-soft text-mor">
                          <CheckCircle weight="fill" className="size-3" />
                          <span>{t('checklist.readFromSample', undefined, language)}</span>
                        </span>
                      )}
                    </div>
                    {item.issuingAuthority && (
                      <p className="text-xs text-ink-2">
                        {item.issuingAuthority}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-3 shrink-0 pt-0.5">
                    <button
                      type="button"
                      onClick={() => confirmDocument(item.documentTypeId, false)}
                      className="text-xs font-semibold text-ink-2 hover:text-neel underline cursor-pointer no-print"
                    >
                      {t('checklist.markAsMissing', undefined, language)}
                    </button>
                    <span className="text-mor font-bold text-xs uppercase">
                      {t('checklist.readyCount', undefined, language)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 3. MISSING DOCUMENTS GROUP */}
        {checklist.missingItems.length > 0 && (
          <div className="bg-paper border border-line rounded-[14px] overflow-hidden shadow-none">
            <div className="p-4 sm:p-5 border-b border-line bg-madder-soft/30 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <WarningCircle weight="fill" className="size-5 text-madder shrink-0" />
                <h3 className="text-sm font-bold text-neel">
                  {t('checklist.missingCount', undefined, language)} ({checklist.missingCount})
                </h3>
              </div>
            </div>

            <div className="divide-y divide-line">
              {checklist.missingItems.map((item: ChecklistItem) => {
                const isExpanded = Boolean(expandedDocs[item.documentTypeId])
                return (
                  <div key={item.documentTypeId} className="p-4 sm:p-5 space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-0.5">
                        <span className="font-bold text-sm sm:text-base text-neel block">
                          {item.name}
                        </span>
                        {item.issuingAuthority && (
                          <p className="text-xs text-ink-2">
                            {item.issuingAuthority}
                          </p>
                        )}
                      </div>
                      <span className="text-madder font-bold text-xs uppercase shrink-0 pt-0.5">
                        {t('checklist.missingCount', undefined, language)}
                      </span>
                    </div>

                    {/* Expandable "Where to get it" Section */}
                    <div className="pt-1">
                      <button
                        type="button"
                        onClick={() => toggleExpand(item.documentTypeId)}
                        className="text-xs font-semibold text-neel hover:text-neel-700 inline-flex items-center gap-1 cursor-pointer select-none no-print"
                        aria-expanded={isExpanded}
                      >
                        <span>{t('checklist.whereToGet', undefined, language)}</span>
                        {isExpanded ? <CaretUp className="size-3.5" /> : <CaretDown className="size-3.5" />}
                      </button>

                      {/* Content (Visible if expanded or always in print) */}
                      <div
                        className={cn(
                          'mt-2.5 p-3 rounded-[8px] bg-salt-2 border border-line text-xs text-neel space-y-1.5',
                          !isExpanded && 'hidden print:block'
                        )}
                      >
                        <span className="font-semibold text-ink-2 block">
                          {t('checklist.whereToGet', undefined, language)}
                        </span>
                        <ul className="list-disc list-inside space-y-1 pl-1 text-ink-2">
                          {item.whereToGet.map((step, idx) => (
                            <li key={idx} className="leading-relaxed">
                              {step}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    {/* Quick actions */}
                    <div className="pt-1 flex flex-wrap items-center gap-2 no-print">
                      <Button
                        size="compact"
                        variant="secondary"
                        icon={<CheckCircle />}
                        onClick={() => confirmDocument(item.documentTypeId, true)}
                      >
                        {t('checklist.markAsHave', undefined, language)}
                      </Button>

                      {item.documentTypeId === 'income_certificate' && (
                        <Button
                          size="compact"
                          variant="secondary"
                          icon={<Scan />}
                          onClick={() => navigate(`/documents/${scheme.id}`)}
                        >
                          {t('checklist.scanSampleAction', undefined, language)}
                        </Button>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* 4. OFFICIAL SOURCE LINK & VERIFICATION NOTE */}
        <div className="bg-paper border border-line rounded-[14px] p-5 space-y-3 shadow-none">
          <div className="flex items-center gap-2">
            <FileText className="size-5 text-neel shrink-0" />
            <h3 className="text-sm font-bold text-neel">
              {t('catalog.sourceLinks', undefined, language)}
            </h3>
          </div>

          <div className="text-xs text-ink-2 space-y-1.5">
            <div>
              {t('checklist.schemeCoverage', undefined, language)}{' '}
              <span className="font-semibold text-neel">{checklist.departmentName}</span>
            </div>
            <div>

              <a
                href={checklist.applicationUrl || checklist.sourceUrl}
                target="_blank"
                rel="noreferrer"
                className="text-neel font-semibold underline break-all inline-flex items-center gap-1"
              >
                <span>{checklist.applicationUrl || checklist.sourceUrl}</span>
                <ArrowSquareOut className="size-3.5" />
              </a>
            </div>
            {checklist.lastVerifiedAt && (
              <div className="text-[11px] text-ink-2/80 italic pt-1">
                {formatVerificationDate(checklist.lastVerifiedAt, language)}
              </div>
            )}
          </div>
        </div>

        {/* 5. MANDATORY GUIDANCE DISCLAIMER */}
        <div className="text-center pt-2 pb-4 space-y-2">
          <p className="text-xs text-ink-2 leading-relaxed max-w-lg mx-auto">
            {t('checklist.printDisclaimer', undefined, language)}
          </p>
        </div>
      </div>
    </AppShell>
  )
}
