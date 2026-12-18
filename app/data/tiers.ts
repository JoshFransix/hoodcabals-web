// NFT tier presentation. Thresholds and access-code quotas come from the bot (useCabalRules).
// Rooms are cumulative: a tier unlocks its own room and every room below it.

export type RoomId = 'hood' | 'cabal' | 'inner'

export interface TierLook {
  badge: string
  rooms: RoomId[]
  perks: string[]
  tag?: string
}

export interface Tier extends TierLook {
  id: string
  name: string
  min: number
}

export const ROOMS: { id: RoomId; name: string; short: string }[] = [
  { id: 'hood', name: 'Hood', short: 'Hood' },
  { id: 'cabal', name: 'Cabal', short: 'Cabal' },
  { id: 'inner', name: 'Inner Circle', short: 'Inner' },
]

export const TIER_LOOK: Record<string, TierLook> = {
  hood: { badge: '/brand/tier-hood.svg', rooms: ['hood'], perks: ['Entry to the Hood room'] },
  cabal: { badge: '/brand/tier-cabal.svg', rooms: ['hood', 'cabal'], perks: ['Hood + Cabal rooms'] },
  inner: {
    badge: '/brand/tier-inner.svg',
    rooms: ['hood', 'cabal', 'inner'],
    perks: ['Every room', 'Live call alerts in the room', 'Call DMs & auto-buy'],
  },
  cult: { badge: '/brand/tier-cult.svg', rooms: ['hood', 'cabal', 'inner'], perks: ['Everything in Inner Circle', 'The CULT tag'], tag: 'CULT' },
}

export const DEFAULT_TIER_LOOK: TierLook = { badge: '/brand/tier-hood.svg', rooms: ['hood'], perks: [] }

/** Every holder, any tier. */
export const HOLDER_PERKS = [
  { title: '/intel', text: 'Cabal Intel on any token, NFT collection or wallet.', icon: '/brand/icon-intel.svg' },
  { title: '/trending', text: 'Trending tokens and Robinhood NFTs.', icon: '/brand/icon-leaderboard.svg' },
  { title: 'More /scan', text: '10 token scans a minute instead of 3.', icon: '/assets/icons/target.svg' },
  { title: 'Holder perks', text: 'The Cabal Spin, holder-only raffles and gift boxes, and 2× daily check-in XP.', icon: '/brand/icon-spin.svg' },
]
