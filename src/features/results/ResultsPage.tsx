import { useState, useMemo, useEffect, useCallback, type FC } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  ArrowSquareOut,
  CheckCircle,
  CircleHalf,
  FileText,
  MagnifyingGlass,
  MinusCircle,
  SlidersHorizontal,
  SpeakerHigh,
  Stop,
} from '@phosphor-icons/react'
import { AppShell } from '../../components/layout/AppShell'
import { Button } from '../../components/ui/Button'
import { StatusBadge } from '../../components/domain/StatusBadge'
import { DotRow } from '../../components/domain/DotRow'
import { SchemeRow } from '../../components/domain/SchemeRow'
import { DocumentGuideContent } from '../../components/domain/DocumentGuideContent'
import { ApplicationAvailability } from '../../components/domain/ApplicationAvailability'
import { SubjectSwitcher } from '../../components/domain/SubjectSwitcher'
import { EmptyState } from '../../components/ui/EmptyState'
import { StateRecoveryCard } from '../../components/layout/StateRecoveryCard'
import { useJourney } from '../../app/journey-context'
import { useSpeechSynthesis } from '../../hooks/useSpeechSynthesis'
import { buildSchemeSpeechText } from '../../lib/page-speech'
import { SCHEMES_BY_ID as schemesById, SCHEMES_DATASET } from '../../data/schemes'
import { buildSubject } from '../../domain/subject'
import { evaluateScheme, sortEvaluations } from '../../domain/eligibility/evaluator'
import { buildChecklist, getDocumentReadiness } from '../../domain/readiness/checklist'
import { matchesSchemeQuery } from '../../domain/scheme-search'
import { isSchemeTargetedToSubject } from '../../domain/eligibility/targeting'
import { explainEvaluation } from '../../domain/eligibility/explanation'
import type { EligibilityState, RuleEvaluation } from '../../domain/scheme.types'
import type { LocalisedText } from '../../domain/profile.types'
import { t } from '../../i18n'
import { cn } from '../../lib/utils'

export type FilterType = 'all' | EligibilityState

