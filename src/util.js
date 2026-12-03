import { CATEGORIES } from './catalog.js'

export const round2 = (n) => Math.round((n || 0) * 100) / 100

export const lei = (n) =>
  `${round2(n).toLocaleString('ro-RO', { minimumFractionDigits: 0, maximumFractionDigits: 2 })} lei`

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
export const randomCode = (n = 6) =>
  Array.from({ length: n }, () => ALPHABET[Math.floor(Math.random() * ALPHABET.length)]).join('')

export const randomId = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36)

export const EPS = 0.005
export const SPIRITS = ['vodka', 'whisky', 'rom', 'gin', 'tequila', 'lichior']
export const ALCOHOL = ['bere', 'vin', 'spumant', ...SPIRITS]

/** Baxul unui produs, dacă e valid: { n: bucăți în bax, price: preț bax } */
export const packOf = (item) => {
  const n = Math.floor(Number(item?.pack?.n) || 0)
  const price = Number(item?.pack?.price) || 0
  return n > 1 && price > 0 ? { n, price } : null
}

/**
 * Cum se cumpără `qty` bucăți: cea mai ieftină combinație de baxuri + bucăți
 * (sau doar bucăți, dacă hostul a ales asta ori produsul nu are bax).
 * Întoarce { packs, units, cost, got } — got = câte bucăți se cumpără efectiv (≥ qty).
 */
export function buyPlan(item, qty) {
  const price = Number(item.price) || 0
  const pk = packOf(item)
  const unitsOnly = { packs: 0, units: qty, cost: qty * price, got: qty }
  if (!pk || item.buyMode === 'unit' || qty <= 0) return unitsOnly
  let best = unitsOnly
  for (let k = 1; k <= Math.ceil(qty / pk.n); k++) {
    const units = Math.max(0, qty - k * pk.n)
    const cost = k * pk.price + units * price
    // la preț egal preferăm baxul (primiți mai mult pe aceiași bani)
    if (cost <= best.cost + 1e-9) best = { packs: k, units, cost, got: k * pk.n + units }
  }
  return best
}

/** ex. „2 baxuri (48 buc) + 3 buc” */
export function planText(item, plan) {
  const pk = packOf(item)
  const parts = []
  if (plan.packs) parts.push(`${plan.packs} ${plan.packs === 1 ? 'bax' : 'baxuri'} (${plan.packs * pk.n} buc)`)
  if (plan.units || !plan.packs) parts.push(`${plan.units} buc`)
  return parts.join(' + ')
}

/** Câte persoane reprezintă un membru (el + însoțitori). Între 1 și 10. */
export const headsOf = (pick) => Math.min(10, Math.max(1, Math.floor(Number(pick?.people) || 1)))

const num = (v) => (typeof v === 'number' && isFinite(v) ? v : null)

function hashStr(s) {
  let h = 5381
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0
  return (h >>> 0).toString(36)
}

/**
 * Model de calcul:
 *  - fiecare membru spune câte bucăți vrea din fiecare produs („dorințe”)
 *  - cantitatea finală = suma dorințelor, sau ce stabilește hostul (finalQty)
 *  - costul produsului = cantitate finală × preț (sau costul real după cumpărături)
 *  - costul se împarte între cei care l-au ales, proporțional cu cât a vrut fiecare;
 *    sau la toată lumea (după numărul de persoane), dacă hostul alege „la toți”
 *    ori dacă nimeni nu l-a ales dar hostul l-a pus pe listă
 *  - costurile comune se împart la toți, după numărul de persoane
 */
