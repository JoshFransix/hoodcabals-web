export default defineEventHandler(async (event) => {
  const body = await readBody<Partial<PoolApplicationInput>>(event)
  if (!body || typeof body !== 'object') throw createError({ statusCode: 400, message: 'Bad request' })
  const { collectionName, collectionContract, totalUsdc, durationDays, link, contact, notes } = body
  return withSession(event, (token) =>
    botAuth<{ id: number }>(event, '/api/auth/applications', {
      method: 'POST',
      token,
      body: { collectionName, collectionContract, totalUsdc, durationDays, link, contact, notes },
    }),
  )
})
