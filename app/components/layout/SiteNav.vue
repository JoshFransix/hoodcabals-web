<script setup lang="ts">
const NuxtLink = resolveComponent('NuxtLink')
const route = useRoute()
const scrolled = ref(false)
const open = ref(false)
const { lock, unlock } = useScrollLock()
const { me } = useAccount()
const account = computed(() => (me.value ? (me.value.username ? `@${me.value.username}` : 'Your file') : 'Sign in'))

let ticking = false
function onScroll() {
  if (ticking) return
  ticking = true
  requestAnimationFrame(() => {
    scrolled.value = window.scrollY > 12
    ticking = false
  })
}
function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape') open.value = false
}

watch(open, (v) => (v ? lock() : unlock()))
watch(() => route.fullPath, () => (open.value = false))

onMounted(() => {
  onScroll()
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('keydown', onKey)
})
onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('keydown', onKey)
  unlock()
})

const isActive = (to: string) => (to === '/' ? route.path === '/' : route.path.startsWith(to))
</script>

<template>
  <header
    class="nav fixed inset-x-0 top-0 z-50 h-[var(--nav-h)] transition-[background-color,border-color] duration-500 ease-liquid"
    :class="scrolled || open ? 'nav--solid' : ''"
  >
    <nav class="hc-container flex h-full items-center justify-between gap-6" aria-label="Main">
      <NuxtLink to="/" aria-label="Hood Cabals home" class="shrink-0">
        <LogoLockup />
      </NuxtLink>

      <!-- desktop links -->
      <ul class="hidden h-full items-center gap-1 xl:flex">
        <li v-for="link in NAV_LINKS" :key="link.label" class="h-full">
          <span
            v-if="link.soon"
            class="nav-link nav-link--soon group"
            tabindex="0"
            aria-disabled="true"
            data-scramble-host
          >
            <NavIcon :name="link.icon" />
            <ScrambleText :text="link.label.toUpperCase()" />
            <span class="nav-soon">Coming soon</span>
          </span>
          <NuxtLink v-else :to="link.to" class="nav-link" :class="{ 'nav-link--active': isActive(link.to) }">
            <NavIcon :name="link.icon" />
            <ScrambleText :text="link.label.toUpperCase()" />
          </NuxtLink>
        </li>
      </ul>

      <div class="flex items-center gap-2.5">
        <HcButton to="/me" :label="account" variant="ghost" size="sm" :arrow="false" class="hidden max-w-[12rem] sm:inline-flex" />
        <HcButton :href="LINKS.telegram" label="Join the Cabal" size="sm" class="hidden md:inline-flex" />
        <a
          :href="LINKS.telegram"
          target="_blank"
          rel="noopener"
          aria-label="Open the Hood Cabals bot on Telegram"
          class="icon-btn hc-frame hidden sm:grid"
        >
          <IconTelegram class="size-[18px]" />
        </a>
        <button
          type="button"
          class="icon-btn hc-frame grid xl:hidden"
          :aria-expanded="open"
          aria-controls="mobile-menu"
          :aria-label="open ? 'Close menu' : 'Open menu'"
          @click="open = !open"
        >
          <span class="burger" :class="{ 'burger--open': open }" aria-hidden="true"><i /><i /><i /></span>
        </button>
      </div>
    </nav>

    <!-- mobile / tablet menu. Teleported to <body>: inside the header, the header's backdrop-filter
         makes `position: fixed` relative to the 72px header, so the panel collapsed to zero height. -->
    <Teleport to="body">
    <Transition name="menu">
      <div
        v-if="open"
        id="mobile-menu"
        class="fixed inset-x-0 bottom-0 top-[var(--nav-h)] z-40 overflow-y-auto border-t border-line bg-bg/95 backdrop-blur-xl xl:hidden"
        data-lenis-prevent
      >
        <ul class="hc-container flex flex-col py-6">
          <li v-for="(link, i) in NAV_LINKS" :key="link.label" class="menu-item" :style="{ '--i': i }">
            <component
              :is="link.soon ? 'span' : NuxtLink"
              v-bind="link.soon ? { 'aria-disabled': 'true' } : { to: link.to }"
              class="flex items-center gap-4 border-b border-line-soft py-4 font-head text-2xl font-bold uppercase tracking-wide"
              :class="link.soon ? 'text-muted/60' : isActive(link.to) ? 'text-lime' : 'text-ink'"
            >
              <NavIcon :name="link.icon" class="text-lime" :class="{ 'opacity-50': link.soon }" />
              {{ link.label }}
              <span v-if="link.soon" class="ml-auto font-mono text-[0.65rem] tracking-[0.2em] text-lime-dim">SOON</span>
            </component>
          </li>
        </ul>
        <div class="hc-container flex flex-col gap-3 pb-10">
          <HcButton to="/me" :label="account" variant="ghost" size="lg" :arrow="false" class="w-full" />
          <HcButton :href="LINKS.telegram" label="Join the Cabal" size="lg" class="w-full" />
          <div class="flex items-center justify-between pt-2">
            <StatusOnline />
            <div class="flex gap-2">
              <a :href="LINKS.x" target="_blank" rel="noopener" aria-label="Hood Cabals on X" class="icon-btn hc-frame grid"><IconX class="size-4" /></a>
              <a :href="LINKS.telegram" target="_blank" rel="noopener" aria-label="Hood Cabals on Telegram" class="icon-btn hc-frame grid"><IconTelegram class="size-[18px]" /></a>
            </div>
          </div>
        </div>
      </div>
    </Transition>
    </Teleport>
  </header>
