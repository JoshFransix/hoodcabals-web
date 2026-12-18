// XP rank presentation. Thresholds and XP amounts come from the bot (useCabalRules).

export interface RankLook {
  icon: string
  line: string
}

export interface Rank extends RankLook {
  id: string
  name: string
  min: number
}

export const RANK_LOOK: Record<string, RankLook> = {
  outsider: { icon: '/brand/rank-outsider.svg', line: 'Watching from the street.' },
  initiate: { icon: '/brand/rank-initiate.svg', line: 'You have been noticed.' },
  operative: { icon: '/brand/rank-operative.svg', line: 'Trusted with real work.' },
  enforcer: { icon: '/brand/rank-enforcer.svg', line: 'The network leans on you.' },
  mastermind: { icon: '/brand/rank-mastermind.svg', line: 'You run the room.' },
}

export const DEFAULT_RANK_LOOK: RankLook = { icon: '/brand/rank-outsider.svg', line: '' }

export interface EarnRow {
  what: string
  note?: string
  xp: string
  rep?: string
}
