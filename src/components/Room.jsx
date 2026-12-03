import { useEffect, useMemo, useState } from 'react'
import api from '../backend/index.js'
import { computeTotals, fmtDate, lei } from '../util.js'
import ChooseTab from './ChooseTab.jsx'
import ListTab from './ListTab.jsx'
import PeopleTab from './PeopleTab.jsx'
import PayTab from './PayTab.jsx'
import HostTab from './HostTab.jsx'

export default function Room({ roomId, user }) {
  const [room, setRoom] = useState(undefined)
  const [preview, setPreview] = useState(undefined)
  const [items, setItems] = useState([])
  const [picks, setPicks] = useState({})
  const [tab, setTab] = useState('choose')
  const [joining, setJoining] = useState(false)

  const isMember = !!room?.members?.includes(user.uid)

  // Întâi verificăm camera (fără să fim membri), apoi ascultăm live.
  useEffect(() => {
    let off = () => {}
    api.getRoom(roomId).then((r) => {
      setPreview(r)
      if (r?.members?.includes(user.uid)) off = api.watchRoom(roomId, setRoom)
      else setRoom(null)
    })
    return () => off()
  }, [roomId, user.uid, joining])

  useEffect(() => {
    if (!isMember) return
    const a = api.watchItems(roomId, setItems)
    const b = api.watchPicks(roomId, setPicks)
    return () => {
      a()
      b()
    }
  }, [roomId, isMember])

  const totals = useMemo(() => (room && isMember ? computeTotals(room, items, picks) : null), [room, items, picks, isMember])

  if (preview === undefined || room === undefined) return <div className="center muted">Se încarcă…</div>

  if (!preview)
    return (
      <div className="narrow card stack">
        <h2>Camera „{roomId}” nu există</h2>
        <p className="muted">Verifică codul primit de la host.</p>
        <a href="#/" className="secondary btn">
          Înapoi
        </a>
      </div>
    )

  if (!isMember)
    return (
      <div className="narrow card stack">
        <p className="muted small">Ai fost invitat la</p>
        <h2>{preview.name}</h2>
        <p className="muted">
          Host: <strong>{preview.hostName}</strong> · {preview.members.length} persoane în cameră
        </p>
        <button
          className="primary"
          disabled={joining}
          onClick={async () => {
            setJoining(true)
            await api.joinRoom(roomId, user)
            setJoining(false)
          }}
        >
          Intră în cameră
        </button>
      </div>
    )

  const isHost = room.hostId === user.uid
  const pending = items.filter((i) => i.status === 'pending').length
  const me = totals.perPerson[user.uid]

  const tabs = [
    ['choose', 'Alege'],
    ['list', `Listă${me && !me.agreed && Object.keys(totals.perItem).length ? ' •' : ''}`],
    ['people', 'Oameni'],
    ['pay', 'Plată'],
    ...(isHost ? [['host', `Host${pending ? ` (${pending})` : ''}`]] : []),
  ]

  return (
    <div className="room">
      <div className="room-head">
        <div>
          <h2>{room.name}</h2>
          <div className="muted small">
            {room.date && <>{fmtDate(room.date)} · </>}host {room.hostName} · cod <span className="code sm">{room.id}</span>
          </div>
        </div>
        <div className="my-total">
          <div className="muted small">Partea ta</div>
          <strong>{lei(me?.total)}</strong>
        </div>
      </div>
      {room.locked && <div className="notice">🔒 Hostul a închis alegerile. Lista e finală.</div>}

      <nav className="tabs">
        {tabs.map(([id, label]) => (
          <button key={id} className={tab === id ? 'on' : ''} onClick={() => { setTab(id); window.scrollTo({ top: 0 }) }}>
            {label}
          </button>
        ))}
      </nav>

      {tab === 'choose' && <ChooseTab room={room} items={items} picks={picks} totals={totals} user={user} isHost={isHost} />}
      {tab === 'list' && <ListTab room={room} totals={totals} user={user} isHost={isHost} picks={picks} />}
      {tab === 'people' && <PeopleTab room={room} totals={totals} user={user} isHost={isHost} />}
      {tab === 'pay' && <PayTab room={room} totals={totals} user={user} isHost={isHost} />}
      {tab === 'host' && isHost && <HostTab room={room} items={items} totals={totals} />}
    </div>
  )
}
