<script setup lang="ts">
defineProps<{ linked: boolean; botUsername?: string }>()
const emit = defineEmits<{ linked: [result: WalletLinked] }>()

const { wallets, single } = useWallets()
const step = ref<'idle' | 'choose' | 'connecting' | 'signing' | 'verifying'>('idle')
const error = ref('')
const noWallet = ref(false)

const toHex = (text: string) => '0x' + Array.from(new TextEncoder().encode(text), (b) => b.toString(16).padStart(2, '0')).join('')

function start() {
  error.value = ''
  if (wallets.value.length > 1) return (step.value = 'choose')
  const provider = single()
  if (!provider) return (noWallet.value = true)
  link(provider)
}

async function link(provider: Eip1193Provider) {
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
</script>

<template>
  <div>
    <WalletPicker v-if="step === 'choose'" :wallets="wallets" @pick="link" />
    <HcButton v-else-if="step === 'idle'" :label="linked ? 'Change wallet' : 'Connect wallet'" :variant="linked ? 'ghost' : 'primary'" @click="start" />
    <p v-else class="font-mono text-xs uppercase tracking-widest text-lime" aria-live="polite">{{ busyLabel }}...</p>

    <p v-if="error" class="mt-3 text-sm text-down" role="alert">{{ error }}</p>
    <NoWallet v-if="noWallet" class="mt-4" :bot-username="botUsername || 'HoodCabalsBot'" />
  </div>
</template>
