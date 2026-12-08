/**
 * @file Zod schema for the POST /api/v1/query request body.
 */

import { z } from 'zod';
import { QUESTION_LIMITS } from '../../data/query.constants.js';

// eslint-disable-next-line no-control-regex
const CONTROL_CHARS = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;

/** Sanitises the question (control chars, whitespace) and bounds its length. */
export const queryRequestSchema = z
  .object({
    question: z
      .string({ error: 'Question is required' })
      .transform((value) => value.replace(CONTROL_CHARS, '').replace(/\s+/g, ' ').trim())
      .pipe(
        z
          .string()
          .min(QUESTION_LIMITS.minLength, `Question must be at least ${QUESTION_LIMITS.minLength} characters`)
          .max(QUESTION_LIMITS.maxLength, `Question must be at most ${QUESTION_LIMITS.maxLength} characters`),
      ),
    encryptedQuestionKey: z
      .string()
      .max(QUESTION_LIMITS.maxEncryptedKeyLength)
      .regex(/^[A-Za-z0-9+/]+={0,2}$/, 'Invalid encrypted question key')
      .optional(),
  })
  .strict();

export type QueryRequest = z.output<typeof queryRequestSchema>;
