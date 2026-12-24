import { useLayoutEffect, useRef } from 'react'
import { gsap } from 'gsap'
import './greeting.css'

export function Greeting({ visible, reduced }: { visible: boolean; reduced: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const root = ref.current!
    const title = root.querySelector('h2')!
    const credit = root.querySelector('p')!
    const stars = root.querySelectorAll('i')
    const timeline = gsap.timeline()
    if (!visible) {
      timeline.to(root, { opacity: 0, duration: reduced ? 0 : 0.36 })
    } else {
      let active = true
      const reveal = () => {
        if (!active) return
        gsap.set(root, { opacity: 1 })
        gsap.set(stars, { opacity: 0 })
        if (reduced) {
          gsap.set([title, credit], { clearProps: 'all' })
          return
        }
        timeline.fromTo(title, { '--ink': '0%', opacity: 0, y: 6 },
          { '--ink': '116%', opacity: 1, y: 0, duration: 1.4, ease: 'sine.inOut' })
          .fromTo(credit, { opacity: 0, y: 8, letterSpacing: '0.45em' },
            { opacity: 1, y: 0, letterSpacing: '0.3em', duration: 0.7, ease: 'power2.out' }, 1.05)
          .fromTo(stars, { opacity: 0, scale: 0.5 },
            { opacity: 0.85, scale: 1, duration: 0.34, stagger: 0.21, repeat: 1, yoyo: true }, 0.28)
      }
      document.fonts.load('100px "Birds of Paradise"').then(reveal, reveal)
      return () => { active = false; timeline.kill() }
    }
    return () => { timeline.kill() }
  }, [visible, reduced])

  return (
    <div className="greeting" ref={ref} aria-hidden={!visible}>
      <h2>Merry Christmas</h2>
      <p>FROM RAVWOLF</p>
      <i /><i /><i /><i />
    </div>
  )
}
