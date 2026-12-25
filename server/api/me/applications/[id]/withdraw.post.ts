export default defineEventHandler((event) => {
  const id = Number(getRouterParam(event, 'id'))
  if (!Number.isInteger(id)) throw createError({ statusCode: 404, message: 'Not found' })
  return withSession(event, (token) => botAuth<{ withdrawn: boolean }>(event, `/api/auth/applications/${id}/withdraw`, { method: 'POST', token }))
})
