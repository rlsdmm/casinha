// Casinha 3D · o carro na rua: o desenho dos três modelos, ele chegando e saindo, e a janela de comprar, passear, pintar e vender. As regras ficam em carro.js.
import { Group, Mesh } from "./tres.js?v=33";
import { Molde, escuro, claro } from "./formas.js?v=33";
import { material } from "./materiais.js?v=33";
import { PAD } from "./padroes.js?v=33";
import { tapa } from "./asos.js?v=33";
import { CHAO_FORA } from "./planta.js?v=33";
import { base, novo, botao } from "./carteira.js?v=33";
import { reais } from "./precos.js?v=33";
import { MODELOS, CORES, VAGA, GASOLINA, PINTURA, lugarDoCarro, podeComprar, podeSair, quemSaiDeCarro, revende, naRuaDoCarro } from "./carro.js?v=33";

const LIMPO = "#bfe4ea", CROMO = "#eef1f4", PNEU = "#38343f", BARRO = "#9a7350", W = Math.PI / 2;
// tudo olhando pra +z; w = largura, l = comprimento, r = raio da roda, a = altura do fundo, e = onde ficam as rodas
const F = [{ w: .94, l: 1.86, r: .2, a: .17, e: [-.58, .58] }, { w: .96, l: 2.3, r: .2, a: .17, e: [-.74, .74] }, { w: .98, l: 1.94, r: .27, a: .27, e: [-.6, .62] }];
const TAM = 1.2; // o carro perto do tamanho das pessoas
function roda(m, x, r){ const s = Math.sign(x); m.cilindro(r, r, .16, x, -.08, 0, PNEU, { n: 24, rz: W, r: .035 }); m.cilindro(r * .62, r * .62, .02, x + s * .078, -.01, 0, CROMO, { n: 20, rz: W, r: .006, ao: 0 }); for (let i = 0; i < 5; i++){ const a = i * Math.PI * .4; m.bola(.014, .026, .026, x + s * .09, Math.sin(a) * r * .38, Math.cos(a) * r * .38, "#aab0bb", { nu: 8, nv: 6, ao: 0 }); } m.bola(.022, .04, .04, x + s * .088, 0, 0, "#c9ced8", { nu: 10, nv: 6, ao: 0 }); }
function corpo(m, t, cor, sujo, emb){
  const VIDRO = emb ? "#fbeee6" : LIMPO, V = emb || m; // embaçado: o vidro sai numa peça à parte, que acende devagar
  const f = F[t], w = f.w, l = f.l, a = f.a, c2 = claro(cor, .16), esc = escuro(cor, .16), j = t === 2, ze = l / 2;
  m.fofo(w, .43, l, 0, a, 0, cor, { e: .3, f: .42, nu: 40, nv: 12 }); m.fofo(w + .012, .1, l - .06, 0, a + .015, 0, sujo ? BARRO : esc, { e: .3, f: .5, nu: 36, nv: 6 }); // o corpo e a saia de baixo
  for (const z of f.e) for (const s of [-1, 1]) m.fofo(.2, f.r * 1.55, f.r * 2.75, s * (w / 2 - .075), f.r * .72, z, sujo ? BARRO : c2, { e: .7, f: .75, nu: 22, nv: 8 }); // para-lamas gordinhos
  const cab = [[-.2, 1.02], [-.32, 1.5], [-.17, 1.16]][t], y = a + .36, h = j ? .46 : .44, cw = w - .13;
  if (j){ m.fofo(cw, .15, cab[1], 0, y - .02, cab[0], cor, { e: .28, f: .4, nu: 32, nv: 6 }); V.fofo(cw - .03, .36, cab[1] - .04, 0, y + .08, cab[0], VIDRO, { e: .26, f: .4, nu: 32, nv: 8, ao: .05 }); m.fofo(cw + .05, .13, cab[1] + .1, 0, y + h - .07, cab[0], "tecido#f6ead0", { e: .3, f: .55, nu: 32, nv: 8 }); }
  else { m.fofo(cw, h, cab[1], 0, y - .03, cab[0], cor, { e: .34, f: .5, nu: 36, nv: 12 }); }
  const x = cw / 2, z0 = cab[0] - cab[1] / 2, z1 = cab[0] + cab[1] / 2, vy = y + .1, vh = .21, n = t === 1 ? 3 : 2, U = cab[1] - .3; // vidros do lado, da frente e de trás
  if (!j){ for (const s of [-1, 1]) for (let i = 0; i < n; i++){ const L = U / n - .045; V.caixa(.03, vh, L, s * (x - .012), vy, z0 + .15 + U / n * (i + .5), VIDRO, { r: .05, ao: .05 }); } V.caixa(cw - .2, vh + .01, .03, 0, vy, z1 - .035, VIDRO, { r: .05, rx: -.24, ao: .05 }); V.caixa(cw - .24, vh - .01, .03, 0, vy, z0 + .03, VIDRO, { r: .05, rx: .18, ao: .05 }); }
  else for (const s of [-1, 1]){ for (const z of [z0 + .06, cab[0] - .05, z1 - .06]) m.capsula([s * (x - .03), y + .08, z], [s * (x - .04), y + h - .02, z], .022, .022, cor, { nu: 8 }); }
  for (const s of [-1, 1]){ m.caixa(.012, .02, .1, s * (w / 2 - .004), a + .32, cab[0] - .02, CROMO, { r: .006, ao: 0 }); m.fofo(.09, .08, .05, s * (x + .05), y + .06, z1 - .16, cor, { nu: 12, nv: 6 }); // maçaneta e espelhinho
    m.cilindro(.092, .092, .05, s * (w / 2 - .2), a + .2, ze - .045, CROMO, { n: 22, rx: W, r: .012, ao: 0 }); m.bola(.07, .07, .035, s * (w / 2 - .2), a + .225, ze - .012, "#fff6cf", { nu: 16, nv: 8, ao: 0 }); m.caixa(.13, .07, .03, s * (w / 2 - .2), a + .2, -ze + .012, "#e4503f", { r: .02, ao: 0 }); }
  m.capsula([-.13, a + .15, ze - .012], [0, a + .125, ze + .002], .013, .013, escuro(cor, .5), { nu: 8 }); m.capsula([0, a + .125, ze + .002], [.13, a + .15, ze - .012], .013, .013, escuro(cor, .5), { nu: 8 }); // o sorriso
  for (const s of [-1, 1]) m.capsula([-w / 2 + .14, a + .055, s * (ze + .012)], [w / 2 - .14, a + .055, s * (ze + .012)], .036, .036, CROMO, { nu: 10 }); m.caixa(.24, .075, .014, 0, a + .1, -ze - .035, "#fffaf0", { r: .012, ao: 0 }); m.coracao && m.coracao(.02, 0, a + .138, -ze - .047, "#f0648c", { nv: 4 });
  if (t === 1){ const T = y + h - .02; for (const s of [-1, 1]) m.capsula([s * .3, T + .05, -.86], [s * .3, T + .05, .1], .015, .015, CROMO, { nu: 7 }); for (const z of [-.72, -.1]) m.capsula([-.3, T + .05, z], [.3, T + .05, z], .013, .013, CROMO, { nu: 7 }); m.caixa(.42, .16, .34, -.04, T + .05, -.52, "#c98f5c", { r: .035, camada: PAD.madeira }); for (const z of [-.62, -.42]) m.caixa(.43, .165, .03, -.04, T + .05, z, "#8a5a3c", { r: .012 }); m.caixa(.24, .12, .24, .06, T + .05, -.2, "tecido#e58ba6", { r: .04 }); }
  if (j){ m.em(0, a + .42, -ze - .06, q => { q.cilindro(.23, .23, .12, 0, -.06, 0, PNEU, { n: 24, rx: W, r: .035 }); q.cilindro(.15, .15, .03, 0, -.015, -.06, "tecido#f6ead0", { n: 20, rx: W, r: .01, ao: 0 }); }); }
  if (sujo) for (let i = 0; i < 16; i++){ const s = i % 2 ? 1 : -1, z = -ze + .2 + (i * .618 % 1) * (l - .4); m.bola(.012, .03 + i % 3 * .012, .04 + i % 4 * .01, s * (w / 2 - .006), a + .14 + (i * .37 % 1) * .13, z, BARRO, { nu: 8, nv: 5, ao: 0 }); }
}

