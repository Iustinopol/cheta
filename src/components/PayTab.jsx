import { useState } from 'react'
import api from '../backend/index.js'
import { copy, formatIban, lei, STATUS_LABEL } from '../util.js'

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
  const rest = Math.max(0, me.total - me.paidAmount)
  const ref = `${room.name} - ${user.name}`
  const amount = (Math.round(me.total * 100) / 100).toFixed(2)

  return (
    <div className="stack-lg">
      {isHost ? (
        <section className="card stack">
          <h3>Tu ești hostul</h3>
          <p className="muted small">
            Prietenii îți trimit banii în contul de mai jos. Partea ta ({lei(me.total)}) rămâne la tine. Bifează în lista de
            mai jos pe cine ai primit.
          </p>
          {!room.iban && <div className="notice">⚠️ Nu ai pus încă IBAN-ul. Mergi în tab-ul Host.</div>}
        </section>
      ) : (
        <section className="card stack pay-card">
          <div className="muted small">Ai de plătit</div>
          <div className="big">{lei(me.total)}</div>
          <div className={`status s-${me.status}`}>{STATUS_LABEL[me.status]}</div>

          {room.iban ? (
            <div className="bank stack">
              <div className="kv">
                <span className="muted small">Titular</span>
                <span>{room.ibanName || room.hostName}</span>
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
              {room.revolut && (
                <div className="kv">
                  <span className="muted small">Revolut</span>
                  <span>@{room.revolut.replace(/^@/, '')}</span>
                  <a className="small-btn" href={`https://revolut.me/${room.revolut.replace(/^@/, '')}/${amount}`} target="_blank" rel="noreferrer">
                    Deschide
                  </a>
                </div>
              )}
            </div>
          ) : (
            <div className="notice">Hostul nu a adăugat încă IBAN-ul.</div>
          )}

          {me.total > 0 && me.status !== 'confirmed' && (
            <>
              {me.paidAmount > 0 && rest > 0.005 && (
                <div className="notice">
                  Ai trimis deja {lei(me.paidAmount)}. Între timp ai mai adăugat produse: mai ai de trimis {lei(rest)}.
                </div>
              )}
              {(me.paidAmount === 0 || rest > 0.005) && (
                <button className="primary" onClick={() => api.markPaid(room.id, user, Math.round(me.total * 100) / 100)}>
                  Am trimis {lei(me.paidAmount ? rest : me.total)}
                </button>
              )}
              {me.status === 'pending' && (
                <button className="link" onClick={() => api.markPaid(room.id, user, 0)}>
                  Anulează (nu am plătit încă)
                </button>
              )}
            </>
          )}
        </section>
      )}

      <section className="card">
        <h3>Cine a plătit</h3>
        <div className="progress">
          <div style={{ width: `${totals.grand ? (100 * totals.confirmedTotal) / totals.grand : 0}%` }} />
        </div>
        <p className="muted small">
          Confirmat: {lei(totals.confirmedTotal)} din {lei(totals.grand)}
        </p>
        <ul className="people">
          {room.members.map((uid) => {
            const p = totals.perPerson[uid]
            const host = uid === room.hostId
            return (
              <li key={uid}>
                <div>
                  <strong>{room.memberNames?.[uid] || '?'}</strong>
                  {host && <span className="pill dim">host</span>}
                  <div className="muted small">
                    {lei(p.total)}
                    {p.paidAmount > 0 && p.status !== 'confirmed' && ` · a trimis ${lei(p.paidAmount)}`}
                  </div>
                </div>
                {host ? (
                  <span className="status s-none">—</span>
                ) : isHost && p.total > 0 ? (
                  p.status === 'confirmed' ? (
                    <button className="small-btn ok" onClick={() => api.confirmPayment(room.id, uid, 0)} title="Anulează confirmarea">
                      Primit ✓
                    </button>
                  ) : (
                    <button
                      className="small-btn"
                      onClick={() => api.confirmPayment(room.id, uid, Math.round(p.total * 100) / 100)}
                    >
                      Confirmă primirea
                    </button>
                  )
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
