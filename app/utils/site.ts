// Site-wide constants. Auto-imported by Nuxt (app/utils).

export const LINKS = {
  telegram: 'https://t.me/HoodCabalsBot',
  x: 'https://x.com/Hoodcabals',
  opensea: 'https://opensea.io/collection/robinhood-cabals',
} as const

export const COLLECTION = {
  contract: '0x32303e62bb2f0ab0db2ca36d4a93307dd23bbd3a',
  chain: 'Robinhood Chain',
} as const

export type NavIconName = 'home' | 'dossier' | 'missions' | 'intel' | 'spin' | 'leaderboard' | 'shop' | 'stake'

export interface NavLink {
  label: string
  to: string
  icon: NavIconName
  /** true = page not built yet; rendered as "Coming soon" instead of a link */
  soon?: boolean
}

// Flip `soon` to false (or delete it) as each page ships.
export const NAV_LINKS: NavLink[] = [
  { label: 'Home', to: '/', icon: 'home' },
  { label: 'Dossier', to: '/dossier', icon: 'dossier' },
  { label: 'Missions', to: '/missions', icon: 'missions', soon: true },
  { label: 'HCI', to: '/hci', icon: 'intel', soon: true },
  { label: 'Spin', to: '/spin', icon: 'spin', soon: true },
  { label: 'Leaderboard', to: '/leaderboard', icon: 'leaderboard' },
  { label: 'Stake', to: '/stake', icon: 'stake' },
  { label: 'Shop', to: '/shop', icon: 'shop', soon: true },
]
