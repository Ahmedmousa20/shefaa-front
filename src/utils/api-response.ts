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

// The messageKey values of the API that have a translation
const TRANSLATED_ERROR_KEYS = [
  'AUTH.EMAIL_ALREADY_EXISTS',
  'AUTH.INVALID_CREDENTIALS',
  'AUTH.ACCOUNT_INACTIVE',
  'AUTH.TOO_MANY_ATTEMPTS',
  'COMMON.VALIDATION_ERROR',
  'COMMON.CONFLICT',
];

export function getApiErrorKey(error: unknown, fallbackKey: string): string {
  const info: ErrorInfo | undefined =
    error instanceof ApiResponseError
      ? error.info
      : error instanceof HttpErrorResponse
        ? error.error?.error
        : undefined;

  return info && TRANSLATED_ERROR_KEYS.includes(info.messageKey) ? info.messageKey : fallbackKey;
}
