// Live reward pools, proxied from the bot.
export default defineCachedEventHandler(
  async (event): Promise<{ pools: PublicPool[] }> => {
    const { botApiUrl } = useRuntimeConfig(event)
    if (!botApiUrl) throw createError({ statusCode: 503, statusMessage: 'Pools are not configured' })
    const res = await $fetch<{ pools: PublicPool[] }>(`${botApiUrl.replace(/\/+$/, '')}/api/public/pools`, { timeout: 8000 }).catch((err) => {
      console.error('[api/pools] bot request failed:', (err as Error).message)
      throw createError({ statusCode: 502, statusMessage: 'Could not reach the bot' })
    })
    setResponseHeader(event, 'cache-control', 'public, max-age=30, s-maxage=60, stale-while-revalidate=300')
    return res
  },
  { name: 'bot-pools', maxAge: 60, swr: true, getKey: () => 'active' },
)
