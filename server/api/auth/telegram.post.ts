// Telegram Login Widget payload in, session cookie out. The bot checks the signature against its token.
export default defineEventHandler(async (event) => {
  const raw = await readBody<Record<string, unknown>>(event)
  if (!raw || typeof raw !== 'object') throw createError({ statusCode: 400, message: 'Bad request' })

  const login = Object.fromEntries(
    Object.entries(raw)
      .filter(([, v]) => typeof v === 'string' || typeof v === 'number')
      .slice(0, 12),
  )
  const { token, maxAge } = await botAuth<{ token: string; maxAge: number }>(event, '/api/auth/telegram', { method: 'POST', body: login })
  setAuthCookie(event, token, maxAge)
  setResponseHeader(event, 'cache-control', 'private, no-store')
  return { ok: true }
})