export class Garagem {
  constructor(cena){ this.cena = cena; this.mat = material(); this.bafo = material(); this.g = null; this.ch = ""; this.x = VAGA.x; this.t = 0; }
  faz(t, c, sujo, emb){
    const g = new Group(), B = new Group(), mk = fn => { const m = new Molde(); m.marca = -1; fn(m); const me = new Mesh(m.geo(), this.mat); me.castShadow = me.receiveShadow = true; return me; }; const E = emb && new Molde(); if (E) E.marca = -1; B.add(mk(m => corpo(m, t, CORES[c][1], sujo, E))); if (E) B.add(new Mesh(E.geo(), this.bafo)); g.add(B); g.corpo = B; g.eixos = F[t].e.map(z => { const e = mk(m => { for (const s of [-1, 1]) roda(m, s * (F[t].w / 2 - .06), F[t].r); }); e.position.set(0, F[t].r, z); g.add(e); return e; }); g.raio = F[t].r; return g;
  }
  solta(g){ g.removeFromParent(); g.traverse(o => { if (o.geometry) o.geometry.dispose(); }); }
  // devolve se algo mudou de lugar (a sombra precisa ser refeita)
  atualiza(dt, v, ef){
    const e = v.e, C = e.carro, emb = !!C && v.gente.some(p => p.faz && p.faz.oculto === "carro" && tapa(p.faz)), ch = C ? [C.m, C.c, C.suj > 55 ? 1 : 0, emb ? 1 : 0].join() : ""; let mudou = false; if (ch !== this.ch){ this.ch = ch; if (this.g) this.solta(this.g); this.g = C ? this.faz(C.m, C.c, C.suj > 55, emb) : null; if (this.g){ this.g.rotation.y = W; this.cena.add(this.g); } mudou = true; }
    if (emb){ this.q = Math.min(1, (this.q || 0) + dt / 1.6); this.bafo.emissive.set("#8a6256").multiplyScalar(this.q); } else this.q = 0; const g = this.g; this.lugar = null; if (!g) return mudou; const L = lugarDoCarro(e), on = !!L; if (g.visible !== on){ g.visible = on; mudou = true; } if (!L) return mudou; this.t += dt; const anda = L.v > .05, x = L.x, d = Math.abs(x - this.x); this.x = x; g.position.set(x, CHAO_FORA + .008, VAGA.z); g.scale.setScalar(Math.max(.02, L.k * TAM));
    if (d > .0005){ mudou = true; for (const r of g.eixos) r.rotation.x += Math.min(d, .6) / g.raio / TAM; } const entra = e.saiu && e.saiu.fase === "entra" && v.gente.some(p => p.noCarro) ? 1 : 0; g.corpo.position.y = anda ? Math.abs(Math.sin(this.t * 13)) * .012 : entra ? Math.abs(Math.sin(this.t * 16)) * .006 : 0; g.corpo.rotation.x = anda ? Math.sin(this.t * 6) * .012 : 0;
    if (dt && (anda || entra) && ef) ef.aCada("fumaca", .16, dt, () => ef.solta("vapor", x - F[C.m].l * TAM / 2 - .05, CHAO_FORA + .16, VAGA.z + .22, { s0: .05, s1: .2, vy: .14, op: .55, dur: 1.1 })); this.lugar = L.k > .9 ? { x, z: VAGA.z, w: F[C.m].l * TAM, d: F[C.m].w * TAM } : null; return mudou;
  }
}

