import { useEffect, useState } from 'react'
import api from '../backend/index.js'
import { catById } from '../catalog.js'
import { copy, lei, randomId } from '../util.js'
import ConfirmButton from './ConfirmButton.jsx'

export default function HostTab({ room, items, totals }) {
  const pending = items.filter((i) => i.status === 'pending')
  const [form, setForm] = useState({ name: room.name, date: room.date || '', time: room.time || '21:00', iban: room.iban || '', ibanName: room.ibanName || '', revolut: room.revolut || '' })
  const [saved, setSaved] = useState(false)
  const [cost, setCost] = useState({ label: '', amount: '' })
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    setForm({ name: room.name, date: room.date || '', time: room.time || '21:00', iban: room.iban || '', ibanName: room.ibanName || '', revolut: room.revolut || '' })
  }, [room.name, room.date, room.time, room.iban, room.ibanName, room.revolut])

  const link = `${location.origin}${location.pathname}#/r/${room.id}`
  const ibanClean = form.iban.replace(/\s+/g, '').toUpperCase()
  const ibanOk = !ibanClean || /^[A-Z]{2}\d{2}[A-Z0-9]{10,30}$/.test(ibanClean)
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  const save = async (e) => {
    e.preventDefault()
    await api.updateRoom(room.id, { ...form, name: form.name.trim(), iban: ibanClean, revolut: form.revolut.trim().replace(/^@/, '') })
    setSaved(true)
    setTimeout(() => setSaved(false), 1500)
  }

  return (
    <div className="stack-lg">
      <section className="card stack">
        <h3>Invită prietenii</h3>
        <p className="muted small">Trimite-le linkul pe WhatsApp, sau codul camerei.</p>
        <div className="row">
          <input readOnly value={link} onFocus={(e) => e.target.select()} />
          <button
            className="secondary"
            onClick={async () => {
              if (navigator.share) {
                try {
                  await navigator.share({ title: room.name, text: `Intră în camera „${room.name}” pe Facem chetă:`, url: link })
                  return
                } catch {
                  /* utilizatorul a anulat */
                }
              }
              if (await copy(link)) {
                setCopied(true)
                setTimeout(() => setCopied(false), 1500)
              }
            }}
          >
            {copied ? 'Copiat ✓' : 'Trimite'}
          </button>
        </div>
        <div className="muted small">
          Cod: <span className="code">{room.id}</span>
        </div>
      </section>

      <section className="card stack">
        <h3>Propuneri de aprobat {pending.length > 0 && <span className="pill warn">{pending.length}</span>}</h3>
        {pending.length === 0 ? (
          <p className="muted small">Nicio propunere nouă.</p>
        ) : (
          <ul className="people">
            {pending.map((it) => (
              <PendingRow key={it.id} room={room} it={it} />
            ))}
          </ul>
        )}
      </section>

      <form className="card stack" onSubmit={save}>
        <h3>Detalii petrecere & plată</h3>
        <label>
          Nume
          <input value={form.name} onChange={set('name')} />
        </label>
        <div className="row">
          <label>
            Data
            <input type="date" value={form.date} onChange={set('date')} />
          </label>
          <label>
            Ora
            <input type="time" value={form.time} onChange={set('time')} />
          </label>
        </div>
        <label>
          IBAN (aici trimit prietenii banii)
          <input value={form.iban} onChange={set('iban')} placeholder="RO49 AAAA 1B31 0075 9384 0000" className="mono" />
        </label>
        {!ibanOk && <div className="error">IBAN-ul nu pare valid.</div>}
        <label>
          Titular cont
          <input value={form.ibanName} onChange={set('ibanName')} />
        </label>
        <label>
          Revolut username (opțional)
          <input value={form.revolut} onChange={set('revolut')} placeholder="@andrei" />
        </label>
        <button className="primary" disabled={!ibanOk || !form.name.trim()}>
          {saved ? 'Salvat ✓' : 'Salvează'}
        </button>
      </form>

      <section className="card stack">
        <h3>Costuri comune</h3>
        <p className="muted small">Chirie cabană, transport etc. Se împart la toți, după numărul de persoane ({totals.totalHeads}, cu însoțitori).</p>
        {(room.sharedCosts || []).map((c) => (
          <div key={c.id} className="row between">
            <span>{c.label}</span>
            <span>
              {lei(c.amount)}{' '}
              <button
                className="icon"
                onClick={() => api.updateRoom(room.id, { sharedCosts: room.sharedCosts.filter((x) => x.id !== c.id) })}
                title="Șterge"
              >
                ✕
              </button>
            </span>
          </div>
        ))}
        <form
          className="row"
          onSubmit={(e) => {
            e.preventDefault()
            if (!cost.label.trim() || !(Number(cost.amount) > 0)) return
            api.updateRoom(room.id, {
              sharedCosts: [...(room.sharedCosts || []), { id: randomId(), label: cost.label.trim(), amount: Number(cost.amount) }],
            })
            setCost({ label: '', amount: '' })
          }}
        >
          <input placeholder="ex. Cabană" value={cost.label} onChange={(e) => setCost({ ...cost, label: e.target.value })} />
          <input
            type="number"
            min="0"
            inputMode="decimal"
            placeholder="lei"
            style={{ maxWidth: 100 }}
            value={cost.amount}
            onChange={(e) => setCost({ ...cost, amount: e.target.value })}
          />
          <button className="secondary">Adaugă</button>
        </form>
        {totals.shared > 0 && <p className="muted small">= {lei(totals.shared / Math.max(1, totals.totalHeads))} de persoană</p>}
      </section>

      <section className="card stack">
        <h3>Pașii petrecerii</h3>
        <ol className="steps small">
          <li className={totals.members.length > 1 ? 'done' : ''}>Invită prietenii ({totals.members.length} în cameră)</li>
          <li className={Object.keys(totals.perItem).length ? 'done' : ''}>Fiecare alege ce vrea</li>
          <li>În „Listă” ajustezi cantitățile și cine plătește ce</li>
          <li className={totals.agreedCount === totals.members.length && totals.members.length > 1 ? 'done' : ''}>
            Toți apasă „Sunt de acord” ({totals.agreedCount}/{totals.members.length})
          </li>
          <li className={room.locked ? 'done' : ''}>Închizi alegerile → lista e finală</li>
          <li>Cumperi, bifezi în „Listă” ce ai luat și pui prețul real de pe bon</li>
          <li>Fiecare plătește, tu confirmi în „Plată”</li>
        </ol>
        {!room.locked && totals.agreedCount < totals.members.length && (
          <p className="muted small">Nu sunt încă toți de acord, dar poți închide alegerile oricând.</p>
        )}
        <button className={room.locked ? 'secondary' : 'primary'} onClick={() => api.updateRoom(room.id, { locked: !room.locked })}>
          {room.locked ? '🔓 Redeschide alegerile' : '🔒 Închide alegerile'}
        </button>
      </section>

      <section className="card stack">
        <h3>Zonă periculoasă</h3>
        <ConfirmButton
          confirmText={`Sigur ștergi „${room.name}”? Apasă din nou`}
          onConfirm={async () => {
            await api.deleteRoom(room.id)
            location.hash = '#/'
          }}
        >
          Șterge camera
        </ConfirmButton>
      </section>
    </div>
  )
}

function PendingRow({ room, it }) {
  const [price, setPrice] = useState(it.price)
  return (
    <li>
      <div>
        <strong>{it.name}</strong> <span className="muted small">{it.size}</span>
        <div className="muted small">
          {catById[it.cat]?.icon} {catById[it.cat]?.label} · propus de {it.proposedByName}
        </div>
      </div>
      <div className="row">
        <input
          type="number"
          min="0"
          inputMode="decimal"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          style={{ width: 70 }}
          title="Preț (lei)"
        />
        <button className="small-btn ok" onClick={() => api.updateItem(room.id, it.id, { status: 'approved', price: Number(price) || 0 })}>
          Aprobă
        </button>
        <button className="small-btn" onClick={() => api.deleteItem(room.id, it.id)}>
          Respinge
        </button>
      </div>
    </li>
  )
}
