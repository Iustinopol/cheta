import { useEffect, useState } from 'react'
import api from './backend/index.js'
import Auth, { ChooseName } from './components/Auth.jsx'
import Home from './components/Home.jsx'
import Room from './components/Room.jsx'
import { Av } from './components/ui.jsx'

const parseHash = () => {
  const m = location.hash.match(/^#\/r\/([A-Za-z0-9]+)/)
  return m ? { page: 'room', roomId: m[1].toUpperCase() } : { page: 'home' }
}

export default function App() {
  const [user, setUser] = useState(undefined)
  const [route, setRoute] = useState(parseHash)

  useEffect(() => api.onAuthChange(setUser), [])
  useEffect(() => {
    const f = () => setRoute(parseHash())
    window.addEventListener('hashchange', f)
    return () => window.removeEventListener('hashchange', f)
  }, [])

  if (user === undefined) return <div className="center muted">Se încarcă…</div>

  return (
    <div className="app">
      <header className="topbar">
        <a href="#/" className="logo" aria-label="Facem chetă – acasă">
          <img src="./logo.png" alt="" width="42" height="42" />
          <span>
            Facem <b>chetă</b>
          </span>
        </a>
        {user && !user.needsName && (
          <div className="me">
            <Av uid={user.uid} name={user.name} size={30} />
            <span className="small" style={{ fontWeight: 700 }}>
              {user.name}
            </span>
            <button className="link" onClick={() => api.signOut()}>
              Ieși
            </button>
          </div>
        )}
      </header>
      {api.mode === 'local' && (
        <div className="demo-banner">
          🧪 Mod demo: datele stau doar pe acest dispozitiv. Ca să fii alt prieten, apasă „Ieși” și intră cu alt nume.
        </div>
      )}
      <main>
        {!user ? (
          <Auth />
        ) : user.needsName ? (
          <ChooseName suggested={user.suggestedName} />
        ) : route.page === 'room' ? (
          <Room key={route.roomId} roomId={route.roomId} user={user} />
        ) : (
          <Home user={user} />
        )}
      </main>
      <p className="credit">
        Desene după poze de la{' '}
        <a href="https://world.openfoodfacts.org" target="_blank" rel="noreferrer">
          Open Food Facts
        </a>{' '}
        și{' '}
        <a href="./drinks/CREDITS.txt" target="_blank" rel="noreferrer">
          Wikimedia Commons
        </a>{' '}
        (CC BY-SA)
      </p>
    </div>
  )
}
