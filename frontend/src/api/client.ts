export const isDemoMode = import.meta.env.VITE_API_MODE === 'demo'
const API_PREFIX = '/api/v1'

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly code = 'api_error',
  ) {
    super(message)
    this.name = 'ApiError'
  }
}

export function queryString(params: object): string {
  const search = new URLSearchParams()
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      search.set(key, String(value))
    }
  })
  const result = search.toString()
  return result ? `?${result}` : ''
}

export async function apiFetch<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers)
  headers.set('Accept', 'application/json')
  if (options.body && !(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json')
  }

  let response: Response
  try {
    response = await fetch(`${API_PREFIX}${path}`, {
      ...options,
      headers,
      credentials: 'include',
    })
  } catch {
    throw new ApiError('Не удалось связаться с сервером. Проверьте, что FastAPI запущен.', 0, 'network_error')
  }

  if (response.status === 401) {
    window.dispatchEvent(new CustomEvent('auth:unauthorized'))
  }

  if (!response.ok) {
    let message = `Ошибка запроса (${response.status})`
    let code = 'api_error'
    try {
      const body = await response.json()
      if (typeof body.message === 'string') message = body.message
      else if (typeof body.detail === 'string') message = body.detail
      else if (Array.isArray(body.detail)) {
        message = body.detail.map((item: { loc?: (string | number)[]; msg?: string }) =>
          `${item.loc?.slice(1).join('.') || 'Данные'}: ${item.msg || 'неверное значение'}`).join('; ')
      }
      code = body.code || code
    } catch {
      // Ответ без JSON всё равно преобразуем в понятную ошибку.
    }
    throw new ApiError(message, response.status, code)
  }

  if (response.status === 204) return undefined as T
  return response.json() as Promise<T>
}
