import { Ribbon } from './Ribbon'
import { useEffect, useEffectEvent, useRef } from 'react'
import { gsap } from 'gsap'
import santaUrl from '../assets/santa.png'
import { createFlight } from './flight'

type Point = { x: number; y: number }
export type FlightProps = {
  /** Sleigh compartment center in viewport CSS pixels. */
  onGiftDropReady?: (point: Point) => void
}

export function SantaFlight({ onGiftDropReady, onSkyChange }: FlightProps & { onSkyChange: (clear: boolean) => void }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const group = useRef<SVGGElement>(null)
  const sky = useEffectEvent(onSkyChange)
  const notify = useEffectEvent((point: Point) => onGiftDropReady?.(point))

  useEffect(() => {
    const canvas = ref.current!
    const landscape = canvas.parentElement!.querySelector('img')!
    const santa = new Image()
    santa.src = santaUrl
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    let disposed = false
    let ready = false
    let timeline: gsap.core.Timeline | undefined
    const flight = createFlight(canvas, santa, group.current!, () => sky(true), notify)

    function start(delay = 2) {
      timeline?.kill()
      flight.reset()
      if (!ready || motion.matches) return
      sky(false)
      const clock = { seconds: 0 }
      timeline = gsap.timeline({ paused: document.hidden })
        .to(clock, {
          seconds: flight.duration,
          duration: flight.duration,
          ease: 'none',
          onUpdate: () => flight.render(clock.seconds),
          onComplete: flight.reset,
        }, delay)
    }

    function visibility() {
      timeline?.paused(document.hidden)
    }

    function preference() {
      start()
    }

    function replay(event: KeyboardEvent) {
      if (event.target instanceof HTMLTextAreaElement) return
      if (event.key.toLowerCase() === 'r' && !event.repeat &&
          !event.metaKey && !event.ctrlKey && !event.altKey) start(0)
    }

    Promise.all([landscape.decode(), santa.decode()]).then(() => {
      if (disposed) return
      ready = true
      start()
    }).catch(error => {
      if (!disposed) console.error('Could not load Christmas artwork', error)
    })

    window.addEventListener('resize', flight.resize)
    document.addEventListener('visibilitychange', visibility)
    motion.addEventListener('change', preference)
    if (import.meta.env.DEV) window.addEventListener('keydown', replay)
    return () => {
      disposed = true
      timeline?.kill()
      flight.reset()
      window.removeEventListener('resize', flight.resize)
      document.removeEventListener('visibilitychange', visibility)
      motion.removeEventListener('change', preference)
      if (import.meta.env.DEV) window.removeEventListener('keydown', replay)
    }
  }, [])

  return <><Ribbon group={group} /><canvas ref={ref} aria-hidden="true" /></>
}
