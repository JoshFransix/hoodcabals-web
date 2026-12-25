export default defineEventHandler(async (event) => {
  const body = await readBody<{ kind?: unknown; missionId?: unknown; content?: unknown }>(event)
  const { kind, missionId, content } = body ?? {}
  if (typeof kind !== 'string' || typeof content !== 'string') throw createError({ statusCode: 400, message: 'Bad request' })
  return withSession(event, (token) =>
    botAuth<{ id: number }>(event, '/api/auth/missions/submit', { method: 'POST', token, body: { kind, missionId, content } }),
  )
})
