import tailwindcss from '@tailwindcss/vite'

const siteUrl = 'https://hoodcabals.art'

export default defineNuxtConfig({
  compatibilityDate: '2026-11-25',
  devtools: { enabled: true },

  // 3000 is used by another local project; keep this site on its own port
  devServer: { port: 3100 },

  modules: ['@nuxtjs/google-fonts'],

  css: ['~/assets/css/main.css'],

  // components/ui/HcButton.vue → <HcButton> (folders are for organisation only)
  components: [{ path: '~/components', pathPrefix: false }],

  vite: {
    plugins: [tailwindcss()],
  },

  googleFonts: {
    families: {
      Unbounded: [900],
      'Chakra+Petch': { wght: [600, 700], ital: [600, 700] },
      Inter: [400, 500, 600],
      'JetBrains+Mono': [400, 500, 700],
    },
    display: 'swap',
    download: true, // self-host: no third-party request, faster first paint
    inject: true,
  },

  // Cached at Vercel's edge and refreshed in the background, so visitors never wait on a fresh server render.
  // Plain cache headers, not isr/swr: in Nuxt 4.4 those make the renderer store the home payload under the
  // key "/", which its storage rejects, and "/" answers 500.
  routeRules: {
    '/': { headers: { 'cache-control': 'public, max-age=0, s-maxage=300, stale-while-revalidate=86400' } },
    '/leaderboard': { headers: { 'cache-control': 'public, max-age=0, s-maxage=60, stale-while-revalidate=600' } },
    '/dossier/**': { headers: { 'cache-control': 'public, max-age=0, s-maxage=60, stale-while-revalidate=600' } },
  },

  runtimeConfig: {
    // server-only (never shipped to the browser). Set NUXT_OPENSEA_API_KEY in Vercel.
    openseaApiKey: '',
    // server-only: the bot's public base URL. Set NUXT_BOT_API_URL in Vercel.
    botApiUrl: '',
    public: {
      siteUrl,
      // The Login Widget only works on the domain set for this bot with BotFather's /setdomain
      telegramBot: 'HoodCabalsBot',
      // Points the staking page at another deployment (the testnet run). Empty: use what the bot publishes.
      stakingContract: '',
      stakingChainId: 0,
    },
  },

  app: {
    head: {
      htmlAttrs: { lang: 'en' },
      title: 'HOOD CABALS — An intelligence network for the people',
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
        { name: 'description', content: 'Hood Cabal Intelligence (HCI): an NFT collection on Robinhood Chain and a Telegram network. Observe. Contribute. Ascend.' },
        { name: 'theme-color', content: '#050605' },
        { property: 'og:type', content: 'website' },
        { property: 'og:site_name', content: 'HOOD CABALS' },
        { property: 'og:title', content: 'HOOD CABALS — An intelligence network for the people' },
        { property: 'og:description', content: 'Earn XP. Build your reputation. Unlock exclusive rewards and become a legend in the Cabal.' },
        { property: 'og:url', content: siteUrl },
        { property: 'og:image', content: `${siteUrl}/og.jpg` },
        { name: 'twitter:card', content: 'summary_large_image' },
        { name: 'twitter:site', content: '@Hoodcabals' },
        { name: 'twitter:image', content: `${siteUrl}/og.jpg` },
      ],
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: '/brand/favicon.svg' },
        { rel: 'canonical', href: siteUrl },
        { rel: 'preload', as: 'image', href: '/assets/hero/hero-1672.webp', media: '(min-width: 768px)', fetchpriority: 'high' },
        { rel: 'preload', as: 'image', href: '/assets/hero/hero-960.webp', media: '(max-width: 767px)', fetchpriority: 'high' },
      ],
      script: [
        // Mark JS + reduced-motion on <html> before paint so intro states don't flash.
        // Fallback reveals intro content if hydration ever fails.
        {
          innerHTML:
            "(function(d){var h=d.documentElement;h.classList.add('js');if(window.matchMedia('(prefers-reduced-motion: reduce)').matches)h.classList.add('reduced-motion');setTimeout(function(){h.classList.add('intro-fallback')},3500)})(document)",
          tagPosition: 'head',
        },
      ],
    },
  },
})
