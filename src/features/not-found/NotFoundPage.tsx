import { useTranslation } from '../../i18n'
import { useNavigate } from 'react-router-dom'
import { Question } from '@phosphor-icons/react'
import { AppShell } from '../../components/layout/AppShell'
import { PageListen } from '../../components/layout/PageListen'
import { EmptyState } from '../../components/ui/EmptyState'

export function NotFoundPage() {
  const navigate = useNavigate()
  const { t } = useTranslation()

  return (
    <AppShell>
      <div className="py-8 space-y-4">
        <EmptyState
          icon={<Question className="size-10 text-ink-2" />}
          title={t.common.notFound}
          description={t.common.notFoundDescription}
          actionLabel={t.recovery.defaultLabel}
          onAction={() => navigate('/')}
        />
        <div className="flex justify-center">
          <PageListen variant="ghost" />
        </div>
      </div>
    </AppShell>
  )
}
