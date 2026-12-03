import { createBrowserRouter, Navigate } from 'react-router-dom';
import Layout from '../layout';

const router = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
  },
  {
    path: '*',
    element: <Navigate to="/" replace />,
  },
]);

export default router;
