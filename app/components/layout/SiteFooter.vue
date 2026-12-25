<script setup lang="ts">
const copied = ref(false)
let timer: ReturnType<typeof setTimeout> | undefined

async function copyContract() {
  try {
    await navigator.clipboard.writeText(COLLECTION.contract)
    copied.value = true
    clearTimeout(timer)
    timer = setTimeout(() => (copied.value = false), 1800)
  } catch {}
}
onBeforeUnmount(() => clearTimeout(timer))

const short = `${COLLECTION.contract.slice(0, 6)}…${COLLECTION.contract.slice(-4)}`
const year = new Date().getFullYear()

const sections = [
  { label: 'Network', href: '#network' },
  { label: 'Cabals', href: '#cabals' },
  { label: 'Ranks', href: '#ranks' },
  { label: 'Lore', href: '#lore' },
  { label: 'Operations', href: '#operations' },
]
const socials = [
  { label: 'Telegram bot', href: LINKS.telegram },
  { label: 'X / Twitter', href: LINKS.x },
  { label: 'OpenSea', href: LINKS.opensea },
]
</script>

<template>
  <footer class="relative mt-10 border-t border-line-soft">
    <div class="hc-container grid gap-10 py-14 md:grid-cols-[1.4fr_1fr_1fr] md:py-16">
      <div>
        <LogoLockup />
        <p class="mt-5 max-w-sm text-sm leading-relaxed text-muted">
          Hood Cabal Intelligence. An NFT collection on Robinhood Chain and an intelligence network that runs in Telegram.
        </p>
        <div class="mt-6 flex items-center gap-2.5">
          <a :href="LINKS.telegram" target="_blank" rel="noopener" aria-label="Hood Cabals bot on Telegram" class="social hc-frame">
            <IconTelegram class="size-[18px]" />
          </a>
          <a :href="LINKS.x" target="_blank" rel="noopener" aria-label="Hood Cabals on X" class="social hc-frame">
            <IconX class="size-4" />
          </a>
        </div>
      </div>

      <nav aria-label="Footer">
        <p class="hc-label text-lime">Explore</p>
        <ul class="mt-4 space-y-2.5">
          <li v-for="s in sections" :key="s.href">
            <a :href="s.href" class="text-sm text-muted transition-colors hover:text-lime">{{ s.label }}</a>
          </li>
          <li><NuxtLink to="/partners" class="text-sm text-muted transition-colors hover:text-lime">Partner pools</NuxtLink></li>
        </ul>
      </nav>

      <div>
        <p class="hc-label text-lime">Links</p>
        <ul class="mt-4 space-y-2.5">
          <li v-for="s in socials" :key="s.href">
            <a :href="s.href" target="_blank" rel="noopener" class="text-sm text-muted transition-colors hover:text-lime">{{ s.label }}</a>
          </li>
        </ul>
        <p class="hc-label mt-7 !text-[0.6rem] text-muted">Contract · {{ COLLECTION.chain }}</p>
        <button
          type="button"
          class="mt-2 inline-flex items-center gap-2 border border-line-soft px-3 py-1.5 font-mono text-xs text-ink transition-colors hover:border-lime"
          :title="`Copy ${COLLECTION.contract}`"
          @click="copyContract"
        >
          {{ short }}
          <span class="text-[0.6rem] uppercase tracking-wider" :class="copied ? 'text-lime' : 'text-muted'" aria-live="polite">
            {{ copied ? 'Copied' : 'Copy' }}
          </span>
        </button>
      </div>
    </div>

    <div class="border-t border-line-soft">
      <div class="hc-container flex flex-col gap-2 py-6 text-[0.72rem] text-muted md:flex-row md:items-center md:justify-between">
        <p>© {{ year }} Hood Cabals. All rights reserved.</p>
        <p>Nothing here is financial advice. Crypto and NFTs are risky; only trade what you can afford to lose.</p>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.social {
  display: grid;
  place-items: center;
  width: 42px;
  height: 42px;
  color: var(--ink);
  transition: color 0.3s var(--ease);
}
.social:hover { color: var(--lime); --frame-line: var(--lime); }
</style>
