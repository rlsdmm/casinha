eval_dois;
// colar o link do convite na aba onde o jogo já está aberto (só muda o que vem depois do #)
const A = await novoAparelho("A"); await A.goto(url + "/3d/"); await vivo(A); await A.click("#dois"); await A.fill("#junto input", "Rafa"); await A.click("#junto .cheio"); await A.waitForFunction(() => location.hash.length > 5); await espera(500); await vivo(A); await papel(A, "dono"); const link = await A.inputValue("#junto .link");
const B = await novoAparelho("B"); await B.goto(url + "/3d/"); await vivo(B); await B.goto(link); await espera(4000);
log(await B.evaluate(() => JSON.stringify({ hash: location.hash.slice(0, 8), janela: document.getElementById("junto").open, dois: !!casinha.dois })));
confere("link colado na aba aberta mostra o convite", await B.evaluate(() => document.getElementById("junto").open));
fimDois();
