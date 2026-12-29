eval_dois;
let [A, B, link] = await osDois();
const tudo = p => p.evaluate(() => { const v = casinha.vida, d = casinha.dois; return { papel: d.papel, min: +v.e.min.toFixed(1), vel: v.e.vel, trav: v.travado }; });
const entrou = async p => { await vivo(p); await p.waitForFunction(() => { const d = window.casinha && casinha.dois; return d && (d.papel === "dono" || d.pronto); }, null, { timeout: 30000 }); };
const assenta = async (t, min) => { const ok = await ate(async () => { try { const [a, b] = [await tudo(A), await tudo(B)]; return [a, b].filter(x => x.papel === "dono").length === 1 && Math.abs(a.min - b.min) < 3 && !a.trav && !b.trav; } catch (e){ return false; } }, 14); const a = await tudo(A), b = await tudo(B); confere(t, ok, JSON.stringify([a, b])); if (min) confere(t + ": não volta no tempo", a.min >= min - 2, a.min + " < " + min); };
await A.click(".vels button:nth-child(3)"); await espera(4000);
let m = (await tudo(A)).min; await A.reload(); await entrou(A); await assenta("recarrega dono", m);
m = (await tudo(A)).min; await B.reload(); await entrou(B); await assenta("recarrega o outro", m);
// A esconde/fecha, B joga sozinho e fecha; A (que ficou com a página escondida) volta
await A.evaluate(() => { window.marca = 1; Object.defineProperty(document, "hidden", { configurable: true, get: () => true }); document.dispatchEvent(new Event("visibilitychange")); });
await ate(async () => (await tudo(B)).papel === "dono", 8); await B.click(".vels button:nth-child(3)"); await espera(6000); m = (await tudo(B)).min; await B.close(); await espera(1500);
await A.evaluate(() => { Object.defineProperty(document, "hidden", { configurable: true, get: () => false }); document.dispatchEvent(new Event("visibilitychange")); });
await espera(3000); await entrou(A); let a = await tudo(A); confere("escondido volta depois do outro jogar e sair: vale o mais novo", a.min >= m - 2 && a.papel === "dono", a.min + " esperado >= " + m);
// os dois fecham e reabrem pelo mesmo endereço (mesmo aparelho, mesmo armazenamento)
await A.click(".vels button:nth-child(3)"); await espera(3000); m = (await tudo(A)).min; const c = A.context(); await A.close(); await espera(1000);
const A2 = await c.newPage(); A2.setDefaultTimeout(20000); A2.on("pageerror", e => erros.push("A2 " + e)); await A2.goto(link); await entrou(A2); a = await tudo(A2); confere("reabre o mesmo endereço sem convite de novo", a.papel === "dono"); confere("reabre com o progresso", a.min >= m - 2, a.min + " " + m);
fimDois();
