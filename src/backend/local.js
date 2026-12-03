// Mod DEMO: datele stau în localStorage-ul browserului (doar pe acest dispozitiv).
// Fiecare tab are propriul utilizator (sessionStorage), deci poți simula mai mulți
// prieteni deschizând mai multe tab-uri.
import { CATALOG } from '../catalog.js'
import { randomCode, randomId } from '../util.js'

function safeStore(get) {
  const mem = {}
  const fallback = { getItem: (k) => mem[k] ?? null, setItem: (k, v) => (mem[k] = String(v)), removeItem: (k) => delete mem[k] }
  try {
    const s = get()
    s.setItem('__t', '1')
    s.removeItem('__t')
    return s
  } catch {
    return fallback
  }
}
const ls = safeStore(() => window.localStorage)
// utilizatorul curent: per tab dacă se poate, altfel per browser
const ss = safeStore(() => window.sessionStorage)

const KEY = 'cheta-db-v1'
const USER_KEY = 'cheta-user'

const load = () => JSON.parse(ls.getItem(KEY) || '{"rooms":{}}')
const listeners = new Set()
const emit = () => listeners.forEach((f) => f())
const save = (db) => {
  ls.setItem(KEY, JSON.stringify(db))
  emit()
}
window.addEventListener('storage', (e) => {
  if (e.key === KEY || e.key === null) emit()
})

function watch(select, cb) {
  let last
  const run = () => {
    const v = JSON.stringify(select(load()) ?? null)
    if (v !== last) {
      last = v
      cb(JSON.parse(v))
    }
  }
  listeners.add(run)
  run()
  return () => listeners.delete(run)
}

function mutate(fn) {
  const db = load()
  fn(db)
  save(db)
}

// ---------- Auth ----------
const authListeners = new Set()
const currentUser = () => JSON.parse(ss.getItem(USER_KEY) || 'null')

export const mode = 'local'

export function onAuthChange(cb) {
  authListeners.add(cb)
  cb(currentUser())
  return () => authListeners.delete(cb)
}

export async function localLogin(name) {
  const clean = name.trim()
  const uid = 'u_' + clean.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '')
  const user = { uid, name: clean }
  ss.setItem(USER_KEY, JSON.stringify(user))
  authListeners.forEach((f) => f(user))
}

export async function signOut() {
  ss.removeItem(USER_KEY)
  authListeners.forEach((f) => f(null))
}

// ---------- Camere ----------
const roomOf = (db, id) => {
  const r = db.rooms[id]
  if (!r) throw new Error('Camera nu există')
  return r
}

export const watchMyRooms = (uid, cb) =>
  watch(
    (db) =>
      Object.values(db.rooms)
        .filter((r) => r.members.includes(uid))
        .map(({ items, picks, ...r }) => r)
        .sort((a, b) => b.createdAt - a.createdAt),
    cb,
  )

export async function createRoom({ name, date, time = '21:00' }, user) {
  let id = randomCode()
  mutate((db) => {
    while (db.rooms[id]) id = randomCode()
    db.rooms[id] = {
      id,
      name,
      date,
      time,
      hostId: user.uid,
      hostName: user.name,
      members: [user.uid],
      memberNames: { [user.uid]: user.name },
      iban: '',
      ibanName: user.name,
      sharedCosts: [],
      locked: false,
      createdAt: Date.now(),
      items: Object.fromEntries(CATALOG.map((it) => [it.id, { ...it, status: 'approved' }])),
      picks: {},
    }
  })
  return id
}

export async function getRoom(id) {
  const r = load().rooms[id]
  if (!r) return null
  const { items, picks, ...room } = r
  return room
}

export async function joinRoom(id, user) {
  mutate((db) => {
    const r = roomOf(db, id)
    if (!r.members.includes(user.uid)) r.members.push(user.uid)
    r.memberNames[user.uid] = user.name
  })
}

export const watchRoom = (id, cb) =>
  watch((db) => {
    const r = db.rooms[id]
    if (!r) return null
    const { items, picks, ...room } = r
    return room
  }, cb)

export const watchItems = (id, cb) =>
  watch((db) => Object.entries(db.rooms[id]?.items || {}).map(([iid, it]) => ({ ...it, id: iid })), cb)

export const watchPicks = (id, cb) => watch((db) => db.rooms[id]?.picks || {}, cb)

export async function updateRoom(id, patch) {
  mutate((db) => Object.assign(roomOf(db, id), patch))
}

export async function deleteRoom(id) {
  mutate((db) => delete db.rooms[id])
}

export async function addItem(roomId, item) {
  mutate((db) => {
    roomOf(db, roomId).items[randomId()] = item
  })
}

export async function updateItem(roomId, itemId, patch) {
  mutate((db) => Object.assign(roomOf(db, roomId).items[itemId], patch))
}

export async function deleteItem(roomId, itemId) {
  mutate((db) => delete roomOf(db, roomId).items[itemId])
}

export async function setQty(roomId, user, itemId, qty) {
  mutate((db) => {
    const p = (roomOf(db, roomId).picks[user.uid] ||= { qty: {} })
    p.name = user.name
    p.qty[itemId] = qty
    p.updatedAt = Date.now()
  })
}

export async function updateMyPick(roomId, user, patch) {
  mutate((db) => {
    const p = (roomOf(db, roomId).picks[user.uid] ||= { qty: {} })
    Object.assign(p, patch, { name: user.name, updatedAt: Date.now() })
  })
}

export async function removeMember(roomId, uid) {
  mutate((db) => {
    const r = roomOf(db, roomId)
    r.members = r.members.filter((u) => u !== uid)
  })
}

export async function markPaid(roomId, user, amount) {
  mutate((db) => {
    const p = (roomOf(db, roomId).picks[user.uid] ||= { qty: {} })
    p.paidAmount = amount
    p.paidAt = Date.now()
  })
}

export async function confirmPayment(roomId, uid, amount) {
  mutate((db) => {
    const p = (roomOf(db, roomId).picks[uid] ||= { qty: {} })
    p.confirmedAmount = amount
  })
}
