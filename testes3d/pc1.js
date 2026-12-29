await page.addInitScript(() => { localStorage.setItem("casinha3d-qualidade", "media"); localStorage.setItem("casinha3d-viu", "2"); });
await page.goto(url + "/3d/"); await page.waitForFunction(() => window.casinhaAbriu, null, { timeout: 60000 }); await ev(() => { casinha.vida.e.auto = false; casinha.vida.e.vel = 0; for (const p of casinha.vida.gente) casinha.vida.largaTudo(p); }); await espera(500);
const em = (x, y, z) => ev(a => { const v = casinha.cam.naTela(casinha.v3.set(...a)); return [v[0], v[1]]; }, [x, y, z]);
let o = await em(2.2, .6, 4.9); await page.mouse.move(o[0], o[1]); await espera(700); await foto("p1");
await page.mouse.click(o[0], o[1]); await espera(500); await foto("p2"); await page.keyboard.press("Escape");
o = await ev(() => { const p = casinha.vida.de.get("caca"), v = casinha.cam.naTela(casinha.v3.set(p.x, p.y + .7, p.z)); return [v[0], v[1]]; }); await page.mouse.click(o[0], o[1]); await espera(500); await foto("p3"); await page.keyboard.press("Escape");
o = await em(1.3, 1.2, .5); await page.mouse.click(o[0], o[1]); await espera(400); await foto("p4"); await page.keyboard.press("Escape");
await page.click("#liso"); await espera(500); await foto("p5");
