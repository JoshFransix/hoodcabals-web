# Hood Cabals / HCI — Nuxt implementation notes

## Recommended asset structure

Copy `assets/` into Nuxt's `public/assets/` so assets resolve directly as `/assets/...`.

```text
public/
└── assets/
    ├── hero/
    │   ├── hood-cabals-hero.png
    │   └── hci-visual-library.png
    ├── patterns/
    ├── icons/
    └── ui/
```

## Hero composition

Do NOT flatten the hero into one screenshot. Build it in layers:

1. `hood-cabals-hero.png` — cinematic character/city artwork.
2. A black-to-transparent left gradient so hero copy remains readable.
3. A bottom black gradient to transition into the next section.
4. `scanlines.svg` at low opacity.
5. `noise.svg` at very low opacity.
6. Optional animated HUD lines / particles using CSS or Vue.
7. HTML text and CTAs above all layers.

Example:

```vue
<section class="hero">
  <img class="hero__art" src="/assets/hero/hood-cabals-hero.png" alt="" />
  <div class="hero__vignette" />
  <div class="hero__scanlines" />
  <div class="hero__content">
    <!-- Hood Cabals / HCI copy -->
  </div>
</section>
```

## Visual rules

- Background: #050605 / #0a0d0a
- Primary accent: #b7ff00
- Text: #f1f4ed
- Muted text: #929a8b
- Use thin lime borders, not thick rounded cards.
- Keep corner radius around 0–4px.
- Use clipped/chamfered button corners.
- Use uppercase micro-labels with wide letter spacing.
- Use glow sparingly; the green should feel like an instrument/HUD light.

## Suggested component map

`AppHeader.vue`
`HeroSection.vue`
`HciIntro.vue`
`DossierPreview.vue`
`MissionBoard.vue`
`IntelligenceFeed.vue`
`CabalSpin.vue`
`Leaderboard.vue`
`CabalTiers.vue`
`CabalShop.vue`
`NetworkFooter.vue`

## Important

The supplied reference mockup is a visual target, not a production UI asset. Recreate the text/cards/buttons as HTML/CSS/Vue components. Use the generated hero artwork as the photographic/illustrative layer only.
