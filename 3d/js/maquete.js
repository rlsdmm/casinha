// Casinha 3D · a rua em miniatura: oito tábuas lado a lado, cada uma com a casa inteira, de telhado e quintal.
// Cada casa sai da mesma planta que o jogo usa por dentro: se vocês reformarem a de vocês, a miniatura muda junto.
// De noite só acende a janela de quem está em casa e acordado.
import { Scene, Group, Mesh, Sprite, SpriteMaterial, PerspectiveCamera, DirectionalLight, HemisphereLight, MeshBasicMaterial, MeshLambertMaterial, CustomBlending, MinEquation, OneFactor, BufferGeometry, BufferAttribute, DataTexture, AdditiveBlending, Color, Vector3 } from "./tres.js?v=24";
import { Molde, cor, escuro, claro, mesclar } from "./formas.js?v=24";
import { material, U } from "./materiais.js?v=24";
import { PAD } from "./padroes.js?v=24";
import { P, Q, OX, OZ, NI, NJ1, J2, UP, ALTURA, PORAO, folhaDaLinha, andarDe, pisoDe, LOTE, CHAO_FORA, PE_DIREITO, deLado, carrega, comodoDe, lugar } from "./planta.js?v=24";
import { CAT } from "./catalogo.js?v=24";
import { forma, situa } from "./moveis.js?v=24";
import { folhas } from "./casa.js?v=24";
import { casaDaRua } from "./casas.js?v=24";
import { CASAS_DA_RUA } from "./vizinhos.js?v=24";
import { LUGARES } from "./lugares.js?v=24";
import { LOJA } from "./negocio.js?v=24";
import { DESTINOS } from "./destinos.js?v=24";
import { NIVEIS } from "./desempenho.js?v=24";
import { clamp, mist, perseguir, suave, paraMundo, hash, difAng, TAU } from "./base.js?v=24";

const PASSO = LOTE.x1 - LOTE.x0 + .64, NOS = CASAS_DA_RUA.findIndex(c => c.id === "nos"), MX = (LOTE.x0 + LOTE.x1) / 2, MZ = (LOTE.z0 + LOTE.z1) / 2, FOV = 26, MARCA = 10, BRANCO = "#fff8ec", TIJOLO = "#b0614c";
const ultima = CASAS_DA_RUA.length - 1, oeste = -NOS * PASSO + LOTE.x0, leste = (ultima - NOS) * PASSO + LOTE.x1; // a cidade tem uma tábua a mais que a rua: quem precisa do tamanho certo pergunta pra this.fim

