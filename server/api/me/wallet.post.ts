export default defineEventHandler(async (event) => {
  const body = await readBody<{ nonce?: unknown; address?: unknown; signature?: unknown }>(event)
  const { nonce, address, signature } = body ?? {}
  if (typeof nonce !== 'string' || typeof address !== 'string' || typeof signature !== 'string') {
    throw createError({ statusCode: 400, message: 'Bad request' })
  }
  return withSession(event, (token) =>
    botAuth<WalletLinked>(event, '/api/auth/wallet', { method: 'POST', token, body: { nonce, address, signature } }),
  )
})
