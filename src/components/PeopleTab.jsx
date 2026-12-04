import { useEffect, useState } from 'react'
import api from '../backend/index.js'
import { catById } from '../catalog.js'
import { lei, STATUS_LABEL } from '../util.js'
import ConfirmButton from './ConfirmButton.jsx'
import { Av } from './ui.jsx'
import Wheel from './Wheel.jsx'

/** Cine ce a ales și cât dă fiecare, defalcat. */
export default function PeopleTab({ room, totals, user, isHost }) {
  const [open, setOpen] = useState({ [user.uid]: true })
  const order = [user.uid, ...totals.members.filter((u) => u !== user.uid)]

  return (
    <div className="stack">
      <MySettings room={room} totals={totals} user={user} />
      <Wheel room={room} totals={totals} />
      <p className="muted small">
        Apasă pe un nume ca să vezi exact ce a ales și din ce se compune suma lui. Produsele „la toți” și costurile comune se
        împart după numărul de persoane.
      </p>
      {order.map((uid) => {
        const p = totals.perPerson[uid]
        if (!p) return null
        const isOpen = !!open[uid]
        const host = uid === room.hostId
        return (
          <section key={uid} className={`card person ${uid === user.uid ? 'mine' : ''}`}>
            <button className="person-head" onClick={() => setOpen({ ...open, [uid]: !isOpen })} aria-expanded={isOpen}>
              <Av uid={uid} name={room.memberNames?.[uid]} size={42} />
              <span className="person-name">
                <strong>
                  {room.memberNames?.[uid] || '?'}
                  {uid === user.uid && ' (tu)'}
                </strong>
                <span className="small muted">
                  {host && 'host · '}
                  {p.heads > 1 && `+${p.heads - 1} ${p.heads === 2 ? 'însoțitor' : 'însoțitori'} · `}
                  {(() => {
                    const n = p.lines.filter((l) => !l.everyone).length
                    return n === 1 ? '1 produs ales' : `${n} produse alese`
                  })()}
                  {p.agreed && <span className="ok-text"> · ✓ de acord</span>}
                </span>
              </span>
              <span className="person-total">
                <strong>{lei(p.total)}</strong>
                {!host && room.locked && <span className={`status s-${p.status}`}>{STATUS_LABEL[p.status]}</span>}
              </span>
            </button>
            {p.note && <p className="note">„{p.note}”</p>}
            {isOpen && (
              <div className="breakdown">
                {p.lines.length === 0 && totals.shared === 0 && <p className="muted small">N-a ales nimic încă.</p>}
                <table className="tbl">
                  <tbody>
                    {p.lines.map((l) => (
                      <tr key={l.item.id}>
                        <td>
                          {catById[l.item.cat]?.icon} {l.item.name}{' '}
                          <span className="muted small">
                            {l.everyone ? '(împărțit la toți)' : `×${l.qty}`}
                          </span>
                        </td>
                        <td className="num">{lei(l.amount)}</td>
                      </tr>
                    ))}
                    {totals.shared > 0 && (
                      <tr>
                        <td>
                          🏠 Costuri comune <span className="muted small">({p.heads} {p.heads === 1 ? 'persoană' : 'persoane'})</span>
                        </td>
                        <td className="num">{lei(p.shared)}</td>
                      </tr>
                    )}
                    <tr className="sum-row">
                      <td>Total</td>
                      <td className="num">{lei(p.total)}</td>
                    </tr>
                  </tbody>
                </table>
                {isHost && !host && (
                  <div className="row end">
                    <ConfirmButton
                      className="small-btn"
                      confirmText="Sigur? Apasă din nou"
                      onConfirm={() => api.removeMember(room.id, uid)}
                    >
                      Scoate din cameră
                    </ConfirmButton>
                  </div>
                )}
              </div>
            )}
          </section>
        )
      })}
    </div>
  )
}

function MySettings({ room, totals, user }) {
  const me = totals.perPerson[user.uid]
  const [note, setNote] = useState(me.note)
  useEffect(() => setNote(me.note), [me.note])
  const setHeads = (n) => api.updateMyPick(room.id, user, { people: Math.max(1, Math.min(10, n)) })

  return (
    <section className="card stack">
      <h3>Despre tine</h3>
      <div className="row between wrap">
        <div>
          <div>Câte persoane ești?</div>
          <div className="muted small">Tu + partener/însoțitori care nu au cont. Contează la costurile comune.</div>
        </div>
        <div className="qty">
          <button disabled={room.locked || me.heads <= 1} onClick={() => setHeads(me.heads - 1)} aria-label="Mai puține persoane">
            −
          </button>
          <span>{me.heads}</span>
          <button disabled={room.locked || me.heads >= 10} onClick={() => setHeads(me.heads + 1)} aria-label="Mai multe persoane">
            +
          </button>
        </div>
      </div>
      <label>
        O notă pentru grup (opțional)
        <input
          maxLength={120}
          value={note}
          placeholder="ex. Nu beau alcool · ajung la 22:00 · aduc eu boxa"
          onChange={(e) => setNote(e.target.value)}
          onBlur={() => note !== me.note && api.updateMyPick(room.id, user, { note: note.trim() })}
          onKeyDown={(e) => e.key === 'Enter' && e.currentTarget.blur()}
        />
      </label>
    </section>
  )
}
