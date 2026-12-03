export const lei = (n) =>
  `${(Math.round((n || 0) * 100) / 100).toLocaleString('ro-RO', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  })} lei`

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
export const randomCode = (n = 6) =>
  Array.from({ length: n }, () => ALPHABET[Math.floor(Math.random() * ALPHABET.length)]).join('')

export const randomId = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36)

const EPS = 0.005

/**
 * Calculează costurile: fiecare plătește produsele alese de el (cantitate × preț)
 * + o parte egală din costurile comune (ex. chirie cabană).
 */
export function computeTotals(room, items, picks) {
  const itemMap = Object.fromEntries(items.filter((i) => i.status === 'approved').map((i) => [i.id, i]))
  const members = room.members || []
  const shared = (room.sharedCosts || []).reduce((s, c) => s + (Number(c.amount) || 0), 0)
  const sharedEach = members.length ? shared / members.length : 0
  const perItem = {}
  const perPerson = {}

  for (const uid of members) {
    const p = picks[uid] || {}
    let itemsCost = 0
    for (const [id, q] of Object.entries(p.qty || {})) {
      const it = itemMap[id]
      if (!it || !q) continue
      itemsCost += q * it.price
      const e = (perItem[id] ||= { item: it, qty: 0, cost: 0, who: [] })
      e.qty += q
      e.cost += q * it.price
      e.who.push({ uid, qty: q })
    }
    const total = itemsCost + sharedEach
    const paidAmount = p.paidAmount || 0
    const confirmedAmount = p.confirmedAmount || 0
    let status
    if (total < EPS) status = 'none'
    else if (confirmedAmount >= total - EPS) status = 'confirmed'
    else if (paidAmount >= total - EPS) status = 'pending'
    else if (paidAmount > 0) status = 'partial'
    else status = 'unpaid'
    perPerson[uid] = { itemsCost, shared: sharedEach, total, paidAmount, confirmedAmount, status }
  }

  const itemsTotal = Object.values(perItem).reduce((s, e) => s + e.cost, 0)
  const confirmedTotal = Object.values(perPerson).reduce((s, p) => s + Math.min(p.confirmedAmount, p.total), 0)
  return { perItem, perPerson, itemsTotal, shared, sharedEach, grand: itemsTotal + shared, confirmedTotal }
}

export const STATUS_LABEL = {
  none: 'Nimic de plată',
  confirmed: 'Plătit ✓',
  pending: 'Plătit – așteaptă confirmare',
  partial: 'Plătit parțial',
  unpaid: 'Neplătit',
}

export async function copy(text) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    return false
  }
}

export const formatIban = (iban = '') => iban.replace(/\s+/g, '').toUpperCase().replace(/(.{4})/g, '$1 ').trim()
