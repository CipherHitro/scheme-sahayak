import { ArrowSquareOut } from '@phosphor-icons/react'
import type { LocalisedText } from '../../domain/profile.types'
import type { SchemeRecord } from '../../domain/scheme.types'
import { useTranslation } from '../../i18n'
import { SourceDocuments } from '../../components/domain/SourceDocuments'

export function CatalogFacts({ scheme }: { scheme: SchemeRecord }) {
  const { t, language } = useTranslation()
  const facts = scheme.catalog
  if (!facts) return null
  const steps = scheme.applicationSteps[language]
  const sections: { title: string; entries: LocalisedText[]; empty: string }[] = [
    { title: t.catalog.benefits, entries: facts.benefits, empty: scheme.benefitDescription[language] },
    { title: t.catalog.publishedCriteria, entries: facts.eligibility, empty: t.catalog.missingCriteria },
  ]
  return (
    <div className="rounded-panel border border-line bg-paper divide-y divide-line">
      {sections.map(({ title, entries, empty }) => (
        <section key={title} className="p-5 space-y-2">
          <h2 className="text-lg font-semibold">{title}</h2>
          {entries.length > 0 ? (
            <ul className="list-disc ps-5 space-y-2 text-ink-2 leading-relaxed">
              {entries.map((line) => <li key={line.en}>{line[language]}</li>)}
            </ul>
          ) : <p className="text-ink-2">{empty}</p>}
        </section>
      ))}
      <SourceDocuments scheme={scheme} language={language} />
      <section className="p-5 space-y-3">
        <h2 className="text-lg font-semibold">{t.catalog.howToApply}</h2>
        <p className="text-ink-2">{facts.applicationChannel[language]}</p>
        {steps.length > 0 ? (
          <ol className="list-decimal ps-5 space-y-2 text-ink-2 leading-relaxed">
            {steps.map((step, index) => <li key={scheme.applicationSteps.en[index]}>{step}</li>)}
          </ol>
        ) : <p className="text-ink-2">{t.catalog.missingSteps}</p>}
        {scheme.applicationUrl && (
          <a className="inline-flex min-h-12 items-center gap-2 font-semibold underline" href={scheme.applicationUrl} target="_blank" rel="noreferrer">
            {t.schemeDetail.openPortalBtn} <ArrowSquareOut className="size-4 shrink-0" aria-hidden="true" />
          </a>
        )}
      </section>
      <section className="p-5 space-y-2">
        <h2 className="text-lg font-semibold">{t.catalog.sourceLinks}</h2>
        <ul className="flex flex-wrap gap-x-4">
          {facts.sourceUrls.map((url, index) => (
            <li key={url}>
              <a className="inline-flex min-h-12 items-center gap-1.5 font-semibold underline" href={url} target="_blank" rel="noreferrer">
                {t('catalog.sourceNumber', { number: index + 1 })} <ArrowSquareOut className="size-4 shrink-0" aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
        {facts.resourceUrls.length > 0 && (
          <details>
            <summary className="min-h-12 cursor-pointer content-center font-semibold">{t.catalog.formsAndGuidance}</summary>
            <ul className="flex flex-wrap gap-x-4">
              {facts.resourceUrls.map((url, index) => (
                <li key={url}>
                  <a className="inline-flex min-h-12 items-center gap-1.5 font-semibold underline" href={url} target="_blank" rel="noreferrer">
                    {t('catalog.resourceNumber', { number: index + 1 })} <ArrowSquareOut className="size-4 shrink-0" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </details>
        )}
        <p className="text-sm text-ink-2">{t.common.guidanceDisclaimer}</p>
      </section>
    </div>
  )
}
