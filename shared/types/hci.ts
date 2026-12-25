// Shapes of the bot's HCI endpoints (hood-cabals-bot src/web/intel.ts).
export interface RecordAlert {
  symbol: string
  chain: string
  address: string
  marketCap: number
  peak: number | null
  day: number | null
  at: string
}

export interface CallerRow {
  caller: string
  tier: string | null
  calls: number
  hits: number
  median: number
  best: { symbol: string; peak: number }
}

export type CallerPeriod = '7d' | '30d' | 'all'

export interface HciPublic {
  record: { days: number; total: number; hits: number; medianPeak: number; alerts: RecordAlert[] }
  callers: Record<CallerPeriod, CallerRow[]>
}

export interface IntelSignal {
  label: 'WATCH' | 'NEUTRAL' | 'CAUTION'
  why: string
}

export interface TokenIntel {
  chain: string
  address: string
  name: string | null
  symbol: string | null
  priceUsd: number | null
  marketCapUsd: number | null
  liquidityUsd: number | null
  volume24hUsd: number | null
  change1hPct: number | null
  change24hPct: number | null
  buys1h: number | null
  sells1h: number | null
  pairCreatedAt: string | null
  url: string | null
  socials: { label: string; url: string }[]
  holders: number | null
  top10Pct: number | null
  lpLockedPct: number | null
  honeypot: boolean | null
  buyTaxPct: number | null
  sellTaxPct: number | null
  risk: { level: 'LOW' | 'MEDIUM' | 'HIGH' | 'UNKNOWN'; reasons: string[] }
}

export interface CollectionIntel {
  slug: string
  name: string
  chain: string
  url: string
  floor: number | null
  symbol: string
  supply: number | null
  owners: number | null
  volume24h: number
  sales24h: number
  volumeDailyAvg7d: number
  totalVolume: number
  createdDate: string | null
}

export interface WalletIntel {
  address: string
  family: 'evm' | 'solana'
  balances: string[]
  nfts: { collection: string; count: number }[]
  nftTotal: number
  hoodCabals: number | null
  tokenCount: number | null
}

export type IntelResult =
  | { kind: 'token'; token: TokenIntel; signal: IntelSignal }
  | { kind: 'collection'; collection: CollectionIntel; signal: IntelSignal }
  | { kind: 'wallet'; wallet: WalletIntel }

export interface Trending {
  networks: { id: string; name: string }[]
  network: string
  tokens: {
    symbol: string
    name: string
    address: string
    priceUsd: number | null
    marketCapUsd: number | null
    liquidityUsd: number | null
    volume24hUsd: number | null
    change24hPct: number | null
    ageHours: number | null
  }[]
  collections: { slug: string; name: string; url: string; floor: number | null; symbol: string; volume24h: number; sales24h: number; owners: number | null; supply: number | null }[]
}
