import type { Ref } from 'react'

export function Ribbon({ group }: { group: Ref<SVGGElement> }) {
  return (
    <svg aria-hidden="true">
      <defs>
        <linearGradient id="folds">
          <stop stopColor="#651124" />
          <stop offset=".25" stopColor="#991F29" />
          <stop offset=".55" stopColor="#b12b31" />
          <stop offset=".85" stopColor="#991F29" />
          <stop offset="1" stopColor="#701420" />
        </linearGradient>
        <pattern id="weave" width="3" height="3" patternUnits="userSpaceOnUse">
          <path d="M0 0H3M0 0V3" stroke="#F5D895" opacity=".12" />
        </pattern>
      </defs>
      <g ref={group} visibility="hidden" stroke="#F5D895" fill="none">
        <path d="M-15 -17L0 0L-15 17" strokeWidth="1.6" />
        <path id="cloth" fill="url(#folds)" />
        <use href="#cloth" fill="url(#weave)" stroke="none" />
        <path id="hem" strokeWidth="1.3" />
        <path id="baseline" stroke="none" />
        <text fill="#F5D895" stroke="none" fontFamily="Georgia, serif" fontWeight="500"
          fontSize="24" letterSpacing="3" textAnchor="middle">
          <textPath href="#baseline" startOffset="50%">RAVWOLF</textPath>
        </text>
      </g>
    </svg>
  )
}

export function createRibbon(group: SVGGElement) {
  const cloth = group.querySelector('#cloth')!
  const hem = group.querySelector('#hem')!
  const baseline = group.querySelector('#baseline')!

  function draw(x: number, y: number, bank: number, w: number, time: number) {
    const scale = Math.max(0.59, w / 400)
    const phase = time * 3.4
    const mid = 4 * Math.sin(phase - 1.7)
    const tail = 8 * Math.sin(phase - 4) + 2 * Math.sin(phase * 1.6)
    const forward = (v: number) =>
      `M-211 ${v + tail} Q-167 ${v + 2 * mid - tail / 2} -113 ${v + mid} T-14 ${v}`
    const back = (v: number) =>
      `Q-59 ${v + tail / 2} -113 ${v + mid} T-211 ${v + tail}`

    group.setAttribute('transform', `translate(${x} ${y}) rotate(${bank * 180 / Math.PI}) translate(${-w * .14} ${-w * .039}) scale(${scale})`)
    group.setAttribute('visibility', 'visible')
    cloth.setAttribute('d', `${forward(-21)} V21 ${back(21)} L-193 ${tail} Z`)
    hem.setAttribute('d', `${forward(-17)} M-14 17 ${back(17)}`)
    baseline.setAttribute('d', `M-193 ${tail + 8} Q-167 ${8 + 2 * mid - tail / 2} -113 ${8 + mid} T-14 8`)
    return x - w * .14 - 211 * scale
  }
  return { draw, hide: () => group.setAttribute('visibility', 'hidden') }
}
