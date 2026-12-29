const ok = (n, v, x = "") => log((v ? "ok   " : "FALHA"), n, x);
await page.addInitScript(() => { localStorage.setItem("casinha3d-qualidade", "leve"); localStorage.setItem("casinha3d-viu", "2"); });
await page.goto(url + "/3d/"); await page.waitForFunction(() => window.casinhaAbriu, null, { timeout: 15000 }); await espera(300);
ok("começam bem", await ev(() => casinha.vida.gente.every(p => casinha.vida.estado(p).h >= 45)), await ev(() => casinha.vida.gente.map(p => p.nome + " " + casinha.vida.estado(p).nome + " " + Math.round(casinha.vida.estado(p).h)).join(", ")));
await page.click("#liso"); await espera(200); const t = () => ev(() => document.querySelector("#ajustes .grupo + p").textContent); log(await t()); await page.click('#ajustes .grupo button[data-q="auto"]'); await espera(150); log(await t()); await page.keyboard.press("Escape");
// pessoas e fila: mandar três coisas, cancelar a do meio
await ev(() => { casinha.vida.e.vel = 0; for (const p of casinha.vida.gente) casinha.vida.largaTudo(p); for (const [a, m] of [["suco", "geladeira"], ["ler", "estante"], ["sentar", "banco"]]) casinha.vida.aplicar({ t: "fazer", p: "lia", a, m }); casinha.pintar = 1; }); await espera(500);
ok("fila com três", await ev(() => document.querySelectorAll("#fila button").length === 3)); await page.click("#fila button:nth-child(2)"); await espera(400); ok("cancelou a do meio", await ev(() => casinha.vida.de.get("lia").s.fila.map(a => a.a).join() === "suco,sentar"), await ev(() => casinha.vida.de.get("lia").s.fila.map(a => a.a).join()));
// botão direito vai direto
await ev(() => { for (const p of casinha.vida.gente) if (Math.hypot(p.x - 5.2, p.z - 6) < 2.5){ p.x = 9.3; p.z = 6.6; } }); await espera(400); /* quem está no caminho abre o menu dele */ const o = await ev(() => { const v = casinha.cam.naTela(casinha.v3.set(5.2, 0, 6)); return [v[0], v[1]]; }); await page.mouse.click(o[0], o[1], { button: "right" }); await espera(300); ok("botão direito anda", await ev(() => casinha.vida.de.get("lia").s.fila.some(a => a.a === "ir")), await ev(() => casinha.vida.de.get("lia").s.fila.map(a => a.a).join()));
// arrastar não abre menu
await page.mouse.move(700, 400); await page.mouse.down(); await page.mouse.move(760, 440, { steps: 4 }); await page.mouse.up(); await espera(200); ok("arrastar não abre menu", await ev(() => document.getElementById("menu").hidden));
await page.mouse.move(700, 400); const g0 = await ev(() => casinha.cam.gd); await page.mouse.wheel(0, 300); await espera(200); ok("rodinha afasta", await ev(a => casinha.cam.gd > a, g0));
ok("mesa cheia", await ev(() => { casinha.vida.e.comida = { n: 4, ate: 1e9, m: "mesa" }; return casinha.vida.opcoes("lia", { movel: "mesa" }).some(a => a.a === "comer" && a.pode); }));
