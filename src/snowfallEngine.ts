import { snowConfig as config } from './snowConfig'

function sample([min, max]: readonly [number, number]) {
  return min + Math.random() * (max - min)
}

// Cache a soft disc per depth instead of blurring each particle every frame.
function makeSprite(softness: number) {
  const sprite = document.createElement('canvas')
  sprite.width = sprite.height = 32
  const ctx = sprite.getContext('2d')!
  const gradient = ctx.createRadialGradient(16, 16, 0, 16, 16, 16)
  gradient.addColorStop(softness, 'white')
  gradient.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, 32, 32)
  return sprite
}

function makeFlake(layer: typeof config.layers[number]) {
  return {
    x: Math.random(), y: Math.random(),
    radius: sample(layer.radius),
    speed: sample(layer.speed),
    opacity: sample(layer.opacity),
    phase: Math.random() * Math.PI * 2,
    frequency: sample([0.45, 1.1]),
    drift: layer.drift * sample([0.45, 1]),
  }
}

export function startSnowfall(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')!
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  const layers = config.layers.map(layer => ({
    layer, sprite: makeSprite(layer.softness),
    flakes: [] as ReturnType<typeof makeFlake>[],
  }))
  let width = 1
  let height = 1
  let pointerX = -Infinity
  let pointerY = -Infinity
  let frame = 0
  let previous = 0

  function draw(dt: number) {
    ctx.clearRect(0, 0, width, height)
    for (const { sprite, flakes } of layers) {
      for (const f of flakes) {
        if (dt) {
          f.phase += dt * f.frequency
          const dx = f.x * width - pointerX
          const dy = f.y * height - pointerY
          const distance = Math.sqrt(dx * dx + dy * dy)
          const force = distance < config.cursorRadius
            ? config.cursorSpeed * (1 - distance / config.cursorRadius) ** 2 / Math.max(1, distance)
            : 0
          // Normalized coordinates keep the field populated across resizes.
          f.x += dt * (Math.sin(f.phase) * f.drift + (force ? dx * force : 0)) / width
          f.y += dt * (f.speed + (force ? dy * force : 0)) / height
          if (f.x > 1) f.x--
          if (f.x < 0) f.x++
          if (f.y > 1) {
            f.y--
            f.x = Math.random()
          }
        }
        ctx.globalAlpha = f.opacity
        ctx.drawImage(sprite, f.x * width - f.radius, f.y * height - f.radius,
          f.radius * 2, f.radius * 2)
      }
    }
  }

  function tick(now: number) {
    draw(previous ? Math.min((now - previous) / 1000, 0.05) : 0)
    previous = now
    frame = requestAnimationFrame(tick)
  }

  function sync() {
    cancelAnimationFrame(frame)
    previous = 0
    if (document.hidden) return
    width = Math.max(1, canvas.clientWidth)
    height = Math.max(1, canvas.clientHeight)
    const ratio = Math.min(devicePixelRatio, config.maxPixelRatio)
    canvas.width = Math.round(width * ratio)
    canvas.height = Math.round(height * ratio)
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
    const area = Math.min(width * height, config.maxArea)
    for (const { layer, flakes } of layers) {
      const count = Math.ceil(area * layer.perMegapixel / 1e6)
      while (flakes.length < count) flakes.push(makeFlake(layer))
      flakes.length = count
    }
    if (motion.matches) draw(0)
    else frame = requestAnimationFrame(tick)
  }

  function move(event: PointerEvent) {
    if (event.pointerType === 'touch') return
    pointerX = event.clientX
    pointerY = event.clientY
  }

  function leave() {
    pointerX = pointerY = -Infinity
  }

  window.addEventListener('pointermove', move)
  document.addEventListener('pointerleave', leave)
  window.addEventListener('resize', sync)
  document.addEventListener('visibilitychange', sync)
  motion.addEventListener('change', sync)
  sync()

  return () => {
    cancelAnimationFrame(frame)
    window.removeEventListener('pointermove', move)
    document.removeEventListener('pointerleave', leave)
    window.removeEventListener('resize', sync)
    document.removeEventListener('visibilitychange', sync)
    motion.removeEventListener('change', sync)
  }
}