// ---- a janela. o = { vida, manda, posso, fotoCarro, quem }
const retrato = (o, m, c) => { const p = novo("span", "porta larga"), cv = novo("canvas"); cv.width = 300; cv.height = 190; p.append(cv); requestAnimationFrame(() => o.fotoCarro(m, c, cv)); return [p, cv]; };
const cores = (c, fn) => { const P = novo("div", "pelos"); CORES.forEach(([n, q], k) => { const b = botao("", "", () => fn(k)); b.title = n; b.setAttribute("aria-label", n); b.setAttribute("aria-pressed", k === c); b.style.background = q; P.append(b); }); return P; };
export function abreCarro(o){ return o.vida.e.carro ? meuCarro(o) : loja(o); }
function loja(o){
  const v = o.vida, S = { m: 0, c: 0 }, d = base("Comprar um carro"), s = novo("section", "garagem"); d.append(s);
  const pinta = () => { s.textContent = ""; const M = MODELOS[S.m], j = novo("div", "atvs"), pq = podeComprar(v, S.m), b = botao("cheio", v.e.din ? "Comprar por " + reais(M.preco) : "Levar pra casa", () => { if (o.manda({ t: "carro", f: "compra", m: S.m, c: S.c }) !== false) d.close(); }); MODELOS.forEach((q, k) => { const x = botao("", q.nome, () => { S.m = k; pinta(); }); x.setAttribute("aria-pressed", S.m === k); j.append(x); }); b.disabled = !!pq; s.append(j, retrato(o, S.m, S.c)[0], novo("p", "nota", M.diz), cores(S.c, k => { S.c = k; pinta(); }), b); if (pq) s.append(novo("p", "nota", pq)); }; pinta();
}
function meuCarro(o){
  const v = o.vida, C = v.e.carro, M = MODELOS[C.m], d = base("Nosso carro"), s = novo("section", "garagem"), fora = naRuaDoCarro(v), T = v.nossos().filter(p => !p.s.pl), dir = T.filter(p => p.idade === "adulto" && o.posso(p.id)), S = { p: (dir.find(p => p.id === o.quem) || dir[0] || {}).id, com: new Set() };
  s.append(retrato(o, C.m, C.c)[0], novo("p", "nota", M.nome + (fora ? ". " + fora : C.suj > 55 ? ". Está precisando de um banho" : C.suj > 11 ? ". Um pouco empoeirado" : ". Brilhando")));
  if (!fora && !v.e.onde && dir.length){ const q = novo("div"), pinta = () => { q.textContent = ""; const a = novo("div", "atvs"), b = novo("div", "atvs"); for (const p of dir){ const x = botao("", p.nome, () => { S.p = p.id; S.com.delete(p.id); pinta(); }); x.setAttribute("aria-pressed", S.p === p.id); a.append(x); } const L = T.filter(p => p.id !== S.p && o.posso(p.id)), { junto } = quemSaiDeCarro(v, [S.p, ...S.com]); for (const p of L){ const vai = S.com.has(p.id) || junto.includes(p.id), x = botao("", p.nome, () => { S.com.has(p.id) ? S.com.delete(p.id) : S.com.add(p.id); pinta(); }); x.setAttribute("aria-pressed", vai); b.append(x); }
      const pq = podeSair(v, S.p, [...S.com]), vai = botao("cheio", "Dar uma volta", () => { if (o.manda({ t: "carro", f: "volta", p: S.p, com: [...S.com] }) !== false) d.close(); }); vai.disabled = !!pq; q.append(novo("h3", "", "Quem dirige"), a); if (L.length) q.append(novo("h3", "", "Quem vai junto"), b); if (junto.length) q.append(novo("p", "nota", junto.map(id => v.nome(id)).join(" e ") + " vai junto pra não ficar em casa sem um adulto.")); if (T.some(p => !o.posso(p.id))) q.append(novo("p", "nota", "Pra chamar " + T.filter(p => !o.posso(p.id)).map(p => p.nome).join(" ou ") + ", toque na pessoa e escolha Passear de carro.")); q.append(vai, novo("p", "nota", pq || "Leva uns 50 minutos" + (v.e.din ? " e gasta " + reais(GASOLINA) + " de gasolina." : "."))); }; pinta(); s.append(q); }
  if (!fora){ s.append(novo("h3", "", v.e.din ? "Pintar de outra cor por " + reais(PINTURA) : "Pintar de outra cor"), cores(C.c, k => { if (k !== C.c && o.manda({ t: "carro", f: "cor", c: k }) !== false) setTimeout(() => meuCarro(o), 60); }));
    const x = botao("leve", v.e.din ? "Vender por " + reais(revende(v)) : "Devolver o carro", () => { if (x.dataset.ok){ o.manda({ t: "carro", f: "vende" }); d.close(); return; } x.dataset.ok = 1; x.textContent = "Toque de novo pra confirmar"; }); s.append(x); } d.append(s);
}
