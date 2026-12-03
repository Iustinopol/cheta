import { useState } from 'react'
import api from '../backend/index.js'
import { CATEGORIES, catById } from '../catalog.js'
import { lei, packOf } from '../util.js'
import ItemForm from './ItemForm.jsx'

const POPULAR = { id: '_popular', label: 'Ce a ales grupul', icon: '⭐' }

export default function ChooseTab({ room, items, picks, totals, user, isHost }) {
  const [search, setSearch] = useState('')
  const [onlyMine, setOnlyMine] = useState(false)
  const [open, setOpen] = useState({ _popular: true })
  const [proposing, setProposing] = useState(false)
  const [editing, setEditing] = useState(null)

  const myQty = picks[user.uid]?.qty || {}
  const locked = room.locked
  const q = search.trim().toLowerCase()
  const name = (uid) => room.memberNames?.[uid] || '?'

  const myPending = items.filter((i) => i.status === 'pending' && i.proposedBy === user.uid)
  const visible = items.filter((it) => {
    if (it.status !== 'approved') return false
    if (onlyMine && !myQty[it.id]) return false
    if (q && !`${it.name} ${it.size} ${catById[it.cat]?.label}`.toLowerCase().includes(q)) return false
    return true
  })
  const sortFn = (a, b) => a.price - b.price || a.name.localeCompare(b.name)

  const popular = visible
    .filter((it) => totals.perItem[it.id]?.wished > 0 || totals.perItem[it.id]?.finalQty > 0)
    .sort((a, b) => (totals.perItem[b.id]?.who.length || 0) - (totals.perItem[a.id]?.who.length || 0) || sortFn(a, b))

  const groups = [
    ...(!q && !onlyMine && popular.length ? [{ ...POPULAR, items: popular }] : []),
    ...CATEGORIES.map((c) => ({ ...c, items: visible.filter((i) => i.cat === c.id).sort(sortFn) })).filter((c) => c.items.length),
  ]

  const setQty = (it, n) => {
    if (locked) return
    api.setQty(room.id, user, it.id, Math.max(0, Math.min(99, n)))
  }
  const isOpen = (id) => open[id] ?? (!!q || onlyMine)
  const myCount = Object.values(myQty).reduce((s, n) => s + (Number(n) || 0), 0)

  return (
    <div className="stack">
      {!locked && myCount === 0 && (
        <div className="intro card">
          <strong>Cum funcționează</strong>
          <p className="muted small">
            Alege ce ți-ar plăcea să fie la petrecere și câte bucăți. Vezi în timp real ce au ales ceilalți. Dacă mai mulți vor
            același produs, costul se împarte între ei. Lista finală o stabilește hostul cu voi în tab-ul „Listă”.
          </p>
        </div>
      )}
      <div className="toolbar">
        <input placeholder="Caută (ex. vodka, Ursus, chips)…" value={search} onChange={(e) => setSearch(e.target.value)} />
        <label className="check">
          <input type="checkbox" checked={onlyMine} onChange={(e) => setOnlyMine(e.target.checked)} /> Doar ce am ales
        </label>
      </div>

      {myPending.length > 0 && (
        <div className="notice">
          Propunerile tale așteaptă aprobarea hostului: {myPending.map((i) => i.name).join(', ')}
        </div>
      )}

      {groups.length === 0 && <p className="muted center">Nimic găsit.</p>}

      {groups.map((c) => {
        const chosen = c.items.reduce((s, it) => s + (myQty[it.id] || 0), 0)
        const groupQty = c.items.reduce((s, it) => s + (totals.perItem[it.id]?.wished || 0), 0)
        return (
          <section key={c.id} className={`cat ${c.id === '_popular' ? 'popular' : ''}`}>
            <button className="cat-head" onClick={() => setOpen({ ...open, [c.id]: !isOpen(c.id) })} aria-expanded={isOpen(c.id)}>
              <span>
                {c.icon} {c.label}
              </span>
              <span className="muted small">
                {chosen > 0 && c.id !== '_popular' && <span className="pill">tu: {chosen}</span>}
                {groupQty > 0 && c.id !== '_popular' && <span className="pill dim">grup: {groupQty}</span>}
                {isOpen(c.id) ? '▴' : '▾'}
              </span>
            </button>
            {isOpen(c.id) && (
              <ul className="items">
                {c.items.map((it) => {
                  const mine = myQty[it.id] || 0
                  const g = totals.perItem[it.id]
                  const pk = packOf(it)
                  return (
                    <li key={it.id} className={mine ? 'item chosen' : 'item'}>
                      <div className="item-info">
                        <div>
                          <strong>{it.name}</strong>
                          {c.id === '_popular' && <span className="muted small"> · {catById[it.cat]?.label}</span>}
                          {g?.excluded && <span className="pill warn">scos de host</span>}
                          {g?.everyone && !g.excluded && <span className="pill dim">la toți</span>}
                        </div>
                        <div className="muted small">
                          {it.size} · ~{lei(it.price)}
                          {pk && (
                            <span className="packinfo">
                              {' · '}bax {pk.n} = {lei(pk.price)}
                            </span>
                          )}
                        </div>
                        {pk && !locked && (
                          <button className="small-btn bax-btn" onClick={() => setQty(it, mine + pk.n)} aria-label={`Adaugă un bax de ${it.name}`}>
                            + bax ({pk.n})
                          </button>
                        )}
                        {g?.who.length > 0 && (
                          <div className="who small">
                            {g.who.map((w) => `${w.uid === user.uid ? 'tu' : name(w.uid)}${w.qty > 1 ? ` ×${w.qty}` : ''}`).join(', ')}
                          </div>
                        )}
                      </div>
                      {isHost && !locked && (
                        <button className="icon" title="Editează produsul" aria-label={`Editează ${it.name}`} onClick={() => setEditing(it)}>
                          ✎
                        </button>
                      )}
                      <div className="qty">
                        <button disabled={locked || !mine} onClick={() => setQty(it, mine - 1)} aria-label={`Mai puțin ${it.name}`}>
                          −
                        </button>
                        <span>{mine}</span>
                        <button disabled={locked} onClick={() => setQty(it, mine + 1)} aria-label={`Mai mult ${it.name}`}>
                          +
                        </button>
                      </div>
                    </li>
                  )
                })}
              </ul>
            )}
          </section>
        )
      })}

      {!locked && (
        <button className="secondary" onClick={() => setProposing(true)}>
          + {isHost ? 'Adaugă un produs' : 'Propune un produs care lipsește'}
        </button>
      )}

      {proposing && (
        <ItemForm
          title={isHost ? 'Adaugă produs' : 'Propune produs'}
          note={isHost ? null : 'Hostul trebuie să aprobe produsul înainte să apară pentru toți.'}
          onCancel={() => setProposing(false)}
          onSave={async (data) => {
            await api.addItem(room.id, {
              ...data,
              status: isHost ? 'approved' : 'pending',
              proposedBy: user.uid,
              proposedByName: user.name,
            })
            setProposing(false)
          }}
        />
      )}

      {editing && (
        <ItemForm
          title="Editează produs"
          initial={editing}
          onCancel={() => setEditing(null)}
          onDelete={async () => {
            await api.deleteItem(room.id, editing.id)
            setEditing(null)
          }}
          onSave={async (data) => {
            await api.updateItem(room.id, editing.id, data)
            setEditing(null)
          }}
        />
      )}
    </div>
  )
}
