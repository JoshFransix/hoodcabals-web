// Amounts are strings in base units: USDC has 6 decimals, XP has none.
export interface PublicPool {
  id: number
  collection: string
  contract: string
  reward: 'xp' | 'usdc'
  decimals: number
  total: string
  distributed: string
  perDay: string
  durationDays: number
  startAt: string | null
  endAt: string | null
  partner: boolean
  stakers: number
}

export interface MyPoolStanding {
  id: number
  joined: boolean
  weight: number
  earned: string
  stakers: number
}

export interface MyPools {
  pools: MyPoolStanding[]
  hasBotWallet: boolean
  linked: boolean
}