</template>

<style scoped>
.nav { border-bottom: 1px solid transparent; }
.nav--solid {
  background-color: rgba(5, 6, 5, 0.82);
  border-bottom-color: var(--line-soft);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
}

.nav-link {
  position: relative;
  display: flex;
  height: 100%;
  align-items: center;
  gap: 0.5rem;
  padding: 0 0.85rem;
  font-family: var(--font-head);
  font-weight: 600;
  font-size: 0.8rem;
  letter-spacing: 0.08em;
  color: var(--muted);
  transition: color 0.35s var(--ease);
}
.nav-link::after {
  content: '';
  position: absolute;
  left: 0.85rem;
  right: 0.85rem;
  bottom: -1px;
  height: 2px;
  background: var(--lime);
  box-shadow: 0 0 12px var(--lime);
  transform: scaleX(0);
  transform-origin: left;
  transition: transform 0.5s var(--ease);
}
.nav-link:hover,
.nav-link:focus-visible { color: var(--ink); }
.nav-link--active { color: var(--lime); }
.nav-link--active::after { transform: scaleX(1); }
.nav-link--soon { cursor: default; }

.nav-soon {
  position: absolute;
  top: calc(100% - 10px);
  left: 50%;
  translate: -50% 0;
  white-space: nowrap;
  padding: 0.3rem 0.55rem;
  font-family: var(--font-mono);
  font-size: 0.62rem;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--lime);
  background: var(--panel);
  border: 1px solid var(--line);
  opacity: 0;
  transform: translateY(-4px);
  transition: opacity 0.3s var(--ease), transform 0.3s var(--ease);
  pointer-events: none;
}
.nav-link--soon:hover .nav-soon,
.nav-link--soon:focus-visible .nav-soon { opacity: 1; transform: translateY(0); }

.icon-btn {
  --frame-c: 7px;
  --frame-line: var(--line-strong);
  --frame-fill: #070907; /* opaque: frame line colour sits behind it */
  place-items: center;
  width: 40px;
  height: 40px;
  color: var(--lime);
  transition: color 0.3s var(--ease);
}
.icon-btn:hover { --frame-line: var(--lime); color: var(--lime-glow); }

.burger { position: relative; width: 18px; height: 12px; }
.burger i {
  position: absolute;
  left: 0;
  width: 100%;
  height: 2px;
  background: currentColor;
  transition: transform 0.4s var(--ease), opacity 0.3s var(--ease);
}
.burger i:nth-child(1) { top: 0; }
.burger i:nth-child(2) { top: 5px; }
.burger i:nth-child(3) { top: 10px; }
.burger--open i:nth-child(1) { transform: translateY(5px) rotate(45deg); }
.burger--open i:nth-child(2) { opacity: 0; }
.burger--open i:nth-child(3) { transform: translateY(-5px) rotate(-45deg); }

.menu-enter-active,
.menu-leave-active { transition: opacity 0.4s var(--ease); }
.menu-enter-from,
.menu-leave-to { opacity: 0; }
.menu-enter-active .menu-item {
  transition: transform 0.6s var(--ease), opacity 0.6s var(--ease);
  transition-delay: calc(var(--i) * 40ms);
}
.menu-enter-from .menu-item { transform: translateY(14px); opacity: 0; }
</style>
