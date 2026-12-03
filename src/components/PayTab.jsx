import { useState } from 'react'
import api from '../backend/index.js'
import { copy, formatIban, lei, round2, STATUS_LABEL } from '../util.js'

function CopyBtn({ text, label = 'Copiază' }) {
  const [done, setDone] = useState(false)
  return (
    <button
      className="small-btn"
      onClick={async () => {
        if (await copy(text)) {
          setDone(true)
          setTimeout(() => setDone(false), 1500)
        }
      }}
    >
      {done ? 'Copiat ✓' : label}
    </button>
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
      {!room.locked && (
        <div className="notice">
          Alegerile sunt încă deschise, deci sumele se pot schimba. Cel mai bine plătiți după ce hostul închide lista.
        </div>
      )}

      {isHost ? (
        <section className="card stack">
          <h3>Banii tăi ca host</h3>
          <div className="stats">
            <div className="stat">
              <div className="muted small">De strâns</div>
              <strong>{lei(totals.toCollect)}</strong>
            </div>
            <div className="stat">
              <div className="muted small">Primit (confirmat)</div>
              <strong className="ok-text">{lei(totals.collected)}</strong>
            </div>
            <div className="stat">
              <div className="muted small">Partea ta</div>
              <strong>{lei(me.total)}</strong>
            </div>
          </div>
          <div className="progress">
            <div style={{ width: `${totals.toCollect ? Math.min(100, (100 * totals.collected) / totals.toCollect) : 0}%` }} />
          </div>
          <p className="muted small">
            Când primești banii de la cineva, apasă „Confirmă” lângă numele lui. Dacă după cumpărături costul real e mai mic,
            aplicația îți arată cui să dai bani înapoi.
          </p>
          {!room.iban && <div className="notice">⚠️ Nu ai pus încă IBAN-ul. Mergi în tab-ul Host.</div>}
          {refunds.length > 0 && (
            <div className="notice">
              De dat înapoi: {refunds.map((u) => `${name(u)} – ${lei(totals.perPerson[u].refund)}`).join(', ')}
            </div>
          )}
        </section>
      ) : (
        <section className="card stack pay-card">
          {me.status === 'refund' ? (
            <>
              <div className="muted small">Primești înapoi de la host</div>
              <div className="big ok-text">{lei(me.refund)}</div>
              <p className="muted small">
                Ai plătit {lei(me.confirmedAmount)}, dar partea ta finală e {lei(me.total)} (s-au schimbat prețurile sau lista).
              </p>
            </>
          ) : (
            <>
              <div className="muted small">{me.covered > 0 && me.rest > 0 ? 'Mai ai de trimis' : 'Partea ta'}</div>
              <div className="big">{lei(me.covered > 0 && me.rest > 0 ? me.rest : me.total)}</div>
              <div className={`status s-${me.status}`}>{STATUS_LABEL[me.status]}</div>
              {me.covered > 0 && me.rest > 0 && (
                <p className="muted small">
                  Total {lei(me.total)}, ai trimis deja {lei(me.covered)}. Între timp s-a schimbat lista.
                </p>
              )}
            </>
          )}

          {me.status !== 'refund' && me.status !== 'confirmed' && me.total > 0 && (
            <>
              {room.iban ? (
                <div className="bank stack">
                  <div className="kv">
                    <span className="muted small">Titular</span>
                    <span>{room.ibanName || room.hostName}</span>
                    <span />
                  </div>
                  <div className="kv">
                    <span className="muted small">IBAN</span>
                    <span className="mono">{formatIban(room.iban)}</span>
                    <CopyBtn text={room.iban.replace(/\s+/g, '')} />
                  </div>
                  <div className="kv">
                    <span className="muted small">Sumă</span>
                    <span className="mono">{amount} RON</span>
                    <CopyBtn text={amount} />
                  </div>
                  <div className="kv">
                    <span className="muted small">Detalii</span>
                    <span>{ref}</span>
                    <CopyBtn text={ref} />
                  </div>
                  {revolut && (
                    <div className="kv">
                      <span className="muted small">Revolut</span>
                      <span>@{revolut}</span>
                      <a className="small-btn" href={`https://revolut.me/${encodeURIComponent(revolut)}`} target="_blank" rel="noreferrer">
                        Deschide
                      </a>
                    </div>
                  )}
                </div>
              ) : (
                <div className="notice">Hostul nu a adăugat încă IBAN-ul.</div>
              )}

              {me.status !== 'pending' && (
                <button className="primary" onClick={() => api.markPaid(room.id, user, me.total)}>
                  Am trimis {lei(toSend)}
                </button>
              )}
              {me.status === 'pending' && (
                <>
                  <p className="muted small">I-ai spus hostului că ai trimis {lei(me.paidAmount)}. Așteaptă confirmarea lui.</p>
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
                <div>
                  <strong>{name(uid)}</strong>
                  <div className="muted small">
                    datorează {lei(p.total)}
                    {p.paidAmount > 0 && p.status !== 'confirmed' && ` · spune că a trimis ${lei(p.paidAmount)}`}
                    {p.confirmedAmount > 0 && p.status !== 'confirmed' && ` · confirmat ${lei(p.confirmedAmount)}`}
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
    <button className="small-btn" onClick={() => api.confirmPayment(room.id, uid, p.total)}>
      Confirmă {lei(p.total)}
    </button>
  )
}
