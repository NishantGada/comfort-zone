import { API_URL } from './config';

const TIMEOUT_MS = 10_000;
/** Photos take longer on a slow connection. */
const UPLOAD_TIMEOUT_MS = 60_000;

/** An error whose message can be shown to the user as it is. */
export class ApiError extends Error {
  constructor(
    message: string,
    /** 0 when the server could not be reached. */
    readonly status: number,
    readonly fieldErrors: Record<string, string> = {},
  ) {
    super(message);
  }
}

type RequestOptions = {
  method?: 'GET' | 'POST' | 'PUT';
  body?: object;
};

let authToken: string | null = null;
let onSessionExpired: () => void = () => {};

/** Called by the session, which owns the token. */
export function configureSession(token: string | null, handleExpired: () => void) {
  authToken = token;
  onSessionExpired = handleExpired;
}

export async function request<T>(path: string, { method = 'GET', body }: RequestOptions = {}): Promise<T> {
  const tokenUsed = authToken;
  const headers: Record<string, string> = {};
  if (tokenUsed) {
    headers.Authorization = `Bearer ${tokenUsed}`;
  }
  // For a file upload, fetch sets the content type itself.
  const isUpload = body instanceof FormData;
  if (body && !isUpload) {
    headers['Content-Type'] = 'application/json';
  }

  const response = await send(path, { method, headers, body: isUpload ? body : body && JSON.stringify(body) });
  if (response.ok) {
    const text = await response.text();
    return (text ? JSON.parse(text) : undefined) as T;
  }
  if (response.status === 401 && tokenUsed && tokenUsed === authToken) {
    onSessionExpired();
  }
  throw await toApiError(response);
}

async function send(path: string, init: RequestInit): Promise<Response> {
  const controller = new AbortController();
  const timeout = init.body instanceof FormData ? UPLOAD_TIMEOUT_MS : TIMEOUT_MS;
  const timer = setTimeout(() => controller.abort(), timeout);
  try {
    return await fetch(API_URL + path, { ...init, signal: controller.signal });
  } catch {
    throw new ApiError("We can't reach Comfort Zone. Check your connection and try again.", 0);
  } finally {
    clearTimeout(timer);
  }
}

async function toApiError(response: Response): Promise<ApiError> {
  const problem = await response.json().catch(() => null);
  const fallback = response.status === 401 ? 'Please sign in again.' : 'Something went wrong. Please try again.';
  return new ApiError(problem?.detail ?? fallback, response.status, problem?.fieldErrors);
}

export function isSignedOutError(error: unknown): boolean {
  return error instanceof ApiError && error.status === 401;
}

export function messageOf(error: unknown): string {
  return error instanceof ApiError ? error.message : 'Something went wrong. Please try again.';
}

export function fieldErrorsOf(error: unknown): Record<string, string> {
  return error instanceof ApiError ? error.fieldErrors : {};
}
