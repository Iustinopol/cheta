# 🥂 Chetă

**👉 Deschide aplicația: https://iustinopol.github.io/cheta/**

**Petrecerea se organizează singură.** O aplicație web (merge din browser, pe telefon) în care tu și prietenii voștri alegeți împreună ce beți și ce mâncați la revelion sau la orice petrecere, vedeți cât dă fiecare și strângeți banii la host prin IBAN.

<p align="center">
  <img src="screenshots/1-start.png" width="19%" alt="Ecran de start" />
  <img src="screenshots/2-alege.png" width="19%" alt="Alege produse" />
  <img src="screenshots/3-lista.png" width="19%" alt="Lista comună și acordul" />
  <img src="screenshots/4-oameni.png" width="19%" alt="Cât dă fiecare" />
  <img src="screenshots/5-plata.png" width="19%" alt="Plata prin IBAN" />
</p>

## Cum funcționează

1. **Hostul creează o cameră** și le trimite prietenilor linkul (sau codul de 6 caractere).
2. **Fiecare alege ce vrea** dintr-o listă cu peste 100 de băuturi și mâncare (bere, vin, spumant, vodka, whisky, rom, gin, tequila, lichioruri, sucuri, apă, mâncare, snacks), cu branduri și prețuri estimative. Ce lipsește se poate propune, iar hostul aprobă.
3. **Vă puneți de acord:** hostul ajustează cantitățile, iar fiecare apasă „Sunt de acord”. Dacă lista se schimbă, acordul se resetează automat.
4. **Hostul cumpără**, bifează ce a luat și trece prețul real de pe bon. Sumele se recalculează singure.
5. **Fiecare trimite partea lui** la IBAN-ul hostului (sau pe Revolut), iar hostul confirmă cu un click.

## Ce știe să facă

- **Cine ce a ales**, în timp real, cu avatare pe fiecare produs.
- **Baxuri:** fiecare alege bucăți, iar aplicația calculează cea mai ieftină combinație pentru tot grupul (ex. 27 de doze → 1 bax de 24 + 3 doze) și cât economisiți.
- **Împărțire corectă:** fiecare plătește ce a ales; produsele comune (gheață, pahare) și costurile comune (cabană) se împart la toți, după numărul de persoane (cu tot cu însoțitori).
- **Sumele pe persoane dau exact totalul**, fără bani pierduți la rotunjire.
- **Sugestii:** spumant pentru miezul nopții, gheață, suc pentru tărie, apă, pahare, câte porții de băutură revin de persoană.
- **„Ce ai de făcut acum”:** un singur card care îți spune pasul următor, plus o bară cu etapele petrecerii.
- **Bani înapoi:** dacă prețurile reale ies mai mici, aplicația arată cui și cât să-i dea hostul înapoi.
- **Rezumat pentru WhatsApp**, numărătoare inversă până la petrecere (și până la Anul Nou), ghid la prima intrare, confetti.

## Pornire rapidă (mod demo)

```bash
npm install
npm run dev
```

Fără fișier `.env`, aplicația rulează în **mod demo**: datele stau doar în browser. Ca să simulezi mai mulți prieteni, apasă „Ieși” și intră cu alt nume.

## Publicare

Aplicația se publică automat pe **GitHub Pages** la fiecare push pe `main` (vezi `.github/workflows/deploy.yml`). Pe telefon poate fi adăugată pe ecranul principal ca o aplicație („Adaugă pe ecranul principal”).

Ca prietenii să vadă aceleași date, aplicația are nevoie de **Firebase** (gratuit). Fără Firebase rulează în modul demo.

## Firebase (gratuit pentru un grup de prieteni)

1. Creează un proiect pe [console.firebase.google.com](https://console.firebase.google.com).
2. **Authentication → Get started** → activează **Email/Password** și **Google**.
3. **Firestore Database → Create database** (locația `eur3`, mod *production*).
4. **Project settings → Your apps → Web** → copiază cele 4 valori (`apiKey`, `authDomain`, `projectId`, `appId`):
   - pentru GitHub Pages: în repository, **Settings → Secrets and variables → Actions → Variables**, ca `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_APP_ID`;
   - pentru rulare locală: în `.env` (vezi `.env.example`).
5. **Authentication → Settings → Authorized domains** → adaugă `iustinopol.github.io`.
6. Publică regulile de securitate:

   ```bash
   npx firebase-tools login
   npx firebase-tools use --add
   npx firebase-tools deploy --only firestore:rules
   ```

Regulile din `firestore.rules` garantează că doar membrii văd camera, doar hostul modifică prețurile, aprobă produse și confirmă plăți, iar fiecare își poate schimba doar propriile alegeri.

## Teste

Testele end-to-end simulează mai mulți prieteni în modul demo și verifică fiecare sumă (împărțire, însoțitori, baxuri, prețuri reale, bani înapoi, acordul grupului).

```bash
npm i -D playwright && npx playwright install chromium
npm run build && npm run preview -- --port 4173
npm run test:e2e   # în alt terminal
```

## Structură

| Fișier | Ce conține |
| --- | --- |
| `src/catalog.js` | lista de produse, prețuri și baxuri (ușor de editat) |
| `src/art.js` | culorile ambalajelor pentru ilustrații |
| `src/util.js` | calculele: împărțire, baxuri, rotunjire, sugestii, rezumat |
| `src/backend/firebase.js` | Firebase Auth + Firestore |
| `src/backend/local.js` | modul demo (localStorage) |
| `src/components/` | ecranele: Alege, Listă, Oameni, Plată, Host |
| `firestore.rules` | regulile de securitate ale bazei de date |

Prețurile din catalog sunt **estimative** și pot fi modificate de host pentru fiecare cameră.

Construit cu React, Vite și Firebase.
