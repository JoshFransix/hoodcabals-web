export default defineEventHandler((event) =>
  withSession(event, (token) => botAuth<{ gained: number; streak: number; rankUp: string | null }>(event, '/api/auth/checkin', { method: 'POST', token })),
)
