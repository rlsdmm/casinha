eval_dois;
const [A, B] = await osDois({ w: 1000, h: 700 }, { w: 1000, h: 700 }); await A.evaluate(() => { const v = casinha.vida; v.e.rua.sino = 1e9; v.e.vel = 1; });
const conv = await B.evaluate(() => casinha.dois.convidado) ? B : A, dono = conv === B ? A : B;
await conv.evaluate(() => document.querySelector("#lateral [title=Ajustes]").click()); await conv.click("text=Mudar a família"); await conv.waitForSelector("#criador[open] .cPainel section"); await conv.fill(".cNome input", "Teca"); await conv.click("[data-a=cabelo]"); await conv.click(".cPeca >> text=Dreads"); await conv.click(".cPessoa.mais"); await conv.fill(".cNome input", "Bidu"); await conv.click(".cLado footer >> text=Guardar");
const q = p => p.evaluate(() => { const v = casinha.vida, id = v.e.fam[0], n = v.e.fam[3]; return !!n && v.nome(id) === "Teca" && casinha.bonecos.get(id).ficha.ap.cabelo.t === "dreads" && v.nome(n) === "Bidu" && casinha.bonecos.has(n) && /Teca.*Bidu/.test(document.querySelector("#retratos").textContent); });
confere("mudou e chegou no dono", await ate(() => q(dono), 25)); confere("mudou e chegou no convidado", await ate(() => q(conv), 25)); confere("o tempo não parou pro dono", await dono.evaluate(() => casinha.vida.e.vel) === 1); confere("mesma versão", await conv.evaluate(async () => (await import("/3d/js/dois.js?v=22")).VERSAO === 13));
fimDois();
