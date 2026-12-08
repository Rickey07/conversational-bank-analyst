/**
 * @file Attaches a request id (incoming X-Request-Id if well-formed, else a new UUID) for log correlation.
 */

import { randomUUID } from 'node:crypto';
import type { RequestHandler } from 'express';

const VALID_REQUEST_ID = /^[A-Za-z0-9-]{8,64}$/;

/** Sets res.locals.requestId and echoes it in the X-Request-Id response header. */
export const requestId: RequestHandler = (req, res, next) => {
  const incoming = req.get('x-request-id');
  const id = incoming && VALID_REQUEST_ID.test(incoming) ? incoming : randomUUID();
  res.locals.requestId = id;
  res.setHeader('X-Request-Id', id);
  next();
};
