import { Outlet, ScrollRestoration } from 'react-router-dom'
import { AppShell } from '../components/layout/AppShell'
import { useTranslation } from '../i18n'

export function AppRoutes() {
  return (
    <>
      <Outlet />
      <ScrollRestoration />
    </>
  )
}

export function RouteLoading() {
  const { t } = useTranslation()
  return <AppShell><p role="status">{t.common.loading}</p></AppShell>
}

