import { ArrowSquareOut } from '@phosphor-icons/react'
import { getDocumentGuide, type DocumentGuideId } from '../../data/documentGuideLookup'
import type { Language } from '../../domain/profile.types'
import { t } from '../../i18n'

export function DocumentGuideSource({ href, label }: { href: string; label: string }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className="inline-flex min-h-12 items-center gap-1.5 font-semibold underline break-all">
      <span>{label}</span><ArrowSquareOut className="size-4 shrink-0" aria-hidden="true" />
    </a>
  )
}

export function DocumentGuideContent({ id, language, showTitle = false }: {
  id: DocumentGuideId
  language: Language
  showTitle?: boolean
}) {
  const guide = getDocumentGuide(id, language)
  if (!guide) return null
  const sourceHosts = guide.sources.map((source) => new URL(source).hostname)
  return (
    <div className="space-y-2 text-sm leading-relaxed text-ink-2">
      {showTitle && <p className="font-bold text-neel">{guide.title}</p>}
      <dl className="space-y-2">
        <div>
          <dt className="font-semibold text-neel">{t('documentGuide.issuer', undefined, language)}</dt>
          <dd>{guide.issuer}</dd>
        </div>
        <div>
          <dt className="font-semibold text-neel">{t('documentGuide.bring', undefined, language)}</dt>
          <dd>{guide.bring}</dd>
        </div>
        <div>
          <dt className="font-semibold text-neel">{t('documentGuide.steps', undefined, language)}</dt>
          <dd><ol className="list-decimal ps-5">{guide.steps.map((step) => <li key={step}>{step}</li>)}</ol></dd>
        </div>
      </dl>
      <ul className="flex flex-wrap gap-x-4">
        {guide.sources.map((source, index) => {
          const host = sourceHosts[index]
          const label = t('documentGuide.source', { site: host }, language)
          const count = sourceHosts.filter((site) => site === host).length
          return (
            <li key={source}>
              <DocumentGuideSource href={source} label={count > 1 ? `${label} ${index + 1}` : label} />
            </li>
          )
        })}
      </ul>
    </div>
  )
}
