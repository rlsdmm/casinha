await page.goto(url + "/3d/"); await page.waitForFunction(() => window.casinhaAbriu, null, { timeout: 60000 }); await espera(900); await foto("m-abre");
await ev(() => { const b = document.querySelector("#dica .cheio"); b && b.click(); }); await espera(1200); await foto("m-casa");
const onde = await ev(() => { const G = casinha, m = [3.3, .5, 6.2]; const v = G.cam.naTela(G.v3.set(...m)); return [v[0], v[1]]; }); await page.touchscreen.tap(onde[0], onde[1]); await espera(500); await foto("m-menu");
await ev(() => { const b = document.querySelector("#menu .fecha"); b && b.click(); }); await espera(200);
const pes = await ev(() => { const G = casinha, p = G.vida.de.get("bento"), v = G.cam.naTela(G.v3.set(p.x, p.y + 1, p.z)); return [v[0], v[1], p.x, p.z]; }); log("bento em", JSON.stringify(pes)); await page.touchscreen.tap(pes[0], pes[1]); await espera(500); await foto("m-pessoa");
await ev(() => { const b = document.querySelector("#menu .fecha"); b && b.click(); document.getElementById("liso").click(); }); await espera(500); await foto("m-ajustes");
