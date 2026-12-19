export default defineEventHandler((event) =>
  withSession(event, (token) => botAuth<Me>(event, '/api/auth/refresh', { method: 'POST', token })),
)
