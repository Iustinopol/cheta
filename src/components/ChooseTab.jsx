import { useState } from 'react'
import api from '../backend/index.js'
import { CATEGORIES, catById } from '../catalog.js'
import { lei } from '../util.js'
import ItemForm from './ItemForm.jsx'

export default function ChooseTab({ room, items, picks, totals, user, isHost }) {
  const [search, setSearch] = useState('')
  const [onlyMine, setOnlyMine] = useState(false)
  const [open, setOpen] = useState({})
  const [proposing, setProposing] = useState(false)
  const [editing, setEditing] = useState(null)

  const myQty = picks[user.uid]?.qty || {}
  const locked = room.locked
  const q = search.trim().toLowerCase()

  const visible = items.filter((it) => {
    if (it.status === 'pending' && !isHost && it.proposedBy !== user.uid) return false
    if (it.status === 'pending' && isHost) return false // hostul le vede în tab-ul Host
    if (onlyMine && !myQty[it.id]) return false
    if (q && !`${it.name} ${it.size} ${catById[it.cat]?.label}`.toLowerCase().includes(q)) return false
    return true
  })

  const byCat = CATEGORIES.map((c) => ({
    ...c,
    items: visible.filter((i) => i.cat === c.id).sort((a, b) => a.price - b.price || a.name.localeCompare(b.name)),
  })).filter((c) => c.items.length)

  const setQty = (it, n) => {
    if (locked) return
    api.setQty(room.id, user, it.id, Math.max(0, Math.min(99, n)))
  }

  const isOpen = (id) => open[id] ?? (!!q || onlyMine)

  return (
    <div className="stack">
      <div className="toolbar">
        <input placeholder="Caută (ex. vodka, Ursus, chips)…" value={search} onChange={(e) => setSearch(e.target.value)} />
        <label className="check">
          <input type="checkbox" checked={onlyMine} onChange={(e) => setOnlyMine(e.target.checked)} /> Doar ce am ales
        </label>
      </div>

      {byCat.length === 0 && <p className="muted center">Nimic găsit.</p>}

      {byCat.map((c) => {
        const chosen = c.items.reduce((s, it) => s + (myQty[it.id] || 0), 0)
        const groupQty = c.items.reduce((s, it) => s + (totals.perItem[it.id]?.qty || 0), 0)
        return (
          <section key={c.id} className="cat">
            <button className="cat-head" onClick={() => setOpen({ ...open, [c.id]: !isOpen(c.id) })}>
              <span>
                {c.icon} {c.label}
              </span>
              <span className="muted small">
                {chosen > 0 && <span className="pill">tu: {chosen}</span>}
                {groupQty > 0 && <span className="pill dim">grup: {groupQty}</span>}
                {isOpen(c.id) ? '▴' : '▾'}
              </span>
            </button>
            {isOpen(c.id) && (
              <ul className="items">
                {c.items.map((it) => {
                  const mine = myQty[it.id] || 0
                  const group = totals.perItem[it.id]
                  return (
                    <li key={it.id} className={mine ? 'item chosen' : 'item'}>
                      <div className="item-info">
                        <div>
                          <strong>{it.name}</strong>
                          {it.status === 'pending' && <span className="pill warn">așteaptă aprobare</span>}
                        </div>
                        <div className="muted small">
                          {it.size} · ~{lei(it.price)}
                          {group && (
                            <>
                              {' · '}
                              grup: {group.qty} buc
                            </>
                          )}
                        </div>
                        {group && (
                          <div className="who small">
                            {group.who.map((w) => `${room.memberNames?.[w.uid] || '?'}${w.qty > 1 ? ` ×${w.qty}` : ''}`).join(', ')}
                          </div>
                        )}
                      </div>
                      {isHost && (
                        <button className="icon" title="Editează" onClick={() => setEditing(it)}>
                          ✎
                        </button>
                      )}
                      {it.status === 'approved' && (
                        <div className="qty">
                          <button disabled={locked || !mine} onClick={() => setQty(it, mine - 1)} aria-label="Mai puțin">
                            −
                          </button>
                          <span>{mine}</span>
                          <button disabled={locked} onClick={() => setQty(it, mine + 1)} aria-label="Mai mult">
                            +
                          </button>
                        </div>
                      )}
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
          + {isHost ? 'Adaugă produs' : 'Propune un produs care lipsește'}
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
            if (confirm(`Ștergi „${editing.name}” din listă?`)) {
              await api.deleteItem(room.id, editing.id)
              setEditing(null)
            }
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
