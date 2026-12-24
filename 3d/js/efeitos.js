// Casinha 3D · o que aparece e some: quem está escolhido, coberta de quem dorme, comida servida, vapor, notas, corações e água.
// Nada aqui sabe como é a casa: olha quem está fazendo o quê e em que móvel. Quando a casa muda, refaz() troca as cobertas de lugar.
import { Group, Mesh, MeshBasicMaterial, RingGeometry, Sprite, SpriteMaterial, CanvasTexture, SRGBColorSpace, Vector3 } from "./tres.js?v=2";
import { Molde, claro } from "./formas.js?v=2";
import { material } from "./materiais.js?v=2";
import { PAD } from "./padroes.js?v=2";
import { CAT, medida, usoDe } from "./catalogo.js?v=2";
import { P, nivel, lugar } from "./planta.js?v=2";
import { paleta } from "./tintas.js?v=2";
import { TAU, paraMundo, perseguir, suave, clamp, mist } from "./base.js?v=2";

function figura(fn){ const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d"); fn(g); const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; return t; }
const FIG = {
  vapor: g => { const r = g.createRadialGradient(32, 32, 2, 32, 32, 30); r.addColorStop(0, "rgba(255,255,255,.75)"); r.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = r; g.fillRect(0, 0, 64, 64); },
  coracao: g => { g.fillStyle = "#f0447c"; g.beginPath(); g.moveTo(32, 56); g.bezierCurveTo(-4, 32, 8, 4, 32, 20); g.bezierCurveTo(56, 4, 68, 32, 32, 56); g.fill(); },
  nota: g => { g.fillStyle = g.strokeStyle = "#7a5cc0"; g.lineWidth = 6; g.lineJoin = "round"; g.beginPath(); g.moveTo(24, 48); g.lineTo(24, 14); g.lineTo(50, 8); g.lineTo(50, 42); g.stroke(); g.beginPath(); g.moveTo(24, 14); g.lineTo(50, 8); g.lineTo(50, 18); g.lineTo(24, 24); g.fill(); for (const [x, y] of [[16, 49], [42, 43]]){ g.beginPath(); g.ellipse(x, y, 10, 8, -.3, 0, 7); g.fill(); } },
  gota: g => { g.fillStyle = "#8fd0f5"; g.beginPath(); g.moveTo(32, 6); g.bezierCurveTo(52, 32, 52, 56, 32, 58); g.bezierCurveTo(12, 56, 12, 32, 32, 6); g.fill(); }
};
const LOUCA = "#fffaf2", prato = m => m.torno([[0, 0, 0, -1], [.055, 0, 0, -1], [.115, .02, .5, .8], [.11, .022, 0, 1], [.06, .008, 0, 1], [0, .008, 0, 1]], 0, 0, 0, LOUCA, { n: 18 });
const COMIDA = {
  prato: m => { prato(m); m.bola(.034, .024, .034, -.03, .022, 0, "#f2b441", { nu: 8, nv: 5 }); m.bola(.03, .026, .028, .03, .02, .02, "#8fc45a", { nu: 8, nv: 5 }); m.bola(.028, .02, .032, .012, .022, -.038, "#c9694f", { nu: 8, nv: 5 }); },
  sanduba: m => { prato(m); for (const [y, h, cor, w] of [[.012, .02, "#e0b070", .1], [.032, .008, "#8fc45a", .11], [.04, .008, "#e4513f", .1], [.048, .024, "#e0b070", .1]]) m.caixa(w, h, w * .85, 0, y, 0, cor, { r: h * .4 }); },
  jantar: m => { m.caixa(.42, .07, .26, -.16, 0, 0, "#ef7f6d", { r: .025 }); m.caixa(.37, .02, .21, -.16, .06, 0, "#f6c65a", { r: .008 }); for (let i = 0; i < 9; i++) m.bola(.02, .01, .02, -.31 + (i % 5) * .075, .082, -.05 + (i % 3) * .05, i % 2 ? "#d9583f" : "#7fb65a", { nu: 6, nv: 4 }); salada(m); },
  churras: m => { m.caixa(.42, .025, .27, -.16, 0, 0, "#c98f5c", { r: .012, camada: PAD.madeira }); for (const [x, z, k, r] of [[-.28, -.05, "#a9573f", .2], [-.15, .05, "#b9674a", -.3], [-.04, -.05, "#a9573f", .5]]) m.fofo(.12, .04, .085, x, .022, z, k, { e: .6, ry: r, nu: 12, nv: 4 }); for (let i = 0; i < 3; i++) m.capsula([-.33 + i * .03, .04, .085], [-.23 + i * .03, .04, .1], .016, .016, "#d5764f", { nu: 6 }); salada(m); }
};
function salada(m){ m.torno([[0, 0, 0, -1], [.07, 0, .3, -1], [.14, .08, 1, .2], [.13, .085, 0, 1], [.06, .02, 0, 1], [0, .02, 0, 1]], .24, 0, 0, LOUCA, { n: 16 }); for (let i = 0; i < 12; i++){ const a = i * 2.4, r = .025 + (i % 4) * .025; m.bola(.035, .025, .035, .24 + Math.sin(a) * r, .075 + (i % 3) * .012, Math.cos(a) * r, i % 4 === 3 ? "#e4513f" : i % 2 ? "#8fc45a" : "#6fa84a", { nu: 6, nv: 4 }); } }

export class Efeitos {
  constructor(cena){
    this.grupo = new Group(); cena.add(this.grupo); this.mat = material(); this.tex = {}; for (const k in FIG) this.tex[k] = figura(FIG[k]);
    this.anel = new Mesh(new RingGeometry(.275, .325, 44), new MeshBasicMaterial({ color: "#f0447c", transparent: true, opacity: .85, depthWrite: false })); this.anel.rotation.x = -Math.PI / 2; this.anel.renderOrder = 2; this.grupo.add(this.anel);
    const k = new Molde(); k.coracao(.085, 0, 0, 0, "#f0447c", { nv: 6 }); this.cora = new Mesh(k.geo(), material({ gente: true })); this.cora.material.emissive.set("#a81648"); this.grupo.add(this.cora);
    this.cobertas = []; this.jantar = { jantar: this.solto("jantar"), churras: this.solto("churras") }; this.gente = new Map(); // o que é de cada pessoa: espuma do banho e pratos na mesa
    this.parts = Array.from({ length: 22 }, () => { const s = new Sprite(new SpriteMaterial({ map: this.tex.vapor, transparent: true, depthWrite: false, opacity: 0 })); s.visible = false; this.grupo.add(s); return { s, t: 9, dur: 0 }; }); this.rel = {}; this.v = new Vector3();
  }
  malha(fn){ const m = new Molde(); m.marca = -1; fn(m); const me = new Mesh(m.geo(), this.mat); me.castShadow = me.receiveShadow = true; me.visible = false; this.grupo.add(me); return me; }
  solto(tipo){ return this.malha(COMIDA[tipo]); }
  // espuma do banho: cobre cabelo e ombros de quem está atrás da cortina
  espuma(){
    const nuvem = (n, fn) => this.malha(e => { for (let i = 0; i < n; i++){ const [x, y, z, r] = fn(i, i * 2.4); e.bola(r, r * .92, r, x, y, z, i % 5 === 2 ? "#e3f1fb" : i % 7 === 3 ? "#fbe6f0" : "#ffffff", { nu: 9, nv: 6 }); } });
    return [nuvem(30, (i, a) => [Math.sin(a) * (.16 + (i % 3) * .06), .05 - (i % 4) * .045, Math.cos(a) * (.1 + (i % 3) * .05), .058 + (i * 7 % 5) * .008]), nuvem(13, (i, a) => [Math.sin(a) * (i % 4) * .038, -.035 + (i % 3) * .02 - (i % 4) * .012, Math.cos(a) * (i % 4) * .038 - .01, .05 + (i * 3 % 4) * .007])];
  }
  deles(p){ let g = this.gente.get(p.id); if (!g) this.gente.set(p.id, g = { espK: 0, esp: null, prato: this.solto("prato"), sanduba: this.solto("sanduba") }); return g; }
  // criança não alcança os botões do fliperama: aparece um banquinho
  banquinho(){ return this.malha(m => { m.caixa(.42, .045, .3, 0, .255, 0, "#d9a066", { r: .015, camada: PAD.madeira }); m.caixa(.34, .012, .22, 0, .3, 0, "#e4695a", { r: .005 }); for (const x of [-.17, .17]) m.caixa(.035, .255, .24, x, 0, 0, "#c98f5c", { r: .01, camada: PAD.madeira }); m.caixa(.32, .04, .03, 0, .1, 0, "#c98f5c", { r: .008 }); }); }
  // uma coberta por lugar de cama, da cor da colcha, guardada baixinha até alguém dormir
  refaz(){
    const antes = new Map(this.cobertas.map(c => [c.chave, c.k])); for (const c of this.cobertas){ c.me.removeFromParent(); c.me.geometry.dispose(); } this.cobertas = [];
    for (const mv of P.moveis){ const C = CAT[mv.t]; if (!C.coberta) continue; C.vagas.forEach((g, v) => { if (g.deita) this.coberta(mv, C, g, v, antes.get(mv.id + ":" + v) || 0); }); }
    this.pronto = false;
  }
  coberta(mv, C, g, v, k0){
    const casal = C.vagas.length > 1, W = casal ? .87 : 1.0, pal = paleta(mv), cor = pal[C.coberta[0]], cx = casal ? g.x * 1.03 : 0, z0 = -.36, z1 = casal ? .98 : .93, fim = casal ? 16 : 26;
    const alt = (x, w, z) => (.272 - .055 * w) * (1 - Math.pow(Math.abs(x), 4.4)) * suave(-.03, .06, w) * (1 - Math.pow(w, fim)) + Math.sin(z * 9 + x * 2) * .007 * (1 - x * x);
    const me = this.malha(m => { m.marca = mv.n; m.camada = PAD.tecido; const pano = (za, zb, dy, c, nv) => m.superficie((u, v) => { const x = (u - .5) * 2, z = mist(za, zb, v), w = clamp((z - z0) / (z1 - z0), 0, 1); return [cx + x * W * .5 * (1 + dy * .5), .02 + Math.max(0, alt(x, w, z)) + dy * (1 - Math.pow(Math.abs(x), 6)), z]; }, 18, nv, c, { meio: [cx, -.6, .2], topo: claro(c, .1), ao: 0 });
      pano(z0, z1, 0, cor, 20); pano(z0 - .03, z0 + .17, .016, pal[C.coberta[1]], 5); if (mv.t === "camasolteiro") for (const [x, z, s] of [[-.5, .02, .055], [.42, .2, .07], [-.24, .42, .065], [.5, .6, .05], [-.55, .7, .045]]){ const w = (z - z0) / (z1 - z0); m.cilindro(s, s, .008, x * W / 2, .022 + alt(x, w, z), z, "#ffe08a", { n: 5, r: .002, ry: x * 9, rz: -Math.pow(Math.abs(x), 3.4) * Math.sign(x) * .9, ao: 0 }); } });
    me.position.set(mv.x, mv.y + g.h - .015, mv.z); me.rotation.y = mv.ry; this.cobertas.push({ me, k: k0, so: !casal, alta: 1, chave: mv.id + ":" + v });
  }
  solta(tipo, x, y, z, o = {}){ const p = this.parts.find(q => q.t >= q.dur); if (!p) return; Object.assign(p, { t: 0, dur: 1.6, x, y, z, vx: 0, vy: .4, vz: 0, s0: .16, s1: .34, op: .55, g: 0 }, o); p.s.material.map = this.tex[tipo]; p.s.visible = true; }
  aCada(k, cada, dt, fn){ this.rel[k] = (this.rel[k] || 0) + dt; if (this.rel[k] > cada){ this.rel[k] = 0; fn(); } }
  // a travessa: no meio do tampo, desviando do que já está em cima
  mesaPosta(vida){
    const c = vida.e.comida, M = c && c.n > 0 && vida.comidaEm(), J = this.jantar, me = M && J[c.churras ? "churras" : "jantar"]; J.jantar.visible = J.churras.visible = false; this.quente = null; if (!M) return; const T = CAT[M.t].topo, [, , h] = medida(M), y = nivel(M.x, M.z) + (T ? T[0] : h); this.quente = [M.x, y + .14, M.z]; if (!T) return; // ficou na panela
    const cima = P.moveis.filter(m => m.sobre === M.id); let b = [0, 0], mb = -1; for (const q of [[0, 0], [T[1] * .22, 0], [-T[1] * .22, 0], [0, T[2] * .2], [0, -T[2] * .2]]){ const [x, z] = paraMundo(M, q[0], q[1]), d = Math.min(.5, ...cima.map(m => Math.hypot(m.x - x, m.z - z))) - Math.hypot(...q) * .1; if (d > mb){ mb = d; b = [x, z]; } }
    me.position.set(b[0], y + .008, b[1]); me.rotation.y = M.ry; me.scale.setScalar(clamp(Math.min(T[1] / .85, T[2] / .5), .55, 1)); me.visible = true; this.quente = [b[0], y + .16, b[1]];
  }
  atualiza(dt, t, vida, sel, bonecos, fator, real = dt){
    const pr = this.pronto ? real : 9; this.pronto = true; // na primeira vez tudo já nasce no lugar
    const p = vida.de.get(sel), b = bonecos.get(sel); this.anel.visible = this.cora.visible = !!p && !this.quieto; if (p && !this.quieto){ const pe = !p.vaga || p.vaga.pose === "pe"; this.anel.visible = pe && !p.desliza; this.anel.position.set(p.x, p.y + .022, p.z); const s = 1 + Math.sin(t * 3) * .04; this.anel.scale.set(s * (p.idade === "crianca" ? .8 : 1), s * (p.idade === "crianca" ? .8 : 1), 1); b.topo(this.v); this.cora.position.set(this.v.x, this.v.y + .1 + Math.sin(t * 2.6) * .025, this.v.z); this.cora.rotation.y = t * 1.4; this.cora.visible = !(p.balao); }
    for (const c of this.cobertas){ const q = vida.gente.find(q => q.vaga && q.vaga.k === c.chave && q.v && q.v.coberto); if (q) c.alta = c.so && q.idade === "adulto" ? 1.2 : 1; c.k = perseguir(c.k, q ? 1 : 0, 5, pr); c.me.visible = c.k > .03; if (c.me.visible) c.me.scale.y = Math.max(.02, c.k * c.alta * (1 + Math.sin(t * 1.05) * .018)); }
    this.mesaPosta(vida); const r = Math.random, vivo = fator > 0 && dt > 0;
    for (const g of vida.gente){
      const D = this.deles(g), bo = bonecos.get(g.id), no = g.gesto === "banho" && !g.desliza; D.espK = perseguir(D.espK, no ? 1 : 0, 3, pr); if (no && !D.esp) D.esp = this.espuma(); if (D.esp) D.esp.forEach((m, i) => { m.visible = D.espK > .05; if (!m.visible) return; if (no){ const E = bo.E; bo.topo(m.position); m.position.y -= i ? .06 : E.cab - E.pesc + E.cr[1] + .06; m.rotation.y = g.ry; m.scale.setScalar(D.espK * (E.ombro / 1.205 * .5 + .5) * (1 + Math.sin(t * 5 + i) * .014)); } else m.scale.setScalar(D.espK * .9); });
      if (g.sobe > .03){ if (!D.banco) D.banco = this.banquinho(); const k = g.sobe / .3, q = Math.sin(g.ry) * .16, w = Math.cos(g.ry) * .16; D.banco.position.set(g.x + q, nivel(g.x, g.z), g.z + w); D.banco.rotation.y = g.ry; D.banco.scale.setScalar(clamp(k, .05, 1)); } if (D.banco) D.banco.visible = g.sobe > .03;
      // sentado na mesa: o prato fica na mesa, e na mão só o garfo
      const o = g.vaga && !g.desliza ? g.vaga : null, M = o && o.mesa && vida.mv.get(o.mesa), it = g.item || "", qual = !M ? null : it.startsWith("prato") ? D.prato : it === "sanduba" ? D.sanduba : null; for (const q of [D.prato, D.sanduba]) q.visible = q === qual; if (qual){ const [x, z] = paraMundo(o, 0, .42); qual.position.set(x, nivel(M.x, M.z) + (CAT[M.t].topo ? CAT[M.t].topo[0] : medida(M)[2]) + .008, z); qual.rotation.y = o.ry; }
      if (!vivo || g.desliza) continue; const f = g.faz || {}, mv = vida.emUso(g), k = g.id; // no máximo uma nuvenzinha por vez de cada coisa
      if (f.fumaca && mv) this.aCada("f" + k, .32, dt, () => this.solta("vapor", mv.x + (r() - .5) * .2, mv.y + 1.12, mv.z, { vy: .42, vx: (r() - .5) * .1 }));
      if (f.banho && mv) this.aCada("b" + k, .26, dt, () => this.solta("vapor", mv.x + (r() - .5) * .6, mv.y + 1.45, mv.z + (r() - .5) * .5, { s0: .25, s1: .6, dur: 2, vy: .3 }));
      if (f.vapor && mv) this.aCada("v" + k, .5, dt, () => { const [x, z] = paraMundo(mv, (r() - .5) * 1.1, (r() - .5) * .4); this.solta("vapor", x, mv.y + .72, z, { s0: .16, s1: .42, dur: 2.2, vy: .22, op: .4 }); });
      if (f.musica) this.aCada("n" + k, .62, dt, () => { const m = f.musica === "eu" ? null : vida.mv.get(f.musica); this.nota(m ? m.x : g.x, m ? m.y + (usoDe(m) === "piano" ? 1.3 : 1.12) : g.y + 1.15, m ? m.z : g.z); });
      if (f.respinga) this.aCada("r" + k, .11, dt, () => { const a = r() * TAU; this.solta("gota", g.x + Math.sin(a) * .34, g.y + .34, g.z + Math.cos(a) * .34, { s0: .05, s1: .04, op: .95, vy: 1.3 + r() * .7, g: 6, dur: .55, vx: Math.sin(a) * .7, vz: Math.cos(a) * .7 }); });
      if (g.gesto === "rega" && g.item === "regador") this.aCada("a" + k, .07, dt, () => { const a = g.ry + Math.sin(t * .9) * .14, d = g.idade === "crianca" ? .42 : .52; this.solta("gota", g.x + Math.sin(a) * d + (r() - .5) * .08, g.y + (g.idade === "crianca" ? .4 : .66), g.z + Math.cos(a) * d + (r() - .5) * .08, { s0: .055, s1: .045, op: .95, vy: .2, g: 5, dur: .42, vx: Math.sin(a) * .5, vz: Math.cos(a) * .5 }); });
    }
    if (vivo){
      if (this.quente && vida.e.comida && vida.e.comida.ate - vida.e.min > 270) this.aCada("c", .5, dt, () => this.solta("vapor", this.quente[0] + (r() - .5) * .2, this.quente[1], this.quente[2], { s0: .1, s1: .24, op: .4 }));
      for (const o of vida.pares) if (o.fase === "faz"){ const x = (o.a.x + o.b.x) / 2, z = (o.a.z + o.b.z) / 2; if (["beijar", "abracar", "dancarjunto", "cafune"].includes(o.tipo)) this.aCada("h", .7, dt, () => this.solta("coracao", x + (r() - .5) * .3, o.a.y + 1.62, z + (r() - .5) * .3, { vy: .38, s0: .08, s1: .17, op: .95, dur: 1.7 })); if (o.tipo === "dancarjunto"){ const l = lugar(x, z), s = (vida.porUso.get("som") || []).find(m => lugar(m.x, m.z) === l); if (s) this.aCada("nd", .62, dt, () => this.nota(s.x, s.y + 1.12, s.z)); } }
    }
    for (const q of this.parts){ if (q.t >= q.dur){ if (q.s.visible) q.s.visible = false; continue; } q.t += dt; const k = clamp(q.t / q.dur, 0, 1); q.vy -= q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.s.position.set(q.x, q.y, q.z); q.s.scale.setScalar(q.s0 + (q.s1 - q.s0) * k); q.s.material.opacity = q.op * Math.min(1, k * 6) * (1 - suave(.55, 1, k)); }
  }
  nota(x, y, z){ const a = Math.random() * TAU; this.solta("nota", x + Math.sin(a) * .22, y, z + Math.cos(a) * .22, { vx: Math.sin(a) * .22, vz: Math.cos(a) * .22, vy: .5, s0: .14, s1: .2, op: .95, dur: 1.9 }); }
}
