import { HttpErrorResponse } from '@angular/common/http';
import { ErrorInfo, ResponseData } from '@/models/shared/response/response-data';

// Some end points answer 200 with an "error" instead of "data" (a wrong password, an email already in use)
export class ApiResponseError extends Error {
  constructor(readonly info: ErrorInfo) {
    super(info.message);
  }
}

// Reads the result of an API call. Most end points answer { data, error },
// but some (creating a branch, an appointment or an assistant) answer the model itself.
export function unwrapResponse<T>(response: ResponseData<T> | T): T {
  if (response === null || typeof response !== 'object') return response as T;

  const { data, error } = response as ResponseData<T>;
  if (error) throw new ApiResponseError(error);
  if ('data' in response) return data;

  // The API leaves out null values, so an empty envelope is a null result
  return Object.keys(response).length ? (response as T) : (null as T);
}

// The messageKey groups of the API. Every key in them has a text in assets/i18n.
const TRANSLATED_ERROR_GROUPS = /^(AUTH|BOOKING|PLAN|BRANCH|PATIENT|VISIT|PRESCRIPTION|DOCUMENT|DRUG|TEAM|FILE|SETTINGS|REFERRAL|PROFILE_PAGE|DEMO|AUTOMATION|WHATSAPP|ACCOUNTS|COMMON)\./;

function getErrorInfo(error: unknown): ErrorInfo | undefined {
  if (error instanceof ApiResponseError) return error.info;
  if (error instanceof HttpErrorResponse) return error.error?.error;
  return undefined;
}

// The patient that BOOKING.PATIENT_IN_EXAM is about
export function getPatientInExam(error: unknown): string {
  return getErrorInfo(error)?.details?.['patientName']?.[0] ?? '';
}

export function getApiErrorKey(error: unknown, fallbackKey: string): string {
  const info = getErrorInfo(error);
  if (info?.messageKey && TRANSLATED_ERROR_GROUPS.test(info.messageKey)) return info.messageKey;
  // No answer at all: the connection dropped or the server is down
  if (error instanceof HttpErrorResponse && error.status === 0) return 'COMMON.NO_CONNECTION';
  return fallbackKey;
}
