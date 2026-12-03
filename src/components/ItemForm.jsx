import { useState } from 'react'
import { CATEGORIES } from '../catalog.js'
import ConfirmButton from './ConfirmButton.jsx'

export default function ItemForm({ title, note, initial, onSave, onCancel, onDelete }) {
  const [cat, setCat] = useState(initial?.cat || 'bere')
  const [name, setName] = useState(initial?.name || '')
  const [size, setSize] = useState(initial?.size || '')
  const [price, setPrice] = useState(initial?.price ?? '')
  const [packN, setPackN] = useState(initial?.pack?.n ?? '')
  const [packPrice, setPackPrice] = useState(initial?.pack?.price ?? '')
  const [busy, setBusy] = useState(false)

  const pn = Math.floor(Number(packN) || 0)
  const pp = Number(String(packPrice).replace(',', '.')) || 0
  const packOk = (packN === '' && packPrice === '') || (pn > 1 && pp > 0)
  const valid = name.trim() && Number(price) >= 0 && price !== '' && packOk

  return (
    <div className="modal-bg" onClick={onCancel}>
      <form
        className="modal card stack"
        onClick={(e) => e.stopPropagation()}
        onSubmit={async (e) => {
          e.preventDefault()
          if (!valid) return
          setBusy(true)
          await onSave({
            cat,
            name: name.trim(),
            size: size.trim(),
            price: Math.round(Number(price) * 100) / 100,
            pack: pn > 1 && pp > 0 ? { n: pn, price: Math.round(pp * 100) / 100 } : null,
          })
        }}
      >
        <h3>{title}</h3>
        {note && <p className="muted small">{note}</p>}
        <label>
          Categorie
          <select value={cat} onChange={(e) => setCat(e.target.value)}>
            {CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.icon} {c.label}
              </option>
            ))}
          </select>
        </label>
        <label>
          Produs (brand)
          <input autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder="ex. Desperados" />
        </label>
        <div className="row">
          <label>
            Ambalaj
            <input value={size} onChange={(e) => setSize(e.target.value)} placeholder="ex. Sticlă 0.4L" />
          </label>
          <label>
            Preț estimativ (lei)
            <input type="number" min="0" step="0.5" inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value)} />
          </label>
        </div>
        <div className="row">
          <label>
            Bax: bucăți (opțional)
            <input type="number" min="2" step="1" inputMode="numeric" placeholder="ex. 24" value={packN} onChange={(e) => setPackN(e.target.value)} />
          </label>
          <label>
            Preț bax (lei)
            <input type="number" min="0" step="0.5" inputMode="decimal" placeholder="ex. 110" value={packPrice} onChange={(e) => setPackPrice(e.target.value)} />
          </label>
        </div>
        {!packOk && <div className="error">Completează ambele câmpuri pentru bax (minim 2 bucăți), sau lasă-le goale.</div>}
        {pn > 1 && pp > 0 && Number(price) > 0 && (
          <p className="muted small">
            La bax: {(pp / pn).toFixed(2)} lei/buc față de {Number(price).toFixed(2)} lei/buc la bucată
            {pp / pn < Number(price) ? ` (−${Math.round((1 - pp / pn / Number(price)) * 100)}%)` : ' (nu e mai ieftin)'}.
          </p>
        )}
        <div className="row end">
          {onDelete && (
            <ConfirmButton onConfirm={onDelete} confirmText="Sigur?">
              Șterge
            </ConfirmButton>
          )}
          <span className="grow" />
          <button type="button" className="link" onClick={onCancel}>
            Anulează
          </button>
          <button className="primary" disabled={!valid || busy}>
            Salvează
          </button>
        </div>
      </form>
    </div>
  )
}
