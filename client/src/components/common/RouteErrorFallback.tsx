/**
 * @file Router-level error boundary UI for unexpected rendering errors.
 */

import { Link } from 'react-router';
import { UI_TEXT } from '../../data/ui-text';
import { ErrorMessage } from './ErrorMessage';

/** Shown by the router when a route throws while rendering. */
export const RouteErrorFallback = () => (
  <main className="mx-auto max-w-xl p-8">
    <ErrorMessage
      title={UI_TEXT.errors.title}
      message={UI_TEXT.errors.route}
      action={
        <Link to="/" className="font-medium text-red-900 underline">
          {UI_TEXT.errors.backHome}
        </Link>
      }
    />
  </main>
);
