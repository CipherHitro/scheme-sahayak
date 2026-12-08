import type { FC } from 'react'
import { FileText } from '@phosphor-icons/react'
import type { SchemeRecord, SchemeEvaluation } from '../../domain/scheme.types'
import type { Language } from '../../domain/profile.types'
import { StatusBadge } from './StatusBadge'
import { DotRow } from './DotRow'
import { explainEvaluation } from '../../domain/eligibility/explanation'
import { t } from '../../i18n'
import { cn } from '../../lib/utils'
import { ApplicationAvailability } from './ApplicationAvailability'

export interface SchemeRowProps {
  scheme: SchemeRecord
  evaluation: SchemeEvaluation
  language?: Language
  selected?: boolean
  onClick?: () => void
  animateDots?: boolean
  documentReadiness?: { readyCount: number; totalCount: number }
  className?: string
}

export const SchemeRow: FC<SchemeRowProps> = ({
  scheme,
  evaluation,
  language = 'en',
  selected = false,
  onClick,
  animateDots = false,
  documentReadiness,
  className,
}) => {
  const schemeName = scheme.name[language] ?? scheme.name.en
  const departmentName = scheme.department[language] ?? scheme.department.en
  const explanation = explainEvaluation(evaluation, scheme, language)

  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={selected ? 'true' : undefined}
      className={cn(
        'w-full text-left p-4 sm:p-5 transition-colors cursor-pointer group block outline-none',
        'hover:bg-salt/80 focus-visible:bg-salt focus-visible:ring-2 focus-visible:ring-neel focus-visible:ring-inset',
        'min-h-[96px]',
        selected
          ? 'bg-neel-soft hover:bg-neel-soft border-l-[3px] border-l-neel'
          : 'border-l-[3px] border-l-transparent',
        className
      )}
    >
      <div className="flex flex-col gap-2.5">
        {/* Top line: Scheme Name & Department + Clean Status Badge */}
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
          <div className="min-w-0 flex-1 space-y-0.5">
            <h3 className="text-base sm:text-lg font-bold text-neel tracking-tight leading-snug group-hover:text-neel-700">
              {schemeName}
            </h3>
            <p className="text-xs sm:text-sm text-ink-2 line-clamp-1">{departmentName}</p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <StatusBadge status={evaluation.profileMatch ?? evaluation.state} language={language} />
          </div>
        </div>

        {scheme.availability && <ApplicationAvailability availability={scheme.availability} language={language} compact />}

        {/* Middle line: DotRow with count */}
        {evaluation.checks.length > 0 && <div className="pt-0.5">
          <DotRow
            checks={evaluation.checks}
            type="condition"
            language={language}
            animate={animateDots}
          />
        </div>}

        {/* Plain language explanation from explainEvaluation */}
        <p className="text-xs sm:text-sm text-ink-2 leading-relaxed">
          {explanation}
        </p>

        {documentReadiness && documentReadiness.totalCount > 0 && (
          <div
            className={cn(
              'inline-flex items-center gap-1.5 text-xs font-medium',
              documentReadiness.readyCount === documentReadiness.totalCount
                ? 'text-mor'
                : 'text-ink-2'
            )}
          >
            <FileText className="size-3.5 shrink-0" aria-hidden="true" />
            <span>
              {t(
                'results.documentsReady',
                {
                  ready: documentReadiness.readyCount,
                  total: documentReadiness.totalCount,
                },
                language
              )}
            </span>
          </div>
        )}

        {scheme.catalog && evaluation.profileMatch !== 'needs_verification' && (
          <p className="text-sm text-ink-2">{t('catalog.reviewPending', undefined, language)}</p>
        )}
      </div>
    </button>
  )
}
