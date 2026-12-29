// abre o jogo do zero, espera o primeiro vizinho tocar a campainha, manda entrar e acompanha
await page.addInitScript(q => { if (!localStorage.getItem("casinha3d-qualidade")) localStorage.setItem("casinha3d-qualidade", q); localStorage.setItem("casinha3d-viu", "2"); }, process.env.QUAL || "leve");
await page.goto(url + "/3d/"); await page.waitForFunction(() => window.casinhaAbriu, null, { timeout: 30000 }); await espera(600);
await foto("v1-abre");
const est = () => ev(() => { const v = casinha.vida, R = v.rua; return { min: Math.round(v.e.min), gente: v.gente.map(p => [p.id, +p.x.toFixed(1), +p.z.toFixed(1), p.esc.toFixed ? +p.esc.toFixed(2) : p.esc, p.item || ""].join(" ")), porta: R.naPorta().map(p => p.id), bonecos: casinha.bonecos.size }; });
log(JSON.stringify(await est()));
// adianta o relógio sem desenhar, até alguém tocar
const adianta = async (cond, max = 60000) => ev(([c, m]) => { const v = casinha.vida, f = new Function("v", "R", "return " + c); let n = 0; while (n < m && !f(v, v.rua)){ v.passo(.1); n++; } return { n, min: Math.round(v.e.min) }; }, [cond, max]);
log("ate tocar", JSON.stringify(await adianta("R.naPorta().length")));
await espera(1500); log(JSON.stringify(await est())); await foto("v1-porta");
log("campainha:", await ev(() => document.getElementById("campainha").innerText));
await page.click("#campainha .cheio"); await espera(400); log(JSON.stringify(await est()));
log("ate entrar", JSON.stringify(await adianta("v.gente.some(p => !p.nosso && p.z < 8.6)", 4000))); await espera(1500); await foto("v1-entrou"); log(JSON.stringify(await est()));
