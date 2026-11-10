/* Test automatique d'une appli construite sur le socle N'EPS (à lancer par Claude dans son espace de travail).
   Usage : servir le dossier de l'appli (python3 -m http.server 8770) puis  node test-appli.js http://localhost:8770/index.html
   Vérifie : rôles, import d'élèves, groupes automatiques, saisies, QR leçon → élève → QR saisies → prof (vrais QR décodés),
   bilans, fils rouges, notes, export Excel, sauvegarde. Écrit des captures test-*.png. Échoue s'il y a une erreur JavaScript. */
const { chromium } = require('playwright');
const URL = process.argv[2] || 'http://localhost:8770/index.html';
(async () => {
  const b = await chromium.launch(), errs = [];
  const mk = async () => { const c = await b.newContext({ viewport:{ width:1180, height:860 }, acceptDownloads:true }); const q = await c.newPage();
    q.on('pageerror', e => errs.push(e.message)); q.on('console', m => { if (m.type() === 'error') errs.push('console : ' + m.text()); }); await q.goto(URL); await q.waitForTimeout(800); return q; };
  const prof = await mk(), el = await mk(), shot = (p, n) => p.screenshot({ path:`test-${n}.png`, fullPage:true });
  await prof.click('[data-action="setRole"][data-r="prof"]'); await shot(prof, 'menu');
  await prof.click('[data-tab="classe"]'); await prof.click('[data-action="pasteStudents"]');
  await prof.fill('#paste-in', ['DUPONT\tMarie\tF','MARTIN\tPaul\tG','DURAND\tLéa\tF','PETIT\tTom\tG','MOREAU\tInès\tF','LEROY\tHugo\tG','GARCIA\tEmma\tF','ROUX\tAdam\tG'].join('\n')); await prof.click('.modal [data-c="ok"]');
  await prof.click('[data-tab="menu"]'); await prof.click('[data-tab="groupes"]'); await prof.click('[data-action="nbGroups"][data-d="1"]');
  if (await prof.locator('[data-action="agPropose"]').count()) { await prof.click('[data-action="agPropose"]'); await prof.click('.modal [data-r="1"]'); }
  // leçon 1 remplie automatiquement (valeurs plausibles pour chaque saisie)
  await prof.evaluate(() => { const val = (f, i) => f.type === 'criteres' ? f.criteres.map((_, j) => (i + j) % 3 ? 1 : 0) : f.type === 'choice' ? f.opts[i % f.opts.length].v
      : f.type === 'chrono' ? 60 + i * 3 : Math.round((f.min + ((f.max > f.min ? f.max : f.min + 20) - f.min) * ((i % 5) + 3) / 8) / (f.step || 1)) * (f.step || 1);
    sortedStudents().forEach((s, i) => INPUTS.forEach(f => { if (f.per === 'try') for (let k = 0; k < tries(1); k++) setVal(1, s.id, f, k, val(f, i + k)); else setVal(1, s.id, f, null, val(f, i)); }));
    if (!SEANCE) S.settings.current = 2; save(); });
  if (await prof.locator('[data-tab="cibles"]').count() || true) { await prof.click('[data-tab="menu"]'); if (await prof.locator('[data-tab="cibles"]').count()) { await prof.click('[data-tab="cibles"]'); await prof.selectOption('#cib-l', '1'); await prof.click('[data-action="autoTargets"][data-m="best"]'); await prof.click('.modal [data-c="1"]'); } }
  const parts = await prof.evaluate(async () => { const pl = await encodePacket(buildSeance(curLesson())); return chunkQR(pl, 'S', QR_CHUNK).map(qrDataURL); });
  await el.click('[data-action="setRole"][data-r="eleve"]');
  const decodeAll = async (page, urls) => page.evaluate(async urls => { const got = {}; let n = 0;
    for (const u of urls) { const im = new Image(); im.src = u; await im.decode(); const bmp = await createImageBitmap(im); const cv = document.createElement('canvas'), ctx = cv.getContext('2d', { willReadFrequently:true });
      const r = await decodeImageSource(bmp, bmp.width, bmp.height, cv, ctx, 0, true); const pt = parsePart(r[0]); got[pt.i] = pt.data; n = pt.n; }
    return await applyPacket(await decodePacket(Array.from({ length:n }, (_, k) => got[k + 1]).join(''))); }, urls);
  console.log(`QR leçon : ${parts.length} QR →`, await decodeAll(el, parts)); await shot(el, 'eleve-accueil');
  await el.click('[data-view="saisie"]'); await el.click('[data-action="entry"] >> nth=0'); await el.waitForTimeout(200);
  await el.evaluate(() => { const n = curLesson(), sid = UI.sid; INPUTS.forEach(f => { const v = f.type === 'criteres' ? f.criteres.map(() => 1) : f.type === 'choice' ? f.opts[f.opts.length - 1].v : f.type === 'chrono' ? 55 : f.max > f.min ? f.max : 12;
    if (f.per === 'try') for (let k = 0; k < tries(n); k++) setVal(n, sid, f, k, v); else setVal(n, sid, f, null, v); }); rerender(); });
  await shot(el, 'eleve-saisie');
  const back = await el.evaluate(async () => { const pl = await encodePacket(buildMine().pkt); return chunkQR(pl, 'R', 300).map(qrDataURL); });
  console.log(`QR saisies : ${back.length} QR → fiches fusionnées :`, await decodeAll(prof, back));
  for (const t of ['bilanL', 'resultats', 'classement', 'filrouge', 'notes']) { await prof.click('[data-tab="menu"]'); const l = prof.locator(`[data-tab="${t}"]`); if (!await l.count()) continue; await l.click(); await prof.waitForTimeout(200); await shot(prof, t); }
  await prof.click('[data-tab="menu"]'); await prof.click('[data-tab="export"]');
  const [x] = await Promise.all([ prof.waitForEvent('download'), prof.click('[data-action="excel"]') ]); await x.saveAs('test-export.xlsx'); console.log('Excel :', x.suggestedFilename());
  const [y] = await Promise.all([ prof.waitForEvent('download'), prof.click('[data-action="backup"]') ]); console.log('Sauvegarde :', y.suggestedFilename());
  console.log(errs.length ? '❌ ERREURS :\n' + errs.join('\n') : '✅ Aucune erreur JavaScript'); await b.close(); process.exit(errs.length ? 1 : 0);
})();
