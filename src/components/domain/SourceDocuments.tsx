import type { SchemeRecord } from '../../domain/scheme.types'
import type { Language } from '../../domain/profile.types'
import { getSourceDocumentGuideIds } from '../../data/documentGuideLookup'
import { t } from '../../i18n'
import { DocumentGuideContent, DocumentGuideSource } from './DocumentGuideContent'

export function SourceDocuments({ scheme, language }: { scheme: SchemeRecord; language: Language }) {
  const facts = scheme.catalog
  if (!facts) return null
  return (
    <section className="p-5 space-y-2">
      <h2 className="text-lg font-semibold">{t('catalog.documentsFromSource', undefined, language)}</h2>
      {facts.documents.length === 0 ? <p className="text-ink-2">{t('catalog.missingDocuments', undefined, language)}</p> : (
        <ul className="divide-y divide-line">
          {facts.documents.map((line) => {
            const ids = getSourceDocumentGuideIds(line.en)
            const needsSchemeForm = ids.length === 0 || /confirm|check|see section|route.specific/i.test(line.en)
            return (
              <li key={line.en}>
                <details className="py-1">
                  <summary className="min-h-12 cursor-pointer py-3 text-sm font-semibold text-neel">{line[language]}</summary>
                  <div className="space-y-3 border-s border-line ps-3">
                    {ids.map((id) => <DocumentGuideContent key={id} id={id} language={language} showTitle={ids.length > 1} />)}
                    {needsSchemeForm && (
                      <div className="text-sm text-ink-2">
                        <p>{t('documentGuide.checkScheme', undefined, language)}</p>
                        <DocumentGuideSource href={facts.resourceUrls[0] ?? scheme.sourceUrl} label={t('catalog.formsAndGuidance', undefined, language)} />
                      </div>
                    )}
                  </div>
                </details>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
