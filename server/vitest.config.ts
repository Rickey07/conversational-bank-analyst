/**
 * @file Vitest configuration for the server workspace.
 */

import { defineConfig } from 'vitest/config';
import { TEST_ENV } from './tests/test-env.js';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
    globalSetup: ['./tests/global-setup.ts'],
    env: TEST_ENV,
  },
});
