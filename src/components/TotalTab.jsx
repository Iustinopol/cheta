import { CATEGORIES } from '../catalog.js'
import { lei } from '../util.js'

export default function TotalTab({ room, totals, user }) {
  const entries = Object.values(totals.perItem)
  const me = totals.perPerson[user.uid]

  return (
    <div className="stack-lg">
      <div className="stats">
        <div className="stat">
          <div className="muted small">Total petrecere</div>
          <strong>{lei(totals.grand)}</strong>
        </div>
        <div className="stat">
          <div className="muted small">Persoane</div>
          <strong>{room.members.length}</strong>
        </div>
        <div className="stat">
          <div className="muted small">Partea ta</div>
          <strong>{lei(me.total)}</strong>
        </div>
      </div>

      <section className="card">
        <h3>Ce se cumpără</h3>
        {entries.length === 0 ? (
          <p className="muted">Încă nu a ales nimeni nimic.</p>
        ) : (
          CATEGORIES.map((c) => {
            const rows = entries.filter((e) => e.item.cat === c.id).sort((a, b) => b.cost - a.cost)
            if (!rows.length) return null
            return (
              <div key={c.id} className="tgroup">
                <div className="tgroup-head">
                  {c.icon} {c.label}
                  <span className="muted">{lei(rows.reduce((s, e) => s + e.cost, 0))}</span>
                </div>
                <table className="tbl">
                  <tbody>
                    {rows.map((e) => (
                      <tr key={e.item.id}>
                        <td>
                          {e.item.name} <span className="muted small">{e.item.size}</span>
                        </td>
                        <td className="num">×{e.qty}</td>
                        <td className="num">{lei(e.cost)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          })
        )}
        {totals.shared > 0 && (
          <div className="tgroup">
            <div className="tgroup-head">
              🏠 Costuri comune <span className="muted">{lei(totals.shared)}</span>
            </div>
            <table className="tbl">
              <tbody>
                {room.sharedCosts.map((c) => (
                  <tr key={c.id}>
                    <td>{c.label}</td>
                    <td className="num">{lei(c.amount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <div className="grand">
          <span>Total</span>
          <strong>{lei(totals.grand)}</strong>
        </div>
      </section>

      <section className="card">
        <h3>Cât dă fiecare</h3>
        <p className="muted small">
          Fiecare plătește produsele alese de el
          {totals.shared > 0 && ` + ${lei(totals.sharedEach)} din costurile comune (împărțite egal)`}.
        </p>
        <table className="tbl">
          <tbody>
            {room.members
              .map((uid) => [uid, totals.perPerson[uid]])
              .sort((a, b) => b[1].total - a[1].total)
              .map(([uid, p]) => (
                <tr key={uid} className={uid === user.uid ? 'me-row' : ''}>
                  <td>
                    {room.memberNames?.[uid] || '?'}
                    {uid === room.hostId && <span className="pill dim">host</span>}
                  </td>
                  <td className="num">{lei(p.total)}</td>
                </tr>
              ))}
          </tbody>
        </table>
      </section>
    </div>
  )
}
