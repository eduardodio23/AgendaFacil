import { HttpErrorResponse } from '@angular/common/http';

export function getApiErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof HttpErrorResponse) {
    const responseBody: unknown = error.error;
    if (isRecord(responseBody) && typeof responseBody['message'] === 'string') {
      return responseBody['message'];
    }
    return fallback;
  }

  if (error instanceof Error) {
    return error.message;
  }

  return fallback;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}
