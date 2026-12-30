eval_dois;
const [A, B, link] = await osDois({ w: 800, h: 560 }, { w: 1000, h: 650 });
const C = await novoAparelho("C", 800, 560); await C.goto(link); await C.fill("#junto input", "Bia"); await C.click("#junto .cheio"); await vivo(C); await papel(C, "convidado"); const P = [A, B, C];
const tudo = p => p.evaluate(() => ({ papel: casinha.dois.papel, min: casinha.vida.e.min, vel: casinha.vida.e.vel, txt: document.getElementById("dois").textContent, filas: casinha.vida.gente.map(g => g.id + ":" + g.s.fila.map(a => a.a).join("+")).join(" ") }));
await espera(2500); let t = await Promise.all(P.map(tudo)); log(t.map(x => x.papel + " " + x.txt).join(" | ")); confere("três: um dono", t.filter(x => x.papel === "dono").length === 1);
await A.evaluate(() => casinha.vida.aplicar({ t: "vel", v: 0 })); await espera(1500);
// ordens ao mesmo tempo pra mesma pessoa
await Promise.all([[A, 2, 10], [B, 6, 10.5], [C, 10, 10]].map(([p, x, z]) => p.evaluate(([x, z]) => casinha.vida.aplicar({ t: "ir", p: "caca", x, z }), [x, z]))); await espera(3000); t = await Promise.all(P.map(tudo)); log(t.map(x => x.filas).join(" || ")); confere("filas iguais nos três", t[0].filas === t[1].filas && t[0].filas === t[2].filas);
// cliques de verdade no convidado B
const naTela = (p, f, a) => p.evaluate(([f, a]) => { const G = casinha, v = G.vida; let x, y, z; if (f === "p"){ const g = v.de.get(a); x = g.x; y = g.y + 1; z = g.z; } else [x, y, z] = a; const s = G.cam.naTela(G.v3.set(x, y, z)); return [s[0], s[1]]; }, [f, a]);
await B.click(".retrato:has-text('Lia')").catch(async () => B.click(".retrato")); const sel = await B.evaluate(() => casinha.sel);
const clica = async (p, alvo) => { await p.evaluate(a => casinha.vida.de.get(a) && casinha.tela.o.escolhe(casinha.sel, true), alvo); await espera(1500); const [x, y] = await naTela(p, "p", alvo); await p.mouse.click(x, y); await espera(400); return p.evaluate(() => { const m = document.getElementById("menu"); return m.hidden ? null : { t: m.querySelector("h2").textContent, itens: [...m.querySelectorAll("li button")].filter(b => !b.getAttribute("aria-disabled")).map(b => b.textContent) }; }); };
const antes = (await tudo(A)).filas; let m = await clica(B, sel); log("menu em si:", sel, JSON.stringify(m)); confere("clique no canvas abre menu no convidado", !!m && m.itens.length > 0);
if (m){ await B.locator("#menu li button:not([aria-disabled])").filter({ hasNotText: /sonho|habilidades|aparência|lembra|Árvore|Adotar|carro|faculdade|Viajar/ }).first().click(); await espera(600); if (await B.evaluate(() => !document.getElementById("menu").hidden)) await B.locator("#menu .certeza ~ .linha .cheio").click(); confere("escolha do menu chega no dono", await ate(async () => (await tudo(A)).filas !== antes, 5), antes); await B.screenshot({ path: __dir + "/fotos/dois5-b.png" }); confere("convidado vê a fila", await ate(async () => (await tudo(B)).filas === (await tudo(A)).filas, 5)); }
const outro = sel === "bento" ? "paula" : "bento"; m = await clica(B, outro); log("menu no outro:", outro, JSON.stringify(m && [m.t, m.itens.slice(0, 4)])); confere("menu sobre outra pessoa", !!m);
await B.keyboard.press("Escape"); await B.click(".vels button:nth-child(2)"); confere("botão de velocidade do convidado vale pros três", await ate(async () => (await Promise.all(P.map(tudo))).every(x => x.vel === 1), 5));
// dono sai: só um dos dois assume
await A.close(); await espera(5000); t = await Promise.all([B, C].map(tudo)); log(t.map(x => x.papel + " " + x.txt + " " + x.min.toFixed(1)).join(" | ")); confere("dois convidados: um só assume", t.filter(x => x.papel === "dono").length === 1 && t.filter(x => x.papel === "convidado").length === 1); confere("iguais", Math.abs(t[0].min - t[1].min) < 3);
fimDois();
