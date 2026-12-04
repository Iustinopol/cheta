import { useState } from 'react'
import { Copy, Check } from 'lucide-react'
import api from '../backend/index.js'
import { copy, formatIban, lei, round2, STATUS_LABEL } from '../util.js'
import { Av } from './ui.jsx'

function CopyTile({ text, label, value }) {
  const [done, setDone] = useState(false)
  return (
    <button
      onClick={async () => {
        if (await copy(text)) {
          setDone(true)
          setTimeout(() => setDone(false), 1500)
        }
      }}
      aria-label={`Copiază ${label}`}
    >
      {done ? <Check size={18} className="ok-text" /> : <Copy size={18} />}
      <span>{done ? 'Copiat!' : `Copiază ${label}`}</span>
      {value && <span className="muted tiny">{value}</span>}
    </button>
  )
}

function BankCard({ room }) {
  return (
    <div className="bankcard" aria-label="Datele de plată">
      <div className="row between">
        <span className="chip-ic" />
        <span style={{ fontFamily: 'var(--display)', fontStyle: 'italic', fontWeight: 700, fontSize: '1.2rem' }}>Facem chetă</span>
      </div>
      <div>
        <div className="lbl">IBAN</div>
        <div className="iban">{formatIban(room.iban)}</div>
      </div>
      <div className="row between">
        <div>
          <div className="lbl">TITULAR</div>
          <div className="holder">{room.ibanName || room.hostName}</div>
        </div>
        <span style={{ fontSize: '1.6rem' }}>🥂</span>
      </div>
    </div>
  )
}

