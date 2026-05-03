// Shared mock "API client" — mirrors an axios instance shape but works fully client-side.
// Drop-in replaceable with `axios.create(...)` later.

export interface ApiClientConfig {
  baseURL: string;
  timeout: number;
  headers: Record<string, string>;
}

export interface ApiRequestOptions {
  signal?: AbortSignal;
  failRate?: number;
}

const delay = (ms = 250) => new Promise((r) => setTimeout(r, ms));

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
    this.name = 'ApiError';
  }
}

function getAuthToken(): string | null {
  try {
    const raw = localStorage.getItem('auth-store');
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed?.state?.token ?? null;
  } catch {
    return null;
  }
}

const config: ApiClientConfig = {
  baseURL: '/api/v1',
  timeout: 15_000,
  headers: { 'Content-Type': 'application/json' },
};

async function request<T>(
  method: string,
  url: string,
  body?: unknown,
  opts?: ApiRequestOptions
): Promise<T> {
  const token = getAuthToken();
  if (opts?.failRate && Math.random() < opts.failRate) {
    await delay(200);
    throw new ApiError(500, 'Mock network error');
  }
  await delay(120 + Math.random() * 180);
  void method; void url; void body; void token;
  return undefined as unknown as T;
}

export const apiClient = {
  config,
  request,
  get<T>(url: string, opts?: ApiRequestOptions): Promise<T> {
    return request<T>('GET', url, undefined, opts);
  },
  post<T>(url: string, body?: unknown, opts?: ApiRequestOptions): Promise<T> {
    return request<T>('POST', url, body, opts);
  },
  put<T>(url: string, body?: unknown, opts?: ApiRequestOptions): Promise<T> {
    return request<T>('PUT', url, body, opts);
  },
  delete<T>(url: string, opts?: ApiRequestOptions): Promise<T> {
    return request<T>('DELETE', url, undefined, opts);
  },
};

export { delay };
