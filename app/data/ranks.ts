// XP ranks + how XP is earned — mirrors hood-cabals-bot @ 6919212
// (src/xp/ranks.ts, src/xp/service.ts, src/xp/missions.ts, src/referrals/service.ts, src/xp/spin.ts).
// Real rules, not preview data. Keep in sync with the bot.

export interface Rank {
  id: 'outsider' | 'initiate' | 'operative' | 'enforcer' | 'mastermind'
  name: string
  min: number
  icon: string
  line: string
}

export const RANKS: Rank[] = [
  { id: 'outsider', name: 'Outsider', min: 0, icon: '/brand/rank-outsider.svg', line: 'Watching from the street.' },
  { id: 'initiate', name: 'Initiate', min: 1000, icon: '/brand/rank-initiate.svg', line: 'You have been noticed.' },
  { id: 'operative', name: 'Operative', min: 5000, icon: '/brand/rank-operative.svg', line: 'Trusted with real work.' },
  { id: 'enforcer', name: 'Enforcer', min: 15000, icon: '/brand/rank-enforcer.svg', line: 'The network leans on you.' },
  { id: 'mastermind', name: 'Mastermind', min: 40000, icon: '/brand/rank-mastermind.svg', line: 'You run the room.' },
]

/** Index of the rank an XP total sits in (same rule as the bot's rankFor). */
export function rankIndex(xp: number): number {
  let i = 0
  RANKS.forEach((r, n) => { if (xp >= r.min) i = n })
  return i
}

export interface EarnRow {
  what: string
  note?: string
  xp: string
  rep?: string
}

/** Every member: holders, and anyone let in with an access code. */
export const EARN_EVERYONE: EarnRow[] = [
  { what: 'Daily check-in', note: 'Once per UTC day. Holders earn 2× (50 XP).', xp: '+25' },
  { what: 'Share quality alpha', note: 'Reviewed by the team.', xp: '+100', rep: '+50' },
  { what: 'Report suspicious activity', note: 'Reviewed by the team.', xp: '+50', rep: '+25' },
  { what: 'Team missions', note: 'Posted by admins: one-off, daily or weekly.', xp: 'Varies' },
  { what: 'Refer a new member', note: 'Per genuine new member.', xp: '+100' },
  { what: 'Gift boxes', note: 'When the team drops one. Some are holders-only.', xp: 'Varies' },
]

/** Holders only. */
export const EARN_HOLDERS: EarnRow[] = [
  { what: 'Verify a holding wallet', note: 'Once, when you /link.', xp: '+100' },
  { what: 'Holding milestones', note: 'One-time: +250 at 2+ NFTs, +1,000 at 5+, +3,000 at 10+.', xp: 'Up to 3,000' },
  { what: 'New NFT high', note: 'Each time your count beats your previous best.', xp: '+250' },
  { what: 'Cabal Spin', note: '1 free spin a day. Jackpot is 10,000 XP.', xp: 'Up to 10,000' },
]

/** Holding-streak ladder [days, xp]; holders only. The 7-day step also pays +10 reputation. */
export const STREAK_LADDER: [number, number][] = [
  [7, 100],
  [14, 200],
  [30, 500],
  [60, 1000],
  [90, 2000],
  [180, 5000],
]
