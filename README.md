# 🥂 Cheta

Aplicație pentru organizat petreceri (revelion etc.) cu prietenii:
- fiecare își face cont și intră într-o cameră creată de host (link sau cod)
- listă prestabilită cu ~110 produse (bere, vin, vodka, whisky, mâncare…) cu branduri și prețuri estimative
- fiecare alege ce vrea și câte bucăți; se vede în timp real cine ce a ales
- **Listă comună**: hostul ajustează cantitatea finală și dacă un produs se plătește de cei care l-au ales
  (proporțional) sau de toți; fiecare apasă „Sunt de acord”, iar acordul se resetează dacă lista se schimbă
- **Oameni**: defalcarea exactă a sumei fiecăruia, însoțitori (+1) și o notă pentru grup
- sugestii automate (spumant pentru miezul nopții, gheață, suc pentru tărie, apă, pahare, porții de băutură)
- **baxuri**: fiecare alege bucăți (sau „+ bax”), iar aplicația calculează cea mai ieftină combinație de baxuri + bucăți pentru tot grupul (ex. 27 doze → 1 bax + 3 doze) și cât economisiți
- produse noi pot fi propuse de oricine, iar hostul le aprobă
- costuri comune (cabană etc.) împărțite după numărul de persoane
- după cumpărături hostul bifează ce a luat și pune prețul real; sumele se recalculează (inclusiv bani de dat înapoi)
- hostul pune IBAN-ul (și opțional Revolut); fiecare apasă „Am trimis”, hostul confirmă
- rezumat gata de trimis pe WhatsApp
- sumele pe persoane sunt rotunjite astfel încât adunate să dea exact totalul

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
