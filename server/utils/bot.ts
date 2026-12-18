import type { H3Event } from 'h3'

export const SESSION_COOKIE = 'hc_session'

interface BotCall {
  method?: 'GET' | 'POST'
  body?: Record<string, unknown>
  token?: string
}

// Calls the bot's account API. The visitor's IP is forwarded so the bot's rate limit is per person, not per Vercel instance.
export async function botAuth<T>(event: H3Event, path: string, { method = 'GET', body, token }: BotCall = {}): Promise<T> {
  const { botApiUrl } = useRuntimeConfig(event)
  if (!botApiUrl) throw createError({ statusCode: 503, message: 'Accounts are not configured' })

  const headers: Record<string, string> = {}
  const ip = getRequestIP(event, { xForwardedFor: true })
  if (ip) headers['x-forwarded-for'] = ip
  if (token) headers.authorization = `Bearer ${token}`

  try {
    return await $fetch<T>(`${botApiUrl.replace(/\/+$/, '')}${path}`, { method, body, headers, timeout: 10000 })
  } catch (err) {
    const { statusCode, data } = err as { statusCode?: number; data?: { error?: string } }
    if (statusCode && statusCode < 500) throw createError({ statusCode, message: data?.error ?? 'Request failed' })
    console.error(`[bot] ${path} failed:`, (err as Error).message)
    throw createError({ statusCode: 502, message: 'Could not reach the bot' })
  }
}

export function setAuthCookie(event: H3Event, token: string, maxAge: number) {
  setCookie(event, SESSION_COOKIE, token, { httpOnly: true, secure: !import.meta.dev, sameSite: 'lax', path: '/', maxAge })
}

export function clearAuthCookie(event: H3Event) {
  deleteCookie(event, SESSION_COOKIE, { path: '/' })
}

export function requireAuthToken(event: H3Event): string {
  const token = getCookie(event, SESSION_COOKIE)
  if (!token) throw createError({ statusCode: 401, message: 'Sign in first' })
  return token
}

// A rejected session cookie is cleared so the browser stops sending it.
export async function withSession<T>(event: H3Event, call: (token: string) => Promise<T>): Promise<T> {
  setResponseHeader(event, 'cache-control', 'private, no-store')
  try {
    return await call(requireAuthToken(event))
  } catch (err) {
    if ((err as { statusCode?: number }).statusCode === 401) clearAuthCookie(event)
    throw err
  }
}
