<script setup lang="ts">
interface Provider {
  request(args: { method: string; params?: unknown[] }): Promise<unknown>
}
interface Announced {
  info: { uuid: string; name: string; icon?: string }
  provider: Provider
}

defineProps<{ linked: boolean; botUsername?: string }>()
const emit = defineEmits<{ linked: [result: WalletLinked] }>()

const wallets = ref<Announced[]>([])
const step = ref<'idle' | 'choose' | 'connecting' | 'signing' | 'verifying'>('idle')
const error = ref('')
const noWallet = ref(false)

function onAnnounce(e: Event) {
  const { info, provider } = (e as CustomEvent<Announced>).detail ?? {}
  if (info && provider && !wallets.value.some((w) => w.info.uuid === info.uuid)) wallets.value.push({ info, provider })
}

onMounted(() => {
  window.addEventListener('eip6963:announceProvider', onAnnounce)
  window.dispatchEvent(new Event('eip6963:requestProvider'))
})
onBeforeUnmount(() => window.removeEventListener('eip6963:announceProvider', onAnnounce))

const toHex = (text: string) => '0x' + Array.from(new TextEncoder().encode(text), (b) => b.toString(16).padStart(2, '0')).join('')
const safeIcon = (icon?: string) => (icon && /^(data:image\/|https:\/\/)/.test(icon) ? icon : null)

function start() {
  error.value = ''
  if (wallets.value.length > 1) return (step.value = 'choose')
  const legacy = (window as unknown as { ethereum?: Provider }).ethereum
  const provider = wallets.value[0]?.provider ?? legacy
  if (!provider) return (noWallet.value = true)
  link(provider)
}

async function link(provider: Provider) {
  error.value = ''
  step.value = 'connecting'
  try {
    const [address] = (await provider.request({ method: 'eth_requestAccounts' })) as string[]
    if (!address) throw new Error('no account')
    const challenge = await $fetch<WalletChallenge>('/api/me/wallet/challenge', { method: 'POST' })

    step.value = 'signing'
    const signature = (await provider.request({ method: 'personal_sign', params: [toHex(challenge.message), address] })) as string

    step.value = 'verifying'
    const result = await $fetch<WalletLinked>('/api/me/wallet', { method: 'POST', body: { nonce: challenge.nonce, address, signature } })
    step.value = 'idle'
    emit('linked', result)
  } catch (err) {
    const rejected = (err as { code?: number }).code === 4001
    error.value = rejected
      ? step.value === 'signing' ? 'Signature rejected. Nothing was linked.' : 'Connection rejected in your wallet.'
      : errorText(err, 'Linking failed. Try again.')
    step.value = 'idle'
  }
}

const busyLabel = computed(() => ({ connecting: 'Connecting', signing: 'Sign in your wallet', verifying: 'Verifying' })[step.value as 'connecting'])
const here = computed(() => (import.meta.client ? location.href : ''))
</script>

<template>
  <div>
    <div v-if="step === 'choose'" class="grid gap-2 sm:grid-cols-2">
      <button
        v-for="w in wallets"
        :key="w.info.uuid"
        type="button"
        class="hc-sub flex items-center gap-3 p-3 text-left text-sm text-ink transition-colors hover:text-lime"
        @click="link(w.provider)"
      >
        <img v-if="safeIcon(w.info.icon)" :src="safeIcon(w.info.icon)!" alt="" width="28" height="28" class="size-7" />
        <span v-else class="grid size-7 place-items-center border border-line font-mono text-xs text-lime">{{ w.info.name.charAt(0) }}</span>
        {{ w.info.name }}
      </button>
    </div>

    <HcButton v-else-if="step === 'idle'" :label="linked ? 'Change wallet' : 'Connect wallet'" :variant="linked ? 'ghost' : 'primary'" @click="start" />
    <p v-else class="font-mono text-xs uppercase tracking-widest text-lime" aria-live="polite">{{ busyLabel }}...</p>

    <p v-if="error" class="mt-3 text-sm text-down" role="alert">{{ error }}</p>

    <div v-if="noWallet" class="hc-sub mt-4 p-4 text-sm leading-relaxed text-muted">
      No wallet in this browser. Open this page inside
      <a :href="`https://metamask.app.link/dapp/${here.replace(/^https?:\/\//, '')}`" class="text-lime hover:underline">MetaMask</a>
      or
      <a :href="`https://go.cb-w.com/dapp?cb_url=${encodeURIComponent(here)}`" class="text-lime hover:underline">Coinbase Wallet</a>,
      use a desktop wallet extension, or send <code class="font-mono text-lime">/link</code> to
      <a :href="`https://t.me/${botUsername || 'HoodCabalsBot'}`" target="_blank" rel="noopener" class="text-lime hover:underline">the bot</a>.
    </div>
  </div>
</template>
