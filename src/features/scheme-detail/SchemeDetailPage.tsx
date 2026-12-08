import { useState, useMemo, type FC } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  ArrowSquareOut,
  CheckCircle,
  CircleHalf,
  MinusCircle,
  PencilSimple,
  Flag,
  FileText,
  ListNumbers,
  SpeakerHigh,
  Stop,
  X,
  Check,
} from '@phosphor-icons/react'
import { AppShell } from '../../components/layout/AppShell'
import { Button } from '../../components/ui/Button'
import { StatusBadge } from '../../components/domain/StatusBadge'
import { DotRow } from '../../components/domain/DotRow'
import { DocumentRow } from '../../components/domain/DocumentRow'
import { CatalogFacts } from './CatalogFacts'
import { useSpeechSynthesis } from '../../hooks/useSpeechSynthesis'
import { buildSchemeSpeechText } from '../../lib/page-speech'
import { useJourney } from '../../app/journey-context'
import { SCHEMES_BY_ID } from '../../data/schemes'
import { buildSubject } from '../../domain/subject'
import { getDocumentReadiness, getTrackedDocuments } from '../../domain/readiness/checklist'
import { evaluateScheme } from '../../domain/eligibility/evaluator'
import { explainEvaluation } from '../../domain/eligibility/explanation'
import { formatVerificationDate } from '../../components/domain/scheme-row-utils'
import type { RuleEvaluation, SchemeRule } from '../../domain/scheme.types'
import { formatAnswerValue } from '../../domain/question.defs'
import type { LocalisedText } from '../../domain/profile.types'
import { t } from '../../i18n'
import { ApplicationAvailability } from '../../components/domain/ApplicationAvailability'

