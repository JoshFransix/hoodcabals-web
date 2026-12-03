// Lore copy: a classified case file. DRAFT, written for the site (not from the bot), so edit freely.
// Each paragraph is a list of pieces; `r: true` pieces are redacted until hovered, focused or tapped.

export type LorePiece = { t: string; r?: boolean }

export const LORE_META: [string, string][] = [
  ['File', 'HC-000'],
  ['Subject', 'The Hood Cabals'],
  ['Status', 'Active'],
  ['Clearance', 'Holders'],
  ['Chain', 'Robinhood'],
]

export const LORE: LorePiece[][] = [
  [
    { t: 'They told you the market was fair. That everyone sees the same chart at the same time. ' },
    { t: 'It never was.', r: true },
  ],
  [
    { t: 'Somewhere between the wallets and the whispers, a network formed. No office. No faces. Just a Telegram line, a wallet on Robinhood Chain, and people who ' },
    { t: 'move before the crowd', r: true },
    { t: '.' },
  ],
  [
    { t: 'We call it the Hood. Inside it are the cabals: rooms that open the more you hold. What gets said in them ' },
    { t: 'stays in them', r: true },
    { t: '.' },
  ],
  [
    { t: 'Every agent starts as an Outsider. Nobody is handed a rank. You earn it, one signal at a time.' },
  ],
  [
    { t: 'This file is incomplete. The rest is ' },
    { t: 'for members only', r: true },
    { t: '.' },
  ],
]
