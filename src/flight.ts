import { createRibbon } from './Ribbon'
import { createTrail } from './goldenTrail'

const crossing = 8.2
const tau = 2 * Math.PI
// Fractions of the original artwork, measured from its top left.
const compartment = { x: 0.20, y: 0.66 }
const runner = { x: 0.045, y: 0.86 }

export function createFlight(
  canvas: HTMLCanvasElement,
  santa: HTMLImageElement,
  group: SVGGElement,
  clearSky: () => void,
  notify: (point: { x: number; y: number }) => void,
) {
  const ctx = canvas.getContext('2d')!
  const ribbon = createRibbon(group)
  let cleared = false
  const trail = createTrail(ctx)
  let width = 0
  let height = 0
  let previous = 0
  let notified = false

  function resize() {
    width = canvas.clientWidth
    height = canvas.clientHeight
    const ratio = Math.min(devicePixelRatio, 2)
    canvas.width = Math.round(width * ratio)
    canvas.height = Math.round(height * ratio)
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
    trail.reset()
  }

  function reset() {
    previous = 0
    ribbon.hide()
    cleared = false
    notified = false
    ctx.clearRect(0, 0, width, height)
    trail.reset()
  }

  function render(seconds: number) {
    const dt = Math.min(0.06, seconds - previous)
    previous = seconds
    ctx.clearRect(0, 0, width, height)
    const w = Math.min(height * 0.57, width * 0.58, Math.max(265, width * 0.29))
    const h = w * santa.naturalHeight / santa.naturalWidth
    const t = Math.min(1, seconds / crossing)
    // Continuous velocity, fastest at the edges and slowest over town.
    const progress = t + 0.38 * Math.sin(tau * t) / tau
    const travel = width + w * 1.12
    const entry = -w * (1.06 - compartment.x)
    const x = entry + travel * progress

    function altitude(at: number) {
      const arc = Math.sin(Math.PI * (at - entry) / travel)
      const float = Math.sin(tau * (at / width * 1.7 + 0.15))
      return Math.max(height * 0.135, h * 0.81) +
        height * (0.072 * arc + 0.009 * float)
    }

    const y = altitude(x)
    const slope = (altitude(x + 1) - altitude(x - 1)) / 2
    const bank = 0.09 * Math.tanh(slope * 3.5)
    const dx = (runner.x - compartment.x) * w
    const dy = (runner.y - compartment.y) * h
    trail.draw(
      x + dx * Math.cos(bank) - dy * Math.sin(bank),
      y + dx * Math.sin(bank) + dy * Math.cos(bank),
      dt, Math.min(1.25, Math.max(0.72, w / 400)),
    )

    // Continue the tail at the sleigh's exit velocity until it clears the frame.
    const exit = Math.max(0, seconds - crossing) * travel * 1.38 / crossing
    const left = ribbon.draw(x + exit, y, bank, w, seconds)
    if (!cleared && left > width * 0.58) {
      cleared = true
      clearSky()
    }

    if (t < 1) {
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(bank)
      ctx.drawImage(santa, -compartment.x * w, -compartment.y * h, w, h)
      ctx.restore()
    }

    if (!notified && x >= width / 2) {
      notified = true
      notify({ x: width / 2, y: altitude(width / 2) })
    }
  }

  resize()
  return { render, resize, reset, duration: crossing + 1.5 }
}
