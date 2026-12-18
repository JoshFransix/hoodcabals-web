// Bot tools for the Operations section. Mirrors hood-cabals-bot @ 6919212 (README, src/bot/*). Keep in sync.

export type Audience = 'Members' | 'Holders' | 'Inner Circle'

export interface Operation {
  title: string
  command: string
  audience: Audience
  icon: string
  text: string
}

export const OPERATIONS: Operation[] = [
  {
    title: 'Token scan',
    command: '/scan',
    audience: 'Members',
    icon: '/assets/icons/shield.svg',
    text: 'Any token, any chain. Honeypot, taxes, mint authority, top holders and LP lock in one risk verdict.',
  },
  {
    title: 'Cabal Intel',
    command: '/intel',
    audience: 'Holders',
    icon: '/brand/icon-intel.svg',
    text: 'Paste a token, NFT collection or wallet and get the read, with a Cabal Signal. Plus /trending.',
  },
  {
    title: 'Calls & alerts',
    command: '/alerts',
    audience: 'Inner Circle',
    icon: '/assets/icons/target.svg',
    text: 'Vetted calls from the feed and tracked wallets, in the Inner Circle room and your DMs, with market cap follow-ups.',
  },
  {
    title: 'Trade',
    command: '/wallet',
    audience: 'Members',
    icon: '/brand/icon-leaderboard.svg',
    text: 'One wallet for Solana, Robinhood Chain and other EVM chains, Tron, TON and Sui. Holders pay 0.5% fees, not 1.2%.',
  },
  {
    title: 'Auto-trade',
    command: '/auto',
    audience: 'Members',
    icon: '/assets/icons/hci.svg',
    text: 'Take-profit and stop-loss on every buy, snipes on tokens before they trade, buys at a market cap target.',
  },
  {
    title: 'Watchlists',
    command: '/watch',
    audience: 'Members',
    icon: '/brand/icon-dossier.svg',
    text: 'Follow wallets, tokens and NFT collections. A DM on every buy, sell, big move and cheap listing.',
  },
  {
    title: 'Mint',
    command: '/mint',
    audience: 'Members',
    icon: '/assets/icons/hood-mark.svg',
    text: 'Mint from OpenSea, Magic Eden, Zora, Manifold and more. Every mint is test-run before it is sent.',
  },
  {
    title: 'NFT buys',
    command: '/nftbuy',
    audience: 'Members',
    icon: '/brand/icon-shop.svg',
    text: 'Set a max price and the bot buys the cheapest listing under it, then lists it back at your markup.',
  },
]
