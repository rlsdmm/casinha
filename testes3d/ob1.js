// primeira olhada no modo Construir: entrar, cada aba, uma peça escolhida e sair
const cel = await ev(() => matchMedia("(pointer: coarse)").matches), S = cel ? "c" : "p";
await page.addInitScript(() => { localStorage.setItem("casinha3d-qualidade", "media"); localStorage.setItem("casinha3d-viu", "2"); });
await page.goto(url + "/3d/"); await page.waitForFunction(() => window.casinhaAbriu, null, { timeout: 20000 }); await espera(500); await foto("ob-" + S + "0");
await page.click("#construir"); await espera(400); await page.waitForFunction(() => !casinha.obra.vt.fila.length, null, { timeout: 20000 }); await espera(900); await foto("ob-" + S + "1");
log("fila", await ev(() => casinha.obra.vt.fila.length), "on", await ev(() => casinha.obra.on));
await page.click('.oAbas button:has-text("Quintal")'); await espera(300); await page.waitForFunction(() => !casinha.obra.vt.fila.length, null, { timeout: 20000 }); await espera(200); await foto("ob-" + S + "2");
await page.click('.oModos button:has-text("Construir")'); await espera(400); await foto("ob-" + S + "3");
await page.click('.oAbas button:has-text("Portas")'); await espera(300); await page.waitForFunction(() => !casinha.obra.vt.fila.length, null, { timeout: 20000 }); await espera(200); await foto("ob-" + S + "4");
await page.click('.oAbas button:has-text("Pisos")'); await espera(400); await foto("ob-" + S + "5");
await page.click('.oAbas button:has-text("Pintura")'); await espera(400); await foto("ob-" + S + "6");
await page.click('.oAbas button:has-text("Casas")'); await espera(500); await foto("ob-" + S + "7");
await page.click('.oModos button:has-text("Decorar")'); await espera(200); await ev(() => casinha.obra.escolhe({ movel: "sofa" })); await espera(500); await foto("ob-" + S + "8");
await page.click('.oPronto'); await espera(700); await foto("ob-" + S + "9");
