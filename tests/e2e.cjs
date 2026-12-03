// Test end-to-end în modul demo. Pornește întâi: npm run build && npm run preview -- --port 4173
const { chromium } = require('playwright');
const S = require('path').join(require('os').tmpdir(), 'cheta-');
const URL = process.env.CHETA_URL || 'http://localhost:4173/';
let fails = 0;
const check = (label, got, exp) => { const ok = String(got).trim() === String(exp); if (!ok) fails++; console.log((ok ? 'OK  ' : 'FAIL') + ' ' + label + ': ' + got + (ok ? '' : ' (expected ' + exp + ')')); };
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  const errs = [];
  const mk = async (name) => { const p = await ctx.newPage(); p.on('pageerror', e => errs.push(name + ': ' + e.message)); p.on('console', m => m.type()==='error' && errs.push(name+' console: '+m.text())); return p; };
  const login = async (p, name, hash='') => { await p.goto(URL + hash); await p.fill('input', name); await p.click('button.primary'); };
  const skipOnb = async (p) => { await p.waitForSelector('.bottom-nav'); if (await p.locator('.onb').count()) await p.click('.onb >> text=Sari peste'); };
  const plus = async (p, item, n=1) => { for (let i=0;i<n;i++) await p.getByRole('button', { name: 'Mai mult ' + item, exact: true }).first().click(); };
  const openCat = (p, label) => p.locator('.chips button', { hasText: label }).click();
  const tab = (p, t) => p.locator('.bottom-nav button', { hasText: new RegExp('^' + t) }).click();
  const myTotal = (p) => p.locator('.my-total strong').textContent();

  // Host
  const A = await mk('A'); await login(A, 'Andrei');
  await A.click('text=Organizează o petrecere'); await A.click('text=Creează camera'); await skipOnb(A);
  const code = (await A.evaluate(() => location.hash)).split('/').pop();
  await tab(A, 'Host');
  await A.fill('input[placeholder^="RO49"]', 'RO49 AAAA 1B31 0075 9384 0000');
  await A.click('form >> text=Salvează');
  await A.fill('input[placeholder="ex. Cabană"]', 'Cabană'); await A.fill('input[placeholder="lei"]', '600'); await A.click('text=Adaugă');
  await tab(A, 'Alege');
  await openCat(A, 'Vodka'); await plus(A, 'Absolut');
  await openCat(A, 'Altele'); await plus(A, 'Gheață', 2);

  // Maria (+1)
  const M = await mk('M'); await login(M, 'Maria', '#/r/' + code); await M.click('text=Intră în cameră'); await skipOnb(M);
  await openCat(M, 'Vin'); await plus(M, 'Jidvei Fetească Regală', 2);
  await openCat(M, 'Vodka'); await plus(M, 'Absolut');
  await tab(M, 'Oameni');
  await M.getByRole('button', { name: 'Mai multe persoane' }).click();
  await M.fill('input[placeholder^="ex. Nu beau"]', 'Vin cu Alex'); await M.keyboard.press('Enter');

  // Ion
  const I = await mk('I'); await login(I, 'Ion', '#/r/' + code); await I.click('text=Intră în cameră'); await skipOnb(I);
  await I.screenshot({ path: S + 'v2-alege-popular.png' });
  await I.getByRole('button', { name: 'Mai mult Absolut', exact: true }).first().click();
  await openCat(I, 'Răcoritoare'); await plus(I, 'Coca-Cola', 3);

  // Host: listă — Absolut final 2, gheață la toți
  await A.bringToFront(); await tab(A, 'Listă');
  const absRow = A.locator('.lrow', { hasText: 'Absolut' });
  await absRow.getByRole('button', { name: 'Ajustează' }).click();
  await absRow.getByRole('button', { name: 'Cantitate finală mai mică' }).click();
  const iceRow = A.locator('.lrow', { hasText: 'Gheață' });
  await iceRow.getByRole('button', { name: 'Ajustează' }).click();
  await iceRow.getByRole('button', { name: 'La toți' }).click();
  await A.waitForTimeout(200);
  check('Total grup', await A.locator('.stat strong').first().textContent(), '879 lei');
  check('Persoane', await A.locator('.stat strong').nth(1).textContent(), '4');
  check('A total', await myTotal(A), '210,67 lei');
  await M.bringToFront(); await M.waitForTimeout(100);
  check('M total', await myTotal(M), '424,67 lei');
  await I.bringToFront(); await I.waitForTimeout(100);
  check('I total', await myTotal(I), '243,66 lei');
  await A.screenshot({ path: S + 'v2-lista.png', fullPage: true });

  // Acord
  for (const p of [A, M, I]) { await p.bringToFront(); await tab(p, 'Listă'); await p.getByRole('button', { name: /^Sunt de acord/ }).click(); }
  await A.bringToFront(); await A.waitForTimeout(100);
  check('Acord 3/3', await A.locator('.agree-count').textContent(), '3 din 3 de acord');
  // Ion schimbă ceva -> acordul se resetează
  await I.bringToFront(); await tab(I, 'Alege'); await I.fill('.searchbar input', 'coca-cola zero'); await plus(I, 'Coca-Cola Zero');
  await A.bringToFront(); await A.waitForTimeout(100);
  check('Acord resetat', await A.locator('.agree-count').textContent(), '0 din 3 de acord');
  await I.bringToFront(); await I.getByRole('button', { name: 'Mai puțin Coca-Cola Zero' }).click();
  await A.bringToFront(); await A.waitForTimeout(100);
  check('Acord revine (aceeași listă)', await A.locator('.agree-count').textContent(), '3 din 3 de acord');

  // Oameni
  await tab(A, 'Oameni');
  await A.locator('.person-head', { hasText: 'Maria' }).click();
  await A.screenshot({ path: S + 'v2-oameni.png', fullPage: true });
  check('Nota Mariei vizibilă', await A.locator('.note').first().textContent(), '„Vin cu Alex”');

  // Maria plătește, hostul confirmă
  await M.bringToFront(); await tab(M, 'Plată');
  await M.screenshot({ path: S + 'v2-plata-maria.png', fullPage: true });
  await M.click('text=/^Am trimis/');
  await A.bringToFront(); await tab(A, 'Plată');
  await A.locator('.people li', { hasText: 'Maria' }).getByRole('button', { name: /Confirmă/ }).click();
  check('Strâns', await A.locator('.stat strong').nth(1).textContent(), '424,67 lei');

  // Host închide alegerile, cumpără Absolut la 160 lei (în loc de 170)
  await tab(A, 'Host'); await A.click('text=Închide alegerile');
  await tab(A, 'Listă');
  const abs = A.locator('.lrow', { hasText: 'Absolut' });
  await abs.getByLabel('Cumpărat').check();
  await abs.locator('input[type=number]').fill('160'); await abs.locator('input[type=number]').press('Enter');
  await A.waitForTimeout(200);
  check('Total cu preț real', await A.locator('.stat strong').first().textContent(), '869 lei');
  await A.screenshot({ path: S + 'v2-lista-cumparaturi.png', fullPage: true });
  await M.bringToFront(); await M.waitForTimeout(100);
  check('Maria primește înapoi', await M.locator('.pay-hero .big').textContent(), '3,34 lei');
  await M.screenshot({ path: S + 'v2-plata-refund.png', fullPage: true });
  await A.bringToFront(); await tab(A, 'Plată');
  await A.locator('.people li', { hasText: 'Maria' }).getByRole('button', { name: /înapoi/ }).click();
  check('Maria status după refund', await A.locator('.people li', { hasText: 'Maria' }).locator('button').textContent(), 'Primit ✓');
  // Ion vede butonul blocat în Alege
  await I.bringToFront(); await tab(I, 'Alege'); await I.fill('.searchbar input', '');
  check('Alegeri blocate pt Ion', await I.getByRole('button', { name: 'Mai mult Coca-Cola', exact: true }).first().isDisabled(), 'true');

  // Rezumat
  await A.bringToFront(); await tab(A, 'Listă');
  const sum = await A.locator('.summary').textContent();
  check('Rezumat conține IBAN', sum.includes('RO49 AAAA 1B31 0075 9384 0000'), 'true');
  check('Rezumat Maria (+1)', /Maria \(\+1\): 421,33 lei/.test(sum), 'true');

  // Scoate membru
  await tab(A, 'Oameni'); await A.locator('.person-head', { hasText: 'Ion' }).click();
  await A.click('text=Scoate din cameră'); await A.click('text=Sigur? Apasă din nou');
  await A.waitForTimeout(100);
  check('Membri după scoatere', await A.locator('.person').count(), '2');

  // schimbare utilizator în același tab (ca în artifact)
  await I.click('text=Ieși'); await I.fill('input', 'Andrei'); await I.click('button.primary');
  await I.waitForSelector('.bottom-nav');
  check('Re-login ca Andrei vede tab Host', await I.locator('.bottom-nav button', { hasText: 'Host' }).count(), '1');

  console.log('errors:', errs);
  console.log(fails ? `${fails} FAILURES` : 'ALL PASSED'); process.exitCode = fails || errs.length ? 1 : 0;
  await b.close();
})();