// ---- o telhado: cada pontinho sobe conforme a distância até a beirada, então a água cai pros quatro lados em qualquer planta
// andar 1 = o telhado do segundo andar; embaixo, só cobre o que não tem nada em cima
function telhado(m, c, plano, andar = 0){
  const W = NI + 4, H = NJ1 + 4, J0 = andar * J2, topo = !P.tem[andar + 1] || andar === 2, tem = new Uint8Array(W * H), dentro = (i, j) => comodoDe(i - 2, j - 2 + J0) >= 0 && (topo || !pisoDe(i - 2, j - 2 + J0 + J2)); let algum = 0;
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) for (let b = -1; b <= 1 && !tem[j * W + i]; b++) for (let a = -1; a <= 1; a++) if (dentro(i + a, j + b)){ tem[j * W + i] = 1; algum = 1; break; }
  if (!algum) return 0; const N = W + 1, d = new Int16Array(N * (H + 1)).fill(-1), T = (i, j) => i >= 0 && j >= 0 && i < W && j < H && tem[j * W + i] === 1; let fila = [], fundo = 0;
  for (let j = 0; j <= H; j++) for (let i = 0; i <= W; i++) if (!T(i, j) || !T(i - 1, j) || !T(i, j - 1) || !T(i - 1, j - 1)){ d[j * N + i] = 0; fila.push(j * N + i); }
  while (fila.length){ const prox = []; for (const k of fila){ const i = k % N, j = k / N | 0; for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++){ const x = i + a, y = j + b, q = y * N + x; if (x >= 0 && y >= 0 && x <= W && y <= H && d[q] < 0){ d[q] = d[k] + 1; fundo = Math.max(fundo, d[q]); prox.push(q); } } } fila = prox; }
  const passo = plano ? 0 : Math.min(.27, 2.7 / Math.max(fundo, 1)), Y = PE_DIREITO + (plano ? .2 : .03) + ALTURA[andar], X = i => OX + (i - 2) * Q, Z = j => OZ + (j - 2) * Q, y = k => Y + d[k] * passo, claros = [[], [], []], escuros = [[], [], []], borda = [[], [], []], C = cor(c);
  const tri = (L, a, b, e) => { const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = e[0] - a[0], vy = e[1] - a[1], vz = e[2] - a[2]; let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz) * (ny < 0 ? -1 : 1) || 1; nx /= l; ny /= l; nz /= l; const k = L[0].length / 3; L[0].push(...a, ...b, ...e); L[1].push(nx, ny, nz, nx, ny, nz, nx, ny, nz); L[2].push(k, k + 1, k + 2); };
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++){ if (!T(i, j)) continue; const k = [j * N + i, j * N + i + 1, (j + 1) * N + i + 1, (j + 1) * N + i], p = [[X(i), y(k[0]), Z(j)], [X(i + 1), y(k[1]), Z(j)], [X(i + 1), y(k[2]), Z(j + 1)], [X(i), y(k[3]), Z(j + 1)]], L = Math.min(...k.map(q => d[q])) & 1 && !plano ? escuros : claros;
    if (Math.abs(d[k[0]] - d[k[2]]) >= Math.abs(d[k[1]] - d[k[3]])){ tri(L, p[0], p[1], p[2]); tri(L, p[0], p[2], p[3]); } else { tri(L, p[0], p[1], p[3]); tri(L, p[1], p[2], p[3]); } }
  const alto = plano ? .42 : .17, cai = (x0, z0, x1, z1, nx, nz) => { const k = borda[0].length / 3; borda[0].push(x0, Y - alto + (plano ? .26 : 0), z0, x1, Y - alto + (plano ? .26 : 0), z1, x1, Y + (plano ? .26 : 0), z1, x0, Y + (plano ? .26 : 0), z0); for (let q = 0; q < 4; q++) borda[1].push(nx, 0, nz); borda[2].push(k, k + 1, k + 2, k, k + 2, k + 3); };
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (T(i, j)){ if (!T(i, j - 1)) cai(X(i), Z(j), X(i + 1), Z(j), 0, -1); if (!T(i, j + 1)) cai(X(i), Z(j + 1), X(i + 1), Z(j + 1), 0, 1); if (!T(i - 1, j)) cai(X(i), Z(j), X(i), Z(j + 1), -1, 0); if (!T(i + 1, j)) cai(X(i + 1), Z(j), X(i + 1), Z(j + 1), 1, 0); }
  m.poe(...claros, C, { ao: 0 }); if (escuros[2].length) m.poe(...escuros, escuro(C, .16), { ao: 0 }); m.poe(...borda, plano ? claro(C, .82) : claro(C, .62), { ao: 0 });
  if (plano && topo){ // a beirada da laje também aparece por dentro; em cima ficam a caixa d'água e as placas de sol
    for (let q = 0; q < borda[1].length; q++) borda[1][q] *= -1; m.poe(...borda, claro(C, .6), { ao: 0 }); let mx = 0, mz = 0, n = 0, ox = 99; P.comodo.forEach((q, k) => { if (q < 0 || folhaDaLinha(k / NI | 0) !== andar) return; k -= J0 * NI; ox = Math.min(ox, OX + k % NI * Q); mx += OX + (k % NI + .5) * Q; mz += OZ + ((k / NI | 0) + .5) * Q; n++; }); mx /= n; mz /= n; const cx = Math.max(mx - 3.2, ox + .95); m.cilindro(.62, .74, .8, cx, Y, mz - 1, "#5a9fd6", { n: 18 }); m.cilindro(.8, .7, .12, cx, Y + .8, mz - 1, "#4a8bc4", { n: 18 });
    for (let k = 0; k < 3; k++) m.em(mx + .3 + k * 1.35, Y + .42, mz - .4, () => { m.caixa(1.2, .06, 1.7, 0, 0, 0, "#34447c", { r: .02 }); for (const u of [-.3, 0, .3]) m.caixa(.03, .012, 1.6, u, .06, 0, "#8fa6d8", { r: 0 }); m.caixa(1.1, .012, .03, 0, .06, 0, "#8fa6d8", { r: 0 }); }, 0, .42);
  }
  return (x, z) => { const i = clamp(Math.round((x - OX) / Q) + 2, 0, W), j = clamp(Math.round((z - OZ) / Q) + 2, 0, H); return y(j * N + i); };
}

