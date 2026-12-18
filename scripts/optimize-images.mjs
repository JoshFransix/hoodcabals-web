// Turns the source artwork in design/ into web-sized WebP files in public/.
// Run after replacing art:  npm run images
import sharp from 'sharp'
import { mkdir } from 'node:fs/promises'

const jobs = [
  // hero art: desktop + mobile widths
  { src: 'design/hood-cabals-hero.png', out: 'public/assets/hero/hero-1672.webp', width: 1672, quality: 74 },
  { src: 'design/hood-cabals-hero.png', out: 'public/assets/hero/hero-960.webp', width: 960, quality: 70 },
  // social share card (1200x630)
  { src: 'design/hood-cabals-hero.png', out: 'public/og.jpg', width: 1200, height: 630, jpeg: true },
]

await mkdir('public/assets/hero', { recursive: true })

for (const j of jobs) {
  let img = sharp(j.src).resize({ width: j.width, height: j.height, fit: 'cover', withoutEnlargement: true })
  img = j.jpeg ? img.jpeg({ quality: 84, mozjpeg: true }) : img.webp({ quality: j.quality, effort: 6 })
  const info = await img.toFile(j.out)
  console.log(`${j.out}  ${info.width}x${info.height}  ${(info.size / 1024).toFixed(0)} KB`)
}
