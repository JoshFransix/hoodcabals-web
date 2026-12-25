export default defineEventHandler((event) =>
  withSession(event, (token) => botAuth<{ applications: MyApplication[] }>(event, '/api/auth/applications', { token })),
)
