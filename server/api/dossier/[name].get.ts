// One member's public dossier, proxied from the bot by Telegram username (with or without @).

type BotDossier = PublicDossier & { telegramId?: number; nftCount?: number; alphaTickets?: number; boost?: boolean }

const cleanName = (raw: string | undefined) => decodeURIComponent(raw ?? '').trim().replace(/^@/, '')

export default defineCachedEventHandler(
  async (event): Promise<PublicDossier> => {
    const { botApiUrl } = useRuntimeConfig(event)
    if (!botApiUrl) {
      throw createError({ statusCode: 503, statusMessage: 'Dossiers are not configured' })
    }

    const name = cleanName(getRouterParam(event, 'name'))
    if (!/^[A-Za-z0-9_]{3,32}$/.test(name)) {
      throw createError({ statusCode: 400, statusMessage: 'Enter a Telegram username' })
    }

    let res: BotDossier
    try {
      res = await $fetch(`${botApiUrl.replace(/\/+$/, '')}/api/public/dossier/by-username/${name.toLowerCase()}`, { timeout: 8000 })
    } catch (err) {
      const status = (err as { statusCode?: number }).statusCode
      if (status === 404 || status === 400) throw createError({ statusCode: 404, statusMessage: 'No dossier for that member' })
      console.error('[api/dossier] bot request failed:', (err as Error).message)
      throw createError({ statusCode: 502, statusMessage: 'Could not reach the bot' })
    }

    setResponseHeader(event, 'cache-control', 'public, max-age=30, s-maxage=60, stale-while-revalidate=300')
    const { telegramId: _id, nftCount: _n, alphaTickets: _t, boost: _b, ...dossier } = res
    return dossier
  },
  {
    name: 'bot-dossier',
    maxAge: 60,
    swr: true,
    getKey: (event) => cleanName(getRouterParam(event, 'name')).toLowerCase(),
  },
)
