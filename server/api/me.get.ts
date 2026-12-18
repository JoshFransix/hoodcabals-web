// The signed-in member, or null. Never cached: pages stay public at the edge and load this from the browser.
export default defineEventHandler(async (event): Promise<Me | null> => {
  setResponseHeader(event, 'cache-control', 'private, no-store')
  if (!getCookie(event, SESSION_COOKIE)) return null
  try {
    return await withSession(event, (token) => botAuth<Me>(event, '/api/auth/me', { token }))
  } catch (err) {
    if ((err as { statusCode?: number }).statusCode === 401) return null
    throw err
  }
})
