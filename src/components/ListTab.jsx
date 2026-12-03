import { useEffect, useMemo, useState } from 'react'
import { SlidersHorizontal, Copy, Check, MessageCircle } from 'lucide-react'
import api from '../backend/index.js'
import { CATEGORIES } from '../catalog.js'
import { analyze, buyPlan, copy, lei, packOf, planText, round2, summaryText } from '../util.js'
import ProductArt from './ProductArt.jsx'
import { Avs } from './ui.jsx'

/** Lista comună: ce se cumpără, cine a vrut ce, acordul grupului. */
export default function ListTab({ room, totals, user, isHost, picks }) {
  const [copied, setCopied] = useState(false)
  const info = useMemo(() => analyze(totals), [totals])
  const me = totals.perPerson[user.uid]
  const name = (uid) => room.memberNames?.[uid] || '?'
  const rows = Object.values(totals.perItem)
  const counted = rows.filter((e) => !e.excluded)
  const excluded = rows.filter((e) => e.excluded)
  const agreed = totals.members.filter((u) => totals.perPerson[u].agreed).map((u) => ({ uid: u, name: name(u) }))
  const waiting = totals.members.filter((u) => !totals.perPerson[u].agreed).map((u) => ({ uid: u, name: name(u) }))
  const text = summaryText(room, totals)
  const allAgreed = waiting.length === 0 && counted.length > 0

  return (
    <div className="stack-lg">
      {/* Acordul grupului */}
      <section className={`card stack agree ${me.agreed ? 'is-agreed' : ''}`}>
        <div style={{ fontSize: '2.4rem', lineHeight: 1 }}>{room.locked ? '🔒' : allAgreed ? '🥂' : me.agreed ? '👍' : '✋'}</div>
        <h3>{room.locked ? 'Lista e finală' : allAgreed ? 'Toată lumea e de acord!' : 'Sunteți de acord cu lista?'}</h3>
        <p className="agree-count muted small">
          {totals.agreedCount} din {totals.members.length} de acord
        </p>
        <div className="progress">
          <div style={{ width: `${(100 * totals.agreedCount) / Math.max(1, totals.members.length)}%` }} />
        </div>
        <div className="row wrap" style={{ justifyContent: 'center', gap: 16 }}>
          {agreed.length > 0 && (
            <span className="row small">
              <Avs people={agreed} max={6} /> <span className="ok-text">de acord</span>
            </span>
          )}
          {waiting.length > 0 && (
            <span className="row small">
              <Avs people={waiting} max={6} /> <span className="muted">mai trebuie</span>
            </span>
          )}
        </div>
        {!room.locked &&
          (me.agreed ? (
            <button className="secondary" style={{ width: '100%' }} onClick={() => api.updateMyPick(room.id, user, { agreedHash: '' })}>
              <Check size={18} /> Ești de acord · retrage
            </button>
          ) : (
            <button
              className="primary big"
              style={{ width: '100%' }}
              disabled={counted.length === 0}
              onClick={() => api.updateMyPick(room.id, user, { agreedHash: totals.listHash })}
            >
              Sunt de acord · partea mea e {lei(me.total)}
            </button>
          ))}
        {!room.locked && <p className="muted tiny">Dacă lista se schimbă, acordul se resetează și confirmați din nou.</p>}
      </section>

      <div className="stats">
        <div className="stat">
          <div className="muted tiny">{totals.anyReal ? 'Total real' : 'Total estimat'}</div>
          <strong className="gold">{lei(totals.grand)}</strong>
        </div>
        <div className="stat">
          <div className="muted tiny">Persoane</div>
          <strong>{totals.totalHeads}</strong>
        </div>
        <div className="stat">
          <div className="muted tiny">Medie / pers.</div>
          <strong>{lei(totals.totalHeads ? totals.grand / totals.totalHeads : 0)}</strong>
        </div>
      </div>

      {info.tips.length > 0 && (
        <details className="card tips fold">
          <summary>
            <span>
              💡 {info.tips.length} {info.tips.length === 1 ? 'sugestie' : 'sugestii'} pentru o petrecere reușită
            </span>
          </summary>
          <ul>
            {info.tips.map((t, i) => (
              <li key={i}>{t.text}</li>
            ))}
          </ul>
          {info.servings > 0 && (
            <p className="muted small" style={{ marginTop: 10 }}>
              Băutură pe listă: ~{Math.round(info.servings)} porții (≈{Math.round(info.perHead)} de persoană). O porție = o bere,
              un pahar de vin sau un shot.
            </p>
          )}
        </details>
      )}

      <section className="card">
        <h3>🛒 Ce se cumpără</h3>
        {counted.length === 0 && <p className="muted" style={{ marginTop: 10 }}>Încă nu a ales nimeni nimic. Mergi la „Alege”.</p>}
        {CATEGORIES.map((c) => {
          const list = counted.filter((e) => e.item.cat === c.id).sort((a, b) => b.cost - a.cost)
          if (!list.length) return null
          return (
            <div key={c.id} className="lgroup">
              <div className="tgroup-head">
                <span>
                  {c.icon} {c.label}
                </span>
                <span>{lei(list.reduce((s, e) => s + e.cost, 0))}</span>
              </div>
              {list.map((e) => (
                <ListRow key={e.item.id} e={e} room={room} isHost={isHost} name={name} />
              ))}
            </div>
          )
        })}

        {(room.sharedCosts || []).length > 0 && (
          <div className="lgroup">
            <div className="tgroup-head">
              <span>🏠 Costuri comune (la toți)</span>
              <span>{lei(totals.shared)}</span>
            </div>
            {room.sharedCosts.map((s) => (
              <div key={s.id} className="lrow simple">
                <span>{s.label}</span>
                <span>{lei(s.amount)}</span>
              </div>
            ))}
          </div>
        )}

        <div className="grand">
          <span>Total</span>
          <strong>{lei(totals.grand)}</strong>
        </div>
        {totals.anyReal && round2(totals.estGrand) !== round2(totals.grand) && (
          <p className="muted small right">
            Estimat inițial: {lei(totals.estGrand)} · diferență {totals.grand > totals.estGrand ? '+' : ''}
            {lei(totals.grand - totals.estGrand)}
          </p>
        )}

        {excluded.length > 0 && (
          <div className="lgroup">
            <div className="tgroup-head">
              <span>Scoase de host (nu se cumpără)</span>
            </div>
            {excluded.map((e) => (
              <div key={e.item.id} className="lrow simple muted">
                <span>
                  <s>{e.item.name}</s> <span className="small">· voiau: {e.who.map((w) => `${name(w.uid)} ×${w.qty}`).join(', ') || '—'}</span>
                </span>
                {isHost && (
                  <button className="small-btn" onClick={() => api.updateItem(room.id, e.item.id, { finalQty: null })}>
                    Pune înapoi
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      <details className="card fold">
        <summary>
          <span>
            <MessageCircle size={18} style={{ verticalAlign: '-3px' }} /> Trimite rezumatul pe WhatsApp
          </span>
        </summary>
        <pre className="summary">{text}</pre>
        <div className="row wrap">
          <button
            className="secondary"
            onClick={async () => {
              if (await copy(text)) {
                setCopied(true)
                setTimeout(() => setCopied(false), 1500)
              }
            }}
          >
            {copied ? <Check size={18} /> : <Copy size={18} />} {copied ? 'Copiat' : 'Copiază textul'}
          </button>
          <a className="btn primary" href={`https://wa.me/?text=${encodeURIComponent(text)}`} target="_blank" rel="noreferrer">
            Deschide WhatsApp
          </a>
        </div>
      </details>
      <PicksFreshness picks={picks} />
    </div>
  )
}

function ListRow({ e, room, isHost, name }) {
  const it = e.item
  const [adjust, setAdjust] = useState(false)
  const overridden = typeof it.finalQty === 'number'
  const pk = packOf(it)
  const setFinal = (n) => api.updateItem(room.id, it.id, { finalQty: Math.max(0, Math.min(999, n)) })
  const [real, setReal] = useState(it.realCost ?? '')
  useEffect(() => setReal(it.realCost ?? ''), [it.realCost])

  let nudge = null
  if (pk && it.buyMode !== 'unit' && e.finalQty % pk.n !== 0 && !it.bought) {
    const target = Math.ceil(e.finalQty / pk.n) * pk.n
    const plan = buyPlan(it, target)
    const diff = plan.cost - e.cost
    if (plan.got > e.plan.got && diff > 0.005 && diff <= 3 * (Number(it.price) || 0)) nudge = { plan, diff, more: plan.got - e.plan.got }
  }

  const saveReal = () => {
    const v = real === '' ? null : Math.max(0, Number(String(real).replace(',', '.')))
    if (v !== null && !isFinite(v)) return
    if (v !== (it.realCost ?? null)) api.updateItem(room.id, it.id, { realCost: v === null ? null : round2(v) })
  }

  const who = e.who.map((w) => ({ uid: w.uid, name: name(w.uid) }))
  const showShop = isHost && room.locked

  return (
    <div className={`lrow ${it.bought ? 'bought' : ''}`}>
      <div className="thumb">
        <ProductArt item={it} size={44} />
      </div>
      <div className="lrow-main">
        <div className="lrow-title">
          <strong>{it.name}</strong> <span className="muted small">{it.size}</span>
          {it.bought && <span className="pill ok">✓ cumpărat</span>}
        </div>
        <div className="small">
          {pk && it.buyMode !== 'unit' && e.plan.packs > 0 ? (
            <span className="plan">
              📦 <b>{planText(it, e.plan)}</b>
              {e.plan.got > e.finalQty && <> · {e.plan.got - e.finalQty} în plus gratis</>}
              {e.unitCost - e.cost > 0.005 && <> · −{lei(e.unitCost - e.cost)}</>}
            </span>
          ) : (
            <span className="muted">
              {e.finalQty} × {lei(it.price)}
            </span>
          )}
        </div>
        <div className="row small muted wrap" style={{ gap: 6 }}>
          {who.length > 0 ? (
            <>
              <Avs people={who} size={22} max={5} />
              <span>{e.who.map((w) => `${name(w.uid)}${w.qty > 1 ? ` ×${w.qty}` : ''}`).join(', ')}</span>
            </>
          ) : (
            <span>pus de host</span>
          )}
          {e.everyone && <span className="pill dim">se împarte la toți</span>}
          {overridden && e.wished !== e.finalQty && <span className="pill warn">doriți {e.wished}, se iau {e.finalQty}</span>}
        </div>
        {nudge && !adjust && (
          <div className="plan hint small">
            💡 Cu doar +{lei(nudge.diff)} luați {nudge.more} buc în plus ({planText(it, nudge.plan)}).
          </div>
        )}

        {isHost && !room.locked && adjust && (
          <div className="host-ctl">
            <span className="lbl">Cât se cumpără</span>
            <div className="qty sm">
              <button onClick={() => setFinal(e.finalQty - 1)} aria-label="Cantitate finală mai mică">
                −
              </button>
              <span>{e.finalQty}</span>
              <button onClick={() => setFinal(e.finalQty + 1)} aria-label="Cantitate finală mai mare">
                +
              </button>
            </div>
            {pk && (
              <button className="small-btn" onClick={() => setFinal(Math.ceil((e.finalQty + 1) / pk.n) * pk.n)}>
                → bax întreg
              </button>
            )}
            {overridden && (
              <button className="small-btn" onClick={() => api.updateItem(room.id, it.id, { finalQty: null })}>
                ↺ cât au vrut ({e.wished})
              </button>
            )}
            {pk && (
              <>
                <span className="lbl">Cum se cumpără</span>
                <div className="seg sm">
                  <button className={it.buyMode !== 'unit' ? 'on' : ''} onClick={() => api.updateItem(room.id, it.id, { buyMode: 'best' })}>
                    Bax dacă e mai ieftin
                  </button>
                  <button className={it.buyMode === 'unit' ? 'on' : ''} onClick={() => api.updateItem(room.id, it.id, { buyMode: 'unit' })}>
                    Doar bucăți
                  </button>
                </div>
              </>
            )}
            {e.wished > 0 && (
              <>
                <span className="lbl">Cine plătește</span>
                <div className="seg sm">
                  <button className={!e.everyone ? 'on' : ''} onClick={() => api.updateItem(room.id, it.id, { split: 'choosers' })}>
                    Cine a ales
                  </button>
                  <button className={e.everyone ? 'on' : ''} onClick={() => api.updateItem(room.id, it.id, { split: 'all' })}>
                    La toți
                  </button>
                </div>
              </>
            )}
          </div>
        )}
        {showShop && (
          <div className="host-ctl">
            <label className="check">
              <input type="checkbox" checked={!!it.bought} onChange={(ev) => api.updateItem(room.id, it.id, { bought: ev.target.checked })} />
              Cumpărat
            </label>
            {it.bought && (
              <label className="inline">
                Preț real pe bon
                <input
                  type="number"
                  min="0"
                  step="0.01"
                  inputMode="decimal"
                  placeholder={String(round2(e.estCost))}
                  value={real}
                  onChange={(ev) => setReal(ev.target.value)}
                  onBlur={saveReal}
                  onKeyDown={(ev) => ev.key === 'Enter' && ev.currentTarget.blur()}
                />
              </label>
            )}
          </div>
        )}
      </div>
      <div className="lrow-cost">
        <strong>{lei(e.cost)}</strong>
        {e.hasReal && round2(e.cost) !== round2(e.estCost) && <s className="muted small">{lei(e.estCost)}</s>}
        {isHost && !room.locked && (
          <button className={`small-btn ${adjust ? 'ok' : ''}`} onClick={() => setAdjust(!adjust)} aria-expanded={adjust}>
            <SlidersHorizontal size={14} /> {adjust ? 'Gata' : 'Ajustează'}
          </button>
        )}
      </div>
    </div>
  )
}

function PicksFreshness({ picks }) {
  const times = Object.values(picks)
    .map((p) => p.updatedAt?.toMillis?.() ?? p.updatedAt)
    .filter((t) => typeof t === 'number')
  if (!times.length) return null
  const last = Math.max(...times)
  return (
    <p className="muted tiny center-text">
      Ultima modificare: {new Date(last).toLocaleString('ro-RO', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
    </p>
  )
}
