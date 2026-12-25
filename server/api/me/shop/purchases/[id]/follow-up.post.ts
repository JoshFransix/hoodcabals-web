export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))
  if (!Number.isInteger(id)) throw createError({ statusCode: 404, message: 'Not found' })
  const body = await readBody<{ text?: unknown }>(event)
  if (typeof body?.text !== 'string') throw createError({ statusCode: 400, message: 'Bad request' })
  return withSession(event, (token) =>
    botAuth<{ saved: string | true }>(event, `/api/auth/shop/purchases/${id}/follow-up`, { method: 'POST', token, body: { text: body.text } }),
  )
})
