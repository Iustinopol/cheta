// Test end-to-end în modul demo. Pornește întâi: npm run build && npm run preview -- --port 4173
const { chromium } = require('playwright');
const S = require('path').join(require('os').tmpdir(), 'cheta-');
let fails = 0;
const check = (label, got, exp) => { const ok = String(got).trim() === String(exp); if (!ok) fails++; console.log((ok ? 'OK  ' : 'FAIL') + ' ' + label + ': ' + String(got).trim() + (ok ? '' : ' (expected ' + exp + ')')); };
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  const errs = [];
  const mk = async (n) => { const p = await ctx.newPage(); p.on('pageerror', e => errs.push(n + ': ' + e.message)); return p; };
  const login = async (p, name, hash='') => { await p.goto((process.env.CHETA_URL || 'http://localhost:4173/') + hash); await p.fill('input', name); await p.click('button.primary'); };
  const skipOnb = async (p) => { await p.waitForSelector('.bottom-nav'); if (await p.locator('.onb').count()) await p.click('.onb >> text=Sari peste'); };
  const tab = (p, t) => p.locator('.bottom-nav button', { hasText: new RegExp('^' + t) }).click();
  const A = await mk('A'); await login(A, 'Andrei'); await A.click('text=Organizează o petrecere'); await A.click('text=Creează camera'); await skipOnb(A);
  const code = (await A.evaluate(() => location.hash)).split('/').pop();
  await A.locator('.chips button', { hasText: 'Bere' }).click();
  await A.getByRole('button', { name: 'Adaugă un bax de Ursus', exact: true }).click();
  const B = await mk('B'); await login(B, 'Bogdan', '#/r/' + code); await B.click('text=Intră în cameră'); await skipOnb(B);
  await B.locator('.chips button', { hasText: 'Bere' }).click();
  for (let i = 0; i < 3; i++) await B.getByRole('button', { name: 'Mai mult Ursus', exact: true }).last().click();
  await B.screenshot({ path: S + 'bax-alege.png' });
  await A.bringToFront(); await tab(A, 'Listă'); await A.waitForTimeout(150);
  const row = A.locator('.lrow', { hasText: 'Ursus' });
  await row.getByRole('button', { name: 'Ajustează' }).click();
  check('Plan 27', await row.locator('.plan').first().textContent(), '📦 1 bax (24 buc) + 3 buc · −22 lei');
  check('Cost 27', await row.locator('.lrow-cost strong').textContent(), '126,5 lei');
  check('Andrei (24/27)', await A.locator('.my-total strong').textContent(), '112,44 lei');
  await A.screenshot({ path: S + 'bax-lista.png', fullPage: true });
  // rotunjește la bax întreg → 48 = 2 baxuri 220
  await row.getByRole('button', { name: '→ bax întreg' }).click(); await A.waitForTimeout(100);
  check('Plan 48', await row.locator('.plan').first().textContent(), '📦 2 baxuri (48 buc) · −44 lei');
  check('Cost 48', await row.locator('.lrow-cost strong').textContent(), '220 lei');
  // doar bucăți
  await row.getByRole('button', { name: 'Doar bucăți' }).click(); await A.waitForTimeout(100);
  check('Doar bucăți 48', await row.locator('.lrow-cost strong').textContent(), '264 lei');
  await row.getByRole('button', { name: 'Bax dacă e mai ieftin' }).click();
  await row.getByRole('button', { name: /^↺/ }).click(); await A.waitForTimeout(100);
  // Bogdan scade la 1 → 25: 1 bax + 1 = 115.5 ; nudge? 25%24=1 -> target 48 diff 104.5 > 16.5 no nudge
  await B.bringToFront(); await B.getByRole('button', { name: 'Mai puțin Ursus', exact: true }).last().click(); await B.getByRole('button', { name: 'Mai puțin Ursus', exact: true }).last().click();
  await A.bringToFront(); await A.waitForTimeout(100);
  check('Cost 25', await row.locator('.lrow-cost strong').textContent(), '115,5 lei');
  // Andrei scade la 20 doze total (Andrei 19 + Bogdan 1) -> 20 → bax (preț egal)
  await tab(A, 'Alege');
  await A.locator('.chips button', { hasText: 'Bere' }).click();
  for (let i = 0; i < 5; i++) await A.getByRole('button', { name: 'Mai puțin Ursus', exact: true }).last().click();
  await tab(A, 'Listă'); await A.waitForTimeout(100);
  check('Cost 20 (bax la preț egal)', await row.locator('.lrow-cost strong').textContent(), '110 lei');
  check('Plan 20', await row.locator('.plan').first().textContent(), '📦 1 bax (24 buc) · 4 în plus gratis');
  // produs nou cu bax din formular
  await tab(A, 'Alege'); await A.click('text=Adaugă un produs nou');
  await A.fill('input[placeholder="ex. Desperados"]', 'Desperados'); await A.fill('input[placeholder="ex. Sticlă 0.4L"]', 'Sticlă 0.4L');
  await A.locator('.modal input[type=number]').nth(0).fill('8');
  await A.fill('input[placeholder="ex. 24"]', '1');
  check('Validare bax invalid', await A.locator('.modal .error').count(), '1');
  await A.fill('input[placeholder="ex. 24"]', '20'); await A.fill('input[placeholder="ex. 110"]', '140');
  check('Info preț/buc', await A.locator('.modal p.muted').last().textContent(), 'La bax: 7.00 lei/buc față de 8.00 lei/buc la bucată (−13%).');
  await A.screenshot({ path: S + 'bax-form.png' });
  await A.click('.modal >> text=Salvează');
  await A.locator('.chips button', { hasText: 'Bere' }).click();
  check('Desperados are bax', await A.getByRole('button', { name: 'Adaugă un bax de Desperados' }).count().then(n=>n>0?1:0), '1');
  await tab(A, 'Listă');
  const sum = await A.locator('.summary').textContent();
  check('Rezumat cu bax', /Ursus \(Doză 0\.5L\): 1 bax \(24 buc\) – 110 lei/.test(sum), 'true');
  console.log('errors:', errs); console.log(fails ? fails + ' FAILURES' : 'ALL PASSED'); process.exitCode = fails || errs.length ? 1 : 0;
  await b.close();
})();
