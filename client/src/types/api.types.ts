/**
 * @file API contract types. These mirror server/src/types so the UI always consumes
 * the same `{ success, data, code }` envelope.
 */

export type VisualizationType = 'text' | 'table' | 'kpi' | 'bar' | 'line';
export type ValueFormat = 'text' | 'number' | 'currency' | 'date' | 'month';
export type CellValue = string | number | null;
export type ResultRow = Record<string, CellValue>;

export type ResultColumn = {
  key: string;
  label: string;
  format: ValueFormat;
  role: 'dimension' | 'measure' | 'attribute';
};

export type Visualization = {
  type: VisualizationType;
  title: string;
  xKey?: string;
  yKeys?: string[];
};

export type QueryResult = {
  question: string;
  title: string;
  answer: string;
  visualization: Visualization;
  columns: ResultColumn[];
  rows: ResultRow[];
  meta: {
    source: 'predefined' | 'llm';
    provider: string;
    table?: string;
    rowCount: number;
    durationMs: number;
    sql?: string;
  };
};

export type ApiErrorPayload = {
  message: string;
  errorCode: string;
  requestId?: string;
  details?: { path: string; message: string }[];
};

export type ApiSuccess<T> = { success: true; data: T; code: number };
export type ApiFailure = { success: false; data: ApiErrorPayload; code: number };
export type ApiResponse<T> = ApiSuccess<T> | ApiFailure;

export type QueryRequest = {
  question: string;
  encryptedQuestionKey?: string;
};
