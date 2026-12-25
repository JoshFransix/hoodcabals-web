// The public HCI track record and callers board, proxied from the bot.
export default defineCachedEventHandler(
  async (event): Promise<HciPublic> => {
    const { botApiUrl } = useRuntimeConfig(event)
    if (!botApiUrl) throw createError({ statusCode: 503, statusMessage: 'HCI is not configured' })
    const res = await $fetch<HciPublic>(`${botApiUrl.replace(/\/+$/, '')}/api/public/hci`, { timeout: 10000 }).catch((err) => {
      console.error('[api/hci] bot request failed:', (err as Error).message)
      throw createError({ statusCode: 502, statusMessage: 'Could not reach the bot' })
    })
    setResponseHeader(event, 'cache-control', 'public, max-age=120, s-maxage=300, stale-while-revalidate=900')
    return res
  },
  { name: 'bot-hci', maxAge: 300, swr: true, getKey: () => 'public' },
)
