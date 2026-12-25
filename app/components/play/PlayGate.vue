<script setup lang="ts">
defineProps<{ me: Me | null; play: PlayState | null | undefined; loading: boolean; action: string }>()
const { signIn } = useAccount()
const error = ref('')

async function onTelegram(login: Record<string, string | number>) {
  error.value = ''
  try {
    await signIn(login)
  } catch (err) {
    error.value = errorText(err, 'Sign-in failed. Try again.')
  }
}
</script>

<template>
  <div v-if="loading" class="hc-sub h-40 animate-pulse" aria-label="Loading" />

  <HcPanel v-else-if="!me" :spotlight="false" class="grid place-items-center gap-4 p-8 text-center md:p-10">
    <p class="font-head text-2xl font-bold uppercase italic text-ink">Sign in to {{ action }}.</p>
    <p class="max-w-sm text-sm text-muted">Same account as the bot: your XP and rank carry over.</p>
    <TelegramLogin @auth="onTelegram" />
    <p v-if="error" class="text-sm text-down" role="alert">{{ error }}</p>
  </HcPanel>

  <HcPanel v-else-if="play && !play.access" :spotlight="false" class="grid place-items-center gap-4 p-8 text-center md:p-10">
    <p class="font-head text-2xl font-bold uppercase italic text-ink">Members only.</p>
    <p class="max-w-md text-sm text-muted">
      Hold a Hood Cabals NFT and <NuxtLink to="/me" class="text-lime hover:underline">link that wallet</NuxtLink>, or redeem
      an access code from a holder in <a :href="LINKS.telegram" target="_blank" rel="noopener" class="text-lime hover:underline">the bot</a>.
    </p>
  </HcPanel>

  <HcPanel v-else-if="!play" :spotlight="false" class="p-8 text-center text-sm text-muted">
    Couldn't load your file. Refresh to try again.
  </HcPanel>

  <slot v-else :play="play" />
</template>
