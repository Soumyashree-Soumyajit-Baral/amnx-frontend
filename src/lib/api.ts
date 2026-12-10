/**
 * Thin fetch wrapper for amnx-backend.
 *
 * In development VITE_API_URL is empty and Vite proxies /api and /health to
 * the backend. In production it is empty when Netlify proxies /api, or the
 * backend's full URL otherwise.
 */
const API_BASE = import.meta.env.VITE_API_URL ?? ''

/** Error shape returned by amnx-backend: { error: { code, message, details } } */
export class ApiError extends Error {
  readonly status: number
  readonly code: string
  readonly details?: unknown

  constructor(status: number, code: string, message: string, details?: unknown) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.details = details
  }

  /** True when a business rule blocked the action (e.g. expired vendor certificate). */
  get isBlocked() {
    return this.status === 422
  }
}

type ApiErrorBody = { error?: { code?: string; message?: string; details?: unknown } }

export async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers)
  if (init.body !== undefined && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  let response: Response
  try {
    response = await fetch(`${API_BASE}${path}`, { ...init, headers, credentials: 'include' })
  } catch {
    throw new ApiError(0, 'NETWORK_ERROR', 'Cannot reach the AMNX server')
  }

  const text = await response.text()
  const body: unknown = text ? safeJson(text) : null

  if (!response.ok) {
    const err = (body as ApiErrorBody | null)?.error
    // A gateway error with no JSON body means the proxy couldn't reach amnx-backend.
    if (!err && response.status >= 502 && response.status <= 504) {
      throw new ApiError(
        response.status,
        'SERVER_UNAVAILABLE',
        'Cannot reach the AMNX server. Check that amnx-backend is running.',
      )
    }
    throw new ApiError(
      response.status,
      err?.code ?? `HTTP_${response.status}`,
      err?.message ?? response.statusText ?? 'Request failed',
      err?.details,
    )
  }

  return body as T
}

function safeJson(text: string): unknown {
  try {
    return JSON.parse(text)
  } catch {
    return text
  }
}

export const api = {
  get: <T>(path: string) => apiFetch<T>(path),
  post: <T>(path: string, data?: unknown) =>
    apiFetch<T>(path, {
      method: 'POST',
      body: data === undefined ? undefined : JSON.stringify(data),
    }),
  put: <T>(path: string, data: unknown) =>
    apiFetch<T>(path, { method: 'PUT', body: JSON.stringify(data) }),
  patch: <T>(path: string, data: unknown) =>
    apiFetch<T>(path, { method: 'PATCH', body: JSON.stringify(data) }),
  delete: <T>(path: string) => apiFetch<T>(path, { method: 'DELETE' }),
}
