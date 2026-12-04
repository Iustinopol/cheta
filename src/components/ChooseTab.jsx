import { useState } from 'react'
import { Search, Pencil, Plus } from 'lucide-react'
import api from '../backend/index.js'
import { CATALOG, CATEGORIES, catById } from '../catalog.js'
import { artColors } from '../art.js'
import { lei, packOf } from '../util.js'
import ItemForm from './ItemForm.jsx'
import ProductArt from './ProductArt.jsx'
import { Avs, flyToList } from './ui.jsx'

export default function ChooseTab({ room, items, picks, totals, user, isHost, onGo }) {
  const [search, setSearch] = useState('')
  const [cat, setCat] = useState(null)
  const [proposing, setProposing] = useState(false)
  const [editing, setEditing] = useState(null)

  const myQty = picks[user.uid]?.qty || {}
  const locked = room.locked
  const q = search.trim().toLowerCase()
  const norm = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  const nq = norm(q)
  const name = (uid) => (uid === user.uid ? 'Tu' : room.memberNames?.[uid] || '?')

  const approved = items.filter((it) => it.status === 'approved')
  const myPending = items.filter((i) => i.status === 'pending' && i.proposedBy === user.uid)
  const groupPicked = (it) => totals.perItem[it.id]?.wished > 0 || totals.perItem[it.id]?.finalQty > 0
  const popular = approved.filter(groupPicked)
  const mineCount = approved.filter((it) => myQty[it.id] > 0).length

  // categoria implicită: ce a ales grupul, altfel bere
  const stale = (cat === '_popular' && !popular.length) || (cat === '_mine' && !mineCount)
  const active = !cat || stale ? (popular.length ? '_popular' : 'bere') : cat
  const chips = [
    ...(popular.length ? [{ id: '_popular', label: '⭐ Ales de grup', n: popular.length }] : []),
    ...(mineCount ? [{ id: '_mine', label: '✓ Ale mele', n: mineCount }] : []),
    ...CATEGORIES.filter((c) => approved.some((i) => i.cat === c.id)).map((c) => ({ id: c.id, label: `${c.icon} ${c.label}` })),
  ]

  const sortFn = (a, b) => a.price - b.price || a.name.localeCompare(b.name)
  let list
  if (q) list = approved.filter((it) => norm(`${it.name} ${it.size} ${catById[it.cat]?.label}`).includes(nq)).sort(sortFn)
  else if (active === '_popular')
    list = [...popular].sort((a, b) => (totals.perItem[b.id]?.who.length || 0) - (totals.perItem[a.id]?.who.length || 0) || sortFn(a, b))
  else if (active === '_mine') list = approved.filter((it) => myQty[it.id] > 0).sort(sortFn)
  else list = approved.filter((it) => it.cat === active).sort(sortFn)

  // căutare și în tot catalogul: ce nu e încă în cameră se poate adăuga dintr-un click
  const have = new Set(items.map((i) => norm(i.name)))
  const extra = q
    ? CATALOG.filter((c) => !have.has(norm(c.name)) && norm(`${c.name} ${c.size} ${catById[c.cat]?.label}`).includes(nq)).slice(0, 12)
    : []
  const addFromCatalog = async (c) => {
    const { id, ...data } = c
    await api.addItem(room.id, {
      ...data,
      status: isHost ? 'approved' : 'pending',
      proposedBy: user.uid,
      proposedByName: user.name,
    })
  }

  const setQty = (it, n) => {
    if (locked) return
    api.setQty(room.id, user, it.id, Math.max(0, Math.min(99, n)))
  }

  const me = totals.perPerson[user.uid]
  const myUnits = Object.entries(myQty).reduce((s, [id, n]) => s + (approved.some((i) => i.id === id) ? Number(n) || 0 : 0), 0)

  return (
    <div className="stack">
      <div className="searchbar">
        <Search size={18} />
        <input
          type="search"
          placeholder="Caută: vodka, Ursus, chips…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Caută produse"
        />
      </div>

      {!q && (
        <div className="chips" role="tablist" aria-label="Categorii">
          {chips.map((c) => (
            <button key={c.id} role="tab" aria-selected={active === c.id} className={active === c.id ? 'on' : ''} onClick={() => setCat(c.id)}>
              {c.label}
              {c.n ? <span className="n">{c.n}</span> : null}
            </button>
          ))}
        </div>
      )}

      {myPending.length > 0 && (
        <div className="notice">⏳ Propunerile tale așteaptă aprobarea hostului: {myPending.map((i) => i.name).join(', ')}</div>
      )}

      {list.length === 0 && !extra.length && <p className="muted center">Nimic aici. Încearcă altă categorie sau altă căutare.</p>}

      <div className="grid">
        {list.map((it, idx) => {
          const mine = myQty[it.id] || 0
          const g = totals.perItem[it.id]
          const pk = packOf(it)
          const who = (g?.who || []).map((w) => ({ uid: w.uid, name: name(w.uid), qty: w.qty }))
          return (
            <article key={it.id} className={`pcard ${mine ? 'chosen' : ''}`} style={{ '--tint': `${artColors(it).c || '#ffffff'}55`, '--i': Math.min(idx, 12) }}>
              {g?.excluded && <span className="badge pill warn">scos de host</span>}
              {g?.everyone && !g.excluded && <span className="badge pill">la toți</span>}
              {isHost && !locked && (
                <button className="icon edit" onClick={() => setEditing(it)} aria-label={`Editează ${it.name}`}>
                  <Pencil size={15} />
                </button>
              )}
              <div className="stage">
                <ProductArt item={it} size={136} />
                {mine > 0 && <span key={mine} className="qbubble">×{mine}</span>}
              </div>
              <div className="name">{it.name}</div>
              <div className="meta">
                {it.size} · <span className="price">{lei(it.price)}</span>
              </div>
              {pk && (
                <div className="bax">
                  📦 bax {pk.n} = {lei(pk.price)}
                </div>
              )}
              <div className="who small muted">
                {who.length > 0 ? (
                  <>
                    <Avs people={who} size={24} />
                    <span style={{ marginLeft: 6 }}>{g.wished} buc</span>
                  </>
                ) : (
                  <span className="tiny">Nimeni încă</span>
                )}
              </div>
              <div className="foot">
                {mine === 0 ? (
                  <button
                    className="add-btn"
                    disabled={locked}
                    onClick={(e) => {
                      flyToList(e.currentTarget.closest('.pcard')?.querySelector('.stage .art'))
                      setQty(it, 1)
                    }}
                    aria-label={`Mai mult ${it.name}`}
                  >
                    <Plus size={18} /> Vreau
                  </button>
                ) : (
                  <div className="qty">
                    <button disabled={locked} onClick={() => setQty(it, mine - 1)} aria-label={`Mai puțin ${it.name}`}>
                      −
                    </button>
                    <span>{mine}</span>
                    <button
                      disabled={locked}
                      onClick={(e) => {
                        flyToList(e.currentTarget.closest('.pcard')?.querySelector('.stage .art'))
                        setQty(it, mine + 1)
                      }}
                      aria-label={`Mai mult ${it.name}`}
                    >
                      +
                    </button>
                  </div>
                )}
                {pk && !locked && (
                  <button className="bax-btn" onClick={() => setQty(it, mine + pk.n)} aria-label={`Adaugă un bax de ${it.name}`}>
                    + un bax ({pk.n})
                  </button>
                )}
              </div>
            </article>
          )
        })}
      </div>

      {extra.length > 0 && !locked && (
        <>
          <h3 className="cat-extra">📚 Din catalog — nu sunt încă în cameră</h3>
          <div className="grid">
            {extra.map((c, idx) => (
              <article key={c.id} className="pcard ghost" style={{ '--i': idx }}>
                <div className="stage">
                  <ProductArt item={c} size={136} />
                </div>
                <div className="name">{c.name}</div>
                <div className="meta">
                  {c.size} · <span className="price">{lei(c.price)}</span>
                </div>
                <div className="foot">
                  <button className="add-btn" onClick={() => addFromCatalog(c)}>
                    <Plus size={18} /> {isHost ? 'Adaugă' : 'Propune'}
                  </button>
                </div>
              </article>
            ))}
          </div>
        </>
      )}

      {!locked && (
        <button className="secondary" style={{ marginTop: 6 }} onClick={() => setProposing(true)}>
          <Plus size={18} /> {isHost ? 'Adaugă un produs nou' : 'Lipsește ceva? Propune un produs'}
        </button>
      )}

      {myUnits > 0 && <div style={{ height: 72 }} aria-hidden="true" />}
      {myUnits > 0 && (
        <div className="cartbar" role="status">
          <span style={{ fontSize: '1.5rem' }}>🛒</span>
          <span className="grow small">
            Ai ales <strong>{myUnits} buc</strong>
            <br />
            <span className="muted">partea ta: {lei(me.total)}</span>
          </span>
          <button className="primary" onClick={() => onGo('list')}>
            Vezi lista
          </button>
        </div>
      )}

      {proposing && (
        <ItemForm
          title={isHost ? 'Adaugă produs' : 'Propune produs'}
          note={isHost ? null : 'Hostul trebuie să aprobe produsul înainte să apară pentru toți.'}
          initial={{ cat: active.startsWith('_') ? 'bere' : active }}
          onCancel={() => setProposing(false)}
          onSave={async (data) => {
            await api.addItem(room.id, {
              ...data,
              status: isHost ? 'approved' : 'pending',
              proposedBy: user.uid,
              proposedByName: user.name,
            })
            setProposing(false)
            if (isHost) setCat(data.cat)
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
