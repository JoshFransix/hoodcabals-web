<script setup lang="ts">
defineProps<{ botUsername?: string }>()
const here = computed(() => (import.meta.client ? location.href : ''))
</script>

<template>
  <div class="hc-sub p-4 text-sm leading-relaxed text-muted">
    No wallet in this browser. Open this page inside
    <a :href="`https://metamask.app.link/dapp/${here.replace(/^https?:\/\//, '')}`" class="text-lime hover:underline">MetaMask</a>
    or
    <a :href="`https://go.cb-w.com/dapp?cb_url=${encodeURIComponent(here)}`" class="text-lime hover:underline">Coinbase Wallet</a>,
    or use a desktop wallet extension.
    <template v-if="botUsername">
      To link a wallet you can also send <code class="font-mono text-lime">/link</code> to
      <a :href="`https://t.me/${botUsername}`" target="_blank" rel="noopener" class="text-lime hover:underline">the bot</a>.
    </template>
  </div>
</template>
