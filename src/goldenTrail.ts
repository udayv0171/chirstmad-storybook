const colors = ['#F7D58A', '#FFE8B5', '#D6A859']
const star = new Path2D('M0 -1 Q.12 -.12 .8 0 Q.12 .12 0 1 Q-.12 .12 -.8 0 Q-.12 -.12 0 -1')

export function createTrail(ctx: CanvasRenderingContext2D) {
  const pool = Array.from({ length: 64 }, () => ({
    x: 0, y: 0, age: 0, life: 0, radius: 0, speed: 0,
    alpha: 0, color: '', sparkle: false,
  }))
  let next = 0
  let carry = 0

  function reset() {
    carry = 0
    for (const p of pool) p.life = 0
  }

  function draw(x: number, y: number, dt: number, scale: number) {
    if (x > 0 && x < ctx.canvas.clientWidth) {
      carry += dt * 34
      while (carry >= 1) {
        carry--
        const p = pool[next]
        next = (next + 1) % pool.length
        p.x = x + (Math.random() - 0.5) * 9 * scale
        p.y = y + (Math.random() - 0.5) * 15 * scale
        p.age = 0
        p.life = 0.65 + Math.random() * 0.85
        p.speed = (6 + Math.random() * 18) * scale
        p.sparkle = Math.random() < 0.075
        p.radius = (0.7 + Math.random() * 1.25) * scale
        p.alpha = 0.55 + Math.random() * 0.4
        p.color = colors[Math.floor(Math.random() * colors.length)]
      }
    }

    for (const p of pool) {
      if (p.age >= p.life) continue
      p.age += dt
      p.y += dt * p.speed
      ctx.globalAlpha = p.alpha * Math.max(0, 1 - p.age / p.life)
      ctx.fillStyle = p.color
      if (p.sparkle) {
        ctx.save()
        ctx.translate(p.x, p.y)
        ctx.scale(p.radius * 3, p.radius * 3)
        ctx.fill(star)
        ctx.restore()
      } else {
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2)
        ctx.fill()
      }
    }
    ctx.globalAlpha = 1
  }

  return { draw, reset }
}
