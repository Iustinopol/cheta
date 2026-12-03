import { useEffect, useState } from 'react'
import { ChevronRight, PartyPopper, KeyRound } from 'lucide-react'
import api from '../backend/index.js'
import { fmtDate } from '../util.js'
import { Countdown } from './ui.jsx'

export default function Home({ user }) {
  const [rooms, setRooms] = useState(null)
  const [name, setName] = useState('Revelion 2027')
  const [date, setDate] = useState('2026-12-31')
  const [time, setTime] = useState('21:00')
  const [code, setCode] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const [creating, setCreating] = useState(false)

  useEffect(() => api.watchMyRooms(user.uid, setRooms), [user.uid])

  const create = async (e) => {
    e.preventDefault()
    setBusy(true)
    setErr('')
    try {
      const id = await api.createRoom({ name: name.trim(), date, time }, user)
      location.hash = `#/r/${id}`
    } catch (e) {
      setErr(e.message)
      setBusy(false)
    }
  }

  const join = (e) => {
    e.preventDefault()
    const c = code
      .trim()
      .toUpperCase()
      .replace(/.*#\/R\//, '')
      .replace(/[^A-Z0-9]/g, '')
    if (c) location.hash = `#/r/${c}`
  }

  const empty = rooms && rooms.length === 0

  return (
    <div className="narrow stack-lg">
      <div>
        <h2 style={{ fontSize: '2rem' }}>Salut, {user.name}! 👋</h2>
        <p className="muted">{empty ? 'Hai să organizăm o petrecere.' : 'Petrecerile tale'}</p>
      </div>

      {rooms === null && <p className="muted">Se încarcă…</p>}
      {rooms?.map((r) => (
        <a key={r.id} href={`#/r/${r.id}`} className="card room-link">
          <div className="stack" style={{ gap: 4 }}>
            <h3>{r.name}</h3>
            <div className="muted small">
              {r.date && <>{fmtDate(r.date, { day: 'numeric', month: 'long' })} · </>}
              {r.members.length} {r.members.length === 1 ? 'persoană' : 'persoane'}
              {r.hostId === user.uid && ' · tu ești host'}
            </div>
            <div>
              <Countdown date={r.date} time={r.time} />
            </div>
          </div>
          <ChevronRight className="gold" />
        </a>
      ))}

      {!creating ? (
        <button className="primary big" onClick={() => setCreating(true)}>
          <PartyPopper size={20} /> Organizează o petrecere
        </button>
      ) : (
        <form className="card stack" onSubmit={create}>
          <h3>Petrecere nouă</h3>
          <p className="muted small">Tu vei fi hostul. Primești o listă cu peste 100 de băuturi și mâncare, cu prețuri estimative.</p>
          <label>
            Cum se numește?
            <input value={name} onChange={(e) => setName(e.target.value)} autoFocus />
          </label>
          <div className="row">
            <label>
              Data
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </label>
            <label>
              Ora
              <input type="time" value={time} onChange={(e) => setTime(e.target.value)} />
            </label>
          </div>
          {err && <div className="error">{err}</div>}
          <button className="primary big" disabled={!name.trim() || busy}>
            {busy ? 'Se creează…' : 'Creează camera 🎉'}
          </button>
          <button type="button" className="link" onClick={() => setCreating(false)}>
            Anulează
          </button>
        </form>
      )}

      <form className="card stack" onSubmit={join}>
        <h3>
          <KeyRound size={18} style={{ verticalAlign: '-3px' }} /> Ai primit un cod?
        </h3>
        <div className="row">
          <input
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="ex. K7M2QX"
            style={{ textTransform: 'uppercase', letterSpacing: 2 }}
            aria-label="Codul camerei"
          />
          <button className="secondary" disabled={!code.trim()}>
            Intră
          </button>
        </div>
      </form>
    </div>
  )
}