export function computeTotals(room, items, picks) {
  const members = room.members || []
  const heads = Object.fromEntries(members.map((u) => [u, headsOf(picks[u])]))
  const totalHeads = members.reduce((s, u) => s + heads[u], 0)
  const byHeads = (amount) => Object.fromEntries(members.map((u) => [u, totalHeads ? (amount * heads[u]) / totalHeads : 0]))

  const perPerson = Object.fromEntries(
    members.map((u) => [u, { uid: u, heads: heads[u], lines: [], itemsCost: 0, itemsEst: 0, shared: 0 }]),
  )
  const perItem = {}
  const hashParts = []

  for (const it of items) {
    if (it.status !== 'approved') continue
    const who = members
      .map((uid) => ({ uid, qty: Math.max(0, Math.floor(Number(picks[uid]?.qty?.[it.id]) || 0)) }))
      .filter((w) => w.qty > 0)
    const wished = who.reduce((s, w) => s + w.qty, 0)
    const fq = num(it.finalQty)
    const finalQty = fq !== null && fq >= 0 ? Math.floor(fq) : wished
    if (finalQty <= 0) {
      if (wished > 0 || fq !== null) perItem[it.id] = { item: it, who, wished, finalQty: 0, cost: 0, estCost: 0, everyone: false, shares: {}, excluded: true }
      continue
    }
    const price = Number(it.price) || 0
    const plan = buyPlan(it, finalQty)
    const estCost = plan.cost
    const real = num(it.realCost)
    const cost = real !== null && it.bought ? real : estCost
    const everyone = it.split === 'all' || wished === 0
    const splitOf = (amount) =>
      everyone ? byHeads(amount) : Object.fromEntries(who.map((w) => [w.uid, (amount * w.qty) / wished]))
    const shares = splitOf(cost)
    const estShares = splitOf(estCost)

    perItem[it.id] = {
      item: it, who, wished, finalQty, plan, cost, estCost, everyone, shares,
      unitCost: finalQty * price, // cât ar costa doar la bucată
      hasReal: real !== null && !!it.bought,
    }
    for (const [uid, amount] of Object.entries(shares)) {
      if (!perPerson[uid] || amount <= 0) continue
      perPerson[uid].itemsCost += amount
      perPerson[uid].itemsEst += estShares[uid] || 0
      perPerson[uid].lines.push({ item: it, qty: who.find((w) => w.uid === uid)?.qty || 0, everyone, amount })
    }
    hashParts.push(`${it.id}:${finalQty}:${price}:${plan.packs}x${packOf(it)?.price || 0}:${everyone ? 1 : 0}:${who.map((w) => w.uid + w.qty).join(',')}`)
  }

  const shared = (room.sharedCosts || []).reduce((s, c) => s + (Number(c.amount) || 0), 0)
  const sharedShares = byHeads(shared)
  hashParts.push(`S${shared}`, `H${members.map((u) => u + heads[u]).join(',')}`)
  const listHash = hashStr(hashParts.sort().join('|'))

  // Rotunjire la bani astfel încât suma pe persoane să fie EXACT totalul (metoda celor mai mari resturi)
  const allocate = (raw) => {
    const cents = Object.fromEntries(Object.entries(raw).map(([u, v]) => [u, Math.floor(v * 100 + 1e-6)]))
    const target = Math.round(Object.values(raw).reduce((s, v) => s + v, 0) * 100)
    let left = target - Object.values(cents).reduce((s, v) => s + v, 0)
    const order = Object.keys(raw).sort((a, b) => raw[b] * 100 - cents[b] - (raw[a] * 100 - cents[a]))
    for (let i = 0; left > 0 && order.length; i = (i + 1) % order.length, left--) cents[order[i]]++
    return Object.fromEntries(Object.entries(cents).map(([u, c]) => [u, c / 100]))
  }
  const totalsAlloc = allocate(Object.fromEntries(members.map((u) => [u, perPerson[u].itemsCost + sharedShares[u]])))
  const estAlloc = allocate(Object.fromEntries(members.map((u) => [u, perPerson[u].itemsEst + sharedShares[u]])))

  let paidTotal = 0
  for (const uid of members) {
    const p = perPerson[uid]
    const pick = picks[uid] || {}
    p.shared = sharedShares[uid]
    p.total = totalsAlloc[uid]
    p.estTotal = estAlloc[uid]
    p.paidAmount = Number(pick.paidAmount) || 0
    p.confirmedAmount = Number(pick.confirmedAmount) || 0
    p.agreed = pick.agreedHash === listHash
    p.note = pick.note || ''
    p.covered = Math.max(p.paidAmount, p.confirmedAmount)
    p.rest = round2(Math.max(0, p.total - p.covered))
    p.refund = round2(Math.max(0, p.confirmedAmount - p.total))
    if (uid === room.hostId) p.status = 'host'
    else if (p.refund > EPS) p.status = 'refund'
    else if (p.total < EPS) p.status = 'none'
    else if (p.confirmedAmount >= p.total - EPS) p.status = 'confirmed'
    else if (p.paidAmount >= p.total - EPS) p.status = 'pending'
    else if (p.covered > EPS) p.status = 'partial'
    else p.status = 'unpaid'
    p.lines.sort((a, b) => b.amount - a.amount)
    if (uid !== room.hostId) paidTotal += Math.min(p.confirmedAmount, p.total)
  }

  const counted = Object.values(perItem).filter((e) => !e.excluded)
  const itemsTotal = counted.reduce((s, e) => s + e.cost, 0)
  const estItemsTotal = counted.reduce((s, e) => s + e.estCost, 0)
  const hostShare = perPerson[room.hostId]?.total || 0
  const nonHost = members.filter((u) => u !== room.hostId)

  return {
    members,
    perItem,
    perPerson,
    totalHeads,
    itemsTotal,
    estItemsTotal,
    shared,
    grand: round2(itemsTotal + shared),
    estGrand: round2(estItemsTotal + shared),
    anyReal: counted.some((e) => e.hasReal),
    listHash,
    agreedCount: members.filter((u) => perPerson[u].agreed).length,
    // banii pe care hostul trebuie să-i primească de la ceilalți
    toCollect: round2(nonHost.reduce((s, u) => s + perPerson[u].total, 0)),
    collected: round2(paidTotal),
    hostShare,
  }
}

