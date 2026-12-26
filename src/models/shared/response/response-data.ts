// The error part of the API response (ErrorInfo in the API)
export interface ErrorInfo {
  messageKey: string;
  message: string;
  details?: Record<string, string[]>;
}

export abstract class ResponseData<T> {
  declare data: T;
  declare error?: ErrorInfo;
}
