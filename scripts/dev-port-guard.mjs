// Runs before `nuxt dev` / `nuxt preview`. If port 3100 is already taken, stop with an error.
// Without this, Nuxt silently moves to another free port (3000, 3001, …), which clashes with
// other projects on this machine. This site only ever runs on 3100.
import net from 'node:net'

const PORT = 3100

const inUse = (host) =>
  new Promise((resolve) => {
    const s = net.connect({ port: PORT, host })
    s.once('connect', () => { s.destroy(); resolve(true) })
    s.once('error', () => resolve(false))
    s.setTimeout(800, () => { s.destroy(); resolve(false) })
  })

const taken = (await inUse('127.0.0.1')) || (await inUse('::1'))
if (taken) {
  console.error(`\n  Port ${PORT} is already in use, so the site won't start on another port.`)
  console.error(`  Another copy of this site is probably running. Stop it (Ctrl+C in its terminal) and try again.\n`)
  process.exit(1)
}
