// a rua no jogo: abre, escolhe casas, novidades, quem vai
await abreJogo(); await adianta("v.e.min > 1440*2 + 600", 200000); await para(1); await espera(600);
await ev(() => { const v = casinha.vida; v.e.min = Math.floor(v.e.min / 1440) * 1440 + (+(new URLSearchParams(location.search).get("h")) || 10.5) * 60; }); await espera(500); await foto("rua0");
const fase = () => ev(() => casinha.bairro ? [casinha.bairro.on, casinha.bairro.fase, casinha.bairro.t.toFixed(2)] : null);
await page.click("#rua"); await espera(120); log("fase", await fase()); await foto("rua1-caindo");
await page.waitForFunction(() => casinha.bairro.fase === "rua", null, { timeout: 20000 }); await page.waitForFunction(() => !casinha.bairro.maq.falta() && Math.abs(casinha.bairro.maq.d - casinha.bairro.maq.gd) < .3 && !casinha.bairro.fila.length, null, { timeout: 40000 }); await espera(500); await foto("rua2-nos");
ok("abriu", (await fase())[1] === "rua");
await page.click("#bairro [role=tab] >> nth=2"); await page.waitForFunction(() => Math.abs(casinha.bairro.maq.x - casinha.bairro.maq.gx) < .1 && !casinha.bairro.fila.length, null, { timeout: 20000 }); await espera(400); await foto("rua3-cida");
log(await ev(() => document.querySelector(".bCorpo").innerText.replace(/\n+/g, " | ").slice(0, 900)));
if (await ev(() => getComputedStyle(document.querySelector(".bNome .segmento")).display !== "none")){ await page.click(".bNome .segmento button >> nth=1"); await espera(900); await foto("rua4-novas"); await page.click(".bNome .segmento button >> nth=0"); }
await page.click("#bairro [role=tab] >> nth=7"); await espera(1500); await foto("rua5-vaga"); await page.click("#bairro [role=tab] >> nth=4"); await espera(1800); await foto("rua6-azul");
await page.click(".bFecha"); await page.waitForFunction(() => !casinha.bairro.on, null, { timeout: 20000 }); await espera(60); log("fase", await fase()); await foto("rua7-abrindo"); await page.waitForFunction(() => !casinha.bairro.fase, null, { timeout: 20000 }); await espera(900); await foto("rua8-casa"); log("falhas", falhas);