export const ResultsPage: FC = () => {
  const navigate = useNavigate()
  const {
    currentProfile,
    activeSubjectId,
    setActiveSubjectId,
    selectedSchemeId,
    setSelectedSchemeId,
    documentConfirmations,
    language,
  } = useJourney()

  // Track initial animation state so orchestrated dots animate once per results load
  const [hasAnimated, setHasAnimated] = useState(false)
  useEffect(() => {
    const timer = setTimeout(() => {
      setHasAnimated(true)
    }, 1000)
    return () => clearTimeout(timer)
  }, [])

  // Build EvaluationSubject based on activeSubjectId (Phase 8C Family Lens)
  const subject = useMemo(() => {
    if (!currentProfile) return null
    try {
      return buildSubject(currentProfile, activeSubjectId)
    } catch {
      return buildSubject(currentProfile)
    }
  }, [currentProfile, activeSubjectId])

  // Primary applicant for household-scoped schemes
  const primarySubject = useMemo(() => {
    if (!currentProfile) return null
    return buildSubject(currentProfile)
  }, [currentProfile])

  const now = useMemo(() => new Date(), [])

  const [includeEveryAudience, setIncludeEveryAudience] = useState(false)
  const targetedSchemes = useMemo(() => {
    if (!subject || includeEveryAudience) return SCHEMES_DATASET
    return SCHEMES_DATASET.filter((scheme) => isSchemeTargetedToSubject(scheme, subject))
  }, [subject, includeEveryAudience])

  const rawEvaluations = useMemo(() => {
    if (!subject) return []
    return targetedSchemes.map((scheme) => {
      // Individual schemes evaluate per chosen member; household schemes evaluate for primary applicant
      const evalSubject =
        scheme.beneficiaryScope === 'household' ? primarySubject ?? subject : subject
      return evaluateScheme(scheme, evalSubject, now)
    })
  }, [targetedSchemes, subject, primarySubject, now])

  const sortedEvaluations = useMemo(() => {
    if (rawEvaluations.length === 0) return []
    return sortEvaluations(rawEvaluations, schemesById, language)
  }, [rawEvaluations, language])

  const [activeFilter, setActiveFilter] = useState<FilterType>('all')
  const [query, setQuery] = useState('')
  const { isSupported: isTtsSupported, isSpeaking, speak, stop } = useSpeechSynthesis(language)
  const [speakingSchemeId, setSpeakingSchemeId] = useState<string | null>(null)
  const searchableEvaluations = sortedEvaluations.filter(({ schemeId }) => {
    const scheme = schemesById.get(schemeId)
    return scheme && matchesSchemeQuery(scheme, query)
  })
  const filters: { id: FilterType; label: string }[] = [
    { id: 'all', label: 'results.filterAll' },
    { id: 'possible', label: 'results.filterPossibly' },
    { id: 'not_matching', label: 'catalog.filterNotMatching' },
    { id: 'needs_verification', label: 'catalog.filterNeedsChecking' },
  ]
  const totalCount = sortedEvaluations.length
  const filteredEvaluations = searchableEvaluations.filter(
    (item) => activeFilter === 'all' || (item.profileMatch ?? item.state) === activeFilter,
  )

  // Selection state for Master-Detail (Desktop >= 1024px)
  const [selectedId, setSelectedId] = useState<string>(() => {
    if (selectedSchemeId && schemesById.has(selectedSchemeId)) {
      return selectedSchemeId
    }
    return sortedEvaluations[0]?.schemeId ?? ''
  })

  // Ensure active selectedId is valid when filtered list changes
  const selectedEvaluation = filteredEvaluations.find((item) => item.schemeId === selectedId) ?? filteredEvaluations[0]
  const activeSelectedId = selectedEvaluation?.schemeId
  const selectedScheme = activeSelectedId ? schemesById.get(activeSelectedId) : undefined

  // Localised text helper
  const getLocText = useCallback(
    (locText?: LocalisedText | null): string => {
      if (!locText) return ''
      return locText[language] ?? locText.en ?? ''
    },
    [language]
  )

  // Criteria groupings for desktop preview pane
  const criteriaGrouping = (() => {
    if (!selectedEvaluation || !selectedScheme) return null

    const met: { check: RuleEvaluation; label: string }[] = []
    const confirm: { check: RuleEvaluation; label: string }[] = []
    const unmet: { check: RuleEvaluation; label: string }[] = []

    for (const check of selectedEvaluation.checks) {
      const rule = selectedScheme.rules.find((r) => r.id === check.ruleId)
      const label = getLocText(rule?.label) || String(check.field)

      if (check.result === 'pass') {
        met.push({ check, label })
      } else if (check.result === 'unknown') {
        confirm.push({ check, label })
      } else {
        unmet.push({ check, label })
      }
    }

    return { met, confirm, unmet }
  })()

  // Deep-link recovery guard if no profile is present
  if (!currentProfile) {
    return (
      <AppShell singleColumn>
        <StateRecoveryCard
          requiredFor={t('recovery.results', undefined, language)}
          recoveryPath="/profile"
          recoveryLabel={t('results.goToProfileBtn', undefined, language)}
        />
      </AppShell>
    )
  }

  const handleSchemeClick = (schemeId: string) => {
    setSelectedSchemeId(schemeId)
    setSelectedId(schemeId)

    // Mobile viewport (< 1024px): tap opens scheme detail route directly
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      navigate(`/schemes/${schemeId}`)
    }
  }

  const handleOpenDetail = (schemeId: string) => {
    setSelectedSchemeId(schemeId)
    navigate(`/schemes/${schemeId}`)
  }

  return (
    <AppShell singleColumn={false}>
      {/* Main Two-Pane Master-Detail Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-[420px_1fr] gap-8 items-start">
        {/* LEFT COLUMN: Master List */}
        <div className="space-y-5 sm:space-y-6 min-w-0">
          {/* Header */}
          <header className="space-y-1.5 sm:space-y-2">
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-neel tracking-tight">
              {t('results.title', undefined, language)}
            </h1>
            <p className="text-xs sm:text-sm text-ink-2 leading-relaxed max-w-prose">
              {t('results.subtitle', undefined, language)}
            </p>
          </header>

          {/* Phase 8C: Family Lens Subject Switcher (if profile has family members) */}
          {currentProfile.familyMembers && currentProfile.familyMembers.length > 0 && (
            <div className="p-3 bg-paper border border-line rounded-[12px]">
              <SubjectSwitcher
                profile={currentProfile}
                activeSubjectId={activeSubjectId}
                onSelectSubject={setActiveSubjectId}
                language={language}
              />
            </div>
          )}

          <label className="block space-y-1.5 text-sm font-semibold">
            <span>{t('catalog.search', undefined, language)}</span>
            <div className="relative">
              <MagnifyingGlass
                className="size-4 text-ink-2 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={t('catalog.searchPlaceholder', undefined, language)}
                className="block w-full min-h-12 rounded-control border border-line bg-paper pl-9 pr-3 text-base placeholder:text-ink-2/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neel"
              />
            </div>
          </label>
          <label className="flex min-h-12 items-center gap-3 text-sm font-medium">
            <input
              type="checkbox"
              className="size-5 accent-neel"
              checked={includeEveryAudience}
              onChange={(event) => setIncludeEveryAudience(event.target.checked)}
            />
            {t('catalog.showAllAudiences', undefined, language)}
          </label>

          <div
            role="group"
            aria-label={t('results.statusFilters', undefined, language)}
            className="flex items-center gap-2 flex-wrap"
          >
            {filters.map(({ id, label }) => {
              const count = id === 'all' ? searchableEvaluations.length : searchableEvaluations.filter(
                (item) => (item.profileMatch ?? item.state) === id,
              ).length
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveFilter(id)}
                  aria-pressed={activeFilter === id}
                  className={cn(
                    'min-h-12 px-3.5 rounded-full text-sm font-semibold border',
                    activeFilter === id ? 'bg-neel text-paper border-neel' : 'bg-paper text-neel border-line hover:bg-salt-2',
                  )}
                >
                  {t(label, undefined, language)} ({count})
                </button>
              )
            })}
          </div>

          {/* Result Count Live Region */}
          <div
            aria-live="polite"
            className="text-xs sm:text-sm font-medium text-ink-2 select-none"
          >
            {t(
              'results.resultsCount',
              { count: filteredEvaluations.length, total: totalCount },
              language
            )}
          </div>

          {/* Ledger List Container */}
          {filteredEvaluations.length === 0 ? (
            <EmptyState
              icon={<SlidersHorizontal className="size-10 text-ink-2" />}
              title={t('results.noSchemesFound', undefined, language)}
              description={t('results.noSchemesFoundDesc', undefined, language)}
              actionLabel={t('results.showAllBtn', undefined, language)}
              onAction={() => { setActiveFilter('all'); setQuery('') }}
            />
          ) : (
            <div className="bg-paper border border-line rounded-[14px] divide-y divide-line overflow-hidden shadow-none">
              {filteredEvaluations.map((evaluation) => {
                const scheme = schemesById.get(evaluation.schemeId)
                if (!scheme) return null
                const isSchemeSpeaking = isSpeaking && speakingSchemeId === scheme.id
                const schemeTitle = getLocText(scheme.name)

                return (
                  <div key={evaluation.schemeId} className="flex items-stretch">
                    <SchemeRow
                      scheme={scheme}
                      evaluation={evaluation}
                      language={language}
                      selected={evaluation.schemeId === activeSelectedId}
                      onClick={() => handleSchemeClick(evaluation.schemeId)}
                      animateDots={!hasAnimated}
                      documentReadiness={getDocumentReadiness(scheme, documentConfirmations)}
                      className="flex-1 min-w-0"
                    />
                    {isTtsSupported && (
                      <div className="flex items-center pr-3 bg-inherit" data-no-read>
                        <button
                          type="button"
                          aria-label={isSchemeSpeaking ? t('voice.stopReading', undefined, language) : t('voice.listenSchemeAria', { name: schemeTitle }, language)}
                          onClick={() => {
                            if (isSchemeSpeaking) {
                              stop()
                              setSpeakingSchemeId(null)
                            } else {
                              setSpeakingSchemeId(scheme.id)
                              speak(buildSchemeSpeechText(scheme, language), language)
                            }
                          }}
                          className={cn(
                            'size-11 shrink-0 rounded-[10px] border flex items-center justify-center transition-colors cursor-pointer',
                            isSchemeSpeaking
                              ? 'bg-neel text-paper border-neel'
                              : 'bg-paper text-neel border-line hover:bg-salt-2',
                          )}
                        >
                          {isSchemeSpeaking ? (
                            <Stop weight="fill" className="size-4" aria-hidden="true" />
                          ) : (
                            <SpeakerHigh className="size-4" aria-hidden="true" />
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )}

          {/* Edit Answers link to Profile */}
          <div className="pt-2">
            <Button
              size="compact"
              variant="ghost"
              icon={<ArrowLeft />}
              onClick={() => navigate('/profile')}
            >
              {t('results.editAnswersBtn', undefined, language)}
            </Button>
            <Link to="/browse" className="ml-3 inline-flex min-h-12 items-center text-sm font-semibold underline">
              {t('catalog.browse', undefined, language)}
            </Link>
          </div>
        </div>

        {/* RIGHT COLUMN: Detail Pane Preview (Desktop >= 1024px) */}
        <div className="hidden lg:block sticky top-6 self-start">
          {selectedScheme && selectedEvaluation ? (
            <article
              aria-label={getLocText(selectedScheme.name)}
              className="bg-paper border border-line rounded-[14px] shadow-none flex flex-col max-h-[calc(100vh-3rem)] overflow-hidden"
            >
              <div className="flex-1 min-h-0 overflow-y-auto p-6 space-y-6">
              {/* Header */}
              <div className="space-y-3 pb-4 border-b border-line">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                    <h2 className="text-xl font-bold text-neel tracking-tight">
                      {getLocText(selectedScheme.name)}
                    </h2>
                    <p className="text-sm text-ink-2">
                      {getLocText(selectedScheme.department)}
                    </p>
                  </div>
                  <StatusBadge status={selectedEvaluation.profileMatch ?? selectedEvaluation.state} language={language} />
                </div>
                {selectedScheme.availability && (
                  <ApplicationAvailability availability={selectedScheme.availability} language={language} />
                )}
                <p className="text-sm text-ink-2">{t('catalog.reviewPending', undefined, language)}</p>

                {isTtsSupported && (
                  <div data-no-read>
                    <Button
                      size="compact"
                      variant={isSpeaking && speakingSchemeId === selectedScheme.id ? 'primary' : 'secondary'}
                      icon={isSpeaking && speakingSchemeId === selectedScheme.id ? <Stop weight="fill" /> : <SpeakerHigh />}
                      onClick={() => {
                        if (isSpeaking && speakingSchemeId === selectedScheme.id) {
                          stop()
                          setSpeakingSchemeId(null)
                        } else {
                          setSpeakingSchemeId(selectedScheme.id)
                          speak(buildSchemeSpeechText(selectedScheme, language), language)
                        }
                      }}
                    >
                      {t(isSpeaking && speakingSchemeId === selectedScheme.id ? 'voice.stopReading' : 'voice.listenScheme', undefined, language)}
                    </Button>
                  </div>
                )}

                {/* DotRow with text count */}
                {selectedEvaluation.checks.length > 0 && (
                  <div className="pt-1">
                    <DotRow checks={selectedEvaluation.checks} type="condition" language={language} />
                  </div>
                )}
              </div>

              {/* Summary and Plain-Language Explanation */}
              <div className="space-y-3">
                <p className="text-sm text-ink-2 leading-relaxed">
                  {getLocText(selectedScheme.summary)}
                </p>

                <div className="p-3.5 bg-salt rounded-[10px] border border-line/60">
                  <p className="text-sm text-neel font-medium leading-relaxed">
                    {explainEvaluation(selectedEvaluation, selectedScheme, language)}
                  </p>
                </div>

              </div>

              {/* Criteria Groups */}
              {criteriaGrouping && (
                <div className="space-y-4 pt-2 border-t border-line">
                  {/* Matches */}
                  {criteriaGrouping.met.length > 0 && (
                    <div className="space-y-2">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-mor flex items-center gap-1.5">
                        <CheckCircle weight="fill" className="size-4" />
                        <span>{t('results.criteriaMatchesHeading', undefined, language)}</span>
                      </h3>
                      <ul className="space-y-1.5 text-xs text-neel">
                        {criteriaGrouping.met.map((item) => (
                          <li
                            key={item.check.ruleId}
                            className="flex items-start gap-2 bg-mor-soft/30 px-2.5 py-1.5 rounded-[6px]"
                          >
                            <span className="font-medium">{item.label}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* To Confirm */}
                  {(criteriaGrouping.confirm.length > 0 || !!selectedScheme.manualChecks?.length) && (
                    <div className="space-y-2">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-haldi-ink flex items-center gap-1.5">
                        <CircleHalf weight="fill" className="size-4 text-haldi" />
                        <span>{t('results.criteriaConfirmHeading', undefined, language)}</span>
                      </h3>
                      <ul className="space-y-1.5 text-xs text-neel">
                        {criteriaGrouping.confirm.map((item) => (
                          <li
                            key={item.check.ruleId}
                            className="flex items-start gap-2 bg-haldi-soft/40 px-2.5 py-1.5 rounded-[6px]"
                          >
                            <span className="font-medium">{item.label}</span>
                          </li>
                        ))}
                        {selectedScheme.manualChecks?.map((criterion) => (
                          <li
                            key={criterion.id}
                            className="flex items-start gap-2 bg-haldi-soft/40 px-2.5 py-1.5 rounded-[6px]"
                          >
                            <span className="font-medium">{getLocText(criterion.label)}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Does Not Match */}
                  {criteriaGrouping.unmet.length > 0 && (
                    <div className="space-y-2">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-madder flex items-center gap-1.5">
                        <MinusCircle weight="fill" className="size-4" />
                        <span>{t('results.criteriaFailsHeading', undefined, language)}</span>
                      </h3>
                      <ul className="space-y-1.5 text-xs text-neel">
                        {criteriaGrouping.unmet.map((item) => (
                          <li
                            key={item.check.ruleId}
                            className="flex items-start gap-2 bg-madder-soft/30 px-2.5 py-1.5 rounded-[6px]"
                          >
                            <span className="font-medium">{item.label}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}

              {(() => {
                const docChecklist = subject
                  ? buildChecklist(
                      selectedScheme,
                      selectedScheme.beneficiaryScope === 'household'
                        ? (primarySubject ?? subject)
                        : subject,
                      documentConfirmations,
                      language
                    )
                  : null

                const conditionalDocuments = selectedScheme.requiredDocuments.filter((req) => !req.required)
                if ((docChecklist && docChecklist.totalCount > 0) || conditionalDocuments.length > 0) {
                  return (
                    <div className="space-y-3 pt-2 border-t border-line">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="flex items-center gap-2 text-sm font-semibold text-neel">
                          <FileText className="size-4" aria-hidden="true" />
                          <span>{t('results.requiredDocuments', undefined, language)}</span>
                        </h3>
                        {docChecklist && docChecklist.totalCount > 0 && (
                          <span
                            className={cn(
                              'text-xs font-semibold px-2 py-0.5 rounded-full',
                              docChecklist.missingCount === 0
                                ? 'bg-mor-soft text-mor'
                                : 'bg-salt-2 text-ink-2'
                            )}
                          >
                            {t(
                              'results.documentsReady',
                              { ready: docChecklist.readyCount, total: docChecklist.totalCount },
                              language
                            )}
                          </span>
                        )}
                      </div>

                      {docChecklist && docChecklist.readyItems.length > 0 && (
                        <div className="space-y-1.5">
                          <div className="text-xs font-bold uppercase tracking-wider text-mor flex items-center gap-1.5">
                            <CheckCircle weight="fill" className="size-3.5" aria-hidden="true" />
                            <span>
                              {t('results.documentsYouHave', undefined, language)} ({docChecklist.readyCount})
                            </span>
                          </div>
                          <ul className="space-y-1 text-xs text-neel">
                            {docChecklist.readyItems.map((item) => (
                              <li
                                key={item.documentTypeId}
                                className="flex items-center gap-2 bg-mor-soft/30 px-2.5 py-1.5 rounded-[6px]"
                              >
                                <CheckCircle weight="fill" className="size-3.5 text-mor shrink-0" aria-hidden="true" />
                                <span className="font-medium">{item.name}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {docChecklist && docChecklist.missingItems.length > 0 && (
                        <div className="space-y-1.5">
                          <div className="text-xs font-bold uppercase tracking-wider text-madder flex items-center gap-1.5">
                            <MinusCircle weight="fill" className="size-3.5" aria-hidden="true" />
                            <span>
                              {t('results.documentsStillNeeded', undefined, language)} ({docChecklist.missingCount})
                            </span>
                          </div>
                          <ul className="space-y-1 text-xs text-neel">
                            {docChecklist.missingItems.map((item) => (
                              <li
                                key={item.documentTypeId}
                                className="bg-madder-soft/25 px-2.5 rounded-[6px]"
                              >
                                <details>
                                  <summary className="min-h-12 cursor-pointer py-2 text-sm font-semibold">
                                    {item.name} <span className="block ps-4 text-ink-2 font-normal">{t('checklist.whereToGet', undefined, language)}</span>
                                  </summary>
                                  <DocumentGuideContent id={item.guideId} language={language} />
                                </details>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {conditionalDocuments.length > 0 && (
                        <div className="space-y-1 text-sm text-ink-2">
                          <p>{t('checklist.conditionalScope', undefined, language)}</p>
                          <ul className="list-disc ps-5">
                            {conditionalDocuments.map((req) => (
                              <li key={req.documentTypeId}>{getLocText(req.helpText)}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )
                }

                if (selectedScheme.catalog?.documents.length) {
                  return (
                    <div className="space-y-2 pt-2 border-t border-line">
                      <h3 className="flex items-center gap-2 text-sm font-semibold">
                        <FileText className="size-4" aria-hidden="true" />
                        {t('catalog.documentsFromSource', undefined, language)}
                      </h3>
                      <ul className="list-disc ps-5 text-sm text-ink-2">
                        {selectedScheme.catalog.documents.slice(0, 3).map((document) => (
                          <li key={document.en}>{document[language]}</li>
                        ))}
                      </ul>
                    </div>
                  )
                }

                return null
              })()}

              </div>

              {/* Action Buttons (Pinned Footer so it never gets clipped off screen) */}
              <div className="shrink-0 space-y-2.5 px-6 py-4 border-t border-line bg-paper">
                <Button
                  fullWidth
                  size="default"
                  variant="primary"
                  icon={<ArrowRight />}
                  onClick={() => handleOpenDetail(selectedScheme.id)}
                >
                  {t('results.viewDetailBtn', undefined, language)}
                </Button>

                {(selectedScheme.applicationUrl || selectedScheme.sourceUrl) && (
                  <a
                    href={selectedScheme.sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 w-full text-xs font-semibold text-neel hover:text-neel-700 py-1 underline"
                  >
                    <span>{t('results.officialSource', undefined, language)}</span>
                    <ArrowSquareOut className="size-4" />
                  </a>
                )}

                {/* Disclaimer line */}
                <p className="text-xs text-ink-2 text-center select-none">
                  {t('common.guidanceDisclaimer', undefined, language)}
                </p>
              </div>
            </article>
          ) : (
            <div className="bg-salt-2 border border-line rounded-[14px] p-8 text-center text-sm text-ink-2">
              {t('results.selectSchemePrompt', undefined, language)}
            </div>
          )}
        </div>
      </div>
    </AppShell>
  )
}
