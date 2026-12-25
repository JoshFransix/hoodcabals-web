export default defineEventHandler((event) => {
  const id = Number(getRouterParam(event, 'id'))
  const action = getRouterParam(event, 'action')
  if (!Number.isInteger(id) || (action !== 'join' && action !== 'leave')) throw createError({ statusCode: 404, message: 'Not found' })
  return withSession(event, (token) => botAuth<{ joined: boolean; weight?: number }>(event, `/api/auth/pools/${id}/${action}`, { method: 'POST', token }))
})
