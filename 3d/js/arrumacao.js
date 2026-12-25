// Casinha 3D · o desenho do que está por arrumar: louça na pia, saco de lixo, farelo no chão e a conta esperando no correio. As regras moram em limpeza.js e contas.js.
// Mora dentro dos efeitos e só olha pra vida: não decide nada.
import { Mesh, MeshBasicMaterial } from "./tres.js?v=13";
import { medida, usoDe } from "./catalogo.js?v=13";
import { nivel } from "./planta.js?v=13";
import { suja, lixeira, LIXO } from "./limpeza.js?v=13";
import { abertas } from "./contas.js?v=13";
import { clamp, paraMundo, hash, TAU } from "./base.js?v=13";

const CORES = ["#fffaf2", "#8fd0f0", "#fffaf2", "#f6c65a", "#fffaf2", "#f59bb0"];
// pilha torta de pratos, com um copo e uma colher por cima
const pilha = n => m => { for (let i = 0; i < n; i++){ const x = Math.sin(i * 2.3) * .012, z = Math.cos(i * 1.7) * .012, y = i * .017; m.torno([[0, 0, 0, -1], [.05, 0, 0, -1], [.1, .018, .5, .8], [.096, .02, 0, 1], [.05, .008, 0, 1], [0, .008, 0, 1]], x, y, z, CORES[i % 6], { n: 16 }); }
  if (n > 2){ m.cilindro(.03, .036, .08, .15, 0, .03, "#8fd0f0", { n: 12, r: .004 }); m.bola(.022, .006, .022, .012, n * .017 + .014, .01, "#c9694f", { nu: 8, nv: 4 }); } if (n > 4) m.cilindro(.034, .03, .07, -.15, 0, .05, "#ef7f6d", { n: 12, r: .004 }); };
const saco = m => { m.bola(.17, .15, .16, 0, .14, 0, "#5b4d78", { nu: 14, nv: 9, e: .8 }); m.cilindro(.05, .024, .06, 0, .27, 0, "#4a3d66", { n: 10, r: .006 }); m.bola(.05, .03, .05, 0, .335, 0, "#5b4d78", { nu: 9, nv: 5 }); };
const transborda = m => { for (const [x, y, z, r, c] of [[-.05, .5, .03, .055, "#fffaf2"], [.06, .5, -.03, .05, "#f6c65a"], [.01, .545, .01, .05, "#cfe3d6"], [-.02, .5, -.07, .045, "#e8d8c4"]]) m.bola(r, r * .85, r, x, y, z, c, { nu: 7, nv: 5 }); };
const envelope = m => { m.caixa(.2, .13, .012, 0, 0, 0, "#fffaf2", { r: .006 }); m.capsula([-.09, .12, .009], [0, .05, .009], .004, .004, "#c9b8a4", { nu: 5 }); m.capsula([.09, .12, .009], [0, .05, .009], .004, .004, "#c9b8a4", { nu: 5 }); m.bola(.018, .018, .006, 0, .052, .01, "#d8402f", { nu: 9, nv: 5 }); };
// farelo e pó: uma mancha clara com migalhas, diferente em cada canto
const farelo = i => m => { const h = k => (hash("f" + i + "/" + k) >>> 0) % 1000 / 1000; for (let k = 0; k < 15; k++){ const a = h(k) * TAU, d = Math.sqrt(h(k + 40)) * .9, r = .03 + h(k + 80) * .045; m.bola(r, .022, r * .8, Math.sin(a) * d, .006, Math.cos(a) * d, ["#a98a6d", "#8d7058", "#c4a684", "#9a9188"][k % 4], { nu: 6, nv: 4, ao: 0 }); } };

export class Arrumacao {
  constructor(ef, disco){ this.ef = ef; this.disco = disco; this.mPo = new MeshBasicMaterial({ color: "#6b5444", transparent: true, opacity: .2, depthWrite: false }); this.pratos = {}; this.cantos = new Map(); this.saco = ef.malha(saco); this.sobra = ef.malha(transborda); this.env = ef.malha(envelope); }
  atualiza(dt, t, vida, vivo){
    const s = suja(vida), ef = this.ef, r = Math.random; for (const k in this.pratos) this.pratos[k].visible = false;
    const pia = s.l >= 1 && vida.moveis.find(m => usoDe(m) === "pia"); if (pia){ const n = clamp(Math.floor(s.l), 1, 9), me = this.pratos[n] || (this.pratos[n] = ef.malha(pilha(n))), [w, d, h] = medida(pia), [x, z] = paraMundo(pia, -w * .5 + .16, .06); me.visible = true; me.position.set(x, nivel(pia.x, pia.z) + h + .004, z); me.rotation.y = pia.ry + .3; }
    const L = s.x >= LIXO * .6 && lixeira(vida); this.saco.visible = this.sobra.visible = false; if (L){ const tem = usoDe(L) === "lixeira", [w] = medida(L), y = nivel(L.x, L.z); this.sobra.visible = tem; if (tem){ this.sobra.position.set(L.x, y, L.z); this.sobra.rotation.y = L.ry; } if (s.x >= LIXO || !tem){ const [x, z] = paraMundo(L, w / 2 + (tem ? .2 : -.2), tem ? .06 : .5); this.saco.visible = true; this.saco.position.set(x, y, z); this.saco.rotation.y = L.ry + .5; } }
    const tem = new Set(s.p.map(c => c.i)); for (const [i, o] of this.cantos) if (!tem.has(i)){ for (const m of o){ m.removeFromParent(); } o[0].geometry.dispose(); this.cantos.delete(i); }
    for (const c of s.p){ let o = this.cantos.get(c.i); if (!o){ const me = ef.malha(farelo(c.i)), po = new Mesh(this.disco, this.mPo); me.castShadow = false; po.renderOrder = 1; ef.grupo.add(po); this.cantos.set(c.i, o = [me, po]); } const y = nivel(c.x, c.z); for (const [k, m] of o.entries()){ m.visible = true; m.position.set(c.x, y + (k ? .012 : .008), c.z); m.scale.set(c.r, 1, c.r); m.rotation.y = c.i * 1.9; } }
    const cx = abertas(vida).length && !vida.e.onde && vida.moveis.find(m => usoDe(m) === "correio"); this.env.visible = !!cx; if (cx){ this.env.position.set(cx.x, nivel(cx.x, cx.z) + 1.24 + Math.sin(t * 2.4) * .025, cx.z); this.env.rotation.y = cx.ry + Math.sin(t * .9) * .5; }
    if (vivo) for (const p of vida.gente) if (p.gesto === "varre" && !p.desliza){ const sn = Math.sin(p.ry), cs = Math.cos(p.ry); ef.aCada("va" + p.id, .2, dt, () => ef.solta("poeira", p.x + sn * .55 + (r() - .5) * .3, p.y + .06, p.z + cs * .55 + (r() - .5) * .3, { s0: .05, s1: .16, op: .55, dur: .7, vy: .12, vx: (r() - .5) * .3, vz: (r() - .5) * .3 })); }
  }
}
