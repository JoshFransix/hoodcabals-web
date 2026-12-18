// SAMPLE DATA for the landing-page previews. Users and their numbers are made up.
// Prize odds, spin costs, shop items and gift weights are not here: they come live from the bot (useCabalRules).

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

// wheel segments, clockwise from the top (decorative)
export const previewWheel = ['+1K XP', '★ REP', '2× XP', '+250', 'CRATE', '+500', 'BADGE', 'JACKPOT']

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

// Gift box: open once; a fixed XP amount or a mystery pull.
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
