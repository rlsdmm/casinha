eval_dois;
let [A, B] = await osDois(); await espera(800);
const [X, Y] = await A.evaluate(() => { const v = casinha.vida; v.aplicar({ t: "auto", v: false }); for (const a of v.gente) for (const b of v.gente) if (a !== b && a.nosso && b.nosso && v.rel(a, b).casal) return [a.id, b.id]; });
const calma = () => A.evaluate(() => { const v = casinha.vida; v.rua.naPorta = () => []; for (const p of v.gente) if (p.nosso){ v.largaTudo(p); p.s.fila = []; for (const n in p.nec) p.nec[n] = 85; p.folga = 9999; } v.e.vel = 1; }); await calma();
const cartao = p => p.evaluate(() => { const c = document.getElementById("campainha"); return c.hidden ? "" : c.innerText.replace(/\n+/g, " | "); });
const nome = id => A.evaluate(i => casinha.vida.nome(i), id), nx = await nome(X), ny = await nome(Y);
// cada um escolhe o seu, pela janela
await A.click("#dois"); await A.locator("#junto .atvs button", { hasText: nx }).click(); await espera(300); await fotoDe(A, "amor-sala"); await A.click("#junto .fecha");
confere("A cuida de X", await A.evaluate(x => casinha.dois.meu === x && casinha.sel === x, X)); await A.evaluate(y => { const b = [...document.querySelectorAll(".retrato")]; casinha.tela.o.escolhe(y, true); }, Y); confere("A não passa pro outro", await A.evaluate(x => casinha.sel === x, X)); await espera(300); await fotoDe(A, "amor-trava");
confere("A não manda no outro", await A.evaluate(y => casinha.tela.o.manda({ t: "ir", p: y, x: 5, z: 9 }) === false, Y));
confere("B vê a escolha de A", await ate(() => B.evaluate(x => casinha.dois.outros()[0].meu === x, X))); confere("B segue comandando todos", await B.evaluate(([x, y]) => { casinha.tela.o.escolhe(x); const a = casinha.sel === x; casinha.tela.o.escolhe(y); return a && casinha.sel === y; }, [X, Y]));
const pede = (p, a, com, x) => p.evaluate(([p, com, a]) => casinha.tela.o.manda({ t: "fazer", p, com, a }), [x || X, com || Y, a]);
// A (dono) chama; B responde
await pede(A, "abracar"); confere("convite aparece em B", await ate(async () => /Aceitar/.test(await cartao(B)), 6), await cartao(B)); confere("A vê que está esperando", await ate(async () => /Esperando Duda/.test(await cartao(A)), 4), await cartao(A)); await fotoDe(B, "amor-convite"); await fotoDe(A, "amor-espera"); await B.click("#campainha .cheio"); confere("aceitou: acontece", await ate(() => A.evaluate(() => casinha.vida.pares.some(o => o.tipo === "abracar")), 25)); confere("cartões somem", await ate(async () => !/Aceitar|Esperando/.test(await cartao(B) + await cartao(A)), 5));
await calma(); await pede(A, "dancarjunto"); await ate(async () => /Aceitar/.test(await cartao(B)), 6); await B.click("#campainha .leve"); confere("recusou: não acontece", await ate(() => A.evaluate(x => !casinha.vida.e.conv && !casinha.vida.de.get(x).s.fila.length, X), 6)); 
// conversar não pergunta
await calma(); await pede(A, "conversar"); await espera(700); confere("conversar não pergunta", !(await A.evaluate(() => casinha.vida.e.conv)));
// B (convidado, com Y) chama X: a pergunta vai pra A
await calma(); await B.evaluate(y => casinha.dois.escolheMeu(y), Y); await espera(500); await pede(B, "beijar", X, Y); confere("convite aparece em A", await ate(async () => /Aceitar/.test(await cartao(A)), 8), await cartao(A)); await A.click("#campainha .cheio"); confere("beijo acontece", await ate(() => A.evaluate(() => casinha.vida.pares.some(o => o.tipo === "beijar")), 25));
// bilhete: quem escreveu não abre
await calma(); await A.evaluate(([p, com]) => casinha.tela.o.manda({ t: "bilhetinho", p, com, txt: "Oi, meu bem", ap: casinha.dois.ap }), [X, Y]); await A.evaluate(() => { const v = casinha.vida; let n = 0; while (!(v.e.bil || []).length && n++ < 9000) v.tique(.1); v.e.achou = v.e.bil; v.e.bil = []; }); confere("B abre o bilhete", await ate(async () => /Oi, meu bem/.test(await cartao(B)), 8), await cartao(B)); confere("A não vê o bilhete aberto", !/meu bem/.test(await cartao(A))); await B.click("#campainha .cheio"); confere("guardado nos dois", await ate(async () => await A.evaluate(() => (casinha.vida.e.bilv || []).length === 1) && await B.evaluate(() => (casinha.vida.e.bilv || []).length === 1), 6));
// B some com convite aberto: o personagem decide
await calma(); await pede(A, "abracar"); await ate(async () => /Aceitar/.test(await cartao(B)), 6); await B.context().close(); confere("B saiu: decide sozinho", await ate(() => A.evaluate(() => !casinha.vida.e.conv && casinha.vida.pares.some(o => o.tipo === "abracar")), 25)); await calma(); await pede(A, "abracar"); confere("sozinho não pergunta", !(await A.evaluate(() => casinha.vida.e.conv)));
await A.reload(); await vivo(A); await papel(A, "dono"); confere("a escolha fica guardada", await A.evaluate(x => casinha.dois.meu === x, X));
fimDois();
