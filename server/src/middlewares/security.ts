/**
 * @file Security middlewares: secure HTTP headers (helmet) and a CORS allowlist.
 */

import cors from 'cors';
import helmet from 'helmet';
import { env } from '../config/env.js';

const allowedOrigins = env.CLIENT_ORIGIN.split(',').map((origin) => origin.trim());

/** Secure default headers; the API serves JSON only, so the CSP can be strict. */
export const securityHeaders = helmet({
  contentSecurityPolicy: { directives: { defaultSrc: ["'none'"], frameAncestors: ["'none'"] } },
});

/** Only the configured client origin(s) may call the API from a browser. */
export const corsPolicy = cors({
  origin: allowedOrigins,
  methods: ['GET', 'POST'],
  allowedHeaders: ['Content-Type', 'X-Request-Id'],
  exposedHeaders: ['X-Request-Id'],
  maxAge: 600,
});
