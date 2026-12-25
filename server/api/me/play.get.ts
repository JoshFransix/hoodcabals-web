export default defineEventHandler((event) => withSession(event, (token) => botAuth<PlayState>(event, '/api/auth/play', { token })))
