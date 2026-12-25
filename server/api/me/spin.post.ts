export default defineEventHandler((event) => withSession(event, (token) => botAuth<SpinOutcome>(event, '/api/auth/spin', { method: 'POST', token })))
