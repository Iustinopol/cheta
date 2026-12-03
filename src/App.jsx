import { useEffect, useState } from 'react'
import api from './backend/index.js'
import Auth from './components/Auth.jsx'
import Home from './components/Home.jsx'
import Room from './components/Room.jsx'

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
        <a href="#/" className="logo">
          🥂 Cheta
        </a>
        {user && (
          <div className="me">
            <span className="muted small">{user.name}</span>
            <button className="link" onClick={() => api.signOut()}>
              Ieși
            </button>
          </div>
        )}
      </header>
      {api.mode === 'local' && (
        <div className="demo-banner">
          Mod demo: datele stau doar pe acest dispozitiv. Ca să testezi ca alt prieten, apasă „Ieși” și intră cu alt nume.
        </div>
      )}
      <main>
        {!user ? (
          <Auth />
        ) : route.page === 'room' ? (
          <Room key={route.roomId} roomId={route.roomId} user={user} />
        ) : (
          <Home user={user} />
        )}
      </main>
    </div>
  )
}
