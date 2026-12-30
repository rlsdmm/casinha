eval_base;
await abreJogo();
await ev(() => { localStorage.setItem("casinha3d-comeco", "livre"); }); await entra();
const VA = () => ev(() => PL.VISTA.a), arrasta = async (a, b) => { await page.mouse.move(...a); await page.mouse.down(); await page.mouse.move((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, { steps: 4 }); await page.mouse.move(...b, { steps: 4 }); await espera(120); await page.mouse.up(); await espera(350); };
const andarB = async () => { await page.click('.lateral button[aria-label^="Ver o andar"]'); await espera(500); await parado(); };
await foto("sob3-antes"); await andarB(); ok("foi pra cima", await VA() === 1, await avisos()); await foto("sob3-vazio");
// cômodo em cima
const cg = await ev(() => PL.P.comodos.filter(c => c.r[1] < 17).map(c => c.r)); log(JSON.stringify(cg));
await aba("Construir"); await page.click('.vitrine button:has-text("Cômodo"), .oFerr button:has-text("Cômodo"), button:has-text("Cômodo")'); await espera(200);
let a = await tela(4, 0, 26), b = await tela(9, 0, 30.5); await arrasta(a, b); log("comodos", await ev(() => JSON.stringify(PL.P.comodos.filter(c => c.r[1] > 17).map(c => c.r))), await avisos()); await foto("sob3-comodo");
ok("cômodo em cima", await ev(() => PL.P.cima));
a = await tela(11, 0, 24); b = await tela(17, 0, 28); await arrasta(a, b); log("no ar", JSON.stringify(await ev(() => PL.P.comodos.filter(c => c.r[1] > 17).map(c => c.r))), await avisos());
await quieto(); await andarB(); ok("voltou pra baixo", await VA() === 0);
await aba("Construir", "Portas"); await foto("sob3-portas"); const bx = await peca("Escada");
// a escada embaixo do cômodo novo (4..9, 4..8.5): tenta clicar e ver onde nasce
await page.mouse.click(bx.x + bx.width / 2, bx.y + bx.height / 2); await espera(900); log(await avisos(), await ult()); await quieto();
const pt = await tela(6.8, 0, 6.8); await page.mouse.move(...pt, { steps: 5 }); await espera(300); log("mão", await ev(() => { const M = OB().mao; return M && [M.mv.x, M.mv.z, M.motivo]; })); await foto("sob3-mao"); await page.mouse.click(...pt); await espera(600); await quieto();
log("esc", await ev(() => JSON.stringify([PL.P.escadas.map(e => e.r), PL.fechados().length, PR.noAr(), OB().sel]))); await foto("sob3-escada");
await andarB(); await foto("sob3-vao"); ok("tem escada e chega", await ev(() => PL.P.escadas.length === 1 && PL.fechados().length === 0));
// móvel em cima
await aba("Decorar", "Quarto"); const cm = await peca("Cama de solteiro").catch(() => peca("Cama")); await page.mouse.click(cm.x + 30, cm.y + 30); await espera(900); { const pc = await tela(5.2, 0, 28.2); await page.mouse.move(...pc, { steps: 5 }); await espera(300); await page.mouse.click(...pc); await espera(600); } const u = await ult(); ok("cama em cima", u.z > 17 && !u.cabe, u);
await quieto(); await page.click('button:has-text("Pronto")'); await espera(1500); await foto("sob3-pronto"); const g = await ev(() => ({ a: PL.VISTA.a, txt: localStorage.getItem("casinha3d-casa").length, cima: PL.P.cima })); log(g);
ok("dá pra ir lá em cima", await ev(() => { const m = casinha.mapa; return m.regiao(8.4, 29) === m.regiao(4, 8); })); await page.click("#construir"); await espera(900); // tentar derrubar embaixo do que tem em cima
log("noar", await ev(() => { const o = OB(); PL.P.moveis.filter(m => m.t === "escada").length; PL.P.piso.forEach((s, k) => { if (k < PL.J2 * PL.NI) PL.P.piso[k] = null; }); PL.deduz(); const r = PR.noAr(); const f = o.marca(); return [r, f, PL.P.comodos.length]; }), await avisos());
await page.reload(); await page.waitForFunction(() => window.casinhaAbriu, null, { timeout: 30000 }); ok("recarregou com andar de cima", await ev(async () => (await import("/3d/js/planta.js?v=27")).P.cima));
