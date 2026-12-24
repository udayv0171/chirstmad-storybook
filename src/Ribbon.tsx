import type { Ref } from 'react'
import combomark from '../assets/ravwolf_combomark.png'

export function Ribbon({ group }: { group: Ref<SVGGElement> }) {
  return (
    <svg aria-hidden="true">
      <defs>
        <linearGradient id="folds" x2="100%" y2="20%">
          <stop stopColor="#24134F" />
          <stop offset=".13" stopColor="#7B5EE8" />
          <stop offset=".32" stopColor="#382080" />
          <stop offset=".65" stopColor="#6145BB" />
          <stop offset=".88" stopColor="#382080" />
          <stop offset=".95" stopColor="#7B5EE8" />
          <stop offset="1" stopColor="#24134F" />
        </linearGradient>
        <linearGradient id="satin" x2="0" y2="100%">
          <stop stopColor="#24134F" stopOpacity=".55" />
          <stop offset=".2" stopColor="#A896F5" stopOpacity=".38" />
          <stop offset=".56" stopColor="#382080" stopOpacity=".12" />
          <stop offset=".85" stopColor="#24134F" stopOpacity=".44" />
          <stop offset="1" stopColor="#A896F5" stopOpacity=".42" />
        </linearGradient>
        <path id="cloth" />
      </defs>
      <g ref={group} visibility="hidden" stroke="#D9B66F" fill="none">
        <path d="M-15 -17L0 0L-15 17" strokeWidth="1.6" />
        <use href="#cloth" fill="url(#folds)" />
        <use href="#cloth" fill="url(#satin)" stroke="none" />
        <path id="hem" strokeWidth="1.2" />
        <image href={combomark} x="-175" y="-12" width="144" height="24"
          preserveAspectRatio="xMidYMid meet" />
      </g>
    </svg>
  )
}

export function createRibbon(group: SVGGElement) {
  const cloth = group.ownerSVGElement!.querySelector('#cloth')!
  const hem = group.querySelector('#hem')!
  const logo = group.querySelector('image')!

  function draw(x: number, y: number, bank: number, w: number, time: number) {
    const scale = Math.max(0.59, w / 400)
    const phase = time * 3.4
    const mid = 3 * Math.sin(phase - 1.7)
    const tail = 8 * Math.sin(phase - 4) + 2 * Math.sin(phase * 1.6)
    const forward = (v: number) =>
      `M-211 ${v + tail} Q-167 ${v + 2 * mid - tail / 2} -113 ${v + mid} T-14 ${v}`
    const back = (v: number) =>
      `Q-59 ${v + tail / 2} -113 ${v + mid} T-211 ${v + tail}`

    group.setAttribute('transform', `translate(${x} ${y}) rotate(${bank * 180 / Math.PI}) translate(${-w * .14} ${-w * .039}) scale(${scale})`)
    group.setAttribute('visibility', 'visible')
    cloth.setAttribute('d', `${forward(-24)} V24 ${back(24)} L-193 ${tail} Z`)
    hem.setAttribute('d', `${forward(-20)} M-14 20 ${back(20)}`)
    // Move the whole mark with the cloth, keeping its proportions fixed.
    logo.setAttribute('transform', `translate(0 ${mid * .6 + tail * .1}) rotate(${-tail * .27} -103 0)`)
    return x - w * .14 - 211 * scale
  }
  return { draw, hide: () => group.setAttribute('visibility', 'hidden') }
}