export default function PayTab({ room, totals, user, isHost }) {
  const me = totals.perPerson[user.uid]
  const name = (uid) => room.memberNames?.[uid] || '?'
  const ref = `${room.name} - ${user.name}`
  const toSend = me.covered > 0 ? me.rest : me.total
  const amount = round2(toSend).toFixed(2)
  const revolut = (room.revolut || '').replace(/^@/, '')
  const others = totals.members.filter((u) => u !== room.hostId)
  const refunds = others.filter((u) => totals.perPerson[u].status === 'refund')

  return (
    <div className="stack-lg">
      {!room.locked && <div className="notice">💡 Lista încă se poate schimba. Cel mai bine plătiți după ce hostul o închide.</div>}

      {isHost ? (
        <section className="card stack">
          <h3>Banii strânși</h3>
          <div className="stats">
            <div className="stat">
              <div className="muted tiny">De strâns</div>
              <strong>{lei(totals.toCollect)}</strong>
            </div>
            <div className="stat">
              <div className="muted tiny">Primit</div>
              <strong className="ok-text">{lei(totals.collected)}</strong>
            </div>
            <div className="stat">
              <div className="muted tiny">Partea ta</div>
              <strong>{lei(me.total)}</strong>
            </div>
          </div>
          <div className="progress">
            <div style={{ width: `${totals.toCollect ? Math.min(100, (100 * totals.collected) / totals.toCollect) : 0}%` }} />
          </div>
          <p className="muted small">Când îți intră banii de la cineva, apasă „Confirmă” lângă numele lui.</p>
          {!room.iban && <div className="notice">⚠️ Nu ai pus încă IBAN-ul. Mergi la Host.</div>}
          {refunds.length > 0 && (
            <div className="notice">↩️ De dat înapoi: {refunds.map((u) => `${name(u)} – ${lei(totals.perPerson[u].refund)}`).join(', ')}</div>
          )}
          {room.iban && <BankCard room={room} />}
        </section>
      ) : (
        <section className="card stack pay-hero">
          {me.status === 'refund' ? (
            <>
              <div className="muted small">Primești înapoi de la {room.hostName}</div>
              <div className="big" style={{ color: '#2f78b7' }}>
                {lei(me.refund)}
              </div>
              <p className="muted small">
                Ai plătit {lei(me.confirmedAmount)}, dar partea ta finală e {lei(me.total)}.
              </p>
            </>
          ) : me.status === 'confirmed' ? (
            <>
              <div style={{ fontSize: '3rem' }}>🎉</div>
              <div className="big">{lei(me.total)}</div>
              <div className="status s-confirmed">Plătit și confirmat de {room.hostName}</div>
            </>
          ) : (
            <>
              <div className="muted small">{me.covered > 0 && me.rest > 0 ? `Mai ai de trimis lui ${room.hostName}` : `De trimis lui ${room.hostName}`}</div>
              <div className="big">{lei(me.covered > 0 && me.rest > 0 ? me.rest : me.total)}</div>
              {room.locked && <div className={`status s-${me.status}`}>{STATUS_LABEL[me.status]}</div>}
              {me.covered > 0 && me.rest > 0 && (
                <p className="muted small">
                  Total {lei(me.total)}, ai trimis deja {lei(me.covered)}. Între timp s-a schimbat lista.
                </p>
              )}
            </>
          )}

          {!['refund', 'confirmed', 'none'].includes(me.status) && (
            <>
              {room.iban ? (
                <>
                  <BankCard room={room} />
                  <div className="copyrow">
                    <CopyTile text={room.iban.replace(/\s+/g, '')} label="IBAN" />
                    <CopyTile text={amount} label="suma" value={`${amount} RON`} />
                    <CopyTile text={ref} label="detalii" />
                  </div>
                  <ol className="steps" style={{ textAlign: 'left', alignSelf: 'stretch' }}>
                    <li>Deschide aplicația băncii → Transfer nou</li>
                    <li>Lipește IBAN-ul, suma și detaliile de mai sus</li>
                    <li>Revino aici și apasă „Am trimis banii”</li>
                  </ol>
                  {revolut && (
                    <a className="btn secondary" style={{ width: '100%' }} href={`https://revolut.me/${encodeURIComponent(revolut)}`} target="_blank" rel="noreferrer">
                      Sau plătește cu Revolut (@{revolut})
                    </a>
                  )}
                </>
              ) : (
                <div className="notice">{room.hostName} nu a adăugat încă IBAN-ul.</div>
              )}

              {me.status !== 'pending' ? (
                <button className="primary big" style={{ width: '100%' }} onClick={() => api.markPaid(room.id, user, me.total)}>
                  Am trimis banii ({lei(toSend)})
                </button>
              ) : (
                <>
                  <p className="muted small">⏳ I-ai spus lui {room.hostName} că ai trimis {lei(me.paidAmount)}. Așteaptă confirmarea.</p>
                  <button className="link" onClick={() => api.markPaid(room.id, user, me.confirmedAmount)}>
                    Anulează (nu am trimis încă)
                  </button>
                </>
              )}
            </>
          )}
        </section>
      )}

      <section className="card">
        <h3>Cine a plătit</h3>
        <ul className="people">
          {others.length === 0 && <li className="muted small">Încă nu a intrat nimeni în cameră.</li>}
          {others.map((uid) => {
            const p = totals.perPerson[uid]
            return (
              <li key={uid}>
                <div className="who-cell">
                  <Av uid={uid} name={name(uid)} size={34} />
                  <div>
                    <strong>{name(uid)}</strong>
                    <div className="muted small">
                      {lei(p.total)}
                      {p.paidAmount > 0 && p.status !== 'confirmed' && ` · zice că a trimis ${lei(p.paidAmount)}`}
                    </div>
                  </div>
                </div>
                {isHost ? (
                  <HostPayAction room={room} uid={uid} p={p} />
                ) : (
                  <span className={`status s-${p.status}`}>{STATUS_LABEL[p.status]}</span>
                )}
              </li>
            )
          })}
        </ul>
      </section>
    </div>
  )
}

function HostPayAction({ room, uid, p }) {
  if (p.status === 'refund')
    return (
      <button className="small-btn" onClick={() => api.confirmPayment(room.id, uid, p.total)}>
        I-am dat {lei(p.refund)} înapoi
      </button>
    )
  if (p.status === 'confirmed')
    return (
      <button className="small-btn ok" onClick={() => api.confirmPayment(room.id, uid, 0)} title="Apasă ca să anulezi confirmarea">
        Primit ✓
      </button>
    )
  if (p.status === 'none') return <span className="status s-none">—</span>
  return (
    <button className={`small-btn ${p.status === 'pending' ? 'ok' : ''}`} onClick={() => api.confirmPayment(room.id, uid, p.total)}>
      Confirmă {lei(p.total)}
    </button>
  )
}