export const STATUS_LABEL = {
  host: 'Host',
  none: 'Nimic de plată',
  confirmed: 'Plătit ✓',
  pending: 'Trimis – așteaptă confirmare',
  partial: 'Plătit parțial',
  unpaid: 'Neplătit',
  refund: 'Primește bani înapoi',
}

// ---------- Estimări & sugestii ----------
const DEFAULT_L = { bere: 0.5, vin: 0.75, spumant: 0.75, racoritoare: 2, apa: 2 }
export function litersOf(item) {
  const s = String(item.size || '').replace(',', '.')
  const pack = s.match(/(\d+)\s*[×x]\s*(\d+(?:\.\d+)?)\s*l\b/i)
  if (pack) return Number(pack[1]) * Number(pack[2])
  const l = s.match(/(\d+(?:\.\d+)?)\s*l\b/i)
  if (l) return Number(l[1])
  const ml = s.match(/(\d+)\s*ml\b/i)
  if (ml) return Number(ml[1]) / 1000
  return DEFAULT_L[item.cat] ?? (SPIRITS.includes(item.cat) ? 0.7 : 0)
}
const kgOf = (item) => {
  const m = String(item.size || '').replace(',', '.').match(/(\d+(?:\.\d+)?)\s*kg/i)
  return m ? Number(m[1]) : 1
}

/** Porții standard: bere 0.5L, vin/spumant 150ml, tărie 50ml */
export function servingsOf(item, qty) {
  const l = litersOf(item) * qty
  if (item.cat === 'bere') return l / 0.5
  if (item.cat === 'vin' || item.cat === 'spumant') return l / 0.15
  if (SPIRITS.includes(item.cat)) return l / 0.05
  return 0
}

