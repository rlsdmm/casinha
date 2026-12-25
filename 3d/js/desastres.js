// Casinha 3D · o desenho do que deu errado: chama, fumaça, poça, faísca e a plaquinha em cima do que está quebrado. As regras moram em apuros.js.
// Mora dentro dos efeitos (usa as mesmas figurinhas) e só olha pra vida.e: não decide nada.
import { Group, Mesh, MeshBasicMaterial, Sprite, SpriteMaterial, AdditiveBlending } from "./tres.js?v=11";
import { Molde, mesclar } from "./formas.js?v=11";
import { medida } from "./catalogo.js?v=11";
import { nivel } from "./planta.js?v=11";
import { em, tipoDe, mexendo } from "./apuros.js?v=11";
import { TAU, clamp, paraMundo, perseguir } from "./base.js?v=11";

const CHAMAS = 12, NADA = {};
// chama de papel: amarela embaixo, vermelha na ponta
const chama = c => { const m = new Molde(); m.torno([[0, 0, 0, -1], [.1, .07, 1, 0], [.115, .26, 1, .1], [.075, .58, .9, .3], [.028, .86, .9, .4], [0, 1, .3, .9]], 0, 0, 0, c[0], { n: 10, ao: 0, pinta: (x, y) => y < .4 ? mesclar(c[0], c[1], clamp(y / .4, 0, 1)) : mesclar(c[1], c[2], clamp((y - .4) / .5, 0, 1)) }); return m.geo(); };
const disco = () => { const m = new Molde(), R = a => .9 + .13 * Math.sin(a * 3 + .6) + .09 * Math.sin(a * 5 + 2); m.superficie((u, v) => [Math.sin(u * TAU) * R(u * TAU) * v, 0, Math.cos(u * TAU) * R(u * TAU) * v], 40, 1, "#ffffff", { meio: [0, -2, 0], ao: 0 }); return m.geo(); };

