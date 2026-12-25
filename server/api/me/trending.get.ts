export default defineEventHandler((event) => {
  const network = getQuery(event).network
  const qs = typeof network === 'string' && /^[a-z]{2,12}$/.test(network) ? `?network=${network}` : ''
  return withSession(event, (token) => botAuth<Trending>(event, `/api/auth/trending${qs}`, { token }))
})
