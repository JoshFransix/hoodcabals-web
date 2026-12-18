// NFT tiers — mirrors hood-cabals-bot src/tiers.ts. Real data, not a preview.
// Rooms are cumulative: a tier unlocks its own room and every room below it.

export type RoomId = 'hood' | 'cabal' | 'inner'

export interface Tier {
  id: 'hood' | 'cabal' | 'inner' | 'cult'
  name: string
  min: number
  badge: string
  rooms: RoomId[]
  perks: string[]
  tag?: string
}

export const ROOMS: { id: RoomId; name: string; short: string }[] = [
  { id: 'hood', name: 'Hood', short: 'Hood' },
  { id: 'cabal', name: 'Cabal', short: 'Cabal' },
  { id: 'inner', name: 'Inner Circle', short: 'Inner' },
]

export const TIERS: Tier[] = [
  {
    id: 'hood',
    name: 'Hood',
    min: 1,
    badge: '/brand/tier-hood.svg',
    rooms: ['hood'],
    perks: ['Entry to the Hood room', '10 access codes a month to share'],
  },
  {
    id: 'cabal',
    name: 'Cabal',
    min: 5,
    badge: '/brand/tier-cabal.svg',
    rooms: ['hood', 'cabal'],
    perks: ['Hood + Cabal rooms', '15 access codes a month'],
  },
  {
    id: 'inner',
    name: 'Inner Circle',
    min: 10,
    badge: '/brand/tier-inner.svg',
    rooms: ['hood', 'cabal', 'inner'],
    perks: ['Every room', 'Live call alerts in the room', 'Call DMs & auto-buy', '20 access codes a month'],
  },
  {
    id: 'cult',
    name: 'Cult',
    min: 20,
    badge: '/brand/tier-cult.svg',
    rooms: ['hood', 'cabal', 'inner'],
    perks: ['Everything in Inner Circle', 'The CULT tag', '25 access codes a month'],
    tag: 'CULT',
  },
]

/** Every holder, any tier. */
export const HOLDER_PERKS = [
  { title: '/intel', text: 'Cabal Intel on any token, NFT collection or wallet.', icon: '/brand/icon-intel.svg' },
  { title: '/trending', text: 'Trending tokens and Robinhood NFTs.', icon: '/brand/icon-leaderboard.svg' },
  { title: 'More /scan', text: '10 token scans a minute instead of 3.', icon: '/assets/icons/target.svg' },
  { title: 'Holder perks', text: 'The Cabal Spin, holder-only raffles and gift boxes, and 2× daily check-in XP.', icon: '/brand/icon-spin.svg' },
]
