eval_dois;
const chaves = p => p.evaluate(() => [localStorage.getItem("casinha3d-casa"), localStorage.getItem("casinha3d-familia")]);
const semPose = t => { const q = JSON.parse(t); for (const i in q.p) for (const c of ["x", "z", "ry", "vaga"]) delete q.p[i][c]; return JSON.stringify(q); };
const sala = p => p.evaluate(() => JSON.parse(localStorage.getItem("casinha3d-dois") || "null"));
const A = await novoAparelho("A"); await A.goto(url + "/3d/"); await vivo(A); await A.click("#dois"); await A.fill("#junto input", "   "); await A.click("#junto .cheio"); confere("criar com nome vazio mostra erro", await A.isVisible("#junto .erro") && !(await sala(A)));
await A.fill("#junto input", "Rafa"); await A.click("#junto .cheio"); await A.waitForFunction(() => location.hash.length > 5); await espera(500); await vivo(A); await papel(A, "dono"); const link = await A.inputValue("#junto .link"); await A.click("#junto .fecha"); const chA = await chaves(A);
// B já jogava sozinho
const B = await novoAparelho("B"); await B.goto(url + "/3d/"); await vivo(B); await B.click(".vels button:nth-child(3)"); await espera(2000); await B.reload(); await vivo(B); await B.click(".vels button:first-child"); await B.evaluate(() => dispatchEvent(new Event("pagehide"))); await B.goto(url + "/3d/estilo.css");
const lerB = async () => { await B.goto(url + "/_t3/base-dois.js"); return chaves(B); }; const k0 = await lerB(); confere("B tinha casa e família sozinho", !!k0[1]); const igual = async t => { const k = await chaves(B); confere(t + ": casa/família de B sozinho intactas", semPose(k[1]) === semPose(k0[1]) && k[0] === k0[0], JSON.stringify([k0[1] && JSON.parse(k0[1]).min, k[1] && JSON.parse(k[1]).min, (k0[0]||"").length, (k[0]||"").length])); };
await B.goto(link); await B.waitForSelector("#junto input"); await B.click("#junto .cheio"); confere("entrar com nome vazio mostra erro", await B.isVisible("#junto .erro"));
await B.click("#junto .leve"); await vivo(B); confere("Agora não: joga sozinho", await B.evaluate(() => !casinha.dois && !location.hash)); confere("Agora não: nada de sala guardada", !(await sala(B))); 
await B.goto(url + "/3d/estilo.css"); await B.goto(link); await B.fill("#junto input", "Duda"); await B.click("#junto .cheio"); await vivo(B); await papel(B, "convidado"); await B.click(".vels button:nth-child(3)"); await espera(9000); await igual("jogando a dois");
const salaBoa = (await sala(B)).cod;
await B.click("#dois"); await B.click("#junto section:last-child .leve"); await B.click("#junto section:last-child .cheio"); await B.waitForFunction(() => window.casinhaAbriu && window.casinha && !casinha.dois && !location.hash, null, { timeout: 30000 }); confere("voltou pra casa de antes, parada onde estava", Math.abs(await B.evaluate(() => casinha.vida.e.min) - JSON.parse(k0[1]).min) < 8); confere("A vê que ficou só", await ate(async () => (await A.textContent("#dois")) === "Só você", 8));
await B.click("#dois"); await B.click("#junto section .leve"); await B.waitForFunction(() => window.casinhaAbriu && window.casinha && casinha.dois, null, { timeout: 30000 }); await papel(B, "convidado"); confere("entrou de novo pela janela", await ate(async () => (await A.textContent("#dois")) === "Com Duda", 8));
await B.click("#dois"); await B.click("#junto section:last-child .leve"); await B.click("#junto section:last-child .cheio"); await B.waitForFunction(() => window.casinhaAbriu && window.casinha && !casinha.dois, null, { timeout: 30000 });
const k1 = await chaves(B); await B.evaluate(() => casinha.vida.aplicar({ t: "vel", v: 0 }));
// link com código que não existe, num aparelho que já tem uma casa a dois
const ruim = url + "/3d/#d=" + "z".repeat(24); await B.goto(url + "/3d/estilo.css"); await B.goto(ruim); await B.waitForSelector("#junto input"); await B.click("#junto .cheio"); await B.waitForFunction(() => /não vale mais|não abriu/.test(document.querySelector("#tjunto").textContent), null, { timeout: 20000 }); log("janela:", await B.textContent("#tjunto"));
await B.click("#junto .leve"); await vivo(B); confere("Jogar na minha casa", await B.evaluate(() => !casinha.dois && !location.hash));
const s = await sala(B); confere("link ruim não apaga a casa a dois que B já tinha", s.cod === salaBoa || (s.antes || []).includes(salaBoa), JSON.stringify(s));
const k2 = await chaves(B); confere("chaves depois do link ruim", !!k2[1] && k2[0] === k1[0]);
chA.length; const kA = await chaves(A); confere("chaves de A sozinho não mudam jogando a dois", kA[0] === chA[0] && kA[1] === chA[1]);
fimDois();
