import { useEffect, useMemo, useRef, useState } from 'react'
import { ClipboardList, ShoppingBasket, Users, Wallet, Settings, ChevronRight, Search } from 'lucide-react'
import api from '../backend/index.js'
import { computeTotals, fmtDate, lei } from '../util.js'
import ChooseTab from './ChooseTab.jsx'
import ListTab from './ListTab.jsx'
import PeopleTab from './PeopleTab.jsx'
import PayTab from './PayTab.jsx'
import HostTab from './HostTab.jsx'
import Onboarding from './Onboarding.jsx'
import { Av, celebrate, clink, Countdown } from './ui.jsx'

/** Ce ar trebui să facă utilizatorul acum — o singură acțiune, clară. */
function nextAction({ room, totals, user, isHost, items }) {
  const me = totals.perPerson[user.uid]
  const hostName = room.hostName
  const hasList = Object.values(totals.perItem).some((e) => !e.excluded)
  const myPicks = me.lines.some((l) => !l.everyone)
  const n = totals.members.length
  const others = totals.members.filter((u) => u !== room.hostId).map((u) => totals.perPerson[u])

  if (!room.locked) {
    if (isHost && n < 2) return { emo: '💌', title: 'Invită-ți prietenii', sub: 'Trimite-le linkul camerei pe WhatsApp', tab: 'host' }
    if (isHost && items.some((i) => i.status === 'pending'))
      return { emo: '🙋', title: 'Ai propuneri de aprobat', sub: 'Prietenii au propus produse noi', tab: 'host' }
    if (!myPicks && !me.agreed) return { emo: '🛒', title: 'Alege ce vrei la petrecere', sub: 'Apasă + la ce îți place', tab: 'choose' }
    if (hasList && !me.agreed) return { emo: '✋', title: 'Ești de acord cu lista?', sub: `Partea ta: ${lei(me.total)}. Verifică și confirmă`, tab: 'list' }
    if (isHost && totals.agreedCount === n && hasList)
      return { emo: '🔒', title: 'Toți sunt de acord!', sub: 'Închide lista și mergi la cumpărături', tab: 'host' }
    return { emo: '⏳', title: `Așteptăm restul (${totals.agreedCount}/${n} de acord)`, sub: 'Poți vedea în Listă cine mai lipsește', tab: 'list', done: true }
  }

  if (isHost) {
    const toBuy = Object.values(totals.perItem).filter((e) => !e.excluded && !e.item.bought).length
    if (toBuy > 0) return { emo: '🧺', title: `La cumpărături: ${toBuy} produse`, sub: 'Bifează în Listă ce ai luat și pune prețul de pe bon', tab: 'list' }
    const pend = others.filter((p) => p.status === 'pending').length
    if (pend) return { emo: '💸', title: `Confirmă ${pend} ${pend === 1 ? 'plată' : 'plăți'}`, sub: 'Verifică în bancă și apasă Confirmă', tab: 'pay' }
    const refunds = others.filter((p) => p.status === 'refund').length
    if (refunds) return { emo: '↩️', title: `Ai de dat bani înapoi (${refunds})`, sub: 'Prețurile reale au ieșit mai mici', tab: 'pay' }
    const unpaid = others.filter((p) => p.status === 'unpaid' || p.status === 'partial').length
    if (unpaid) return { emo: '⏳', title: `Așteptăm banii de la ${unpaid} ${unpaid === 1 ? 'persoană' : 'persoane'}`, sub: `Strâns: ${lei(totals.collected)} din ${lei(totals.toCollect)}`, tab: 'pay', done: true }
    return { emo: '🥂', title: 'Totul e gata!', sub: 'Lista e cumpărată, banii strânși. La mulți ani!', tab: 'list', done: true }
  }

  if (me.status === 'unpaid' || me.status === 'partial')
    return { emo: '💸', title: `Trimite ${lei(me.rest)} lui ${hostName}`, sub: 'IBAN-ul și suma sunt gata de copiat', tab: 'pay' }
  if (me.status === 'pending') return { emo: '⏳', title: `Așteptăm confirmarea lui ${hostName}`, sub: `Ai trimis ${lei(me.paidAmount)}`, tab: 'pay', done: true }
  if (me.status === 'refund') return { emo: '↩️', title: `Primești ${lei(me.refund)} înapoi`, sub: 'Prețurile reale au ieșit mai mici', tab: 'pay', done: true }
  return { emo: '🥂', title: 'Ești gata! Ne vedem la petrecere', sub: 'Ai plătit tot. La mulți ani!', tab: 'list', done: true }
}

