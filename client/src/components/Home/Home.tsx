/**
 * @file Home page (route "/"): suggestions sidebar, chat thread and question input.
 */

import { AppHeader } from './AppHeader/AppHeader';
import { ChatInput } from './ChatInput/ChatInput';
import { ChatThread } from './ChatThread/ChatThread';
import { PredefinedQuestions } from './PredefinedQuestions/PredefinedQuestions';

/** Two-column layout on desktop, stacked on mobile. */
export const Home = () => (
  <div className="flex h-full flex-col">
    <AppHeader />
    <main className="mx-auto grid min-h-0 w-full max-w-7xl flex-1 grid-cols-1 lg:grid-cols-[320px_1fr]">
      <aside className="max-h-64 overflow-y-auto border-b border-slate-200 p-4 lg:max-h-none lg:border-r lg:border-b-0">
        <PredefinedQuestions />
      </aside>
      <section className="flex min-h-0 flex-col">
        <div className="min-h-0 flex-1 overflow-y-auto">
          <ChatThread />
        </div>
        <ChatInput />
      </section>
    </main>
  </div>
);
