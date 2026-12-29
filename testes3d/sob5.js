await abreJogo(); await ev(async () => { (await import("/3d/js/casas.js?v=21")).PRONTAS.find(c => c.id === "sobrado").faz(); casinha.monta(); casinha.vida.e.vel = 1; }); await espera(800); await foto("sob5-baixo");
await ev(() => casinha.vista(1)); await espera(1200); await foto("sob5-cima"); log(await ev(() => { const L = document.querySelector(".lateral").getBoundingClientRect(); return [L.top, L.bottom, innerHeight]; }));
await ev(() => { casinha.vida.aplicar({ t: "clima", v: "chuva" }); const e = casinha.vida.e; if (e.clima) e.clima.k = "chuva"; }); await espera(2500); await foto("sob5-chuva"); log(JSON.stringify(await ev(() => casinha.vida.e.clima)));
await page.click("#construir"); await espera(1200); await foto("sob5-obra");
