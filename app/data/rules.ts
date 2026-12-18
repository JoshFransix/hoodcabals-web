// Turns the bot's config into what the sections render. Presentation (badges, icons, lines) stays in tiers.ts / ranks.ts.
import { DEFAULT_RANK_LOOK, RANK_LOOK, type EarnRow, type Rank } from './ranks'
import { DEFAULT_TIER_LOOK, TIER_LOOK, type Tier } from './tiers'

const SHOP_LOOK: Record<string, { icon: string; sub: string }> = {
  badge: { icon: '/assets/icons/shield.svg', sub: 'Permanent CLASSIFIED badge' },
  role: { icon: '/assets/icons/crown.svg', sub: 'Your own dossier title' },
  crate: { icon: '/assets/icons/hci.svg', sub: '1K to 10K XP, pure chance' },
}

const sentence = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)
const cleanLabel = (s: string) => s.replace(/^[^\p{L}\p{N}+]+/u, '').trim()

export type MissionKind = 'daily' | 'review' | 'holder'

export interface Mission {
  title: string
  desc: string
  xp: number
  rep?: number
  action: string
  kind: MissionKind
  icon: string
}

export interface CabalRules {
  tiers: Tier[]
  ranks: Rank[]
  rankIndex: (xp: number) => number
  earnEveryone: EarnRow[]
  earnHolders: EarnRow[]
  streakLadder: { days: number; xp: number }[]
  spinPrizes: { label: string; odds: number }[]
  spinRules: string
  shop: { key: string; name: string; sub: string; cost: number; icon: string }[]
  giftMystery: { label: string; weight: number }[]
  missions: Mission[]
}

export function buildRules(cfg: CabalConfig): CabalRules {
  const { xp, spin } = cfg

  const tiers: Tier[] = cfg.tiers.map((t) => {
    const look = TIER_LOOK[t.id] ?? DEFAULT_TIER_LOOK
    return { ...look, id: t.id, name: t.name, min: t.minNfts, perks: [...look.perks, `${t.accessCodes} access codes a month to share`] }
  })

  const ranks: Rank[] = cfg.ranks.map((r) => ({ ...(RANK_LOOK[r.id] ?? DEFAULT_RANK_LOOK), id: r.id, name: r.name, min: r.min }))
  const rankIndex = (n: number) => {
    let i = 0
    ranks.forEach((r, k) => {
      if (n >= r.min) i = k
    })
    return i
  }

  const holderCheckin = xp.checkin * xp.checkinHolderMultiplier
  const milestones = xp.ownMilestones.map((m) => `+${formatInt(m.xp)} at ${m.nfts}+`).join(', ')
  const topMilestone = Math.max(0, ...xp.ownMilestones.map((m) => m.xp))
  const jackpot = spin.prizes.find((p) => p.key === 'jackpot')?.xp

  const earnEveryone: EarnRow[] = [
    { what: 'Daily check-in', note: `Once per UTC day. Holders earn ${xp.checkinHolderMultiplier}× (${holderCheckin} XP).`, xp: `+${xp.checkin}` },
    { what: 'Share quality alpha', note: 'Reviewed by the team.', xp: `+${xp.alpha.xp}`, rep: `+${xp.alpha.rep}` },
    { what: 'Report suspicious activity', note: 'Reviewed by the team.', xp: `+${xp.report.xp}`, rep: `+${xp.report.rep}` },
    { what: 'Team missions', note: 'Posted by admins: one-off, daily or weekly.', xp: 'Varies' },
    { what: 'Refer a new member', note: 'Per genuine new member.', xp: `+${xp.referral}` },
    { what: 'Gift boxes', note: 'When the team drops one. Some are holders-only.', xp: 'Varies' },
  ]
  const earnHolders: EarnRow[] = [
    { what: 'Verify a holding wallet', note: 'Once, when you /link.', xp: `+${xp.verify}` },
    { what: 'Holding milestones', note: `One-time: ${milestones} NFTs.`, xp: `Up to ${formatInt(topMilestone)}` },
    { what: 'New NFT high', note: 'Each time your count beats your previous best.', xp: `+${xp.newHigh}` },
    {
      what: 'Cabal Spin',
      note: jackpot ? `1 free spin a day. Jackpot is ${formatInt(jackpot)} XP.` : '1 free spin a day.',
      xp: jackpot ? `Up to ${formatInt(jackpot)}` : 'Varies',
    },
  ]

  const freeSpins = spin.costs.filter((c) => c === 0).length
  const paid = spin.costs.filter((c) => c > 0).map(formatInt)
  const spinRules = [
    'Holders only.',
    `${freeSpins} free spin${freeSpins === 1 ? '' : 's'} a day${paid.length ? `, then ${paid.join(' and ')} XP` : ''}.`,
    `${spin.costs.length} spins a day max.`,
  ].join(' ')

  const totalWeight = spin.prizes.reduce((s, p) => s + p.weight, 0) || 1
  const spinPrizes = spin.prizes
    .map((p) => ({
      label: p.key === 'jackpot' && p.xp ? `Cabal jackpot · ${formatInt(p.xp)} XP` : cleanLabel(p.label),
      odds: Math.round((p.weight / totalWeight) * 1000) / 10,
    }))
    .sort((a, b) => b.odds - a.odds)

  const shop = cfg.shop.map((i) => ({
    key: i.key,
    name: i.label,
    sub: SHOP_LOOK[i.key]?.sub ?? i.desc,
    cost: i.cost,
    icon: SHOP_LOOK[i.key]?.icon ?? '/brand/icon-shop.svg',
  }))

  const giftMystery = cfg.giftMystery.map((m) => ({ label: sentence(m.label.replace(/^an? /i, '')), weight: m.weight }))

  const firstStreak = xp.streakLadder[0]
  const missions: Mission[] = [
    { title: 'Daily check-in', desc: `Claim once a day. Holders earn ${xp.checkinHolderMultiplier}×.`, xp: xp.checkin, action: 'Claim', kind: 'daily', icon: '/brand/icon-missions.svg' },
    { title: 'Share quality alpha', desc: 'Reviewed by the team before it pays.', xp: xp.alpha.xp, rep: xp.alpha.rep, action: 'Submit', kind: 'review', icon: '/brand/icon-intel.svg' },
    { title: 'Report suspicious activity', desc: 'Help keep the community safe. Reviewed.', xp: xp.report.xp, rep: xp.report.rep, action: 'Report', kind: 'review', icon: '/assets/icons/shield.svg' },
  ]
  if (firstStreak) {
    missions.push({
      title: `${firstStreak.days}-day holding streak`,
      desc: `Keep a Hood Cabal in your wallet for ${firstStreak.days} days.`,
      xp: firstStreak.xp,
      action: 'Link',
      kind: 'holder',
      icon: '/assets/icons/hood-mark.svg',
    })
  }

  return { tiers, ranks, rankIndex, earnEveryone, earnHolders, streakLadder: xp.streakLadder, spinPrizes, spinRules, shop, giftMystery, missions }
}
