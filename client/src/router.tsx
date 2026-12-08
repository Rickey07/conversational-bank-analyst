/**
 * @file Route table: "/" renders Home; unknown paths redirect home.
 */

import { createBrowserRouter, Navigate } from 'react-router';
import { RouteErrorFallback } from './components/common/RouteErrorFallback';
import { Home } from './components/Home/Home';

export const router = createBrowserRouter([
  { path: '/', element: <Home />, errorElement: <RouteErrorFallback /> },
  { path: '*', element: <Navigate to="/" replace /> },
]);
