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

export interface PoolApplicationInput {
  collectionName: string
  collectionContract: string
  totalUsdc: number
  durationDays: number
  link: string
  contact: string
  notes: string
}

export interface MyApplication {
  id: number
  collection: string
  contract: string
  total: string
  fee: string
  durationDays: number
  status: 'pending' | 'approved' | 'rejected' | 'withdrawn'
  reviewNote: string | null
  createdAt: string
  pool: null | {
    id: number
    status: 'draft' | 'active' | 'ended' | 'cancelled'
    endAt: string | null
    funding: null | { address: string; usdcNeeded: string; usdc: string; solNeeded: string; sol: string; enough: boolean }
  }
}
