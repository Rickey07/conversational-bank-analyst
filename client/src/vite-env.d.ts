/**
 * @file Typed Vite environment variables.
 */

/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL?: string;
  readonly VITE_QUESTION_KEY_SECRET?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