// ---- uma casa inteira, vista de fora. Devolve os moldes: o corpo, o telhado (que é solto) e os vidros
function ergueCasa(casa, desenho, plano){
  if (P.moveis.some(m => m.t === "portaviz")) plano = true; // prédio tem laje em cima
  const m = new Molde(), t = new Molde(), g = new Molde(); m.marca = t.marca = MARCA + casa.n; situa(P.moveis); const vidros = [];
  const pares = [[m, g], [new Molde(), new Molde()], [new Molde(), new Molde()]], alto = z => pares[andarDe(z)], fundo = z => andarDe(z) === PORAO; // o que é de cima é montado à parte e depois encaixa; o porão não se vê da rua
  for (const w of P.trechos) if ((w.fA || w.fB) && !fundo(w.deitada ? w.fixo : w.a)) desenho.parede(...alto(w.deitada ? w.fixo : w.a), w);
  for (const p of P.portas) if ((p.a < 0 || p.b < 0) && !fundo(p.z)) for (const f of folhas(p.v, 0)){ const [m, g] = alto(p.z), [x, z, r] = p.t.deitada ? [f.s, p.t.fixo, 0] : [p.t.fixo, f.s, -Math.PI / 2]; m.cola(f.m.solta(), x, 0, z, r); if (f.g) g.cola(f.g.solta(), x, 0, z, r); }
  const tels = [0, 1, 2].map(a => { if (!P.tem[a]) return 0; desenho.chaos(pares[a][0], a); return telhado(t, casa.cor[1], plano, a); }), altura = (x, z) => { for (let a = 2; a >= 0; a--) if (tels[a] && (!a || lugar(x, z + a * UP) >= 0)) return tels[a](x, z); return PE_DIREITO; };
  for (const mv of P.moveis){ if (fundo(mv.z)) continue; const m = alto(mv.z)[0];
    if (mv.t === "letreiro"){ m.cola(forma(mv), mv.x, PE_DIREITO + (plano ? .16 : .02), mv.z + (plano ? .5 : .66), mv.ry); continue; } if (CAT[mv.t].parede){ if (lugar(mv.x + Math.sin(mv.ry) * .25, mv.z + Math.cos(mv.ry) * .25) < 0) m.cola(forma(mv), mv.x, mv.alt || 0, mv.z, mv.ry); continue; } if (mv.sobre ? lugar(mv.x, mv.z) >= 0 : lugar(mv.x, mv.z) >= 0){ if (mv.t === "lareira" && !plano) chamine(t, mv, altura(mv.x, mv.z - andarDe(mv.z) * UP)); continue; }
    m.cola(forma(mv), mv.x, mv.y, mv.z, mv.ry); if (mv.t === "lago") m.torno([[0, 0, 0, 1], [1.14, 0, 0, 1]], mv.x, mv.y + .09, mv.z, "#7cc4d4", { n: 26, ao: 0 }); if (mv.t === "piscinao") m.caixa(3.7, .01, 2, mv.x, mv.y + .37, mv.z, "#9adcf0", { r: 0, ry: mv.ry, ao: 0 }); if (mv.t === "piscininha") m.torno([[0, 0, 0, 1], [.82, 0, 0, 1]], mv.x, mv.y + .2, mv.z, "#9adcf0", { n: 24, ao: 0 });
    if (mv.t === "balanco") m.em(mv.x, mv.y + 2.1, mv.z, () => { for (const s of [-1, 1]) m.capsula([s * .24, -1.62, 0], [s * .28, 0, 0], .014, .014, "#e6cfa8", { nu: 5, nv: 1 }); m.caixa(.6, .04, .26, 0, -1.66, 0, "#ef7f6d", { r: .014 }); }, mv.ry);
  }
  for (const a of [1, 2]) [m, g].forEach((k, i) => { const o = pares[a][i]; if (o.i.length) k.cola(o.solta(), 0, ALTURA[a], -UP * a); });
  for (let k = 0; k < m.a.length; k += 2) m.a[k] = MARCA + casa.n; for (let k = 0; k + 3 < g.p.length / 3; k += 4) vidros.push([k, hash(casa.id + k) % 100 < 62]); // nem toda janela de casa acordada fica acesa
  const topo = Math.max(PE_DIREITO, ...t.p.filter((_, k) => k % 3 === 1)), luzes = []; for (const l of P.lampadas){ const mv = l.fora && !fundo(l.z) && l.halo && P.moveis.find(q => q.id === l.movel); if (mv) for (const h of Array.isArray(l.halo[0]) ? l.halo : [l.halo]){ const [x, z] = paraMundo(mv, h[0], h[2]); const c = andarDe(mv.z); luzes.push([x, mv.y + h[1] + ALTURA[c], z - c * UP, l.cor]); } }
  return { m, t, g, vidros, topo: t.i.length ? topo : 1.6, luzes };
}
function chamine(m, mv, y){ if (andarDe(mv.z)) mv = { x: mv.x, z: mv.z - UP * andarDe(mv.z) }; const a = Math.max(.9, y - PE_DIREITO + .75); m.caixa(.72, a, .6, mv.x, PE_DIREITO - .1, mv.z, TIJOLO, { r: .02, camada: PAD.tijolo, ao: 0 }); m.caixa(.86, .12, .74, mv.x, PE_DIREITO - .1 + a, mv.z, BRANCO, { r: .02 }); m.caixa(.46, .1, .34, mv.x, PE_DIREITO + .02 + a, mv.z, "#5b4a52", { r: .02 }); }