function phasesOf(room, totals) {
  const hasList = Object.values(totals.perItem).some((e) => !e.excluded)
  const allAgreed = totals.agreedCount === totals.members.length && hasList
  const counted = Object.values(totals.perItem).filter((e) => !e.excluded)
  const bought = room.locked && counted.length > 0 && counted.every((e) => e.item.bought)
  const others = totals.members.filter((u) => u !== room.hostId)
  const paid = room.locked && others.length > 0 && others.every((u) => ['confirmed', 'none'].includes(totals.perPerson[u].status))
  const list = [
    ['Alegeți', hasList],
    ['Confirmați', allAgreed || room.locked],
    ['Cumpărături', bought],
    ['Plăți', paid],
  ]
  const now = list.findIndex(([, d]) => !d)
  return list.map(([label, done], i) => ({ label, done, now: i === now }))
}

export default function Room({ roomId, user }) {
  const [room, setRoom] = useState(undefined)
  const [preview, setPreview] = useState(undefined)
  const [items, setItems] = useState([])
  const [picks, setPicks] = useState({})
  const [tab, setTab] = useState('choose')
  const [joining, setJoining] = useState(false)
  const [onb, setOnb] = useState(false)

  const isMember = !!room?.members?.includes(user.uid)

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

  // Ghid la prima intrare în cameră
  useEffect(() => {
    if (!isMember) return
    try {
      const key = `cheta-onb-${roomId}-${user.uid}`
      if (!localStorage.getItem(key)) {
        setOnb(true)
        localStorage.setItem(key, '1')
      }
    } catch {
      /* fără stocare: nu arătăm ghidul */
    }
  }, [isMember, roomId, user.uid])

  const totals = useMemo(() => (room && isMember ? computeTotals(room, items, picks) : null), [room, items, picks, isMember])

  // Confetti când toți devin de acord sau când plata ta e confirmată
  const prev = useRef({})
  useEffect(() => {
    if (!totals) return
    const me = totals.perPerson[user.uid]
    const allAgreed = totals.members.length > 1 && totals.agreedCount === totals.members.length
    const myDone = me?.status === 'confirmed'
    const p = prev.current
    if (p.ready && ((allAgreed && !p.allAgreed) || (myDone && !p.myDone))) celebrate()
    prev.current = { ready: true, allAgreed, myDone }
  }, [totals, user.uid])

  if (preview === undefined || room === undefined) return <div className="center muted">Se încarcă…</div>

  if (!preview)
    return (
      <div className="narrow card stack center-text">
        <div style={{ fontSize: '3rem' }}>🤷</div>
        <h2>Camera „{roomId}” nu există</h2>
        <p className="muted">Verifică codul primit de la host.</p>
        <a href="#/" className="btn secondary">
          Înapoi
        </a>
      </div>
    )

  if (!isMember)
    return (
      <div className="narrow card stack center-text" style={{ alignItems: 'center' }}>
        <div style={{ fontSize: '3.4rem' }}>🥂</div>
        <p className="muted small">{preview.hostName} te-a invitat la</p>
        <h2 style={{ fontSize: '2rem' }}>{preview.name}</h2>
        <p className="muted">
          {preview.date && <>{fmtDate(preview.date)} · </>}
          {preview.members.length} {preview.members.length === 1 ? 'persoană' : 'persoane'} deja în cameră
        </p>
        <Countdown date={preview.date} time={preview.time} />
        <button
          className="primary big"
          style={{ width: '100%', marginTop: 8 }}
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
  const next = nextAction({ room, totals, user, isHost, items })
  const phases = phasesOf(room, totals)
  const go = (t) => {
    setTab(t)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const tabs = [
    ['choose', 'Alege', ShoppingBasket, 0],
    ['list', 'Listă', ClipboardList, !me.agreed && !room.locked && Object.keys(totals.perItem).length ? '!' : 0],
    ['people', 'Oameni', Users, 0],
    ['pay', 'Plată', Wallet, !isHost && room.locked && ['unpaid', 'partial'].includes(me.status) ? '!' : 0],
    ...(isHost ? [['host', 'Host', Settings, pending]] : []),
  ]

  return (
    <div className="room">
      <div className="room-head">
        <div>
          <h2>{room.name}</h2>
          <div className="muted small" style={{ marginTop: 4 }}>
            {room.date && <>{fmtDate(room.date)} · </>}
            <span style={{ whiteSpace: 'nowrap' }}>
              <Av uid={room.hostId} name={room.hostName} size={18} /> {room.hostName}
            </span>
          </div>
          <Countdown date={room.date} time={room.time} />
        </div>
        <div className="head-side">
          <div className="my-total">
            <div className="muted tiny">Partea ta</div>
            <strong key={me.total} className="tick">{lei(me.total)}</strong>
          </div>
          <div className="head-btns">
          <button
            className="find-btn"
            onClick={() => {
              setTab('choose')
              setTimeout(() => {
                const el = document.querySelector('.searchbar input')
                el?.scrollIntoView({ behavior: 'smooth', block: 'center' })
                el?.focus({ preventScroll: true })
              }, 60)
            }}
            aria-label="Caută băuturi"
          >
            <Search size={16} strokeWidth={2.6} /> Caută
          </button>
          <button
            className="cheers"
            onClick={() => {
              clink()
              celebrate()
            }}
            aria-label="Noroc!"
          >
            🥂 Noroc!
          </button>
          </div>
        </div>
      </div>

      <div className="phases" aria-label="Pașii petrecerii">
        {phases.map((p) => (
          <div key={p.label} className={`phase ${p.done ? 'done' : ''} ${p.now ? 'now' : ''}`}>
            <i />
            {p.label}
          </div>
        ))}
      </div>

      {next.tab !== tab ? (
        <button className={`next ${next.done ? 'done' : ''}`} onClick={() => go(next.tab)}>
          <span className="emo">{next.emo}</span>
          <span className="txt">
            <strong>{next.title}</strong>
            <span className="muted small">{next.sub}</span>
          </span>
          <span className="go">
            <ChevronRight size={20} />
          </span>
        </button>
      ) : null}

      {room.locked && <div className="notice" style={{ marginBottom: 14 }}>🔒 Lista e închisă de host. Nu se mai pot schimba alegerile.</div>}

      {tab === 'choose' && <ChooseTab room={room} items={items} picks={picks} totals={totals} user={user} isHost={isHost} onGo={go} />}
      {tab === 'list' && <ListTab room={room} totals={totals} user={user} isHost={isHost} picks={picks} />}
      {tab === 'people' && <PeopleTab room={room} totals={totals} user={user} isHost={isHost} />}
      {tab === 'pay' && <PayTab room={room} totals={totals} user={user} isHost={isHost} />}
      {tab === 'host' && isHost && <HostTab room={room} items={items} totals={totals} />}

      <nav className="bottom-nav" aria-label="Secțiuni">
        {tabs.map(([id, label, Icon, badge]) => (
          <button key={id} data-tab={id} className={tab === id ? 'on' : ''} onClick={() => go(id)} aria-current={tab === id ? 'page' : undefined}>
            <Icon size={22} strokeWidth={2.2} />
            {label}
            {badge ? <span className="dot">{badge}</span> : null}
          </button>
        ))}
      </nav>

      {onb && <Onboarding room={room} isHost={isHost} onClose={() => setOnb(false)} />}
    </div>
  )
}
