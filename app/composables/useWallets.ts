export interface Eip1193Provider {
  request(args: { method: string; params?: unknown[] }): Promise<unknown>
  on?(event: string, handler: (...args: unknown[]) => void): void
  removeListener?(event: string, handler: (...args: unknown[]) => void): void
}

export interface AnnouncedWallet {
  info: { uuid: string; name: string; icon?: string }
  provider: Eip1193Provider
}

// EIP-6963: every installed wallet announces itself, so the user picks one instead of whichever
// extension grabbed window.ethereum.
export function useWallets() {
  const wallets = shallowRef<AnnouncedWallet[]>([])

  function onAnnounce(e: Event) {
    const { info, provider } = (e as CustomEvent<AnnouncedWallet>).detail ?? {}
    if (info && provider && !wallets.value.some((w) => w.info.uuid === info.uuid)) wallets.value = [...wallets.value, { info, provider }]
  }

  onMounted(() => {
    window.addEventListener('eip6963:announceProvider', onAnnounce)
    window.dispatchEvent(new Event('eip6963:requestProvider'))
  })
  onBeforeUnmount(() => window.removeEventListener('eip6963:announceProvider', onAnnounce))

  /** The only wallet there is, or null when the user has to choose (or has none). */
  function single(): Eip1193Provider | null {
    if (wallets.value.length > 1) return null
    return wallets.value[0]?.provider ?? (window as unknown as { ethereum?: Eip1193Provider }).ethereum ?? null
  }

  return { wallets, single }
}

export const walletIcon = (icon?: string) => (icon && /^(data:image\/|https:\/\/)/.test(icon) ? icon : null)
