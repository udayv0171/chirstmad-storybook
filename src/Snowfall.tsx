import { useEffect, useRef } from 'react'
import { startSnowfall } from './snowfallEngine'

export function Snowfall() {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (ref.current) return startSnowfall(ref.current)
  }, [])

  return <canvas ref={ref} aria-hidden="true" />
}
