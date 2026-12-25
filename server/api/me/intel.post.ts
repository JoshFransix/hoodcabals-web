export default defineEventHandler(async (event) => {
  const body = await readBody<{ query?: unknown }>(event)
  if (typeof body?.query !== 'string') throw createError({ statusCode: 400, message: 'Bad request' })
  return withSession(event, (token) => botAuth<IntelResult>(event, '/api/auth/intel', { method: 'POST', token, body: { query: body.query } }))
})
