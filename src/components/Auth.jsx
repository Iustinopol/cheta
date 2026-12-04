import { useState } from 'react'
import api from '../backend/index.js'
import Shelf from './Shelf.jsx'

const ERRORS = {
  'auth/invalid-credential': 'Email sau parolă greșită.',
  'auth/email-already-in-use': 'Există deja un cont cu acest email. Intră în cont.',
  'auth/weak-password': 'Parola trebuie să aibă minim 6 caractere.',
  'auth/invalid-email': 'Email-ul nu pare corect.',
  'auth/popup-closed-by-user': 'Ai închis fereastra Google.',
  'auth/too-many-requests': 'Prea multe încercări. Mai încearcă peste un minut.',
  'auth/missing-password': 'Scrie parola.',
  'auth/user-not-found': 'Nu există cont cu acest email. Fă-ți unul la „Cont nou”.',
  'auth/wrong-password': 'Email sau parolă greșită.',
  'permission-denied': 'Nu s-a putut salva. Reîncarcă pagina și mai încearcă o dată.',
  'auth/operation-not-allowed': 'Login-ul cu email nu e activ încă. Încearcă cu Google.',
}
const msg = (e) => ERRORS[e?.code] || e?.message || 'A apărut o eroare.'

function Hero() {
  return (
    <div className="hero">
      <img src="./logo.svg" alt="Facem chetă" width="120" height="120" style={{ borderRadius: 28, boxShadow: "0 14px 40px -10px #000c", margin: "8px auto 4px", display: "block" }} />
      <Shelf />
      <h1>
        Petrecerea se <em>organizează singură</em>
      </h1>
      <p className="muted">Alegeți împreună ce beți și ce mâncați, vedeți cât dă fiecare și strângeți banii fără bătăi de cap.</p>
    </div>
  )
}

function How() {
  return (
    <div className="how">
      <div>
        <b>🛒</b>Alegi ce vrei
      </div>
      <div>
        <b>✋</b>Vă puneți de acord
      </div>
      <div>
        <b>💸</b>Trimiți partea ta
      </div>
    </div>
  )
}

// După primul login cu Google: își alege numele pe care îl văd prietenii
export function ChooseName({ suggested = '' }) {
  const [name, setName] = useState(suggested)
  const [err, setErr] = useState('')
  const [busy, setBusy] = useState(false)
  const ok = name.trim().length > 0

  return (
    <div className="narrow">
      <form
        className="card stack"
        style={{ marginTop: 24 }}
        onSubmit={async (e) => {
          e.preventDefault()
          if (!ok) return
          setErr('')
          setBusy(true)
          try {
            await api.setMyName(name)
          } catch (e2) {
            setErr(msg(e2))
            setBusy(false)
          }
        }}
      >
        <h2 style={{ margin: 0 }}>Cum să-ți spunem? 👋</h2>
        <p className="muted small" style={{ margin: 0 }}>
          Ăsta e numele pe care îl văd prietenii în camere. Poate fi și o poreclă.
        </p>
        <label>
          Numele tău
          <input
            autoFocus
            value={name}
            maxLength={40}
            onChange={(e) => setName(e.target.value)}
            placeholder="ex. Andrei"
            autoComplete="nickname"
          />
        </label>
        {err && <div className="error">{err}</div>}
        <button className="primary big" disabled={!ok || busy}>
          Continuă 🎉
        </button>
        <button type="button" className="link" onClick={() => api.signOut()}>
          Nu ești tu? Ieși
        </button>
      </form>
    </div>
  )
}

export default function Auth() {
  const [tab, setTab] = useState('signup')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [err, setErr] = useState('')
  const [info, setInfo] = useState('')
  const [busy, setBusy] = useState(false)

  const run = async (fn) => {
    setErr('')
    setInfo('')
    setBusy(true)
    try {
      await fn()
    } catch (e) {
      setErr(msg(e))
    } finally {
      setBusy(false)
    }
  }

  if (api.mode === 'local') {
    return (
      <div className="narrow">
        <Hero />
        <How />
        <form
          className="card stack"
          onSubmit={(e) => {
            e.preventDefault()
            if (name.trim()) run(() => api.localLogin(name))
          }}
        >
          <label>
            Cum te cheamă?
            <input autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder="ex. Andrei" autoComplete="given-name" />
          </label>
          <button className="primary big" disabled={!name.trim() || busy}>
            Intră 🎉
          </button>
        </form>
      </div>
    )
  }

  return (
    <div className="narrow">
      <Hero />
      <How />
      <div className="card stack">
        <button className="secondary" style={{ minHeight: 52 }} disabled={busy} onClick={() => run(api.signInGoogle)}>
          <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
            <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
            <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
            <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2c-2 1.5-4.5 2.4-7.2 2.4-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
            <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
          </svg>
          Continuă cu Google
        </button>
        <div className="or">sau cu email</div>
        <div className="seg">
          <button type="button" className={tab === 'signup' ? 'on' : ''} onClick={() => setTab('signup')}>
            Cont nou
          </button>
          <button type="button" className={tab === 'login' ? 'on' : ''} onClick={() => setTab('login')}>
            Am deja cont
          </button>
        </div>
        <form
          className="stack"
          onSubmit={(e) => {
            e.preventDefault()
            run(async () => {
              if (tab === 'signup') {
                if (!name.trim()) throw new Error('Scrie-ți numele, ca prietenii să știe cine ești.')
                await api.signUp(name, email, password)
              } else await api.signIn(email, password)
            })
          }}
        >
          {tab === 'signup' && (
            <label>
              Numele tău
              <input value={name} maxLength={40} onChange={(e) => setName(e.target.value)} placeholder="ex. Andrei" autoComplete="nickname" />
            </label>
          )}
          <label>
            Email
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
          </label>
          <label>
            Parolă {tab === 'signup' && <span className="muted tiny">(minim 6 caractere)</span>}
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete={tab === 'signup' ? 'new-password' : 'current-password'}
            />
          </label>
          {err && <div className="error">{err}</div>}
          <button className="primary big" disabled={busy}>
            {tab === 'signup' ? 'Creează cont' : 'Intră'}
          </button>
          {tab === 'login' && (
            <button
              type="button"
              className="link"
              onClick={() =>
                run(async () => {
                  if (!email.trim()) throw new Error('Scrie mai întâi email-ul contului.')
                  await api.resetPassword(email)
                  setErr('')
                  setInfo('Ți-am trimis pe email un link pentru parolă nouă.')
                })
              }
            >
              Ai uitat parola?
            </button>
          )}
          {info && <div className="muted small">{info}</div>}
        </form>
      </div>
    </div>
  )
}
