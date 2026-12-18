// Top members by XP, proxied from the bot's public API (runtimeConfig.botApiUrl, set via NUXT_BOT_API_URL).
// Telegram ids stay on the server: members without a username show as "Agent" plus the last 4 digits.

interface BotRow {
  telegramId: number
  username: string | null
  xp: number
  reputation: number
}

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
      rows: res.leaderboard.map((r) => ({
        name: r.username ? `@${r.username}` : `Agent ${String(r.telegramId).slice(-4)}`,
        xp: r.xp,
        reputation: r.reputation,
      })),
      updatedAt: new Date().toISOString(),
    }
  },
  { name: 'bot-leaderboard', maxAge: 60, swr: true, getKey: () => 'top' },
)
