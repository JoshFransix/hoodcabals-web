# Hood Cabals — hoodcabals.art

Landing site for **Hood Cabal Intelligence (HCI)**: the Hood Cabals NFT collection on Robinhood Chain and the Telegram bot ([@HoodCabalsBot](https://t.me/HoodCabalsBot)).

Nuxt 4 · Vue 3 · TypeScript · Tailwind v4 · GSAP + ScrollTrigger · Lenis. Hosted on Vercel.

## Run it

```bash
npm install
npm run dev        # http://localhost:3100
```

Other scripts: `npm run build`, `npm run preview`, `npm run typecheck`, `npm run images` (re-export hero art from `design/` → `public/`).

Copy `.env.example` to `.env` for local secrets. On Vercel, set the same names under Project → Settings → Environment Variables.

## Where things live

| Path | What |
|---|---|
| `app/assets/css/tokens.css` | Colours, fonts, chamfer, easing. **Single source of truth**, mapped into Tailwind in `main.css` (`bg-lime`, `text-muted`, `font-display`…). |
| `app/utils/site.ts` | Telegram / X / OpenSea links and the nav list. Flip `soon: true` off when a page ships. |
| `app/plugins/motion.client.ts` | GSAP + ScrollTrigger + Lenis on one ticker. Lenis is off for reduced-motion users. |
| `app/components/ui/` | Reusable bits: `HcButton`, `ScrambleText`. |
| `app/components/layout/` | `SiteNav`, `BackdropLayers` (circuit grid, glows, vignette, grain). |
| `app/components/home/` | Landing page sections. |
| `public/brand/` | Brand kit 1 SVGs (logo, tiers, ranks, icons), recoloured to the kit 2 palette. |
| `public/assets/` | Brand kit 2 (patterns, icons, UI bits) + optimised hero art. |
| `design/` | Source art and reference mockups. Not served. |

Components are auto-imported by file name (folders are only for organisation).

## Motion rules

Animate `transform` / `opacity` only. Anything that intros uses `data-intro` (hidden before hydration so nothing flashes; revealed by GSAP, or by a 3.5s fallback). Everything respects `prefers-reduced-motion`.
