// prefixo dos testes a dois: eval_dois; → novoAparelho(nome, larg, alt) abre um navegador separado, com o SDK local e o emulador oficial em 127.0.0.1:9123
const __dir = process.cwd();
const EMU = __dir + "/emu/package/", erros = [];
const novoAparelho = async (quem, w = 900, h = 600, op = {}) => {
  const c = await browser.newContext(Object.assign({ viewport: { width: w, height: h }, serviceWorkers: "block" }, op)); await c.route("**/firebasejs/**", r => r.fulfill({ path: EMU + r.request().url().split("/").pop(), contentType: "text/javascript" }));
  await c.addInitScript(() => { localStorage.setItem("casinha3d-banco", "127.0.0.1:9123"); localStorage.setItem("casinha3d-viu", "2"); if (!localStorage.getItem("casinha3d-comeco")) localStorage.setItem("casinha3d-comeco", "livre"); if (!localStorage.getItem("casinha3d-qualidade")) localStorage.setItem("casinha3d-qualidade", "leve"); });
  const p = await c.newPage(); p.setDefaultTimeout(20000); p.on("pageerror", e => erros.push(quem + " " + String(e.stack || e).slice(0, 500))); p.on("console", m => { if (["error", "warning"].includes(m.type()) && !/GPU stall|swiftshader|emulator|software WebGL|FIREBASE WARNING/i.test(m.text())) erros.push(quem + " " + m.text().slice(0, 400)); }); p.quem = quem; return p;
};
const vivo = p => p.waitForFunction(() => window.casinhaAbriu && window.casinha.vida, null, { timeout: 40000 });
const papel = (p, qual) => p.waitForFunction(q => { const d = window.casinha.dois; return d && d.papel === q && (q === "dono" || d.pronto); }, qual, { timeout: 30000 });
const est = p => p.evaluate(() => { const G = casinha, v = G.vida; return { min: +v.e.min.toFixed(1), vel: v.e.vel, papel: G.dois && G.dois.papel, sel: G.sel, gente: v.gente.map(g => [g.id, +g.x.toFixed(1), +g.z.toFixed(1), g.pose, g.acao ? g.acao.a : ""]), onde: v.e.onde && v.e.onde.casa, moveis: v.mapa ? v.mv.size : 0 }; });
const confere = (t, ok, x = "") => { log((ok ? "ok    " : "FALHOU ") + t, ok ? "" : x); if (!ok) erros.push("FALHOU " + t); };
const ate = async (fn, seg = 12) => { const t = Date.now(); while (Date.now() - t < seg * 1000){ if (await fn()) return true; await espera(200); } return false; };
const fotoDe = (p, n) => p.screenshot({ path: __dir + "/fotos/" + n + ".png" });
// A cria a casa, B entra pelo link; devolve [A, B, link]
const osDois = async (oa = {}, ob = {}) => {
  const A = await novoAparelho("A", oa.w, oa.h, oa.op); await A.goto(url + "/3d/"); await vivo(A); await A.click("#dois"); await A.fill("#junto input", "Rafa"); await A.click("#junto .cheio"); await A.waitForFunction(() => location.hash.length > 5); await espera(500); await vivo(A); await papel(A, "dono"); await A.waitForSelector("#junto .link"); const link = await A.inputValue("#junto .link"); await A.click("#junto .fecha");
  const B = await novoAparelho("B", ob.w, ob.h, ob.op); await B.goto(link); await B.waitForSelector("#junto input"); await B.fill("#junto input", "Duda"); await B.click("#junto .cheio"); await vivo(B); await papel(B, "convidado"); return [A, B, link];
};
const fimDois = () => { log(erros.length ? "ERROS " + erros.length + "\n" + [...new Set(erros)].slice(0, 8).join("\n") : "tudo certo"); if (erros.length) throw Error("teve erro"); };
