import monogram from '../assets/monogram.png'
import { useEffect, useRef, useState } from 'react'

export type Card = { number: number; date: string; wish: string }

let sequence = Math.floor(Math.random() * 900000)
export function newCard(wish: string): Card {
  const key = 'ravwolf.lastWishNumber'
  try {
    const last = Number(localStorage.getItem(key))
    if (Number.isInteger(last) && last >= 100000 && last <= 999999) sequence = last - 100000
  } catch { /* Storage may be disabled. Keep the in-memory sequence. */ }
  sequence = (sequence + 1) % 900000
  try {
    localStorage.setItem(key, String(100000 + sequence))
  } catch { /* The card still works without persistent storage. */ }
  return {
    number: 100000 + sequence,
    date: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }),
    wish,
  }
}

type Pen = CanvasRenderingContext2D
const pine = '#193B35'
const gold = '#C49A52'
const red = '#9E2029'
const footer = 'Ravwolf wishes you a Merry Christmas.'

function stamp(c: Pen, date: string) {
  c.save()
  c.translate(663, 92)
  c.rotate(-0.26)
  c.strokeStyle = c.fillStyle = red
  c.globalAlpha = 0.87
  for (const r of [60, 56, 36]) {
    c.lineWidth = r === 60 ? 2.4 : 1
    c.beginPath()
    c.arc(0, 0, r, 0, Math.PI * 2)
    c.stroke()
  }
  c.font = 'bold 13px Georgia, serif'
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  for (const side of [-1, 1]) {
    const label = side === -1 ? 'RAVWOLF' : 'CHRISTMAS MAIL'
    Array.from(label).forEach((char, i) => {
      c.save()
      c.rotate(-side * (i - (label.length - 1) / 2) * (side === -1 ? 0.32 : 0.203))
      c.fillText(char, 0, side * 46)
      c.restore()
    })
    c.fillText('•', side * 46, -10)
  }
  const [day, month, year] = date.split(' ')
  c.fillText('★', 0, -19)
  c.fillText(day + ' ' + month.slice(0, 3).toUpperCase(), 0, 0)
  c.fillText(year, 0, 17)
  c.restore()
}

function sprig(c: Pen) {
  c.save()
  c.translate(82, 432)
  c.strokeStyle = pine
  for (const angle of [-0.6, 0.2, 0.85]) {
    c.save()
    c.rotate(angle)
    c.beginPath()
    c.moveTo(0, 0)
    c.lineTo(57, 0)
    for (let i = 5; i < 52; i += 3) {
      for (const side of [-1, 1]) {
        c.moveTo(i, 0)
        c.lineTo(i + 11, side * (13 - i / 6))
      }
    }
    c.stroke()
    c.restore()
  }
  for (const [x, y] of [[0, -6], [-6, 6], [7, 5]]) {
    c.fillStyle = red
    c.beginPath()
    c.arc(x, y, 7, 0, Math.PI * 2)
    c.fill()
    c.fillStyle = '#ffcf98'
    c.fillRect(x - 3, y - 4, 2, 2)
  }
  c.restore()
}

function wrap(c: Pen, text: string) {
  const lines: string[] = []
  let line = ''
  const segments = new Intl.Segmenter(undefined, { granularity: 'grapheme' })
  for (const word of text.split(/\s+/)) {
    if (line && c.measureText(line + ' ' + word).width > 654) {
      lines.push(line)
      line = ''
    }
    if (line) line += ' '
    for (const { segment } of segments.segment(word)) {
      if (line && c.measureText(line + segment).width > 654) {
        lines.push(line)
        line = ''
      }
      line += segment
    }
  }
  return [...lines, line]
}

function draw(canvas: HTMLCanvasElement, card: Card, logo: HTMLImageElement) {
  const c = canvas.getContext('2d')!
  c.setTransform(3, 0, 0, 3, 0, 0)
  const paper = c.createRadialGradient(380, 240, 50, 380, 240, 480)
  paper.addColorStop(0, '#fffaeb')
  paper.addColorStop(0.86, '#f9edcf')
  paper.addColorStop(1, '#e4c995')
  c.fillStyle = paper
  c.fillRect(0, 0, 780, 490)
  c.fillStyle = '#86532315'
  for (let i = 0; i < 46000; i++) c.fillRect(Math.random()*780, Math.random()*490, 1.35, 0.53)
  c.strokeStyle = gold
  c.strokeRect(15, 15, 750, 460)
  c.lineWidth = 0.5
  c.strokeRect(19, 19, 742, 452)
  c.fillStyle = red
  c.font = 'bold 16px Georgia, serif'
  c.letterSpacing = '2px'
  c.fillText('WISH  № ' + card.number, 56, 69)
  c.letterSpacing = '0px'
  c.fillStyle = pine
  c.font = 'italic 21px Georgia, serif'
  c.fillText(card.date, 56, 103)
  const mark = document.createElement('canvas')
  mark.width = mark.height = 300
  const ink = mark.getContext('2d')!
  ink.drawImage(logo, 0, 0, 300, 300)
  ink.globalCompositeOperation = 'source-in'
  ink.fillStyle = pine
  ink.fillRect(0, 0, 300, 300)
  c.drawImage(mark, 340, 36, 100, 100)
  stamp(c, card.date)

  let size = 41
  let lines: string[]
  do {
    c.font = '500 ' + size + 'px Caveat, cursive'
    lines = wrap(c, card.wish)
    if (lines.length * size * 1.24 <= 222) break
    size--
  } while (size > 1)
  const count = Math.max(5, lines.length)
  const step = 222 / count
  c.fillStyle = pine
  for (let i = 0; i < count; i++) {
    const y = 157 + step * (i + 1)
    c.fillStyle = '#795e393f'
    c.fillRect(55, y, 670, 1)
    c.fillStyle = pine
    const line = lines[i - Math.floor((count - lines.length) / 2)]
    if (line) c.fillText(line, 62, y - 6, 654)
  }
  sprig(c)
  c.textAlign = 'center'
  c.font = 'italic 21px Georgia, serif'
  c.fillText(footer, 390, 439)
}

export function WishCard({ card, again }: { card: Card; again: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const [ready, setReady] = useState(false)
  useEffect(() => {
    let active = true
    const logo = new Image()
    logo.src = monogram
    Promise.all([logo.decode(), document.fonts.load('500 41px Caveat').catch(() => [])]).then(() => {
      if (!active) return
      draw(ref.current!, card, logo)
      setReady(true)
    })
    return () => { active = false }
  }, [card])

  function download() {
    const link = document.createElement('a')
    link.download = 'Ravwolf-Wish-' + card.number + '.png'
    link.href = ref.current!.toDataURL('image/png')
    link.click()
  }

  return (
    <section className="collectible" aria-label="Your Christmas wish">
      <canvas width="2340" height="1470" ref={ref} role="img"
        aria-label={`Wish ${card.number}, ${card.date}. ${card.wish} ${footer}`} />
      <div className="actions">
        <button disabled={!ready} onClick={download}>Download card</button>
        <button onClick={again}>Make another wish</button>
      </div>
    </section>
  )
}
