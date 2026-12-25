export default defineEventHandler((event) => withSession(event, (token) => botAuth<MyPools>(event, '/api/auth/pools', { token })))
