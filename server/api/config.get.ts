// The bot's rules (tiers, ranks, XP, spin, shop, gift boxes), cached for 10 minutes.

export default defineCachedEventHandler(
  async (event): Promise<CabalConfig> => {
    const { botApiUrl } = useRuntimeConfig(event)
    if (!botApiUrl) {
      throw createError({ statusCode: 503, statusMessage: 'Config is not configured' })
    }

    let cfg: CabalConfig
    try {
      cfg = await $fetch(`${botApiUrl.replace(/\/+$/, '')}/api/public/config`, { timeout: 8000 })
    } catch (err) {
      console.error('[api/config] bot request failed:', (err as Error).message)
      throw createError({ statusCode: 502, statusMessage: 'Could not reach the bot' })
    }
    if (cfg?.version !== 1) {
      throw createError({ statusCode: 502, statusMessage: `Unsupported config version ${cfg?.version}` })
    }

    setResponseHeader(event, 'cache-control', 'public, max-age=300, s-maxage=600, stale-while-revalidate=3600')
    return cfg
  },
  { name: 'bot-config', maxAge: 600, swr: true, getKey: () => 'v1' },
)
