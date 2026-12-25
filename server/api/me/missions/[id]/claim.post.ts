export default defineEventHandler((event) => {
  const id = Number(getRouterParam(event, 'id'))
  if (!Number.isInteger(id)) throw createError({ statusCode: 404, message: 'Not found' })
  return withSession(event, (token) =>
    botAuth<{ xp: number; rep: number; rankUp: string | null }>(event, `/api/auth/missions/${id}/claim`, { method: 'POST', token }),
  )
})
