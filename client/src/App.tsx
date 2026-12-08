/**
 * @file Root component: application-level providers around the router.
 */

import { RouterProvider } from 'react-router';
import { ChatProvider } from './context/ChatProvider';
import { router } from './router';

/** Wraps routes with the chat context. */
export const App = () => (
  <ChatProvider>
    <RouterProvider router={router} />
  </ChatProvider>
);
