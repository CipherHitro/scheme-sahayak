import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  ArrowRight, GraduationCap, Heart, MagnifyingGlass, PersonSimpleCircle,
  SpeakerHigh, Stop, Tractor, User, UsersThree,
} from '@phosphor-icons/react'
import { AppShell } from '../../components/layout/AppShell'
import { PageListen } from '../../components/layout/PageListen'
import { SCHEMES_DATASET } from '../../data/schemes'
import { SCHEME_AUDIENCES, type SchemeAudience } from '../../domain/scheme.types'
import { matchesSchemeQuery } from '../../domain/scheme-search'
import { useSpeechSynthesis } from '../../hooks/useSpeechSynthesis'
import { buildSchemeSpeechText } from '../../lib/page-speech'
import { useTranslation } from '../../i18n'
import { cn } from '../../lib/utils'
import { ApplicationAvailability } from '../../components/domain/ApplicationAvailability'

const icons = {
  student: GraduationCap, farmer: Tractor, senior: User, widow: Heart,
  'women-and-family': UsersThree, disability: PersonSimpleCircle, 'bereaved-family': Heart,
}

export function CatalogPage() {
  const { t, language } = useTranslation()
  const [params, setParams] = useSearchParams()
  const [query, setQuery] = useState('')
  const { isSupported: isTtsSupported, isSpeaking, speak, stop } = useSpeechSynthesis(language)
  const [speakingSchemeId, setSpeakingSchemeId] = useState<string | null>(null)
  const group = SCHEME_AUDIENCES.find((item) => item === params.get('group')) ?? 'all'
  const results = SCHEMES_DATASET.filter((scheme) =>
    (group === 'all' || scheme.catalog?.audiences.includes(group)) &&
    matchesSchemeQuery(scheme, query),
  ).sort((a, b) => a.name[language].localeCompare(b.name[language], language))

  const chooseGroup = (audience: SchemeAudience | 'all') => {
    setParams(audience === 'all' ? {} : { group: audience }, { replace: true })
  }

  return (
    <AppShell>
      <section className="space-y-5" aria-labelledby="catalog-title">
        <header className="space-y-2">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <h1 id="catalog-title" className="text-3xl font-bold leading-tight">{t.catalog.browse}</h1>
            <PageListen variant="ghost" />
          </div>
          <p className="text-base leading-relaxed text-ink-2">{t.catalog.browseIntro}</p>
        </header>
        <fieldset className="space-y-3 min-w-0">
          <legend className="text-lg font-semibold">{t.catalog.audienceLabel}</legend>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {(['all', ...SCHEME_AUDIENCES] as const).map((audience) => {
              const Icon = audience === 'all' ? MagnifyingGlass : icons[audience]
              return (
                <button
                  key={audience}
                  type="button"
                  aria-pressed={group === audience}
                  onClick={() => chooseGroup(audience)}
                  className={cn(
                    'min-h-12 rounded-control border px-2.5 py-2 flex items-center gap-2 text-start text-sm font-semibold',
                    group === audience ? 'border-neel bg-neel text-paper' : 'border-line bg-paper hover:bg-salt-2',
                  )}
                >
                  <Icon className="size-5 shrink-0" aria-hidden="true" />
                  {audience === 'all' ? t.catalog.allAudiences : t.catalog.audience[audience]}
                </button>
              )
            })}
          </div>
        </fieldset>

        <label className="block space-y-1.5 text-sm font-semibold">
          <span>{t.catalog.search}</span>
          <div className="relative">
            <MagnifyingGlass
              className="size-4 text-ink-2 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={t.catalog.searchPlaceholder}
              className="block w-full min-h-12 rounded-control border border-line bg-paper pl-9 pr-3 text-base placeholder:text-ink-2/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neel"
            />
          </div>
        </label>

        <p className="text-sm text-ink-2" role="status">
          {t('results.resultsCount', { count: results.length, total: SCHEMES_DATASET.length })}
        </p>

        {results.length === 0 ? <p>{t.catalog.empty}</p> : (
          <ul className="rounded-panel border border-line bg-paper divide-y divide-line">
            {results.map((scheme) => {
              const isSchemeSpeaking = isSpeaking && speakingSchemeId === scheme.id
              const schemeTitle = scheme.name[language] ?? scheme.name.en
              return (
                <li key={scheme.id} className="flex items-center">
                  <Link
                    to={`/schemes/${scheme.id}?browse=${group}`}
                    className="flex-1 min-w-0 flex items-center justify-between gap-3 p-4 min-h-12 hover:bg-salt-2"
                  >
                    <span className="min-w-0 space-y-1">
                      <span className="block text-lg font-semibold leading-snug">{schemeTitle}</span>
                      <span className="block text-sm text-ink-2">{scheme.department[language]}</span>
                      {scheme.availability && <ApplicationAvailability availability={scheme.availability} language={language} compact />}
                    </span>
                    <ArrowRight className="size-5 shrink-0" aria-hidden="true" />
                  </Link>
                  {isTtsSupported && (
                    <button
                      type="button"
                      data-no-read
                      aria-label={isSchemeSpeaking ? t.voice.stopReading : t('voice.listenSchemeAria', { name: schemeTitle })}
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
                        'mr-3 size-11 shrink-0 rounded-[10px] border flex items-center justify-center transition-colors cursor-pointer',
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
                  )}
                </li>
              )
            })}
          </ul>
        )}
      </section>
    </AppShell>
  )
}
