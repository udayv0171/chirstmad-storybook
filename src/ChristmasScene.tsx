import { useEffect, useState } from 'react'
import { Landscape } from './Landscape'
import { SantaFlight, type FlightProps } from './SantaFlight'
import { Snowfall } from './Snowfall'
import { Delivery } from './Delivery'

export function ChristmasScene({ onGiftDropReady }: FlightProps) {
  const [clear, setClear] = useState(false)
  const [drop, setDrop] = useState<{ x: number; y: number } | null>(null)
  const [reduced, setReduced] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  useEffect(() => {
    const motion = matchMedia('(prefers-reduced-motion: reduce)')
    function update() { setReduced(motion.matches) }
    motion.addEventListener('change', update)
    return () => motion.removeEventListener('change', update)
  }, [])

  return (
    <main className="scene">
      <Landscape />
      <SantaFlight onSkyChange={setClear} onGiftDropReady={point => {
        setDrop(current => current ?? point)
        onGiftDropReady?.(point)
      }} />
      <Snowfall />
      <Delivery clear={clear} drop={drop} reduced={reduced} />
    </main>
  )
}
