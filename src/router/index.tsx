import { lazy, Suspense } from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import Layout from '../layout';

const AreaMeasurePage = lazy(() => import('../pages/measurement/area'));

const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
  },
  {
    path: '/measurement/area',
    element: (
      <Suspense fallback={null}>
        <AreaMeasurePage />
      </Suspense>
    ),
  },
  {
    path: '*',
    element: <Navigate to="/" replace />,
  },
]);

export default router;
