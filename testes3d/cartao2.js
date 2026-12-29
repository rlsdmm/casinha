// cartão da primeira vez, pra quem nunca jogou, em qualquer tamanho: [CEL=1] node t3.js cartao2.js largura altura
let falhas = 0; const ok = (n, v, x = "") => { if (!v) falhas++; log((v ? "ok   " : "FALHA"), n, typeof x === "string" ? x : JSON.stringify(x)); };
const { width: W, height: H } = page.viewportSize(), CEL = !!process.env.CEL, T = W + "x" + H;
await page.addInitScript(() => { if (!sessionStorage.getItem("p")){ sessionStorage.setItem("p", "1"); localStorage.setItem("casinha3d-qualidade", "leve"); } });
const abreJa = async () => { await page.goto(url + "/3d/"); await page.waitForFunction(() => window.casinhaAbriu, null, { timeout: 40000 }); await espera(800); },
  ve = () => page.locator("#dica").isVisible(), viu = () => ev(() => localStorage.getItem("casinha3d-viu")),
  espia = f => page.waitForFunction(f, null, { timeout: 30000 }).then(() => true, () => false);
// o que está no centro de cada elemento é ele mesmo (ou algo dentro dele)?
const centros = sel => ev(sel => [...document.querySelectorAll(sel)].map(b => { const r = b.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, e = document.elementFromPoint(x, y); return { nome: (b.getAttribute("aria-label") || b.textContent || b.id).trim().slice(0, 24), x: Math.round(x), y: Math.round(y), w: Math.round(r.width), h: Math.round(r.height), ok: r.width > 0 && !!e && (e === b || b.contains(e)), emcima: e ? (e.id || e.className.baseVal === undefined && e.className || e.tagName) : "fora da tela" }; }), sel);
await abreJa(); ok("aparece ao abrir", await ve()); await foto("c2-" + T + "-abre");
log("dedo (pointer: coarse)", await ev(() => matchMedia("(pointer: coarse)").matches));
const r = await ev(() => { const D = document.getElementById("dica"), r = D.getBoundingClientRect(); return { x0: Math.round(r.left), y0: Math.round(r.top), x1: Math.round(r.right), y1: Math.round(r.bottom), W: innerWidth, H: innerHeight, sh: D.scrollHeight, ch: D.clientHeight, sw: D.scrollWidth, cw: D.clientWidth }; });
ok("cartão inteiro na tela", r.x0 >= 0 && r.y0 >= 0 && r.x1 <= r.W && r.y1 <= r.H && r.sh <= r.ch + 1 && r.sw <= r.cw + 1, r);
const bt = (await centros("#dica button"))[0]; ok("botão do cartão pode ser tocado", bt && bt.ok, bt);
// informativo: botões do jogo que o cartão cobre em casa
log("info cobertos pelo cartão em casa", JSON.stringify(await ev(() => { const D = document.getElementById("dica"); return [...document.querySelectorAll("#tela button")].filter(b => !D.contains(b)).filter(b => { const r = b.getBoundingClientRect(); if (!r.width) return false; const e = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return e && D.contains(e); }).map(b => (b.id || b.getAttribute("aria-label") || b.textContent).trim().slice(0, 24)); })));
// teclado: R / Esc
await page.keyboard.press("r"); ok("R abre a rua", await espia(() => casinha.bairro.fase === "rua")); await espera(900); ok("cartão some na rua", !(await ve()));
const casas = await centros("#bairro [role=tab]:not([hidden])"); ok("são oito casas", casas.length === 8, String(casas.length));
for (const c of casas) ok("casa no toque: " + c.nome, c.ok, c);
// e tocando de verdade em cada uma
for (let i = 0; i < casas.length; i++){ const c = casas[i]; if (CEL) await page.touchscreen.tap(c.x, c.y); else await page.mouse.click(c.x, c.y); await espera(350); const s = await page.locator("#bairro [role=tab]").nth(i).getAttribute("aria-selected"); ok("tocar escolhe a casa " + (i + 1), s === "true", String(s)); }
await foto("c2-" + T + "-rua");
await page.keyboard.press("Escape"); ok("Esc volta pra casa", await espia(() => !casinha.bairro.on && !casinha.bairro.fase)); await espera(600); ok("cartão reaparece depois da rua", await ve()); ok("ainda não conta como lido", !(await viu()));
// teclado: B / B
await page.keyboard.press("b"); ok("B abre o Construir", await espia(() => document.body.classList.contains("obra"))); await espera(900); ok("cartão some no Construir", !(await ve())); await foto("c2-" + T + "-obra");
await page.keyboard.press("b"); ok("B de novo volta", await espia(() => !document.body.classList.contains("obra"))); await espera(600); ok("cartão reaparece depois do Construir", await ve());
await foto("c2-" + T + "-volta");
const bt2 = (await centros("#dica button"))[0]; ok("botão continua tocável na volta", bt2 && bt2.ok, bt2);
if (bt2){ if (CEL) await page.touchscreen.tap(bt2.x, bt2.y); else await page.mouse.click(bt2.x, bt2.y); }
await espera(500); ok("o botão fecha", !(await ve())); ok("ficou guardado como lido", await viu() === "2"); await foto("c2-" + T + "-fechado");
await abreJa(); ok("não aparece de novo ao recarregar", !(await ve())); log("falhas", falhas);
