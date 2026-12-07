import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  ArrowRight, GraduationCap, Heart, MagnifyingGlass, PersonSimpleCircle,
  Tractor, User, UsersThree,
} from '@phosphor-icons/react'
import { AppShell } from '../../components/layout/AppShell'
import { SCHEMES_DATASET } from '../../data/schemes'
import { SCHEME_AUDIENCES, type SchemeAudience } from '../../domain/scheme.types'
import { matchesSchemeQuery } from '../../domain/scheme-search'
import { useTranslation } from '../../i18n'
import { cn } from '../../lib/utils'

const icons = {
  student: GraduationCap, farmer: Tractor, senior: User, widow: Heart,
  'women-and-family': UsersThree, disability: PersonSimpleCircle, 'bereaved-family': Heart,
}

export function CatalogPage() {
  const { t, language } = useTranslation()
  const [params, setParams] = useSearchParams()
  const [query, setQuery] = useState('')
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
          <h1 id="catalog-title" className="text-3xl font-bold leading-tight">{t.catalog.browse}</h1>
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
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="block w-full min-h-12 rounded-control border border-line bg-paper px-3 text-base"
          />
        </label>

        <p className="text-sm text-ink-2" role="status">
          {t('results.resultsCount', { count: results.length, total: SCHEMES_DATASET.length })}
        </p>

        {results.length === 0 ? <p>{t.catalog.empty}</p> : (
          <ul className="rounded-panel border border-line bg-paper divide-y divide-line">
            {results.map((scheme) => (
              <li key={scheme.id}>
                <Link
                  to={`/schemes/${scheme.id}?browse=${group}`}
                  className="flex items-center justify-between gap-3 p-4 min-h-12 hover:bg-salt-2"
                >
                  <span className="min-w-0">
                    <span className="block text-lg font-semibold leading-snug">{scheme.name[language]}</span>
                    <span className="block text-sm text-ink-2">{scheme.department[language]}</span>
                  </span>
                  <ArrowRight className="size-5 shrink-0" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </AppShell>
  )
}
