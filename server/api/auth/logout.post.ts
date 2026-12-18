export default defineEventHandler(async (event) => {
  const token = getCookie(event, SESSION_COOKIE)
  clearAuthCookie(event)
  if (token) await botAuth(event, '/api/auth/logout', { method: 'POST', token }).catch(() => {})
  return { ok: true }
})
