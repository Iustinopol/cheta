# Chetă — tot ce am stabilit până acum

## Ce este
Aplicație web (merge din browser, pe telefon) pentru organizat petreceri cu prietenii (revelion etc.).
Hostul creează o cameră, prietenii intră cu link sau cod, aleg ce beau și ce mănâncă, se pun de acord
pe lista finală, apoi fiecare trimite partea lui la IBAN-ul hostului. Numele: **Chetă** (provizoriu).

- Demo online (doar pe dispozitivul tău, mod demo): https://claude.ai/artifact/4tvqtSYVqwS51SeWSqKATi
- Cont GitHub: **Iustinopol** (are deja repository-ul public Nopera, publicat pe GitHub Pages cu domeniul nopera.ro)

## Funcții gata făcute
- **Conturi**: email + parolă sau Google (prin Firebase). În modul demo: doar nume.
- **Camere**: hostul creează (nume, dată, oră), primește cod de 6 caractere + link; prietenii intră.
- **Catalog**: ~110 produse cu branduri și prețuri estimative (lei, 2026): bere, vin, spumant, vodka, whisky,
  rom, gin, tequila, lichioruri, sucuri, apă, mâncare, snacks, altele. Hostul poate edita prețuri / șterge / adăuga.
- **Baxuri**: 28 de produse au preț de bax (bere 24 buc, apă 6×2L, sucuri 6, energizante etc.).
  Fiecare alege bucăți (sau „+ un bax”); aplicația calculează cea mai ieftină combinație pentru tot grupul
  (ex. 27 doze → 1 bax + 3 doze) și cât economisiți. La preț egal preferă baxul. Hostul poate forța „Doar bucăți”.
- **Propuneri**: oricine propune produse noi, hostul aprobă (cu preț editabil) sau respinge.
- **Cine ce a ales**: în timp real, cu avatare colorate pe fiecare produs.
- **Lista comună**: hostul ajustează cantitatea finală (buton „Ajustează”) și cine plătește
  (doar cine a ales — proporțional cu cât a vrut — sau la toți).
- **Acordul grupului**: fiecare apasă „Sunt de acord”; dacă lista se schimbă, acordul se resetează automat.
- **Oameni**: defalcarea exactă a sumei fiecăruia; însoțitori (+1) fără cont; notă pentru grup.
- **Costuri comune** (cabană etc.): împărțite la toți după numărul de persoane.
- **Rotunjire**: sumele pe persoane dau exact totalul (metoda celor mai mari resturi).
- **Cumpărături**: după ce hostul închide lista, bifează ce a cumpărat și pune prețul real de pe bon → totul se recalculează.
- **Plată**: card auriu cu IBAN + titular, butoane „Copiază IBAN / suma / detalii”, Revolut opțional,
  „Am trimis banii” → hostul confirmă. Dacă prețul real iese mai mic, arată cui să-i dea hostul bani înapoi.
- **Sugestii**: spumant pentru miezul nopții, gheață, suc pentru tărie, apă, pahare, porții de băutură/persoană.
- **Rezumat WhatsApp**: listă + cât dă fiecare + IBAN, cu buton de copiere și deschidere în WhatsApp.
- **Simplitate**: card „Ce ai de făcut acum”, bara cu pașii (Alegeți → Confirmați → Cumpărături → Plăți),
  ghid de 3 ecrane la prima intrare, numărătoare inversă (și „până la Anul Nou” pe 31 dec.), confetti.
- **Design**: temă „sticlă de șampanie” — verde închis, auriu, accent roz; fonturi Fraunces + Plus Jakarta Sans;
  fiecare produs desenat (SVG) în culorile brandului; navigare jos ca la aplicațiile de telefon.
- **Instalare pe telefon**: manifest + iconițe (ca la Nopera).
- **Securitate**: `firestore.rules` — doar membrii văd camera; doar hostul schimbă prețuri, aprobă, confirmă plăți;
  fiecare își schimbă doar alegerile lui.

## Tehnic
- React + Vite, Firebase (Auth + Firestore), lucide-react, canvas-confetti.
- Fără `.env` → mod demo (localStorage). Cu `.env` (sau variabile în GitHub) → Firebase.
- Fișiere importante: `src/catalog.js` (produse/prețuri/baxuri), `src/util.js` (toate calculele),
  `src/art.js` + `src/components/ProductArt.jsx` (ilustrații), `src/backend/firebase.js` și `local.js`,
  `src/components/*Tab.jsx` (ecranele), `firestore.rules`, `.github/workflows/deploy.yml`.
- Teste: `tests/e2e.cjs` și `tests/e2e-bax.cjs` (Playwright, mod demo, 31 de verificări — toate trec).
  Rulare: `npm run build && npm run preview -- --port 4173`, apoi `npm run test:e2e`.
- Tot codul e salvat în git, ramura `main`, 8 commituri (istoric complet în arhivă).

## Ce a rămas de făcut
1. **GitHub (ca la Nopera)**: repository public `Iustinopol/cheta`, push la ramura `main`.
   Apoi în repository: **Settings → Pages → Source: GitHub Actions**.
   Aplicația va fi la https://iustinopol.github.io/cheta/ (workflow-ul `deploy.yml` publică la fiecare push).
2. **Firebase** (ca prietenii să vadă aceleași date):
   - proiect nou pe console.firebase.google.com;
   - Authentication → Email/Password + Google;
   - Firestore → Create database (eur3, production);
   - Project settings → Web app → cele 4 valori puse în GitHub: Settings → Secrets and variables → Actions → **Variables**:
     `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_APP_ID`;
   - Authentication → Settings → Authorized domains → adaugă `iustinopol.github.io`;
   - `npx firebase-tools deploy --only firestore:rules` (publică regulile de securitate).
3. (Opțional) domeniu propriu, ca nopera.ro.

## Idei de îmbunătățire discutate
1. Cine aduce ce (boxa, carnea cumpărată de altcineva) + calcul „cine cui datorează”.
2. Poză cu bonul → prețuri reale completate automat.
3. Notificări (cineva a ales ceva, lista s-a închis, ai de plătit).
4. Termen-limită pentru alegeri, cu închidere automată.
5. Voturi 👍/👎 pe produse.
6. Playlist comun.
7. Moment special la miezul nopții (numărătoare pe tot ecranul + artificii pentru toți).
8. Statistici după petrecere.
9. Șabloane de petrecere (grătar, zi de naștere, cabană).

## Mesaj de pus în sesiunea nouă
> Am proiectul Chetă (aplicație React + Vite + Firebase pentru organizat petreceri) în arhiva `cheta-complet.zip`
> (conține și istoricul git). Citește `PREDARE.md` din proiect. Vreau să-l urc pe GitHub în contul Iustinopol,
> repository public `cheta`, publicat pe GitHub Pages ca Nopera, apoi să conectăm Firebase.
