// Shape returned by /api/collection. Auto-imported in app/ and server/ (Nuxt 4 shared/).
export interface CollectionStats {
  name: string
  slug: string
  openseaUrl: string
  supply: number | null
  holders: number | null
  floor: { value: number | null; symbol: string; usd: number | null }
  volume: { value: number | null; symbol: string }
  sales: number | null
  chain: { id: string; label: string }
  contract: string | null
  /** when the server last fetched from OpenSea (ISO) */
  updatedAt: string
}
