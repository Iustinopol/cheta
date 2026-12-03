import { useState } from 'react'
import { CATEGORIES } from '../catalog.js'
import ConfirmButton from './ConfirmButton.jsx'

export default function ItemForm({ title, note, initial, onSave, onCancel, onDelete }) {
  const [cat, setCat] = useState(initial?.cat || 'bere')
  const [name, setName] = useState(initial?.name || '')
  const [size, setSize] = useState(initial?.size || '')
  const [price, setPrice] = useState(initial?.price ?? '')
  const [busy, setBusy] = useState(false)

  const valid = name.trim() && Number(price) >= 0 && price !== ''

  return (
    <div className="modal-bg" onClick={onCancel}>
      <form
        className="modal card stack"
        onClick={(e) => e.stopPropagation()}
        onSubmit={async (e) => {
          e.preventDefault()
          if (!valid) return
          setBusy(true)
          await onSave({ cat, name: name.trim(), size: size.trim(), price: Math.round(Number(price) * 100) / 100 })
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
