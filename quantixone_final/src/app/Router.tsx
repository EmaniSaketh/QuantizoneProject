import { createBrowserRouter, RouterProvider, Navigate } from 'react-router-dom';
import { AppLayout } from './AppLayout';
import { CanvasPage } from './CanvasPage';
import { SettingsPage } from './SettingsPage';
import { DashboardPage } from './DashboardPage';
import { WorkflowsListPage } from './WorkflowsListPage';
import { WorkflowDetailPage } from './WorkflowDetailPage';
import { LoginPage } from '../features/auth/components/LoginPage';
import { AuthGuard } from '../features/auth/components/AuthGuard';
import { AnalyticsDashboard } from '../features/analytics/components/AnalyticsDashboard';
import { TemplateGallery } from '../features/templates/components/TemplateGallery';

const router = createBrowserRouter([
  { path: '/login', element: <LoginPage /> },
  {
    path: '/',
    element: (
      <AuthGuard>
        <AppLayout />
      </AuthGuard>
    ),
    children: [
      { index: true, element: <CanvasPage /> },
      { path: 'dashboard', element: <DashboardPage /> },
      { path: 'workflows', element: <WorkflowsListPage /> },
      { path: 'workflows/:id', element: <WorkflowDetailPage /> },
      { path: 'templates', element: <TemplateGallery /> },
      { path: 'analytics', element: <AnalyticsDashboard /> },
      { path: 'settings', element: <SettingsPage /> },
      { path: '*', element: <Navigate to="/dashboard" replace /> },
    ],
  },
]);

export function AppRouter() {
  return <RouterProvider router={router} />;
}
