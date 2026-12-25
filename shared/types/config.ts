// Shape of the bot's GET /api/public/config (hood-cabals-bot src/web/public-config.ts), served by /api/config.
export interface CabalConfig {
  version: 1
  tiers: { id: string; name: string; minNfts: number; accessCodes: number }[]
  ranks: { id: string; name: string; min: number }[]
  xp: {
    checkin: number
    checkinHolderMultiplier: number
    verify: number
    newHigh: number
    referral: number
    alpha: { xp: number; rep: number }
    report: { xp: number; rep: number }
    ownMilestones: { nfts: number; xp: number }[]
    streakLadder: { days: number; xp: number }[]
  }
  spin: {
    costs: number[]
    prizes: { key: string; label: string; weight: number; xp: number | null }[]
  }
  shop: { key: string; label: string; cost: number; desc: string }[]
  giftMystery: { label: string; weight: number }[]
  access: { grantDays: number }
  /** Missing from bot builds before hard staking */
  staking?: { contract: string | null; chainId: number; dailyXpPerNft: number; poolWeight: number }
  pools?: { partnerFeeBps: number; partnerFeeCapUsdc: number; payoutChain: string; payoutToken: string; applyMinUsdc?: number; applyMaxDays?: number }
}
