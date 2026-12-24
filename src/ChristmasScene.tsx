import { Landscape } from './Landscape'
import { SantaFlight, type FlightProps } from './SantaFlight'
import { Snowfall } from './Snowfall'

export function ChristmasScene({ onGiftDropReady }: FlightProps) {
  return (
    <main className="scene">
      <Landscape />
      <SantaFlight onGiftDropReady={onGiftDropReady} />
      <Snowfall />
    </main>
  )
}
