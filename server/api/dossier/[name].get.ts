// One member's dossier, proxied from the bot. Accepts a username (with or without @) or a numeric Telegram id.

export default defineCachedEventHandler(
  async (event): Promise<PublicDossier> => {
    const { botApiUrl } = useRuntimeConfig(event)
    if (!botApiUrl) {
      throw createError({ statusCode: 503, statusMessage: 'Dossiers are not configured' })
    }

    const raw = decodeURIComponent(getRouterParam(event, 'name') ?? '').trim().replace(/^@/, '')
    const isId = /^\d{5,15}$/.test(raw)
    if (!isId && !/^[A-Za-z0-9_]{3,32}$/.test(raw)) {
      throw createError({ statusCode: 400, statusMessage: 'Enter a Telegram username' })
    }

    const base = botApiUrl.replace(/\/+$/, '')
    const url = isId ? `${base}/api/public/dossier/${raw}` : `${base}/api/public/dossier/by-username/${raw.toLowerCase()}`

    let res: PublicDossier & { telegramId?: number }
    try {
      res = await $fetch(url, { timeout: 8000 })
    } catch (err) {
      const status = (err as { statusCode?: number }).statusCode
      if (status === 404 || status === 400) throw createError({ statusCode: 404, statusMessage: 'No dossier for that member' })
      console.error('[api/dossier] bot request failed:', (err as Error).message)
      throw createError({ statusCode: 502, statusMessage: 'Could not reach the bot' })
    }

    setResponseHeader(event, 'cache-control', 'public, max-age=30, s-maxage=60, stale-while-revalidate=300')
    const { telegramId: _id, ...dossier } = res
    return dossier
  },
  {
    name: 'bot-dossier',
    maxAge: 60,
    swr: true,
    getKey: (event) => decodeURIComponent(getRouterParam(event, 'name') ?? '').trim().replace(/^@/, '').toLowerCase(),
  },
)
