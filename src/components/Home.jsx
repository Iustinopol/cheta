import { useEffect, useState } from 'react'
import api from '../backend/index.js'

export default function Home({ user }) {
  const [rooms, setRooms] = useState(null)
  const [name, setName] = useState('Revelion 2027')
  const [date, setDate] = useState('2026-12-31')
  const [code, setCode] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => api.watchMyRooms(user.uid, setRooms), [user.uid])

  const create = async (e) => {
    e.preventDefault()
    setBusy(true)
    setErr('')
    try {
      const id = await api.createRoom({ name: name.trim(), date }, user)
      location.hash = `#/r/${id}`
    } catch (e) {
      setErr(e.message)
      setBusy(false)
    }
  }

  const join = (e) => {
    e.preventDefault()
    const c = code.trim().toUpperCase().replace(/.*#\/R\//, '')
    if (c) location.hash = `#/r/${c}`
  }

  return (
    <div className="narrow stack-lg">
      <section>
        <h2>Camerele mele</h2>
        {rooms === null ? (
          <p className="muted">Se încarcă…</p>
        ) : rooms.length === 0 ? (
          <p className="muted">Nu ești încă în nicio cameră. Creează una sau intră cu un cod.</p>
        ) : (
          <div className="stack">
            {rooms.map((r) => (
              <a key={r.id} href={`#/r/${r.id}`} className="card room-link">
                <div>
                  <strong>{r.name}</strong>
                  <div className="muted small">
                    {r.date && new Date(r.date).toLocaleDateString('ro-RO', { day: 'numeric', month: 'long', year: 'numeric' })}
                    {' · '}
                    {r.members.length} {r.members.length === 1 ? 'persoană' : 'persoane'}
                    {r.hostId === user.uid && ' · tu ești host'}
                  </div>
                </div>
                <span className="code">{r.id}</span>
              </a>
            ))}
          </div>
        )}
      </section>

      <section className="card stack">
        <h3>Intră într-o cameră</h3>
        <form className="row" onSubmit={join}>
          <input
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="Cod (ex. K7M2QX)"
            style={{ textTransform: 'uppercase' }}
          />
          <button className="secondary" disabled={!code.trim()}>
            Intră
          </button>
        </form>
      </section>

      <section className="card stack">
        <h3>Creează o cameră nouă</h3>
        <p className="muted small">
          Tu vei fi hostul. Camera vine cu o listă de băuturi și mâncare cu prețuri estimative, pe care le poți
          modifica.
        </p>
        <form className="stack" onSubmit={create}>
          <label>
            Nume petrecere
            <input value={name} onChange={(e) => setName(e.target.value)} />
          </label>
          <label>
            Data
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          </label>
          {err && <div className="error">{err}</div>}
          <button className="primary" disabled={!name.trim() || busy}>
            {busy ? 'Se creează…' : 'Creează camera'}
          </button>
        </form>
      </section>
    </div>
  )
}