export const SchemeDetailPage: FC = () => {
  const { schemeId } = useParams<{ schemeId: string }>()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const browseGroup = params.get('browse')
  const browsePath = browseGroup && browseGroup !== 'all' ? `/browse?group=${encodeURIComponent(browseGroup)}` : '/browse'
  const {
    currentProfile,
    activeSubjectId,
    documentConfirmations,
    setSelectedSchemeId,
    language,
  } = useJourney()

  const [isReportOpen, setIsReportOpen] = useState(false)
  const [reportNote, setReportNote] = useState('')
  const [reportSubmitted, setReportSubmitted] = useState(false)

  const scheme = schemeId ? SCHEMES_BY_ID.get(schemeId) : undefined
  const { isSupported, isSpeaking, speak, stop } = useSpeechSynthesis(language)

  // Build subject and evaluate scheme deterministically
  const subject = useMemo(() => {
    if (!currentProfile) return null
    try {
      return buildSubject(currentProfile, activeSubjectId)
    } catch {
      return buildSubject(currentProfile)
    }
  }, [currentProfile, activeSubjectId])

  const primarySubject = useMemo(() => {
    if (!currentProfile) return null
    return buildSubject(currentProfile)
  }, [currentProfile])

  const now = useMemo(() => new Date(), [])

  const evaluation = useMemo(() => {
    if (!scheme || !subject || browseGroup) return null
    const evalSubject =
      scheme.beneficiaryScope === 'household' ? primarySubject ?? subject : subject
    return evaluateScheme(scheme, evalSubject, now)
  }, [scheme, subject, primarySubject, now, browseGroup])

  const getLocText = (locText?: LocalisedText | null): string => {
    if (!locText) return ''
    return locText[language] ?? locText.en ?? ''
  }

  if (!scheme) {
    return (
      <AppShell>
        <h1 className="text-xl font-bold mb-4">{t('catalog.schemeNotFound', undefined, language)}</h1>
        <Button variant="primary" onClick={() => navigate(browsePath)}>
          {t('catalog.backToBrowse', undefined, language)}
        </Button>
      </AppShell>
    )
  }

  // Criteria groupings
  const metChecks: { check: RuleEvaluation; rule: SchemeRule }[] = []
  const confirmChecks: { check: RuleEvaluation; rule: SchemeRule }[] = []
  const unmetChecks: { check: RuleEvaluation; rule: SchemeRule }[] = []

  for (const check of evaluation?.checks ?? []) {
    const rule = scheme.rules.find((r) => r.id === check.ruleId)
    if (!rule) continue
    if (check.result === 'pass') {
      metChecks.push({ check, rule })
    } else if (check.result === 'unknown') {
      confirmChecks.push({ check, rule })
    } else {
      unmetChecks.push({ check, rule })
    }
  }

  const handleSeeChecklist = () => {
    setSelectedSchemeId(scheme.id)
    navigate(`/checklist/${scheme.id}`)
  }

  const checkEligibility = () => {
    if (currentProfile) {
      navigate(`/schemes/${scheme.id}`)
    } else {
      navigate(`/consent?scheme=${encodeURIComponent(scheme.id)}`)
    }
  }

  const handleReportSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const existing = JSON.parse(localStorage.getItem('scheme_sahayak_feedback') || '[]')
      existing.push({ schemeId: scheme.id, note: reportNote, timestamp: new Date().toISOString() })
      localStorage.setItem('scheme_sahayak_feedback', JSON.stringify(existing))
    } catch {
      // local storage failure safe
    }
    setReportSubmitted(true)
    setTimeout(() => {
      setIsReportOpen(false)
      setReportSubmitted(false)
      setReportNote('')
    }, 1800)
  }

  const schemeName = getLocText(scheme.name)
  const departmentName = getLocText(scheme.department)
  const summaryText = getLocText(scheme.summary)
  const benefitText = getLocText(scheme.benefitDescription)
  const appSteps = scheme.applicationSteps[language] ?? scheme.applicationSteps.en ?? []

  return (
    <AppShell
      singleColumn
      bottomAction={(!evaluation || scheme.requiredDocuments.length > 0) && (
        <Button
          fullWidth
          size="large"
          variant="primary"
          icon={<ArrowRight />}
          onClick={evaluation && scheme.requiredDocuments.length > 0 ? handleSeeChecklist : checkEligibility}
        >
          {t(evaluation ? 'schemeDetail.seeChecklistBtn' : currentProfile ? 'catalog.findMatches' : 'catalog.checkThisScheme', undefined, language)}
        </Button>
      )}
    >
      <div className="space-y-6 max-w-[680px] mx-auto pb-12">
        {/* Navigation and read-aloud controls */}
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <Button
            size="compact"
            variant="ghost"
            icon={<ArrowLeft />}
            onClick={() => navigate(evaluation ? '/results' : browsePath)}
          >
            {t(evaluation ? 'schemeDetail.backToResults' : 'catalog.backToBrowse', undefined, language)}
          </Button>

          {evaluation && (
            <Button size="compact" variant="secondary" icon={<PencilSimple />} onClick={() => navigate('/profile')}>
              {t('results.editAnswersBtn', undefined, language)}
            </Button>
          )}
          {isSupported && (
            <Button
              size="compact"
              variant={isSpeaking ? 'primary' : 'secondary'}
              icon={isSpeaking ? <Stop weight="fill" /> : <SpeakerHigh />}
              onClick={() => {
                if (isSpeaking) stop()
                else speak(buildSchemeSpeechText(scheme, language), language)
              }}
            >
              {t(isSpeaking ? 'voice.stopReading' : 'voice.listenScheme', undefined, language)}
            </Button>
          )}
        </div>

        {/* Scheme Header Card */}
        <div className="bg-paper border border-line rounded-[14px] p-5 sm:p-6 space-y-4 shadow-none">
          <div className="space-y-1">
            <div className="flex items-start justify-between gap-3 flex-wrap">
              <h1 className="text-xl sm:text-2xl font-bold text-neel tracking-tight">
                {schemeName}
              </h1>
              {evaluation && <StatusBadge status={evaluation.profileMatch ?? evaluation.state} language={language} />}
            </div>
            <p className="text-xs sm:text-sm text-ink-2">{departmentName}</p>
          </div>

          {scheme.availability && <ApplicationAvailability availability={scheme.availability} language={language} />}

          {/* DotRow with text count */}
          {!!evaluation?.checks.length && <div className="pt-1">
            <DotRow
              checks={evaluation.checks}
              type="condition"
              language={language}
              animate={false}
            />
          </div>}

          {!scheme.catalog && <p className="text-sm text-ink-2 leading-relaxed">{summaryText}</p>}

          {/* Benefit summary box */}
          {!scheme.catalog && benefitText && (
            <div className="p-3.5 bg-neel-soft/40 border border-neel/20 rounded-[10px] space-y-1">
              <div className="text-xs font-bold uppercase tracking-wider text-neel">
                {t('results.estimatedBenefit', undefined, language)}
              </div>
              <p className="text-sm font-semibold text-neel tabular-nums leading-snug">
                {benefitText}
              </p>
            </div>
          )}

          {/* Verification date or Demo note */}
          <div className="text-xs text-ink-2 pt-1 border-t border-line/60 flex items-center justify-between gap-2 flex-wrap">
            {scheme.lastVerifiedAt ? (
              <span>{formatVerificationDate(scheme.lastVerifiedAt, language)}</span>
            ) : (
              <span className="italic">{t(scheme.catalog ? 'catalog.reviewPending' : 'schemeDetail.officialVerificationNote', undefined, language)}</span>
            )}

            <button
              type="button"
              onClick={() => setIsReportOpen(true)}
              className="text-xs text-ink-2 hover:text-neel underline flex items-center gap-1 cursor-pointer"
            >
              <Flag className="size-3.5" />
              <span>{t('schemeDetail.reportOutdatedBtn', undefined, language)}</span>
            </button>
          </div>
        </div>

        {evaluation && (
          <div className="space-y-6">
            {/* Evaluation Explanation Line */}
            <div className="p-4 bg-salt-2 border border-line rounded-[12px]">
              <p className="text-xs sm:text-sm text-neel font-medium leading-relaxed">
                {explainEvaluation(evaluation, scheme, language)}
              </p>
            </div>

            {/* CRITERIA BREAKDOWN IN 3 GROUPS (Phase 8B Requirement) */}
            {(evaluation.checks.length > 0 || scheme.manualChecks?.length) ? (
              <div className="bg-paper border border-line rounded-[14px] overflow-hidden shadow-none">
                <div className="p-4 sm:p-5 border-b border-line bg-salt/60">
                  <h2 className="text-base font-bold text-neel">
                    {t('schemeDetail.criteriaSummaryTitle', undefined, language)}
                  </h2>
                </div>

                <div className="divide-y divide-line">
                  {/* 1. What Matches */}
                  {metChecks.length > 0 && (
                    <div className="p-4 sm:p-5 space-y-3">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-mor flex items-center gap-1.5">
                        <CheckCircle weight="fill" className="size-4" />
                        <span>{t('results.criteriaMatchesHeading', undefined, language)} ({metChecks.length})</span>
                      </h3>
                      <div className="space-y-2.5">
                        {metChecks.map(({ check, rule }) => (
                          <div
                            key={check.ruleId}
                            className="p-3 bg-mor-soft/25 border border-mor/20 rounded-[8px] space-y-1 text-xs"
                          >
                            <div className="font-semibold text-neel flex justify-between gap-2">
                              <span>{getLocText(rule.label)}</span>
                            </div>
                            <div className="text-ink-2">
                              <span className="font-medium text-neel">{t('schemeDetail.yourValueLabel', undefined, language)}:</span>{' '}
                              {formatAnswerValue(check.field, check.actualValue, language)}
                            </div>
                            {rule.explanation && (
                              <p className="text-ink-2 italic pt-0.5">{getLocText(rule.explanation)}</p>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* 2. We need to confirm */}
                  {(confirmChecks.length > 0 || !!scheme.manualChecks?.length) && (
                    <div className="p-4 sm:p-5 space-y-3">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-haldi-ink flex items-center gap-1.5">
                        <CircleHalf weight="fill" className="size-4 text-haldi" />
                        <span>{t('results.criteriaConfirmHeading', undefined, language)} ({confirmChecks.length + (scheme.manualChecks?.length ?? 0)})</span>
                      </h3>
                      <div className="space-y-2.5">
                        {confirmChecks.map(({ check, rule }) => (
                          <div
                            key={check.ruleId}
                            className="p-3 bg-haldi-soft/30 border border-haldi/30 rounded-[8px] space-y-1 text-xs"
                          >
                            <div className="font-semibold text-neel flex justify-between gap-2">
                              <span>{getLocText(rule.label)}</span>
                            </div>
                            <div className="text-ink-2">
                              <span className="font-medium text-neel">{t('schemeDetail.yourValueLabel', undefined, language)}:</span>{' '}
                              {formatAnswerValue(check.field, check.actualValue, language)}
                            </div>
                            {check.reasonCode === 'straddles_band' && (
                              <p className="text-haldi-ink font-medium pt-0.5">
                                {t('engine.straddlesBand', { limit: String(check.expectedValue ?? '') }, language)}
                              </p>
                            )}
                            {rule.explanation && (
                              <p className="text-ink-2 italic pt-0.5">{getLocText(rule.explanation)}</p>
                            )}
                          </div>
                        ))}
                        {scheme.manualChecks?.map((criterion) => (
                          <div
                            key={criterion.id}
                            className="p-3 bg-haldi-soft/30 border border-haldi/30 rounded-[8px] space-y-1 text-xs"
                          >
                            <p className="font-semibold text-neel">{getLocText(criterion.label)}</p>
                            {criterion.explanation && (
                              <p className="text-ink-2 italic pt-0.5">{getLocText(criterion.explanation)}</p>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* 3. What does not match */}
                  {unmetChecks.length > 0 && (
                    <div className="p-4 sm:p-5 space-y-3">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-madder flex items-center gap-1.5">
                        <MinusCircle weight="fill" className="size-4" />
                        <span>{t('results.criteriaFailsHeading', undefined, language)} ({unmetChecks.length})</span>
                      </h3>
                      <div className="space-y-2.5">
                        {unmetChecks.map(({ check, rule }) => (
                          <div
                            key={check.ruleId}
                            className="p-3 bg-madder-soft/25 border border-madder/20 rounded-[8px] space-y-1 text-xs"
                          >
                            <div className="font-semibold text-neel flex justify-between gap-2">
                              <span>{getLocText(rule.label)}</span>
                            </div>
                            <div className="text-ink-2">
                              <span className="font-medium text-neel">{t('schemeDetail.yourValueLabel', undefined, language)}:</span>{' '}
                              {formatAnswerValue(check.field, check.actualValue, language)}
                            </div>
                            {rule.explanation && (
                              <p className="text-ink-2 italic pt-0.5">{getLocText(rule.explanation)}</p>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

            ) : null}
          </div>
        )}

        <CatalogFacts scheme={scheme} />

        {/* REQUIRED DOCUMENTS WITH HAVE/MISSING READINESS (Phase 8B Requirement) */}
        {evaluation && (() => {
          const { readyCount, totalCount } = getDocumentReadiness(scheme, documentConfirmations)
          if (!totalCount) return null
          return (
            <div className="bg-paper border border-line rounded-[14px] overflow-hidden shadow-none">
              <div className="p-4 sm:p-5 border-b border-line bg-salt/60 flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2">
                  <FileText className="size-5 text-neel" />
                  <h2 className="text-base font-bold text-neel">
                    {t('results.requiredDocuments', undefined, language)}
                  </h2>
                </div>
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-salt-2 text-ink-2">
                  {t('results.documentsReady', { ready: readyCount, total: totalCount }, language)}
                </span>
              </div>

              <div className="divide-y divide-line">
                {getTrackedDocuments(scheme).map((req) => (
                  <DocumentRow
                    key={req.documentTypeId}
                    requirement={req}
                    isReady={!!documentConfirmations[req.documentTypeId]}
                    isFromSample={
                      req.documentTypeId === 'income_certificate' &&
                      documentConfirmations[req.documentTypeId] === true
                    }
                    language={language}
                  />
                ))}
              </div>
            </div>
          )
        })()}

        {/* OFFICIAL APPLICATION STEPS */}
        {!scheme.catalog && appSteps.length > 0 && (
          <div className="bg-paper border border-line rounded-[14px] p-5 sm:p-6 space-y-3 shadow-none">
            <div className="flex items-center gap-2">
              <ListNumbers className="size-5 text-neel" />
              <h2 className="text-base font-bold text-neel">
                {t('schemeDetail.applicationStepsTitle', undefined, language)}
              </h2>
            </div>
            <ol className="list-decimal list-inside space-y-2 text-xs sm:text-sm text-ink-2 leading-relaxed pl-1">
              {appSteps.map((step, idx) => (
                <li key={idx} className="pl-1">
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>
        )}

        {/* OFFICIAL PORTAL LINK & DISCLAIMER */}
        {!scheme.catalog && <div className="bg-paper border border-line rounded-[14px] p-5 space-y-4 text-center shadow-none">
          {(scheme.applicationUrl || scheme.sourceUrl) && (
            <a
              href={scheme.applicationUrl || scheme.sourceUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-2 w-full py-3 px-4 rounded-[10px] bg-neel text-paper font-semibold text-sm hover:bg-neel-700 transition-colors cursor-pointer"
            >
              <span>{t('schemeDetail.openPortalBtn', undefined, language)}</span>
              <ArrowSquareOut className="size-4" />
            </a>
          )}

          <p className="text-xs text-ink-2 leading-relaxed max-w-md mx-auto">
            {t('common.guidanceDisclaimer', undefined, language)}
          </p>
        </div>}
      </div>

      {/* REPORT OUTDATED INFORMATION MODAL SHEET */}
      {isReportOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="report-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-neel/40 backdrop-blur-[2px]"
        >
          <div className="bg-paper border border-line rounded-[16px] w-full max-w-lg p-6 space-y-4 shadow-2xl relative">
            <div className="flex items-center justify-between pb-3 border-b border-line">
              <h3 id="report-modal-title" className="text-base font-bold text-neel">
                {t('schemeDetail.reportSheetTitle', undefined, language)}
              </h3>
              <button
                type="button"
                onClick={() => setIsReportOpen(false)}
                aria-label={t('common.closeDialog', undefined, language)}
                className="p-1 rounded text-ink-2 hover:text-neel hover:bg-salt cursor-pointer"
              >
                <X className="size-5" />
              </button>
            </div>

            <p className="text-xs text-ink-2 leading-relaxed">
              {t('schemeDetail.reportSheetDesc', undefined, language)}
            </p>

            {reportSubmitted ? (
              <div className="p-4 rounded-[10px] bg-mor-soft text-mor font-semibold text-sm flex items-center gap-2">
                <Check className="size-5" />
                <span>{t('schemeDetail.reportSuccessMsg', undefined, language)}</span>
              </div>
            ) : (
              <form onSubmit={handleReportSubmit} className="space-y-4">
                <textarea
                  required
                  rows={4}
                  value={reportNote}
                  onChange={(e) => setReportNote(e.target.value)}
                  placeholder={t('schemeDetail.reportNotePlaceholder', undefined, language)}
                  className="w-full p-3 rounded-[10px] border border-line bg-paper text-sm text-neel placeholder:text-ink-2 focus:outline-none focus:border-neel focus:ring-1 focus:ring-neel"
                />

                <div className="flex justify-end gap-2 pt-2">
                  <Button
                    size="compact"
                    variant="ghost"
                    type="button"
                    onClick={() => setIsReportOpen(false)}
                  >
                    {t('common.close', undefined, language)}
                  </Button>
                  <Button size="compact" variant="primary" type="submit">
                    {t('schemeDetail.reportSubmitBtn', undefined, language)}
                  </Button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </AppShell>
  )
}
