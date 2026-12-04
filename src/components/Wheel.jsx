import { useState } from 'react'
import { avatarColor } from '../art.js'
import { celebrate, clink } from './ui.jsx'

const TASKS = ['aduce gheața 🧊', 'face primul toast 🥂', 'alege muzica 🎶', 'strânge paharele 🥤', 'merge la cumpărături 🛒', 'face poza de grup 📸']

/** Ruleta petrecerii: cine face ce. */
export default function Wheel({ room, totals }) {
  const people = totals.members.map((uid) => ({ uid, name: room.memberNames?.[uid] || '?' }))
  const [task, setTask] = useState(TASKS[0])
  const [angle, setAngle] = useState(0)
  const [spinning, setSpinning] = useState(false)
  const [winner, setWinner] = useState(null)

  if (people.length < 2) return null

  const n = people.length
  const seg = 360 / n
  const R = 100

  const spin = () => {
    if (spinning) return
    const pick = Math.floor(Math.random() * n)
    // segmentul ales ajunge sus, sub ac
    const target = 360 * 6 + (360 - (pick * seg + seg / 2))
    const next = angle - (angle % 360) + target
    setWinner(null)
    setSpinning(true)
    setAngle(next)
    setTimeout(() => {
      setSpinning(false)
      setWinner(people[pick])
      clink()
      celebrate()
    }, 4300)
  }

  const arc = (i) => {
    const a0 = ((i * seg - 90) * Math.PI) / 180
    const a1 = (((i + 1) * seg - 90) * Math.PI) / 180
    const large = seg > 180 ? 1 : 0
    return `M0,0 L${R * Math.cos(a0)},${R * Math.sin(a0)} A${R},${R} 0 ${large} 1 ${R * Math.cos(a1)},${R * Math.sin(a1)} Z`
  }

  return (
    <section className="card stack" style={{ alignItems: 'stretch' }}>
      <h3>🎡 Ruleta petrecerii</h3>
      <p className="muted small">Alege o sarcină și învârte. Roata decide, nu se comentează.</p>
      <div className="task-chips">
        {TASKS.map((t) => (
          <button key={t} className={t === task ? 'on' : ''} onClick={() => setTask(t)}>
            {t}
          </button>
        ))}
      </div>
      <div className="wheel-wrap">
        <div className="wheel-pin" />
        <svg className="wheel" viewBox="-104 -104 208 208" style={{ transform: `rotate(${angle}deg)` }}>
          {people.map((p, i) => {
            const mid = ((i + 0.5) * seg - 90) * (Math.PI / 180)
            return (
              <g key={p.uid}>
                <path d={arc(i)} fill={avatarColor(p.uid)} stroke="#fffdf2" strokeWidth="2" />
                <text
                  x={62 * Math.cos(mid)}
                  y={62 * Math.sin(mid)}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fontFamily="Fredoka, sans-serif"
                  fontWeight="700"
                  fontSize={n > 8 ? 9 : 12}
                  fill="#3a2830"
                  transform={`rotate(${(i + 0.5) * seg} ${62 * Math.cos(mid)} ${62 * Math.sin(mid)})`}
                >
                  {p.name.slice(0, 10)}
                </text>
              </g>
            )
          })}
          <circle r="16" fill="#fffdf2" stroke="#3a2830" strokeOpacity=".2" />
          <text textAnchor="middle" dominantBaseline="middle" fontSize="16">
            🥳
          </text>
        </svg>
      </div>
      {winner && (
        <div className="wheel-result">
          {winner.name} {task}!
        </div>
      )}
      <button className="primary" onClick={spin} disabled={spinning}>
        {spinning ? 'Se învârte…' : 'Învârte roata'}
      </button>
    </section>
  )
}