export function analyze(totals) {
  const P = totals.totalHeads || 1
  const rows = Object.values(totals.perItem).filter((e) => !e.excluded)
  const by = (pred) => rows.filter((e) => pred(e.item))
  const got = (e) => e.plan?.got ?? e.finalQty
  const sumQty = (list) => list.reduce((s, e) => s + got(e), 0)
  const sumL = (list) => list.reduce((s, e) => s + litersOf(e.item) * got(e), 0)

  const servings = rows.reduce((s, e) => s + servingsOf(e.item, got(e)), 0)
  const alcohol = by((i) => ALCOHOL.includes(i.cat))
  const spirits = by((i) => SPIRITS.includes(i.cat))
  const spumant = by((i) => i.cat === 'spumant')
  const mixers = by((i) => i.cat === 'racoritoare')
  const water = by((i) => i.cat === 'apa')
  const ice = by((i) => /gheat|gheaț/i.test(i.name))
  const cups = by((i) => /pahar/i.test(i.name))
  const plates = by((i) => /farfur/i.test(i.name))
  const food = by((i) => i.cat === 'mancare' || i.cat === 'snacks')

  const tips = []
  if (!rows.length) return { servings: 0, perHead: 0, tips }

  const spumantNeed = Math.ceil(P / 5)
  if (sumQty(spumant) < spumantNeed)
    tips.push({ cat: 'spumant', text: `Pentru toastul de la miezul nopții: ${sumQty(spumant)} sticle de spumant la ${P} persoane. Recomandat cel puțin ${spumantNeed} (o sticlă la ~5 persoane).` })

  const spiritBottles = sumQty(spirits)
  const mixL = sumL(mixers)
  const mixNeed = Math.ceil(spiritBottles * 1.5)
  if (spiritBottles > 0 && mixL < mixNeed)
    tips.push({ cat: 'racoritoare', text: `Aveți ${spiritBottles} ${spiritBottles === 1 ? 'sticlă' : 'sticle'} de tărie, dar doar ${round2(mixL)} L de suc/tonic. Recomandat ~${mixNeed} L (1.5 L la o sticlă).` })

  const iceKg = ice.reduce((s, e) => s + kgOf(e.item) * got(e), 0)
  const iceNeed = Math.ceil(P * 0.5)
  if (alcohol.length && iceKg < iceNeed) tips.push({ cat: 'altele', text: `Gheață: ${iceKg} kg. Recomandat ~${iceNeed} kg (0.5 kg de persoană).` })

  const waterL = sumL(water)
  if (waterL < P) tips.push({ cat: 'apa', text: `Apă: ${round2(waterL)} L. Recomandat ~${P} L (1 L de persoană).` })

  if (!food.length) tips.push({ cat: 'mancare', text: 'Nimeni n-a ales încă mâncare sau snacks.' })
  if (!cups.length) tips.push({ cat: 'altele', text: 'Nu ați pus pahare pe listă.' })
  if (food.length && !plates.length) tips.push({ cat: 'altele', text: 'Aveți mâncare, dar nu și farfurii.' })

  const perHead = servings / P
  if (alcohol.length && perHead < 5)
    tips.push({ cat: 'bere', text: `Cam puțină băutură: ~${Math.round(perHead)} porții de persoană. Pentru revelion se estimează 6–10.` })

  return { servings, perHead, tips }
}

// ---------- Rezumat text (WhatsApp) ----------
export function summaryText(room, totals) {
  const L = []
  L.push(`🥂 ${room.name}`)
  L.push('')
  L.push('🛒 Lista de cumpărături:')
  for (const c of CATEGORIES) {
    const rows = Object.values(totals.perItem).filter((e) => !e.excluded && e.item.cat === c.id)
    if (!rows.length) continue
    L.push(`${c.icon} ${c.label}`)
    for (const e of rows)
      L.push(`  • ${e.item.name}${e.item.size ? ` (${e.item.size})` : ''}: ${e.plan?.packs ? planText(e.item, e.plan) : `×${e.finalQty}`} – ${lei(e.cost)}`)
  }
  for (const s of room.sharedCosts || []) L.push(`🏠 ${s.label} – ${lei(s.amount)}`)
  L.push('')
  L.push(`💰 Total: ${lei(totals.grand)} (${totals.totalHeads} persoane)`)
  L.push('')
  L.push('👥 Cât dă fiecare:')
  for (const uid of totals.members) {
    const p = totals.perPerson[uid]
    const name = room.memberNames?.[uid] || '?'
    L.push(`  • ${name}${p.heads > 1 ? ` (+${p.heads - 1})` : ''}: ${lei(p.total)}${uid === room.hostId ? ' (host)' : p.status === 'confirmed' ? ' ✅' : ''}`)
  }
  if (room.iban) {
    L.push('')
    L.push(`🏦 IBAN: ${formatIban(room.iban)}`)
    L.push(`Titular: ${room.ibanName || room.hostName}`)
  }
  return L.join('\n')
}

export async function copy(text) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    try {
      const ta = document.createElement('textarea')
      ta.value = text
      ta.style.position = 'fixed'
      ta.style.opacity = '0'
      document.body.appendChild(ta)
      ta.select()
      const ok = document.execCommand('copy')
      ta.remove()
      return ok
    } catch {
      return false
    }
  }
}

export const formatIban = (iban = '') => iban.replace(/\s+/g, '').toUpperCase().replace(/(.{4})/g, '$1 ').trim()

export const fmtDate = (d, opts = { weekday: 'long', day: 'numeric', month: 'long' }) => {
  if (!d) return ''
  const [y, m, day] = String(d).split('-').map(Number)
  if (!y || !m || !day) return ''
  return new Date(y, m - 1, day).toLocaleDateString('ro-RO', opts)
}