export class Desastres {
  constructor(ef){
    this.ef = ef; this.grupo = new Group(); ef.grupo.add(this.grupo); this.geo = [chama(["#ff9a2b", "#ff7427", "#e23c28"]), chama(["#fff0a8", "#ffd34a", "#ff9a2b"])]; this.mat = new MeshBasicMaterial({ vertexColors: true }); this.focos = new Map(); this.pocas = new Map(); this.placas = new Map();
    this.gPoca = disco(); this.mPoca = new MeshBasicMaterial({ color: "#79bfe6", transparent: true, opacity: .5, depthWrite: false, stencilWrite: false }); this.mFuligem = new MeshBasicMaterial({ color: "#2a1f2b", transparent: true, opacity: .34, depthWrite: false }); this.marcas = new Map();
  }
  foco(){ const g = new Group(), L = []; for (let i = 0; i < CHAMAS; i++){ const me = new Mesh(this.geo[i & 1], this.mat); me.frustumCulled = false; g.add(me); L.push(me); } const luz = new Sprite(new SpriteMaterial({ map: this.ef.tex.vapor, color: "#ff8a3c", blending: AdditiveBlending, transparent: true, depthWrite: false, opacity: .6 })); g.add(luz); const f = new Mesh(this.gPoca, this.mFuligem); f.renderOrder = 1; g.add(f); this.grupo.add(g); return { g, L, luz, k: 0 }; }
  // tira o que já não existe. L = mapa daqui, tem = o que devia estar
  limpa(L, tem, tchau){ for (const [id, o] of L) if (!tem[id]){ o.removeFromParent ? o.removeFromParent() : o.g.removeFromParent(); if (tchau) tchau(o); L.delete(id); } }
  atualiza(dt, t, vida, vivo, real){
    const e = vida.e, on = !!e.onde, ef = this.ef, r = Math.random, F = {}; if (e.fogo && !on) for (const f of e.fogo.f) if (vida.mv.has(f.m)) F[f.m] = f;
    this.limpa(this.focos, F, o => o.luz.material.dispose());
    for (const id in F){
      const mv = vida.mv.get(id), [w, d, h] = medida(mv); let o = this.focos.get(id); if (!o) this.focos.set(id, o = this.foco()); o.k = perseguir(o.k, F[id].k, 3, real); const k = clamp(o.k, .05, 1), y = nivel(mv.x, mv.z), alto = Math.min(h, 1.5);
      o.g.position.set(mv.x, y, mv.z); o.g.rotation.y = mv.ry; o.L.forEach((me, i) => {
        const n = i >> 1, dentro = i & 1, frente = n > 3, a = n * 2.4 + .4, r0 = n ? 1 : .2, x = frente ? (n === 4 ? -.27 : .3) * w : Math.sin(a) * w * .3 * r0, z = (frente ? d / 2 + .06 : Math.cos(a) * d * .24 * r0) , s = clamp((k - n * .1) * 2.4, 0, 1) * (.72 + .55 * k) * (n ? .82 : 1.12) * (dentro ? 1.05 : 1); // de duas em duas: a vermelha e a amarela por dentro me.visible = s > .02; if (!me.visible) return;
        me.position.set(x, frente ? .01 : alto * .93, z); me.scale.set(s * 1.25 * (1 + .13 * Math.sin(t * 9 + n * 2)), s * (.78 + .16 * Math.sin(t * 11 + n * 1.7) + .1 * Math.sin(t * 19 + n * 3)) * (dentro ? .5 : 1), s * 1.25 * (1 + .13 * Math.cos(t * 8 + n))); me.rotation.set(Math.sin(t * 5 + n) * .1, 0, Math.sin(t * 6.3 + n * 2) * .12);
      }); o.g.children[CHAMAS + 1].position.y = .015; o.g.children[CHAMAS + 1].scale.set(w * .5 + .25 * k, 1, d * .5 + .25 * k); o.luz.position.set(0, alto + .25, 0); o.luz.scale.setScalar((1.5 + 1.7 * k) * (1 + .05 * Math.sin(t * 13))); o.luz.material.opacity = .28 + .3 * k;
      if (vivo) ef.aCada("fg" + id, .3 - .14 * k, dt, () => { const [X, Z] = paraMundo(mv, (r() - .5) * w * .7, (r() - .5) * d * .6); ef.solta("fumaca", X, y + alto + .45 * k + .2, Z, { s0: .22, s1: .95 + .5 * k, dur: 2.4, vy: .8, vx: (r() - .5) * .25, vz: (r() - .5) * .25, op: .85 }); if (r() < .5) ef.solta("brasa", X, y + alto + .2, Z, { s0: .05, s1: .02, dur: 1.1, vy: 1.1 + r() * .6, vx: (r() - .5) * .7, vz: (r() - .5) * .7, op: 1 }); });
    }
    // a água no chão
    const A = on ? NADA : e.pocas || NADA; this.limpa(this.pocas, A); for (const id in A){ const c = A[id]; let me = this.pocas.get(id); if (!me){ me = new Mesh(this.gPoca, this.mPoca); me.renderOrder = 1; me.userData.r = .02; this.grupo.add(me); this.pocas.set(id, me); } const R = me.userData.r = perseguir(me.userData.r, c.r, 2.4, real); me.position.set(c.x, nivel(c.x, c.z) + .016, c.z); me.scale.set(R * .72, 1, R * .66); me.rotation.y = c.x * 7; }
    // queimado: a mancha de fuligem no chão e um fiozinho de fumaça
    const C = {}; if (!on) for (const id in e.ruim || NADA) if (e.ruim[id].k === "queimado" && vida.mv.has(id)) C[id] = 1; this.limpa(this.marcas, C); for (const id in C){ const mv = vida.mv.get(id), [w, d, h] = medida(mv), y = nivel(mv.x, mv.z); let me = this.marcas.get(id); if (!me){ me = new Mesh(this.gPoca, this.mFuligem); me.renderOrder = 1; this.grupo.add(me); this.marcas.set(id, me); } me.position.set(mv.x, y + .015, mv.z); me.rotation.y = mv.ry; me.scale.set(w * .5 + .32, 1, d * .5 + .32); if (vivo) ef.aCada("qm" + id, .9, dt, () => ef.solta("fumaca", mv.x + (r() - .5) * w * .5, y + h + .05, mv.z + (r() - .5) * d * .4, { s0: .08, s1: .42, dur: 2.6, vy: .42, op: .55 })); }
    // quebrado: faísca ou pingo de vez em quando, e a plaquinha pra achar de longe
    const Q = {}; if (!on) for (const id in e.ruim || NADA) if (vida.mv.has(id) && em(vida, id) === e.ruim[id].k) Q[id] = e.ruim[id]; this.limpa(this.placas, Q, s => s.material.dispose());
    for (const id in Q){
      const mv = vida.mv.get(id), [w, d, h] = medida(mv); let s = this.placas.get(id); if (!s){ s = new Sprite(new SpriteMaterial({ map: ef.tex.placa, transparent: true, depthWrite: false })); this.grupo.add(s); this.placas.set(id, s); } const y = mv.y || nivel(mv.x, mv.z); s.visible = !mexendo(vida, null, mv); s.position.set(mv.x, y + h + .3 + Math.sin(t * 2.2 + mv.n) * .03, mv.z); s.scale.setScalar(.3);
      if (!vivo || Q[id].k !== "quebrado") continue; const agua = tipoDe(mv) === "agua";
      ef.aCada("qb" + id, agua ? .5 : 1.7, dt, () => { if (agua){ const [X, Z] = paraMundo(mv, (r() - .5) * w * .5, d * .42), H = Math.min(h, .7); ef.solta("gota", X, y + H * .8, Z, { s0: .055, s1: .045, op: .95, vy: .5, g: 5, dur: .5, vx: (r() - .5) * .5, vz: (r() - .5) * .5 }); } else { for (let i = 0; i < 4; i++){ const a = r() * TAU; ef.solta("faisca", mv.x + Math.sin(a) * w * .2, y + h * .7, mv.z + Math.cos(a) * d * .3, { s0: .1, s1: .04, op: 1, vy: .9 + r() * .7, g: 4, dur: .45 + r() * .25, vx: Math.sin(a) * 1.1, vz: Math.cos(a) * 1.1 }); } ef.solta("fumaca", mv.x, y + h + .05, mv.z, { s0: .1, s1: .34, dur: 1.8, vy: .4, op: .42 }); } });
    }
    // quem está resolvendo
    if (vivo) for (const p of vida.gente){ if (p.desliza) continue; const s = Math.sin(p.ry), c = Math.cos(p.ry), cr = p.idade === "crianca" ? .72 : 1;
      if (p.gesto === "apaga") ef.aCada("ex" + p.id, .055, dt, () => { const a = p.ry + Math.sin(t * 2) * .24; ef.solta("espuma", p.x + s * .42, p.y + .78, p.z + c * .42, { s0: .09, s1: .4, dur: .55, vx: Math.sin(a) * 1.7, vz: Math.cos(a) * 1.7, vy: .12 + r() * .3, op: .9 }); });
      else if (p.gesto === "conserta") ef.aCada("cs" + p.id, .42, dt, () => ef.solta("faisca", p.x + s * .5, p.y + .5, p.z + c * .5, { s0: .07, s1: .03, op: 1, vy: .8, g: 4, dur: .4, vx: (r() - .5) * 1.2, vz: (r() - .5) * 1.2 }));
      else if (p.gesto === "choque") ef.aCada("ch" + p.id, .09, dt, () => { const a = r() * TAU; ef.solta(r() < .4 ? "raio" : "faisca", p.x + Math.sin(a) * .34, p.y + (.4 + r() * 1.1) * cr, p.z + Math.cos(a) * .34, { s0: .15, s1: .1, op: 1, dur: .3, vy: .2 }); });
      else if (p.gesto === "esfrega") ef.aCada("es" + p.id, .24, dt, () => ef.solta("gota", p.x + s * .55 + (r() - .5) * .3, p.y + .05, p.z + c * .55 + (r() - .5) * .3, { s0: .04, s1: .03, op: .8, vy: .7, g: 5, dur: .3 })); }
  }
}
