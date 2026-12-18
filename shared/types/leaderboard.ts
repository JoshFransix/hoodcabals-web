// Shape returned by /api/leaderboard. Auto-imported in app/ and server/ (Nuxt 4 shared/).
export interface LeaderboardRow {
  name: string
  xp: number
  reputation: number
}

export interface Leaderboard {
  rows: LeaderboardRow[]
  updatedAt: string
}
