// Backend real: Firebase Auth + Firestore. Se activează când există config în .env
import { initializeApp } from 'firebase/app'
import {
  getAuth,
  onAuthStateChanged,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  sendPasswordResetEmail,
  GoogleAuthProvider,
  updateProfile,
  signOut as fbSignOut,
} from 'firebase/auth'
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  addDoc,
  collection,
  query,
  where,
  onSnapshot,
  writeBatch,
  arrayUnion,
  arrayRemove,
  serverTimestamp,
} from 'firebase/firestore'
import { CATALOG } from '../catalog.js'
import { randomCode } from '../util.js'

export const mode = 'firebase'

// Configurația web Firebase e publică (ajunge oricum în pagină); securitatea vine din firestore.rules.
// Variabilele din .env / GitHub au prioritate, dacă există.
const app = initializeApp({
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || 'AIzaSyC7Vsdti6f-6kgwnIoBMzYXiJNwCFM90rw',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'cheta-app-ro.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'cheta-app-ro',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '1:602496769956:web:bbb22e2c921ecebe13ab31',
})
const auth = getAuth(app)
const db = getFirestore(app)

const toUser = (u) => (u ? { uid: u.uid, name: u.displayName || u.email?.split('@')[0] || 'Anonim', email: u.email } : null)

// ---------- Auth ----------
// La prima intrare, utilizatorul își alege numele afișat; îl ținem în profiles/{uid}.
let authCb = null
let signingUp = false // cât timp se creează un cont cu email, numele vine din signUp, nu de aici
export const onAuthChange = (cb) => {
  authCb = cb
  return onAuthStateChanged(auth, async (u) => {
    if (!u) return cb(null)
    if (signingUp) return
    let profile = null
    try {
      const s = await getDoc(doc(db, 'profiles', u.uid))
      profile = s.exists() ? s.data() : null
    } catch {
      profile = null
    }
    const base = toUser(u)
    cb(profile?.name ? { ...base, name: profile.name } : { ...base, needsName: true, suggestedName: u.displayName || '' })
  })
}

export async function setMyName(name) {
  const u = auth.currentUser
  const clean = name.trim().slice(0, 40)
  await setDoc(doc(db, 'profiles', u.uid), { name: clean })
  await updateProfile(u, { displayName: clean })
  authCb?.({ ...toUser(u), name: clean })
}

// Cont nou cu email: numele dat la înscriere devine direct numele afișat (fără ecranul „Cum să-ți spunem?”)
export async function signUp(name, email, password) {
  const clean = name.trim().slice(0, 40)
  signingUp = true
  let cred
  try {
    cred = await createUserWithEmailAndPassword(auth, email.trim(), password)
  } catch (e) {
    signingUp = false
    throw e
  }
  try {
    await setDoc(doc(db, 'profiles', cred.user.uid), { name: clean })
    await updateProfile(cred.user, { displayName: clean })
    authCb?.({ ...toUser(cred.user), name: clean })
  } catch {
    // contul există, dar numele n-a putut fi salvat: îl cerem pe ecranul de nume
    authCb?.({ ...toUser(cred.user), needsName: true, suggestedName: clean })
  } finally {
    signingUp = false
  }
}

export const resetPassword = (email) => sendPasswordResetEmail(auth, email.trim())

export const signIn = (email, password) => signInWithEmailAndPassword(auth, email, password)
export const signInGoogle = () => signInWithPopup(auth, new GoogleAuthProvider())
export const signOut = () => fbSignOut(auth)
export const currentUserFresh = () => toUser(auth.currentUser)

// ---------- Camere ----------
const roomRef = (id) => doc(db, 'rooms', id)
const withId = (d) => ({ ...d.data(), id: d.id })
const createdMs = (r) => r.createdAt?.toMillis?.() ?? r.createdAt ?? 0

export const watchMyRooms = (uid, cb) =>
  onSnapshot(query(collection(db, 'rooms'), where('members', 'array-contains', uid)), (s) =>
    cb(s.docs.map(withId).sort((a, b) => createdMs(b) - createdMs(a))),
  )

export async function createRoom({ name, date, time = '21:00' }, user) {
  let id = randomCode()
  while ((await getDoc(roomRef(id))).exists()) id = randomCode()
  await setDoc(roomRef(id), {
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
    createdAt: serverTimestamp(),
  })
  // camera trebuie să existe înainte de produse (regulile verifică hostul)
  const batch = writeBatch(db)
  for (const { id: iid, ...it } of CATALOG) batch.set(doc(db, 'rooms', id, 'items', iid), { ...it, status: 'approved' })
  await batch.commit()
  return id
}

export async function getRoom(id) {
  const s = await getDoc(roomRef(id))
  return s.exists() ? withId(s) : null
}

export const joinRoom = (id, user) =>
  updateDoc(roomRef(id), { members: arrayUnion(user.uid), [`memberNames.${user.uid}`]: user.name })

export const watchRoom = (id, cb) =>
  onSnapshot(
    roomRef(id),
    (s) => cb(s.exists() ? withId(s) : null),
    () => cb(null),
  )

export const watchItems = (id, cb) =>
  onSnapshot(
    collection(db, 'rooms', id, 'items'),
    (s) => cb(s.docs.map(withId)),
    () => cb([]),
  )

export const watchPicks = (id, cb) =>
  onSnapshot(
    collection(db, 'rooms', id, 'picks'),
    (s) => cb(Object.fromEntries(s.docs.map((d) => [d.id, d.data()]))),
    () => cb({}),
  )

export const updateRoom = (id, patch) => updateDoc(roomRef(id), patch)

export async function deleteRoom(id) {
  await deleteDoc(roomRef(id))
}

export const addItem = (roomId, item) => addDoc(collection(db, 'rooms', roomId, 'items'), item)
export const updateItem = (roomId, itemId, patch) => updateDoc(doc(db, 'rooms', roomId, 'items', itemId), patch)
export const deleteItem = (roomId, itemId) => deleteDoc(doc(db, 'rooms', roomId, 'items', itemId))

const pickRef = (roomId, uid) => doc(db, 'rooms', roomId, 'picks', uid)

export const setQty = (roomId, user, itemId, qty) =>
  setDoc(pickRef(roomId, user.uid), { name: user.name, qty: { [itemId]: qty }, updatedAt: serverTimestamp() }, { merge: true })

export const updateMyPick = (roomId, user, patch) =>
  setDoc(pickRef(roomId, user.uid), { ...patch, name: user.name, updatedAt: serverTimestamp() }, { merge: true })

export const removeMember = (roomId, uid) => updateDoc(roomRef(roomId), { members: arrayRemove(uid) })

export const markPaid = (roomId, user, amount) =>
  setDoc(pickRef(roomId, user.uid), { name: user.name, paidAmount: amount, paidAt: serverTimestamp() }, { merge: true })

export const confirmPayment = (roomId, uid, amount) => updateDoc(pickRef(roomId, uid), { confirmedAmount: amount })
