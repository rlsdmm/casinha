await page.addInitScript(() => { localStorage.setItem("casinha3d-qualidade", "leve"); localStorage.setItem("casinha3d-viu", "2"); });
await page.goto(url + "/3d/"); await page.waitForFunction(() => window.casinhaAbriu, null, { timeout: 60000 }); await espera(400); await foto("q0");
await page.click("#liso"); await espera(300); await page.click("#ajustes .linha .cheio"); await espera(3500); await foto("q1"); await espera(5200); await foto("q2"); await espera(5200); await foto("q3");
await page.waitForFunction(() => !casinha.teste, null, { timeout: 30000 }); await espera(500); await foto("q4"); log(await ev(() => casinha.ultimo.texto));
