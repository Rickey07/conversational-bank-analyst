/**
 * @file Health endpoint controller.
 */

import type { RequestHandler } from 'express';
import { HTTP_STATUS } from '../data/http-status.js';
import { buildResponse } from '../lib/http-response.js';
import { getHealthReport } from '../services/health.service.js';

/** GET /api/v1/health → 200 when healthy, 503 (success: false) when the database is down. */
export const getHealth: RequestHandler = (_req, res) => {
  const report = getHealthReport();
  const code = report.status === 'ok' ? HTTP_STATUS.OK : HTTP_STATUS.SERVICE_UNAVAILABLE;
  res.status(code).json(buildResponse(report.status === 'ok', report, code));
};