// a sombra que cada tábua deixa na mesa em volta dela. Onde duas se encontram vale a mais escura (MinEquation), e não a soma: a rua inteira parece uma sombra só
function apoio(){
  const x0 = LOTE.x0 - .2, x1 = LOTE.x1 + .2, z0 = LOTE.z0 - .2, z1 = LOTE.z1 + .2, D = [-1, .1, .5, 1, 1.7, 2.6, 3.8, 4.8], n = 5, pos = [], tom = [], idx = [], L = 4 * (n + 1);
  for (const d of D){ const r = Math.max(.05, .9 + d), k = .66 + .34 * suave(0, 4.6, d); for (const [cx, cz, a0] of [[x1 - .9, z1 - .9, 0], [x0 + .9, z1 - .9, 1], [x0 + .9, z0 + .9, 2], [x1 - .9, z0 + .9, 3]]) for (let i = 0; i <= n; i++){ const a = (a0 + i / n) * Math.PI / 2; pos.push(cx + Math.cos(a) * r, -.64, cz + Math.sin(a) * r); tom.push(k, k * (k * .06 + .94), k); } }
  for (let j = 0; j < D.length - 1; j++) for (let i = 0; i < L; i++){ const a = j * L + i, b = j * L + (i + 1) % L; idx.push(a, b, b + L, a, b + L, a + L); } const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3)); g.setAttribute("color", new BufferAttribute(new Float32Array(tom), 3)); g.setIndex(idx); return g;
}
const DIA = [cor("#d8f2fb"), cor("#86bedb")], APAGADA = [cor("#4c599c"), cor("#2a3164")], ACESA = [cor("#ffe9ad"), cor("#ffb95e")];

