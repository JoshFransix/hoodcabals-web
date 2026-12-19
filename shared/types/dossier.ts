// What anyone can see at /api/dossier/:name. Holdings and inventory are left out.
export interface PublicDossier {
  username: string | null
  rank: { id: string; name: string; min: number }
  title: string | null
  badges: string[]
  xp: number
  next: { name: string; remaining: number } | null
  /** 0..1 through the current rank */
  progress: number
  reputation: number
  streakDays: number
  checkinStreak: number
  alphaApproved: number
  reportsVerified: number
  /** percent, null until the member has a reviewed submission */
  reliability: number | null
  tier: string | null
}

// The owner's own file, only ever sent to the signed-in member.
export interface PrivateDossier extends PublicDossier {
  boost: boolean
  /** Of nftCount, how many are locked in the staking contract */
  stakedCount?: number
  alphaTickets: number
  nftCount: number
}

export interface Me {
  username: string | null
  /** shortened, e.g. 0x1234...abcd */
  wallet: string | null
  walletAddress?: string | null
  dossier: PrivateDossier
  botUsername: string
}

export interface WalletChallenge {
  nonce: string
  message: string
}

export interface WalletLinked {
  tier: string | null
  nftCount: number
  wallet: string | null
}
