import { useState } from 'react'
import api from '../backend/index.js'

const ERRORS = {
  'auth/invalid-credential': 'Email sau parolă greșită.',
  'auth/email-already-in-use': 'Există deja un cont cu acest email.',
  'auth/weak-password': 'Parola trebuie să aibă minim 6 caractere.',
  'auth/invalid-email': 'Email invalid.',
  'auth/popup-closed-by-user': 'Ai închis fereastra Google.',
}
const msg = (e) => ERRORS[e?.code] || e?.message || 'A apărut o eroare.'

export default function Auth() {
  const [tab, setTab] = useState('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)

  const run = async (fn) => {
    setErr('')
    setBusy(true)
    try {
      await fn()
    } catch (e) {
      setErr(msg(e))
    } finally {
      setBusy(false)
    }
  }

  const hero = (
    <div className="hero">
      <h1>Organizați petrecerea împreună</h1>
      <p className="muted">
        Fiecare alege ce bea și ce mănâncă, vedeți totalul, iar banii ajung la host prin IBAN.
      </p>
    </div>
  )

  if (api.mode === 'local') {
    return (
      <div className="narrow">
        {hero}
        <form
          className="card stack"
          onSubmit={(e) => {
            e.preventDefault()
            if (name.trim()) run(() => api.localLogin(name))
          }}
        >
          <label>
            Cum te cheamă?
            <input autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder="ex. Andrei" />
          </label>
          <button className="primary" disabled={!name.trim() || busy}>
            Intră
          </button>
        </form>
      </div>
    )
  }

  return (
    <div className="narrow">
      {hero}
      <div className="card stack">
        <div className="seg">
          <button className={tab === 'login' ? 'on' : ''} onClick={() => setTab('login')}>
            Autentificare
          </button>
          <button className={tab === 'signup' ? 'on' : ''} onClick={() => setTab('signup')}>
            Cont nou
          </button>
        </div>
        <form
          className="stack"
          onSubmit={(e) => {
            e.preventDefault()
            run(async () => {
              if (tab === 'signup') {
                if (!name.trim()) throw new Error('Completează numele.')
                await api.signUp(name, email, password)
                location.reload() // ca numele nou să apară peste tot
              } else await api.signIn(email, password)
            })
          }}
        >
          {tab === 'signup' && (
            <label>
              Nume
              <input value={name} onChange={(e) => setName(e.target.value)} placeholder="ex. Andrei" />
            </label>
          )}
          <label>
            Email
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
          </label>
          <label>
            Parolă
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={tab === 'signup' ? 'new-password' : 'current-password'}
            />
          </label>
          {err && <div className="error">{err}</div>}
          <button className="primary" disabled={busy}>
            {tab === 'signup' ? 'Creează cont' : 'Intră'}
          </button>
        </form>
        <div className="or">sau</div>
        <button className="secondary" disabled={busy} onClick={() => run(api.signInGoogle)}>
          Continuă cu Google
        </button>
      </div>
    </div>
  )
}
