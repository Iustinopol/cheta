# 🥂 Cheta

Aplicație pentru organizat petreceri (revelion etc.) cu prietenii:
- fiecare își face cont și intră într-o cameră creată de host (link sau cod)
- listă prestabilită cu ~110 produse (bere, vin, vodka, whisky, mâncare…) cu branduri și prețuri estimative
- fiecare alege ce vrea și câte bucăți; se vede cine ce a ales și totalul
- produse noi pot fi propuse de oricine, iar hostul le aprobă
- costuri comune (cabană etc.) împărțite egal
- hostul pune IBAN-ul (și opțional Revolut); fiecare apasă „Am trimis”, hostul confirmă
- hostul poate închide alegerile când lista e finală

## Rulare locală (mod demo, fără cont Firebase)

```bash
npm install
npm run dev
```

Fără fișier `.env`, aplicația rulează în **mod demo**: datele stau în browser.
Deschide mai multe tab-uri ca să simulezi mai mulți prieteni.

## Punere online (Firebase, gratuit)

1. Intră pe https://console.firebase.google.com → **Add project** (ex. `cheta-revelion`).
2. **Build → Authentication → Get started** → activează **Email/Password** și **Google**.
3. **Build → Firestore Database → Create database** (locație `eur3`, mod *production*).
4. **Project settings → Your apps → Web (</>)** → înregistrează aplicația și copiază valorile
   în `.env` (vezi `.env.example`).
5. Publică:
   ```bash
   npx firebase-tools login
   npx firebase-tools use --add        # alege proiectul
   npm run build
   npx firebase-tools deploy
   ```
6. Linkul aplicației va fi `https://<proiect>.web.app`. Îl trimiți prietenilor.

Regulile de securitate din `firestore.rules` (publicate la deploy) garantează că:
doar membrii văd camera, doar hostul modifică prețuri/aprobă produse/confirmă plăți,
și fiecare își poate modifica doar propriile alegeri.

## Structură

- `src/catalog.js` – lista prestabilită de produse și prețuri (ușor de editat)
- `src/backend/firebase.js` – Firebase Auth + Firestore
- `src/backend/local.js` – modul demo (localStorage)
- `src/components/` – ecranele (Alege, Total, Plată, Host)
