// Top members by XP, proxied from the bot's public API (runtimeConfig.botApiUrl, set via NUXT_BOT_API_URL).
// The bot labels members without a username itself; telegramId is only read from older bot builds.

interface BotRow {
  name?: string
  telegramId?: number
  username: string | null
  xp: number
  reputation: number
}

const label = (r: BotRow) => r.name ?? (r.username ? `@${r.username}` : `Agent ${String(r.telegramId ?? '').slice(-4) || '0000'}`)

export default defineCachedEventHandler(
  async (event): Promise<Leaderboard> => {
    const { botApiUrl } = useRuntimeConfig(event)
    if (!botApiUrl) {
      throw createError({ statusCode: 503, statusMessage: 'Leaderboard is not configured' })
    }

    let res: { leaderboard: BotRow[] }
    try {
      res = await $fetch(`${botApiUrl.replace(/\/+$/, '')}/api/public/leaderboard`, { timeout: 8000 })
    } catch (err) {
      console.error('[api/leaderboard] bot request failed:', (err as Error).message)
      throw createError({ statusCode: 502, statusMessage: 'Could not reach the bot' })
    }

    setResponseHeader(event, 'cache-control', 'public, max-age=30, s-maxage=60, stale-while-revalidate=300')

    return {
      rows: res.leaderboard.map((r) => ({ name: label(r), xp: r.xp, reputation: r.reputation })),
      updatedAt: new Date().toISOString(),
    }
  },
  { name: 'bot-leaderboard', maxAge: 60, swr: true, getKey: () => 'top' },
)
