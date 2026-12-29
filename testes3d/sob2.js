await abreJogo();
const casaS = await ev(async () => { const c = (await import("/3d/js/casas.js?v=24")).PRONTAS.find(c => c.id === "sobrado"); c.faz(); casinha.monta(); casinha.vida.e.vel = 1; for (const p of casinha.vida.nossos()) p.nec.energia = 30; return 1; });
const poe = (id, x, z) => ev(([id, x, z]) => { const v = casinha.vida, p = v.de.get(id); v.largaTudo(p); p.x = x; p.z = z; p.y = 0; p.esc_ = null; p.s.fila = []; }, [id, x, z]);
// 1. todo mundo sobe pra dormir e desce pra comer
for (const [id, mv] of [["lia", "camacasal"], ["bento", "privada"], ["caca", "camasolteiro"]]){ await poe(id, 7 + Math.random(), 8.3); const r = await ev(([id, mv]) => { const o = casinha.vida.opcoes(id, { movel: mv }); const k = o.find(o => o.pode !== false); if (k) casinha.vida.aplicar({ t: "fazer", p: id, a: k.a, m: mv, ...(k.o || {}) }); return JSON.stringify(o.map(o => [o.a, o.pode, o.motivo])); }, [id, mv]); log(id, r.slice(0, 200)); }
const a = await adianta(`["lia","caca"].every(i => v.de.get(i).z > 17 && v.de.get(i).vaga)`, 3000); ok("subiram e deitaram", a.ok, a);
await ev(() => casinha.selec ? 0 : 0); await ev(() => casinha.vista(1)); await espera(1500); await foto("sob2-deitados");
// 2. toca em cima: clicar na cama abre menu; clicar no jardim lá embaixo oferece ir
const toca = (x, y, z) => ev(async ([x, y, z]) => { const T = await import("/3d/js/tres.js?v=24"); return casinha.cam.naTela(new T.Vector3(x, y, z)).slice(0, 2); }, [x, y, z]);
await ev(() => casinha.vida.gente.forEach(p => casinha.vida.largaTudo(p)));
let q = await toca(6.4, .5, 28); await page.mouse.click(...q); await espera(900); log("cama", await menu()); await page.keyboard.press("Escape"); await espera(400);
q = await toca(13.5, -2.6, 28); await page.mouse.click(...q); await espera(900); log("jardim", await menu()); await foto("sob2-jardim"); await page.keyboard.press("Escape");
q = await toca(3, 0, 25.6); await page.mouse.click(...q); await espera(900); log("corredor", await menu()); await page.keyboard.press("Escape");
// 3. trocar de andar pelo botão e pela tecla
await page.keyboard.press("PageDown"); await espera(300); const v0 = await ev(async () => (await import("/3d/js/planta.js?v=24")).VISTA.a); await page.click('.lateral button[aria-label="Ver o andar de cima"]'); await espera(300); const v1 = await ev(async () => (await import("/3d/js/planta.js?v=24")).VISTA.a); ok("tecla e botão", v0 === 0 && v1 === 1, [v0, v1]);
// 4. noite em cima e escolher quem está embaixo desce sozinho
await ev(() => { casinha.vida.e.min = 21 * 60; }); await poe("bento", 6, 8); await poe("lia", 7, 26); await espera(2500); await foto("sob2-noite"); await page.keyboard.press("PageDown"); await espera(1500); await foto("sob2-noite-baixo");
// 5. a escada no quadro
await poe("lia", 10.5, 7.3); await ev(() => casinha.vida.aplicar({ t: "ir", p: "lia", x: 8, z: 25.3 })); await adianta(`v.de.get("lia").esc_ && v.de.get("lia").esc_.t > .45`, 900); await para(0); await perto(10, 5.5, 7, .5, .7); await foto("sob2-degrau"); log(await ev(() => { const p = casinha.vida.de.get("lia"); return [p.x, p.z, p.y]; }));
await para(1); const f = await adianta(`v.de.get("lia").z > 17 && !v.de.get("lia").esc_ && v.de.get("lia").vel < .02`, 900); ok("chegou em cima", f.ok, f);
await poe("caca", 3, 28); await ev(() => casinha.vida.aplicar({ t: "ir", p: "caca", x: -1, z: 11 })); const g = await adianta(`v.de.get("caca").z > 10 && v.de.get("caca").z < 17`, 3000); ok("desceu pro quintal", g.ok, g);
// 6. telhado

