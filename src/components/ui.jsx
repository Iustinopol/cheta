import { useEffect, useState } from 'react'
import confetti from 'canvas-confetti'
import { avatarColor } from '../art.js'

export function Av({ uid, name, size = 28 }) {
  return (
    <span className="av" style={{ background: avatarColor(uid), '--s': `${size}px` }} title={name} aria-hidden="true">
      {(name || '?').trim().slice(0, 1).toUpperCase()}
    </span>
  )
}

/** Avatare suprapuse, ex. pentru cine a ales un produs */
export function Avs({ people, max = 4, size = 26 }) {
  const shown = people.slice(0, max)
  return (
    <span className="avs" aria-label={people.map((p) => p.name).join(', ')}>
      {shown.map((p) => (
        <Av key={p.uid} uid={p.uid} name={p.name} size={size} />
      ))}
      {people.length > max && <span className="more">+{people.length - max}</span>}
    </span>
  )
}

export function celebrate() {
  const colors = ['#f5a524', '#ffd36b', '#e94b8a', '#2fa65a', '#5ab0f0']
  const opts = { colors, disableForReducedMotion: true, zIndex: 100 }
  confetti({ ...opts, particleCount: 90, spread: 75, origin: { y: 0.7 } })
  setTimeout(() => confetti({ ...opts, particleCount: 50, angle: 60, spread: 60, origin: { x: 0, y: 0.8 } }), 180)
  setTimeout(() => confetti({ ...opts, particleCount: 50, angle: 120, spread: 60, origin: { x: 1, y: 0.8 } }), 300)
}

function parseTarget(date, time) {
  const [y, m, d] = String(date || '').split('-').map(Number)
  if (!y || !m || !d) return null
  const [hh, mm] = String(time || '21:00').split(':').map(Number)
  return new Date(y, m - 1, d, hh || 0, mm || 0)
}

const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`

export function countdownText(date, time, now = new Date()) {
  const start = parseTarget(date, time)
  if (!start) return null
  const [y, m, d] = date.split('-').map(Number)
  const isNYE = m === 12 && d === 31
  const midnight = new Date(y, m - 1, d + 1, 0, 0)
  const diff = start - now
  if (diff > 0) {
    const days = Math.floor(diff / 86400000)
    const hours = Math.floor((diff % 86400000) / 3600000)
    const mins = Math.floor((diff % 3600000) / 60000)
    if (days >= 3) return `⏳ Mai sunt ${plural(days, 'zi', 'zile')}`
    if (days >= 1) return `⏳ Mai sunt ${plural(days, 'zi', 'zile')} și ${plural(hours, 'oră', 'ore')}`
    return `⏳ Începe în ${hours ? `${hours}h ` : ''}${mins}m`
  }
  if (isNYE && now < midnight) {
    const left = midnight - now
    return `🎆 ${Math.floor(left / 3600000)}h ${Math.floor((left % 3600000) / 60000)}m până la Anul Nou!`
  }
  if (now - start < 14 * 3600000) return '🎉 Petrecerea e în toi!'
  return null
}

export function Countdown({ date, time }) {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 30000)
    return () => clearInterval(t)
  }, [])
  const txt = countdownText(date, time, now)
  return txt ? <span className="countdown">{txt}</span> : null
}

/** Sticla „zboară” din card în tab-ul Listă, ca la un coș de cumpărături. */
export function flyToList(fromEl) {
  try {
    navigator.vibrate?.(12)
    if (!fromEl || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const target = document.querySelector('.bottom-nav button[data-tab="list"]')
    if (!target) return
    const a = fromEl.getBoundingClientRect()
    const b = target.getBoundingClientRect()
    const ghost = fromEl.cloneNode(true)
    Object.assign(ghost.style, {
      position: 'fixed',
      left: `${a.left}px`,
      top: `${a.top}px`,
      width: `${a.width}px`,
      height: `${a.height}px`,
      zIndex: 90,
      pointerEvents: 'none',
      transition: 'transform .65s cubic-bezier(.5,-0.3,.7,.6), opacity .65s ease-in',
    })
    document.body.appendChild(ghost)
    const dx = b.left + b.width / 2 - (a.left + a.width / 2)
    const dy = b.top + b.height / 2 - (a.top + a.height / 2)
    requestAnimationFrame(() => {
      ghost.style.transform = `translate(${dx}px, ${dy}px) scale(.18) rotate(-25deg)`
      ghost.style.opacity = '0.4'
    })
    setTimeout(() => {
      ghost.remove()
      target.classList.remove('bump')
      void target.offsetWidth
      target.classList.add('bump')
    }, 650)
  } catch {
    /* doar decor */
  }
}

/** Sunet scurt de pahare ciocnite, generat (fără fișiere). */
export function clink() {
  try {
    const C = window.AudioContext || window.webkitAudioContext
    if (!C) return
    const ctx = new C()
    ;[1, 1.5, 2.3].forEach((m, i) => {
      const o = ctx.createOscillator()
      const g = ctx.createGain()
      o.type = 'sine'
      o.frequency.value = 1760 * m
      g.gain.setValueAtTime(0.0001, ctx.currentTime)
      g.gain.exponentialRampToValueAtTime(0.18 / (i + 1), ctx.currentTime + 0.01)
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.9)
      o.connect(g).connect(ctx.destination)
      o.start()
      o.stop(ctx.currentTime + 1)
    })
    setTimeout(() => ctx.close(), 1200)
  } catch {
    /* fără sunet */
  }
}
