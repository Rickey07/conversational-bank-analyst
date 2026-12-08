/**
 * @file Shared error callout with an optional action (e.g. retry).
 */

import type { ReactNode } from 'react';

type ErrorMessageProps = {
  title: string;
  message: string;
  details?: string[];
  action?: ReactNode;
};

/** Red callout used for API and rendering errors. */
export const ErrorMessage = ({ title, message, details, action }: ErrorMessageProps) => (
  <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
    <p className="font-semibold">{title}</p>
    <p className="mt-1">{message}</p>
    {details && details.length > 0 && (
      <ul className="mt-2 list-disc pl-5 text-xs text-red-700">
        {details.map((detail) => (
          <li key={detail}>{detail}</li>
        ))}
      </ul>
    )}
    {action && <div className="mt-3">{action}</div>}
  </div>
);
