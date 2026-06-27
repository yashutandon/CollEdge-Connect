import axios, { AxiosError } from 'axios';
import type { ApiErrorResponse } from '../types/task';

export const httpClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 15_000,
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Normalized error shape the UI layer works with, regardless of
 * whether the failure came from the network, a timeout, or a
 * structured API error response.
 */
export class AppError extends Error {
  public readonly status: number | undefined;
  public readonly fieldErrors: Record<string, string[]> | undefined;

  constructor(message: string, status?: number, fieldErrors?: Record<string, string[]>) {
    super(message);
    this.name = 'AppError';
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

export function toAppError(error: unknown): AppError {
  if (axios.isAxiosError(error)) {
    const axiosError = error as AxiosError<ApiErrorResponse>;

    if (axiosError.response) {
      const { message, errors } = axiosError.response.data;
      return new AppError(message || 'Something went wrong', axiosError.response.status, errors);
    }

    if (axiosError.code === 'ECONNABORTED') {
      return new AppError('The request timed out. Please try again.');
    }

    return new AppError('Unable to reach the server. Check your connection and try again.');
  }

  if (error instanceof Error) {
    return new AppError(error.message);
  }

  return new AppError('An unexpected error occurred.');
}
