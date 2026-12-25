// Shape of the bot's GET /api/auth/play (hood-cabals-bot src/web/play.ts), served by /api/me/play.
export interface PlayMission {
  id: number
  title: string
  description: string | null
  xp: number
  rep: number
  cadence: 'once' | 'daily' | 'weekly'
  holdersOnly: boolean
  needsApproval: boolean
  expiresAt: string | null
  done: boolean
}

export interface PlayShopItem {
  key: string
  label: string
  desc: string
  cost: number
  reward: 'badge' | 'title' | 'crate' | 'boost' | 'manual'
  left: number | null
  holdersOnly: boolean
  owned: boolean
  soldOut: boolean
}

export interface PlayState {
  access: boolean
  holder: boolean
  xp: number
  boostUntil: string | null
  checkin?: { can: boolean; streak: number; gain: number; nextAt: string | null }
  spin?: { nextCost: number | null; used: number; max: number }
  pendingSubmissions?: number
  builtin?: Record<'alpha' | 'report', { label: string; xp: number; rep: number }>
  missions?: PlayMission[]
  shop?: PlayShopItem[]
}

export interface SpinOutcome {
  prize: string
  label: string
  detail: string
  xp: number
  rep: number
  cost: number
  spinsLeft: number
  rankUp: string | null
}

export interface Purchase {
  purchaseId: number
  label: string
  note: string
  followUp: null | { kind: 'title' } | { kind: 'answer'; question: string }
  titleMax: number
}
