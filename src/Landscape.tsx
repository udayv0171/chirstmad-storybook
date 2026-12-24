import landscape from '../assets/landscape.png'

export function Landscape() {
  return (
    <img
      className="landscape"
      src={landscape}
      alt="A snowy town square with warmly lit houses beneath a midnight sky"
      draggable={false}
      fetchPriority="high"
    />
  )
}
