import { Greeting } from './Greeting'
import { useLayoutEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { WishCard, newCard, type Card } from './WishCard'
import '@fontsource/caveat/latin-500.css'
import './delivery.css'

type Stage = 'waiting' | 'falling' | 'landed' | 'open' | 'card'
type Props = { clear: boolean; drop: { x: number; y: number } | null; reduced: boolean }

export function Delivery({ clear, drop, reduced }: Props) {
  const [stage, setStage] = useState<Stage>('waiting')
  const [wish, setWish] = useState('')
  const [card, setCard] = useState<Card>()
  const box = useRef<HTMLButtonElement>(null)
  const shadow = useRef<HTMLDivElement>(null)
  const particles = useRef<HTMLDivElement>(null)
  const submitted = useRef(false)
  const returning = useRef(false)

  useLayoutEffect(() => {
    if (stage === 'waiting' && drop) setStage('falling')
    if (reduced && (stage === 'waiting' || stage === 'falling')) setStage('landed')
    if (stage === 'landed' && returning.current) box.current?.focus()
    if (reduced) return
    const ctx = gsap.context(() => {
      if (stage === 'falling' && drop) {
        const rect = box.current!.getBoundingClientRect()
        gsap.timeline({ onComplete: () => setStage('landed') })
          .fromTo(box.current, {
            x: drop.x - rect.left - rect.width / 2,
            y: drop.y - rect.top - rect.height / 2,
            scale: 0.14, rotation: -12,
          }, { y: 0, duration: 1.48, ease: 'power1.in' })
          .to(box.current, { scale: 1, rotation: 4, x: 0, duration: 1.48, ease: 'power1.in' }, 0)
          .from(shadow.current, { opacity: 0, scale: 0.35, duration: 0.68 }, 0.8)
      }
      if (stage === 'landed' && !returning.current) {
        gsap.timeline().fromTo(box.current, { rotation: 4 }, {
          y: -14, rotation: -3, duration: 0.16, ease: 'power2.out',
        }).to(box.current, { y: 0, rotation: 0, duration: 0.23, ease: 'bounce.out' })
      }
      if ((stage === 'landed' && !returning.current) || stage === 'open') {
        const gold = stage === 'open'
        gsap.fromTo(particles.current!.children, { opacity: 1, scale: 1 }, {
          x: () => gsap.utils.random(-110, 110),
          y: () => gold ? gsap.utils.random(-175, -55) : gsap.utils.random(-46, -5),
          duration: gold ? 1.15 : 0.55, opacity: 0, scale: 0.3, ease: 'power2.out',
          stagger: gold ? 0.015 : 0.002,
        })
      }
    })
    return () => ctx.revert()
  }, [stage, drop, reduced])

  return (
    <div className={'delivery ' + stage}>
      <Greeting visible={stage === 'landed' && (reduced || clear)} reduced={reduced} />
      <div className="brand" role="img" aria-label="Ravwolf" />
      <div className="parcel">
        <div className="shadow" ref={shadow} />
        <button aria-label="Open your Christmas gift" ref={box} className="gift"
          disabled={stage !== 'landed'} onClick={() => setStage('open')}>
          <span className="base" /><span className="lid" />
        </button>
        <div className="burst" ref={particles} aria-hidden="true">
          {Array.from({ length: 24 }, (_, i) => <i key={i} />)}
        </div>
        {stage === 'landed' && <div className="hint">Something for you.</div>}
      </div>
      {(stage === 'open' || stage === 'card') && <div className="overlay">
        {stage === 'open' ? (
          <form className="stationery" onSubmit={event => {
            event.preventDefault()
            if (submitted.current || !wish.trim() || wish.length > 300) return
            submitted.current = true
            setCard(newCard(wish.trim()))
            setStage('card')
          }}>
            <div className="ornament" aria-hidden="true"><i /></div>
            <h1>Make a wish.</h1>
            <p>A little Christmas magic, from Ravwolf.</p>
            <textarea autoFocus required aria-label="Your Christmas wish" maxLength={300}
              placeholder="This Christmas, I wish for..." value={wish}
              onChange={event => setWish(event.target.value)} />
            <div className="counter">{wish.length} / 300</div>
            <button disabled={!wish.trim()}>Send my wish</button>
          </form>
        ) : card && <WishCard card={card} again={() => {
          returning.current = true
          submitted.current = false
          setWish('')
          setCard(undefined)
          setStage('landed')
        }} />}
      </div>}
    </div>
  )
}
