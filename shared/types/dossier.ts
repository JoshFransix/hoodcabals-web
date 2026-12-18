// Shape returned by /api/dossier/:name. Mirrors the bot's public dossier minus the Telegram id.
export interface PublicDossier {
  username: string | null
  rank: { id: string; name: string; min: number }
  title: string | null
  badges: string[]
  boost: boolean
  alphaTickets: number
  xp: number
  next: { name: string; remaining: number } | null
  /** 0..1 through the current rank */
  progress: number
  reputation: number
  streakDays: number
  checkinStreak: number
  alphaApproved: number
  reportsVerified: number
  /** percent, null until the member has a reviewed submission */
  reliability: number | null
  tier: string | null
  nftCount: number
}
