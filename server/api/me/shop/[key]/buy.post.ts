export default defineEventHandler((event) => {
  const key = getRouterParam(event, 'key') ?? ''
  if (!/^[0-9a-f]{8}$/.test(key)) throw createError({ statusCode: 404, message: 'No such item' })
  return withSession(event, (token) => botAuth<Purchase>(event, `/api/auth/shop/${key}/buy`, { method: 'POST', token }))
})
