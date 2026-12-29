await abreJogo(); ok("rafa entrou", (await traz(["rafa"])).every(Boolean)); await laco("lia", "rafa", { am: 34, ro: 22 }); await laco("bento", "rafa", { am: 10, ro: 0 });
await ev(() => { casinha.vida.rua.r.sabe.rafa = ["comilao", "paquerador"]; casinha.vida.e.vel = 0; }); await espera(500); log(JSON.stringify(await gente()));
const p = await ev(() => { const q = casinha.vida.de.get("rafa"); return [q.x, q.z]; }); await perto(p[0], p[1], 9);
await clicaEm("rafa"); log("menu:", await menu()); await foto("v2-menu1");
const abas = await page.$$("#menu [role=tab]"); ok("tem 4 abas", abas.length === 4, abas.length); if (abas[2]){ await abas[2].click(); await espera(250); await foto("v2-menu2"); log("romântico:", await menu()); } if (abas[3]){ await abas[3].click(); await espera(250); await foto("v2-menu3"); log("maldoso:", await menu()); }
await page.keyboard.press("Escape"); await espera(200); ok("Esc fecha", !(await menu()));
// o menu de quem é da casa
await vaiAte("caca"); await clicaEm("caca"); log("cacá:", await menu()); await foto("v2-menu4"); await page.keyboard.press("Escape");
await vaiAte("bento"); await clicaEm("bento"); log("bento:", await menu()); await foto("v2-menu5"); await page.keyboard.press("Escape");
log("falhas", falhas);
