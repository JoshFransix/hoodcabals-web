// SAMPLE DATA for the landing-page previews. Not real users, odds or prices.
// When the bot API is ready, the Dossier / Missions / Spin / Leaderboard / Shop pages
// fetch the real thing; these stay only as illustrations on the home page.

export const previewDossier = {
  handle: 'agent_0x7f',
  name: 'Agent 0x7F',
  motto: 'Silent. Focused. Active.',
  rank: { name: 'Operative', icon: '/brand/rank-operative.svg' },
  tier: { name: 'Hood', icon: '/brand/tier-hood.svg' },
  xp: 8420,
  xpNext: 15000,
  reputation: 742,
  reliability: 0.94,
  counters: [
    { label: 'Alpha approved', value: 14, icon: '/brand/icon-intel.svg' },
    { label: 'Reports verified', value: 31, icon: '/assets/icons/shield.svg' },
    { label: 'Day streak', value: 18, icon: '/assets/icons/target.svg' },
  ],
  activity: [
    { delta: '+50 XP', what: 'Daily check-in', when: '2m ago' },
    { delta: '+25 Rep', what: 'Report approved', when: '12m ago' },
    { delta: '+100 XP', what: 'Mission completed', when: '1h ago' },
  ],
}

export type MissionKind = 'daily' | 'weekly' | 'special' | 'holder'
export const previewMissions: { title: string; desc: string; xp: number; action: string; kind: MissionKind; icon: string }[] = [
  { title: 'Daily check-in', desc: 'Come back and claim your daily reward.', xp: 25, action: 'Claim', kind: 'daily', icon: '/brand/icon-missions.svg' },
  { title: 'Share a quality alpha', desc: 'Submit a valuable alpha or insight.', xp: 100, action: 'Submit', kind: 'weekly', icon: '/brand/icon-intel.svg' },
  { title: 'Report suspicious activity', desc: 'Help keep the community safe.', xp: 50, action: 'Report', kind: 'special', icon: '/assets/icons/shield.svg' },
  { title: 'Hold through the week', desc: 'Keep a Hood Cabal in your wallet for 7 days.', xp: 250, action: 'Verify', kind: 'holder', icon: '/assets/icons/hood-mark.svg' },
]

// wheel segments (clockwise from the top) + the prize table
export const previewWheel = ['+1K XP', '★ REP', '2× XP', '+250', 'CRATE', '+500', 'BADGE', 'JACKPOT']
export const previewPrizes = [
  { prize: '+250 XP', odds: 30 },
  { prize: '+500 XP', odds: 20 },
  { prize: '+1,000 XP', odds: 12 },
  { prize: '2× XP boost (1h)', odds: 8 },
  { prize: '+5 Reputation', odds: 8 },
  { prize: '+2,500 XP', odds: 7 },
  { prize: 'Mystery badge', odds: 5 },
  { prize: 'Exclusive role', odds: 4 },
  { prize: 'Alpha intel ticket', odds: 3 },
  { prize: 'Mystery crate', odds: 2 },
  { prize: 'Cabal jackpot', odds: 1 },
]

export const previewLeaderboard = {
  xp: [
    { name: 'CabalKing', value: 56420 },
    { name: 'HCI_Ghost', value: 52780 },
    { name: 'Agent_0x7F', value: 49210 },
    { name: 'DarkProtocol', value: 45990 },
    { name: 'AlphaTheory', value: 42770 },
  ],
  reputation: [
    { name: 'HCI_Ghost', value: 1940 },
    { name: 'DarkProtocol', value: 1720 },
    { name: 'CabalKing', value: 1655 },
    { name: 'NightDesk', value: 1410 },
    { name: 'Agent_0x7F', value: 1288 },
  ],
  streak: [
    { name: 'AlphaTheory', value: 64 },
    { name: 'CabalKing', value: 51 },
    { name: 'NightDesk', value: 47 },
    { name: 'HCI_Ghost', value: 39 },
    { name: 'Agent_0x7F', value: 18 },
  ],
}

export const previewShop = [
  { name: 'Dossier badge', sub: 'Exclusive', cost: 2000, icon: '/assets/icons/shield.svg' },
  { name: 'Custom role', sub: 'Title', cost: 5000, icon: '/assets/icons/crown.svg' },
  { name: 'Mystery crate', sub: '???', cost: 10000, icon: '/assets/icons/hci.svg' },
]
