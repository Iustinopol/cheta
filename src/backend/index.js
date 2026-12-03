// Alege backend-ul: Firebase dacă e configurat în .env, altfel modul demo local.
const hasFirebase = !!import.meta.env.VITE_FIREBASE_PROJECT_ID

const api = hasFirebase ? await import('./firebase.js') : await import('./local.js')

export default api