export class Maquete {
  constructor(G){
    this.G = G; const c = this.cena = new Scene(); c.background = new Color(); this.cam = new PerspectiveCamera(FOV, 1, 1, 400); this.mat = material(); this.matT = new MeshLambertMaterial({ vertexColors: true }); this.escuro = new DataTexture(new Uint8Array([0, 0, 0, 255]), 1, 1); this.escuro.needsUpdate = true;
    this.sol = new DirectionalLight("#fff", 2); this.ceu = new HemisphereLight("#fff", "#888", 1.4); this.sol.shadow.mapSize.set(4096, 1024); Object.assign(this.sol.shadow, { bias: -.0009, normalBias: .05, radius: 2 }); c.add(this.sol, this.sol.target, this.ceu);
    const ao = apoio(); this.mesa = new MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, blending: CustomBlending, blendEquation: MinEquation, blendSrc: OneFactor, blendDst: OneFactor });
    this.todas = {}; for (const [k, L] of [["rua", CASAS_DA_RUA], ["cidade", LUGARES], ["viagem", DESTINOS]]) this.todas[k] = L.map((c, n) => { const g = new Group(), chao = new Mesh(G.casa.terra(c.viagem ? c.id : "").geo, this.mat); chao.receiveShadow = true; g.position.x = (n - NOS) * PASSO; g.add(chao); const s = new Mesh(ao, this.mesa); s.position.x = g.position.x; s.renderOrder = -1; this.cena.add(g, s); return { id: c.id, cor: c.cor, n, g, s, y: 0, vy: 0, topo: 5, nasce: 1, txt: null, pecas: [] }; }); this.troca("rua");
    this.n = NOS; this.x = this.gx = MX; this.z = this.gz = MZ; this.y = this.gy = 1.2; this.az = this.gaz = 0; this.el = this.gel = .6; this.d = this.gd = 60; this.mg = [0, 0]; this.gmg = [0, 0]; this.w = this.h = 1; this.v3 = new Vector3(); this.sobre = -1; this.longe = this.glonge = 0; // longe = 1: as vizinhas ainda estão afastadas, fora da vista
  }
  // a rua e a cidade têm oito tábuas cada uma, no mesmo lugar da mesa: só um conjunto aparece por vez
  troca(k, brota){ if (this.k === k) return; this.k = k; this.casas = this.todas[k]; for (const q in this.todas) for (const c of this.todas[q]){ c.g.visible = c.s.visible = q === k; c.y = c.vy = 0; if (q === k) c.nasce = brota && c.txt != null ? 0 : 1; } this.sobre = -1; this.sombra = 2; this.arruma = 1; }
  // o que ainda falta erguer: uma casa por vez, pra não engasgar
  get fim(){ return this.casas.length - 1; }
  velha(c){ return c.txt == null || (c.id === "nos" && c.txt !== (this.nossa || "")) || (c.id === "loja" && c.txt !== "x" + LOJA.k); } // a nossa casa e a loja mudam de cara
  falta(){ return this.casas.slice().sort((a, b) => Math.abs(a.n - this.n) - Math.abs(b.n - this.n)).find(c => this.velha(c)); }
  constroi(c){
    if (c.id === "loja") c.cor = LOJA.cor; const antes = c.pecas; for (const p of antes){ p.removeFromParent(); if (p.geometry) p.geometry.dispose(); if (p.isSprite) p.material.dispose(); } const de = c.id !== "nos" && casaDaRua(c.id), r = deLado(de ? de.faz : () => carrega(this.nossa), () => ergueCasa(c, this.G.casa, de && de.teto === "plano"));
    c.txt = c.id === "nos" ? this.nossa : c.id === "loja" ? "x" + LOJA.k : "x"; c.topo = r.topo; c.pecas = []; const poe = (geo, mat, o) => { const me = new Mesh(geo, mat); Object.assign(me, o); c.g.add(me); c.pecas.push(me); return me; }; c.corpo = r.m.i.length ? poe(r.m.geo(), this.mat, { castShadow: true, receiveShadow: true }) : null; c.telhado = r.t.i.length ? poe(r.t.geo(), this.matT, { castShadow: true, receiveShadow: true }) : null; c.vidros = r.vidros; c.vidro = r.g.i.length ? poe(r.g.geo(), this.matV || (this.matV = new MeshBasicMaterial({ vertexColors: true, side: 2 }))) : null;
    c.halos = r.luzes.map(([x, y, z, k]) => { const s = new Sprite(new SpriteMaterial({ map: this.G.moveis.tex, color: new Color(k), blending: AdditiveBlending, transparent: true, depthWrite: false, opacity: 0 })); s.position.set(x, y, z); s.scale.setScalar(2.6); c.g.add(s); c.pecas.push(s); return s; }); if (!antes.length && this.viva) c.nasce = 0; this.acendeCasa(c); this.sombra = 2;
  }
  // ---- luz: a mesma hora do jogo. acesas = ids das casas com alguém acordado
  luz(L, acesas){
    this.acesas = acesas; this.lamp = L.lamp; this.sol.color.copy(L.sol.color); this.sol.intensity = L.sol.intensity; this.ceu.color.copy(L.ceu.color); this.ceu.groundColor.copy(L.ceu.groundColor); this.ceu.intensity = L.ceu.intensity; this.cena.background.copy(L.fundo); this.mesa.color.copy(L.fundo);
    // a sombra cobre a rua toda: a caixa dela é medida de onde o sol está agora
    const D = this.v3.copy(L.dir).normalize(), X = new Vector3(0, 1, 0).cross(D).normalize(), Y = new Vector3().copy(D).cross(X), r = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9], lado = leste + (this.fim - ultima) * PASSO, c = new Vector3((oeste + lado) / 2, 0, MZ), k = this.sol.shadow.camera, p = new Vector3(); for (const x of [oeste, lado]) for (const y of [-.7, 7]) for (const z of [LOTE.z0, LOTE.z1]){ p.set(x, y, z).sub(c); [p.dot(X), p.dot(Y), p.dot(D)].forEach((v, i) => { r[i] = Math.min(r[i], v); r[i + 3] = Math.max(r[i + 3], v); }); }
    this.sol.target.position.copy(c); this.sol.position.copy(c).addScaledVector(D, 200); Object.assign(k, { left: r[0] - .5, right: r[3] + .5, bottom: r[1] - .5, top: r[4] + .5, near: 200 - r[5] - 1, far: 200 - r[2] + 1 }); k.updateProjectionMatrix(); this.sol.castShadow = !!NIVEIS[this.G.nivel].sombra; for (const c of this.casas) if (c.txt != null) this.acendeCasa(c); this.sombra = 2;
  }
  acendeCasa(c){
    const n = this.lamp || 0, on = !!this.acesas && this.acesas.has(c.id); for (const s of c.halos || []){ s.material.opacity = .85 * n; s.visible = n > .03; } if (!c.vidro) return; const p = c.vidro.geometry.attributes.position, k = c.vidro.geometry.attributes.color;
    for (const [i, quer] of c.vidros){ const N = on && quer ? ACESA : APAGADA; let m = 1e9, M = -1e9; for (let q = 0; q < 4; q++){ m = Math.min(m, p.getY(i + q)); M = Math.max(M, p.getY(i + q)); } for (let q = 0; q < 4; q++){ const t = p.getY(i + q) > (m + M) / 2 ? 0 : 1; k.setXYZ(i + q, ...[0, 1, 2].map(e => mist(DIA[t][e], N[t][e], suave(.15, .8, n)))); } } k.needsUpdate = true;
  }

  // ---- câmera
  // abre partindo de onde a câmera do jogo está: a casa de agora vira uma peça da rua
  qual(casa){ if (casa === "ap1" || casa === "ap2") casa = "nos"; return this.todas.rua.find(c => c.id === casa) || this.todas.cidade.find(c => c.id === casa) || this.todas.viagem.find(c => c.id === casa); }
  pronta(casa, nossa){ const c = this.qual(casa); this.nossa = nossa; if (this.velha(c)){ const v = this.viva; this.viva = 0; this.constroi(c); this.viva = v; } return c; } // a casa de pé, já. O telhado dela serve de tampa pra casa de verdade
  abre(cam, casa, nossa){ const c = this.pronta(casa, nossa); this.troca(Object.keys(this.todas).find(k => this.todas[k].includes(c))); this.daCamera(cam, casa); this.sobre = -1; this.viva = 1; this.puxa = false; for (const c of this.casas){ c.y = c.vy = 0; c.nasce = 1; } this.vai(c.n, true); this.centro = c.n; this.longe = 1; this.glonge = 0; this.sombra = 2; }
  daCamera(cam, casa){ const dx = (this.qual(casa).n - NOS) * PASSO; Object.assign(this, { x: cam.x + dx, z: cam.z, y: cam.y, az: Math.atan2(Math.sin(cam.az), Math.cos(cam.az)), el: cam.el, d: cam.d, mg: [...cam.mg] }); }
  // a câmera do jogo assume daqui, sem pulo: o destino dela não muda, só o ponto de partida
  praCamera(cam, casa){ const dx = (this.qual(casa).n - NOS) * PASSO, k = Math.round((cam.gaz - this.az) / TAU) * TAU; Object.assign(cam, { x: this.x - dx, z: this.z, y: cam.y, az: this.az + k, el: this.el, d: this.d, mg: [...this.mg] }); }
  foco(cam, casa){ const dx = (this.qual(casa).n - NOS) * PASSO; Object.assign(this, { gx: cam.gx + dx, gz: cam.gz, gy: cam.y, gaz: this.az + difAng(this.az, cam.gaz), gel: cam.gel, gd: cam.gd, gmg: cam._meio() }); this.centro = this.qual(casa).n; this.glonge = 1; }
  perto1(){ return this.longe > .985 && Math.abs(this.d / this.gd - 1) < .035 && Math.abs(this.x - this.gx) < .3 && Math.abs(this.z - this.gz) < .3 && Math.abs(this.az - this.gaz) < .04 && Math.abs(this.el - this.gel) < .03; } // já chegou no foco?
  jaVai(){ Object.assign(this, { x: this.gx, z: this.gz, y: this.gy, az: this.gaz, el: this.gel, d: this.gd, mg: [...this.gmg] }); this.longe = this.glonge; this.arruma = 1; }
  vai(n, quieta){ n = clamp(n, 0, this.fim); if (n !== this.n && !quieta) this.casas[n].vy = 5.2; this.n = n; this.gx = (n - NOS) * PASSO + MX; }
  // m = o que está coberto por painel. A tábua escolhida ocupa boa parte do que sobra
  tamanho(w, h, m, ja){
    this.w = w; this.h = h; const W = Math.max(120, w - m.l - m.r), H = Math.max(110, h - m.t - m.b), larg = PASSO * 1.02, alt = (LOTE.z1 - LOTE.z0) * Math.sin(.6) + 5.4 * Math.cos(.6); this.s = Math.min(W / larg, H * 1.03 / alt); this.gd = h / (2 * Math.tan(FOV * Math.PI / 360) * this.s); this.gmg = [(m.r - m.l) / 2, (m.b - m.t) / 2]; this.gz = MZ + .6; this.gy = .9; this.gel = .6; this.gaz = Math.round(this.az / TAU) * TAU; if (ja) this.jaVai();
  }
  arrasta(px){ this.gx = clamp(this.gx - px / this.s, -NOS * PASSO + MX - 5, (this.fim - NOS) * PASSO + MX + 5); }
  perto(v = 0){ return clamp(Math.round((this.gx - v / this.s - MX) / PASSO) + NOS, 0, this.fim); } // a casa que ficou mais perto do meio
  acerta(px, py){ const c = this.cam, o = new Vector3().setFromMatrixPosition(c.matrixWorld), d = new Vector3(px / this.w * 2 - 1, 1 - py / this.h * 2, .5).unproject(c).sub(o); if (d.y > -1e-4) return -1; const k = (1 - o.y) / d.y, x = o.x + d.x * k, z = o.z + d.z * k, n = Math.round((x - MX) / PASSO) + NOS; return n < 0 || n > this.fim || z < LOTE.z0 - 5 || z > LOTE.z1 + .6 ? -1 : n; }
  placa(n){ const c = this.casas[n], p = this.v3.set((n - NOS) * PASSO + MX, c.topo + c.y + .5, MZ - .6).project(this.cam); return [(p.x + 1) / 2 * this.w, (1 - p.y) / 2 * this.h]; }

  // ---- cada quadro. Devolve true enquanto alguma coisa se mexe
  passo(dt){
    let mexe = false; const t = this.falta(); if (t && !(this.espera > 0)){ this.constroi(t); mexe = true; } this.espera = Math.max(0, (this.espera || 0) - dt); if (t) mexe = true;
    const de = [this.x, this.z, this.y, this.az, this.el, this.d, this.mg[0], this.mg[1]], v = 6.5; this.x = perseguir(this.x, this.gx, this.puxa ? 30 : v, dt); for (const [a, b] of [["z", "gz"], ["y", "gy"], ["az", "gaz"], ["el", "gel"], ["d", "gd"]]) this[a] = perseguir(this[a], this[b], v, dt); this.mg[0] = perseguir(this.mg[0], this.gmg[0], v, dt); this.mg[1] = perseguir(this.mg[1], this.gmg[1], v, dt); if ([this.x, this.z, this.y, this.az, this.el, this.d / 9, this.mg[0] / 90, this.mg[1] / 90].some((a, i) => Math.abs(a - de[i] / (i === 5 ? 9 : i > 5 ? 90 : 1)) > .0015)) mexe = true;
    if (this.longe !== this.glonge || this.arruma){ // as outras tábuas chegam deslizando pela mesa, e saem do mesmo jeito
      this.arruma = 0; const a = this.longe; this.longe = Math.abs(a - this.glonge) < .004 ? this.glonge : perseguir(a, this.glonge, this.glonge ? 5.5 : 6.5, dt); const k = this.longe; for (const c of this.casas) c.s.position.x = c.g.position.x = (c.n - NOS) * PASSO + Math.sign(c.n - this.centro) * 30 * k; this.sombra = 2; mexe = true;
    }
    for (const c of this.casas){ // a escolhida fica um degrau acima das outras; as que acabaram de ficar prontas brotam
      const alvo = c.n === this.n && !this.baixa ? .42 : 0; if (Math.abs(c.y - alvo) > .002 || Math.abs(c.vy) > .01){ c.vy += ((alvo - c.y) * 190 - c.vy * 17) * Math.min(dt, .03); c.y += c.vy * Math.min(dt, .03); mexe = true; this.sombra = 2; } else { c.y = alvo; c.vy = 0; } c.g.position.y = c.y; if (c.nasce < 1){ c.nasce = Math.min(1, c.nasce + dt * 3.2); mexe = true; this.sombra = 2; } const q = c.nasce, e = q < 1 ? Math.max(.02, 1 + 2.2 * Math.pow(q - 1, 3) + 1.2 * Math.pow(q - 1, 2)) : 1; for (const p of c.pecas) if (!p.isSprite && p !== c.telhado) p.scale.y = e; if (c.telhado){ c.telhado.scale.y = e; c.telhado.position.y = 0; } }
    const f = this.sobre >= 0 && this.sobre !== this.n ? 1 : 0, g = this.brilho || 0; if (f) this.quem = MARCA + this.sobre; this.brilho = perseguir(g, f, 14, dt); if (Math.abs(this.brilho - g) > .003) mexe = true;
    const c = this.cam, ce = Math.cos(this.el); c.aspect = this.w / this.h; c.setViewOffset(this.w, this.h, this.mg[0], this.mg[1], this.w, this.h); c.near = Math.max(1, this.d * .25); c.far = this.d + 160; c.updateProjectionMatrix(); c.position.set(this.x + Math.sin(this.az) * ce * this.d, this.y + Math.sin(this.el) * this.d, this.z + Math.cos(this.az) * ce * this.d); c.lookAt(this.x, this.y, this.z); c.updateMatrixWorld(); return mexe;
  }
  // o mapa de luz e o brilho de escolhido são os mesmos do jogo: trocados só na hora de desenhar e devolvidos em seguida
  desenha(r){
    const { uMapa, uLamp, uSel, uSelF, uDentro } = U, a = [uMapa.value, uLamp.value, uSel.value, uSelF.value], dn = uDentro.value, S = r.shadowMap, au = S.autoUpdate; uMapa.value = uDentro.value = this.escuro; uLamp.value = 0; uSel.value = this.quem == null ? -1 : this.quem; uSelF.value = this.brilho || 0;
    S.autoUpdate = false; if (this.sombra){ this.sombra--; S.needsUpdate = true; } r.info.render.frame++; r.render(this.cena, this.cam); S.autoUpdate = au; [uMapa.value, uLamp.value, uSel.value, uSelF.value] = a; uDentro.value = dn;
  }
}
