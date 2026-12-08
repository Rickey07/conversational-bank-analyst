/**
 * @file Loads the root .env and validates it with zod at startup, failing fast on bad configuration.
 */

import { config as loadEnv } from 'dotenv';
import { z } from 'zod';
import { LLM_PROVIDERS } from '../data/llm.constants.js';
import { REPO_ROOT, resolveFromRoot } from './paths.js';

loadEnv({ path: `${REPO_ROOT}/.env`, quiet: true });

const optionalString = z
  .string()
  .trim()
  .optional()
  .transform((value) => (value ? value : undefined));

const envSchema = z
  .object({
    NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
    PORT: z.coerce.number().int().min(1).max(65_535).default(4000),
    CLIENT_ORIGIN: z.string().default('http://localhost:5173'),
    DATABASE_PATH: z.string().default('database/bank.sqlite'),
    RATE_LIMIT_WINDOW_MS: z.coerce.number().int().positive().default(60_000),
    RATE_LIMIT_MAX: z.coerce.number().int().positive().default(60),

    CURRENT_MODEL: z.enum(LLM_PROVIDERS).default('MOCK'),
    LLM_TIMEOUT_MS: z.coerce.number().int().positive().default(15_000),
    GEMINI_API_KEY: optionalString,
    GEMINI_MODEL: z.string().default('gemini-2.5-flash'),
    CLAUDE_API_KEY: optionalString,
    CLAUDE_MODEL: z.string().default('claude-sonnet-5-5'),
    OPENAI_API_KEY: optionalString,
    OPENAI_MODEL: z.string().default('gpt-4.1-mini'),

    QUESTION_KEY_SECRET: z.string().min(16, 'QUESTION_KEY_SECRET must be at least 16 characters'),
  })
  .superRefine((env, ctx) => {
    const requiredKey = {
      MOCK: undefined,
      GEMINI: 'GEMINI_API_KEY',
      CLAUDE: 'CLAUDE_API_KEY',
      OPENAI: 'OPENAI_API_KEY',
    } as const satisfies Record<(typeof LLM_PROVIDERS)[number], keyof typeof env | undefined>;

    const keyName = requiredKey[env.CURRENT_MODEL];
    if (keyName && !env[keyName]) {
      ctx.addIssue({
        code: 'custom',
        path: [keyName],
        message: `${keyName} is required when CURRENT_MODEL=${env.CURRENT_MODEL}`,
      });
    }
  });

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  const problems = parsed.error.issues.map((issue) => `  - ${issue.path.join('.')}: ${issue.message}`);
  throw new Error(`Invalid environment configuration:\n${problems.join('\n')}`);
}

/** Validated, frozen environment configuration for the whole server. */
export const env = Object.freeze({
  ...parsed.data,
  DATABASE_PATH: resolveFromRoot(parsed.data.DATABASE_PATH),
  isProduction: parsed.data.NODE_ENV === 'production',
});

export type Env = typeof env;
