// SAMPLE DATA for the landing-page previews. Users and their numbers are made up.
// Rules, XP amounts, odds and prices mirror the bot (hood-cabals-bot @ 6919212:
// src/xp/service.ts, missions.ts, spin.ts, raffles.ts, giftbox.ts) — keep them in sync.
// The real Dossier / Leaderboard pages will read the bot's /api/public endpoints instead.

export const previewDossier = {
  handle: 'agent_0x7f',
  name: 'Agent 0x7F',
  motto: 'Silent. Focused. Active.',
  rank: { name: 'Operative', icon: '/brand/rank-operative.svg' },
  tier: { name: 'Hood', icon: '/brand/tier-hood.svg' },
  xp: 8420,
  xpNext: 15000, // Enforcer
  reputation: 742,
  reliability: 0.94,
  counters: [
    { label: 'Alpha approved', value: 14, icon: '/brand/icon-intel.svg' },
    { label: 'Reports verified', value: 31, icon: '/assets/icons/shield.svg' },
    { label: 'Day streak', value: 18, icon: '/assets/icons/target.svg' },
  ],
  activity: [
    { delta: '+50 XP', what: 'Daily check-in (holder 2×)', when: '2m ago' },
    { delta: '+25 Rep', what: 'Report approved', when: '12m ago' },
    { delta: '+100 XP', what: '7-day holding streak', when: '1h ago' },
  ],
}

export type MissionKind = 'daily' | 'review' | 'holder'
export const previewMissions: { title: string; desc: string; xp: number; rep?: number; action: string; kind: MissionKind; icon: string }[] = [
  { title: 'Daily check-in', desc: 'Claim once a day. Holders earn 2×.', xp: 25, action: 'Claim', kind: 'daily', icon: '/brand/icon-missions.svg' },
  { title: 'Share quality alpha', desc: 'Reviewed by the team before it pays.', xp: 100, rep: 50, action: 'Submit', kind: 'review', icon: '/brand/icon-intel.svg' },
  { title: 'Report suspicious activity', desc: 'Help keep the community safe. Reviewed.', xp: 50, rep: 25, action: 'Report', kind: 'review', icon: '/assets/icons/shield.svg' },
  { title: '7-day holding streak', desc: 'Keep a Hood Cabal in your wallet for 7 days.', xp: 100, action: 'Link', kind: 'holder', icon: '/assets/icons/hood-mark.svg' },
]

// wheel segments (clockwise from the top) + the prize table (weights from the bot)
export const previewWheel = ['+1K XP', '★ REP', '2× XP', '+250', 'CRATE', '+500', 'BADGE', 'JACKPOT']
export const previewPrizes = [
  { prize: '+250 XP', odds: 30 },
  { prize: '+500 XP', odds: 20 },
  { prize: '+1,000 XP', odds: 12 },
  { prize: '2× XP boost (1h)', odds: 8 },
  { prize: '+5 Reputation', odds: 8 },
  { prize: '+2,500 XP', odds: 7 },
  { prize: 'Mystery Dossier badge', odds: 5 },
  { prize: 'Exclusive role', odds: 4 },
  { prize: 'Alpha Intel ticket', odds: 3 },
  { prize: 'Mystery crate', odds: 2 },
  { prize: 'Cabal jackpot · 10,000 XP', odds: 1 },
]
export const spinRules = 'Holders only. 1 free spin a day, then 2,500 and 5,000 XP. 3 spins a day max.'

export const previewLeaderboard = {
  xp: [
    { name: 'CabalKing', value: 56420 },
    { name: 'HCI_Ghost', value: 52780 },
    { name: 'GhostWire', value: 49210 },
    { name: 'DarkProtocol', value: 45990 },
    { name: 'AlphaTheory', value: 42770 },
  ],
  reputation: [
    { name: 'HCI_Ghost', value: 1940 },
    { name: 'DarkProtocol', value: 1720 },
    { name: 'CabalKing', value: 1655 },
    { name: 'NightDesk', value: 1410 },
    { name: 'GhostWire', value: 1288 },
  ],
  streak: [
    { name: 'AlphaTheory', value: 64 },
    { name: 'CabalKing', value: 51 },
    { name: 'NightDesk', value: 47 },
    { name: 'HCI_Ghost', value: 39 },
    { name: 'GhostWire', value: 18 },
  ],
}

export const previewShop = [
  { name: 'Dossier badge', sub: 'Permanent CLASSIFIED badge', cost: 2000, icon: '/assets/icons/shield.svg' },
  { name: 'Custom role', sub: 'Your own dossier title', cost: 5000, icon: '/assets/icons/crown.svg' },
  { name: 'Mystery crate', sub: '1K to 10K XP, pure chance', cost: 10000, icon: '/assets/icons/hci.svg' },
]

// Raffle: admin-posted off-chain prize, XP per ticket, weighted draw, one winner.
export const previewRaffle = {
  prize: 'Whitelist spot',
  detail: 'Partner mint on Robinhood Chain',
  ticketXp: 250,
  maxTickets: 20, // per member (admins may set a cap)
  entrants: 86,
  tickets: 412,
  closes: '2d 14h',
  holdersOnly: true,
}

// Gift box: open once; a fixed XP amount or a mystery pull. Mystery weights from the bot.
export const giftMystery = [
  { label: '+250 XP', weight: 48 },
  { label: '+500 XP', weight: 26 },
  { label: '+1,000 XP', weight: 14 },
  { label: '2× XP boost (1h)', weight: 6 },
  { label: 'Mystery badge', weight: 4 },
  { label: '+2,500 XP', weight: 2 },
]
export const previewGiftBox = {
  label: 'Launch week drop',
  claimed: 128,
  claimLimit: 500,
  expires: '23h',
  holdersOnly: true,
}

// Soft staking pool: a fixed reward split daily by how many NFTs each staker holds (bot src/staking/service.ts).
export const previewStakePool = {
  collection: 'Hood Cabals',
  reward: 'XP',
  total: 60000,
  days: 30,
  daysLeft: 18,
  stakers: 142,
  heldByStakers: 610,
}
