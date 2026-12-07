import { createBrowserRouter } from 'react-router-dom'
import { WelcomePage } from '../features/welcome/WelcomePage'
import { ConsentPage } from '../features/consent/ConsentPage'
import { NotFoundPage } from '../features/not-found/NotFoundPage'
import { AppRoutes, RouteLoading } from './RouteLayout'

export const router = createBrowserRouter([
  {
    element: <AppRoutes />,
    HydrateFallback: RouteLoading,
    children: [
      { path: '/', element: <WelcomePage /> },
      { path: '/consent', element: <ConsentPage /> },
      {
        path: '/profile',
        lazy: async () => ({ Component: (await import('../features/profile/ProfilePage')).ProfilePage }),
      },
      {
        path: '/browse',
        lazy: async () => ({ Component: (await import('../features/results/CatalogPage')).CatalogPage }),
      },
      {
        path: '/results',
        lazy: async () => ({ Component: (await import('../features/results/ResultsPage')).ResultsPage }),
      },
      {
        path: '/schemes/:schemeId',
        lazy: async () => ({ Component: (await import('../features/scheme-detail/SchemeDetailPage')).SchemeDetailPage }),
      },
      {
        path: '/documents/:schemeId',
        lazy: async () => ({ Component: (await import('../features/documents/DocumentScanPage')).DocumentScanPage }),
      },
      {
        path: '/checklist/:schemeId',
        lazy: async () => ({ Component: (await import('../features/checklist/ChecklistPage')).ChecklistPage }),
      },
      {
        path: '/helper',
        lazy: async () => ({ Component: (await import('../features/helper/HelperPage')).HelperPage }),
      },
      {
        path: '/helper/families/:id',
        lazy: async () => ({ Component: (await import('../features/helper/FamilyDetailPage')).FamilyDetailPage }),
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])
