import type { FC } from 'react'
import { CalendarBlank, Clock, Info, MinusCircle } from '@phosphor-icons/react'
import type { Language } from '../../domain/profile.types'
import type { SchemeAvailability } from '../../domain/scheme.types'
import { t } from '../../i18n'

function formatDate(value: string | undefined, language: Language): string {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  const hasTime = value.includes('T')
  return new Intl.DateTimeFormat(language === 'gu' ? 'gu-IN' : language === 'hi' ? 'hi-IN' : 'en-IN', {
    day: 'numeric', month: 'short', year: 'numeric',
    timeZone: 'Asia/Kolkata',
    ...(hasTime && { hour: 'numeric', minute: '2-digit', timeZoneName: 'short' }),
  }).format(date)
}

const appearance = {
  expired: { Icon: MinusCircle, tone: 'border-madder bg-madder-soft text-madder' },
  open_until: { Icon: CalendarBlank, tone: 'border-neel bg-neel-soft text-neel' },
  upcoming: { Icon: Clock, tone: 'border-haldi-ink bg-haldi-soft text-haldi-ink' },
  rolling: { Icon: CalendarBlank, tone: 'border-mor bg-mor-soft text-mor' },
  unknown: { Icon: Info, tone: 'border-line bg-salt-2 text-neel' },
} as const

export const ApplicationAvailability: FC<{ availability: SchemeAvailability; language?: Language; compact?: boolean }> = ({ availability, language = 'en', compact = false }) => {
  const latest = availability.windows[0]
  const date = latest?.closesAt ?? latest?.date
  const label = availability.status === 'open_until'
    ? t('availability.openUntil', { date: formatDate(date, language) }, language)
    : availability.status === 'upcoming'
      ? t('availability.upcoming', { date: formatDate(latest?.opensAt ?? date, language) }, language)
      : availability.status === 'expired'
        ? t('availability.expired', { date: formatDate(date, language) }, language)
        : availability.status === 'rolling'
          ? t('availability.rolling', undefined, language)
          : t('availability.unknown', undefined, language)
  const explanation = availability.status === 'unknown'
    ? t('availability.unknownDetail', undefined, language)
    : availability.status === 'rolling'
      ? t('availability.rollingDetail', undefined, language)
      : t('availability.checkedSnapshot', undefined, language)
  const { Icon, tone } = appearance[availability.status]
  return (
    <span className={`flex max-w-full min-w-0 items-start gap-2 rounded-control border ${compact ? 'px-2.5 py-1.5' : 'p-3'} ${tone}`}>
      <Icon aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
      <span className="block min-w-0 space-y-0.5 break-words">
        <span className="block text-sm font-semibold leading-relaxed">{t('availability.statusLabel', undefined, language)}</span>
        <span className={`block font-bold leading-relaxed ${compact ? 'text-sm' : 'text-base'}`}>{label}</span>
        {!compact && <span className="block text-sm leading-relaxed text-neel">{explanation}</span>}
        {!compact && latest?.helpCentreVerificationDeadline && (
          <span className="block text-sm leading-relaxed text-neel">
            {t('availability.verificationDeadline', { date: formatDate(latest.helpCentreVerificationDeadline, language) }, language)}
          </span>
        )}
      </span>
    </span>
  )
}
