// Casinha 3D · a casa de brinquedo: paredes que abaixam sozinhas conforme a câmera, chão, portas, janelas, o terreno e a tábua de compensado embaixo.
// O terreno é montado uma vez; a casa é remontada inteira toda vez que a planta muda (dura uns milésimos).
import { Mesh, Group, MeshBasicMaterial, CircleGeometry, BufferGeometry, BufferAttribute } from "./tres.js?v=30";
import { Molde, cor, mesclar, escuro, claro } from "./formas.js?v=30";
import { material, materialSombraParede, U, GRUPOS } from "./materiais.js?v=30";
import { PAD } from "./padroes.js?v=30";
import { LOTE, PORTAO, PE_DIREITO, ALT_PORTA, ESPESSURA, CHAO_FORA, P, Q, OX, OZ, NI, NJ, NJ1, J2, UP, SOBE, ESC, VISTA, PORAO, NIVEL, ALTURA, acima, andarDe, poeAndar, estilo, faceDe, pisoDe, comodoDe, temPiso, temH, temV, colI, linJ } from "./planta.js?v=30";
import { VAOS } from "./catalogo.js?v=30";
import { alturasDoVao } from "./projeto.js?v=30";
import { desenhaSolo } from "./solos.js?v=30";
import { TAU, clamp, suave, sorteio, perseguir } from "./base.js?v=30";

const E = ESPESSURA / 2, H = PE_DIREITO, COMPENSADO = ["#e9c592", "#c9955f"], BRANCO = "#fff8ec", RODAPE_FORA = "#8c6a78", BAIXA = .26;

// retângulo de canto redondo, com lateral
export function laje(m, x0, z0, x1, z1, r, y0, y1, c, o = {}){
  const pts = [], n = 6; for (const [cx, cz, a0] of [[x1 - r, z1 - r, 0], [x0 + r, z1 - r, 1], [x0 + r, z0 + r, 2], [x1 - r, z0 + r, 3]]) for (let i = 0; i <= n; i++){ const a = (a0 + i / n) * Math.PI / 2; pts.push([cx + Math.cos(a) * r, cz + Math.sin(a) * r, Math.cos(a), Math.sin(a)]); }
  const N = pts.length; if (!o.soLado){ const pos = [(x0 + x1) / 2, y1, (z0 + z1) / 2], nor = [0, 1, 0], idx = []; for (const p of pts){ pos.push(p[0], y1, p[1]); nor.push(0, 1, 0); } for (let i = 0; i < N; i++) idx.push(0, 1 + i, 1 + (i + 1) % N); m.poe(pos, nor, idx, o.topo || c, { camada: o.camada }); }
  if (y1 - y0 > .001){ const pos = [], nor = [], idx = []; for (let i = 0; i <= N; i++){ const p = pts[i % N]; pos.push(p[0], y0, p[1], p[0], y1, p[1]); nor.push(p[2], 0, p[3], p[2], 0, p[3]); } for (let i = 0; i < N; i++){ const a = i * 2; idx.push(a, a + 1, a + 3, a, a + 3, a + 2); } m.poe(pos, nor, idx, c, { ao: 0 }); }
}
// de que lado da parede o vão "mora" (cortina, porta que abre): 1 = sul ou leste, -1 = norte ou oeste. Rua nunca; entre dois cômodos, o menor
export function ladoDe(t, v){ if (t.fA !== t.fB) return t.fA ? 1 : -1; if (t.fA) return -1; const k = P.portas.find(p => p.v === v), m = v.em + v.l / 2, d = .3, a = t.deitada ? [m, t.fixo - d, m, t.fixo + d] : [t.fixo - d, m, t.fixo + d, m], q = (x, z) => { const c = comodoDe(Math.floor((x - OX) / Q + 1e-6), Math.floor((z - OZ) / Q + 1e-6)); return c < 0 ? 1e9 : P.comodos[c].area; }, A = q(a[0], a[1]), B = q(a[2], a[3]); return A < B - .1 ? -1 : 1; }

// o lápis de uma parede: s = ao longo dela, y = altura, d = pra fora. Quem desenha não precisa saber se ela é deitada ou em pé
const lapis = (m, t) => {
  const L3 = t.deitada ? (s, y, d) => [s, y, t.fixo + d] : (s, y, d) => [t.fixo + d, y, s], Nr = t.deitada ? (s, y, d) => [s, y, d] : (s, y, d) => [d, y, s];
  return { L3, base: y => m.marca = t.g + y / 10, quad: (q, n, c, o) => { const pos = [], nor = []; for (const v of q) pos.push(...L3(...v)); for (let i = 0; i < 4; i++) nor.push(...Nr(...n)); m.poe(pos, nor, [0, 1, 2, 0, 2, 3], c, Object.assign({ ao: 0 }, o)); },
    cx: (s0, s1, y0, y1, d0, d1, c, o) => { const w = s1 - s0, dd = d1 - d0, q = L3((s0 + s1) / 2, y0, (d0 + d1) / 2); m.caixa(t.deitada ? w : dd, y1 - y0, t.deitada ? dd : w, q[0], q[1], q[2], c, Object.assign({ r: .012 }, o)); } };
};
// as folhas de uma porta, cada uma desenhada a partir da própria dobradiça: { m, g (vidro), s (onde fica na parede), corre, w }
// de(m, y): o que vem depois começa na altura y e some quando a parede abaixa além disso (sem isso a maçaneta achata em cima da porta)
export function folhas(v, marca){
  const T = VAOS[v.t], h = ALT_PORTA - .03, de = (m, y) => { m.marca = marca + y / 10; }; if (T.vidro){ // duas folhas de vidro que correm pra dentro da parede
    const w = v.l / 2 - .01, c = v.b || BRANCO; return [0, 1].map(l => { const m = new Molde(), g = new Molde(); m.marca = g.marca = marca; for (const [a, b, ya, yb] of [[0, .07, .02, h], [w - .07, w, .02, h], [0, w, .02, .12], [0, w, h - .08, h]]) m.caixa(b - a, yb - ya, .04, (a + b) / 2, ya, 0, c, { r: .008 }); de(m, .9); m.capsula([l ? .035 : w - .035, .92, .04], [l ? .035 : w - .035, 1.16, .04], .012, .012, "#cdd2dc", { nu: 6 }); g.poe([.06, .1, 0, w - .06, .1, 0, w - .06, h - .06, 0, .06, h - .06, 0], [0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1], [0, 1, 2, 0, 2, 3], "#bfe6f5", { ao: 0 }); return { m, g, s: l ? v.em + v.l / 2 + .005 : v.em + .005, corre: l ? 1 : -1, w: v.l / 2 - .1 }; }); }
  if (!T.folha) return []; const m = new Molde(), w = v.l - .03, frente = !!T.frente, c = cor(v.p || (frente ? "#2f8f8a" : "#f6e8d2")), e = escuro(c, frente ? .38 : .18), inv = !!v.inv, X = x => inv ? -x : x; m.marca = marca;
  m.caixa(w, h, .045, X(w / 2), .012, 0, c, { r: .012, camada: PAD.madeira }); for (const d of [-1, 1]){
    if (frente){ de(m, .2); m.caixa(w * .62, .5, .02, X(w / 2), .2, d * .02, e, { r: .012 }); de(m, .82); for (const x of [.33, .67]) m.caixa(w * .26, .62, .02, X(w * x), .82, d * .02, e, { r: .012 }); de(m, 1.6); m.caixa(w * .5, .24, .02, X(w / 2), 1.6, d * .021, "#ffe2a0", { r: .01 }); }
    else for (const [y, a] of [[.18, .7], [1.02, .82]]){ de(m, y); m.caixa(w * .66, a, .016, X(w / 2), y, d * .02, e, { r: .01 }); }
    de(m, .94); m.bola(.035, .035, .035, X(w - .09), .98, d * .06, "#f2b441", { nu: 8, nv: 6 });
  } return [{ m, s: inv ? v.em + v.l - .015 : v.em + .015 }];
}

const vazia = () => { const g = new BufferGeometry(); g.setAttribute("position", new BufferAttribute(new Float32Array(9), 3)); return g; };

export class Casa {
  constructor(){
    this.grupo = new Group(); this.modo = "auto"; this.cortes = U.uCorte.value; this.cortes.fill(H); this.alvo = new Float32Array(GRUPOS).fill(H); this.portas = [];
    this.matParede = material({ parede: true }); this.matVidro = material({ parede: true, vidro: .34, dupla: true }); this.sombra = materialSombraParede(); this.matChao = material();
    // um grupo por folha da planta. baixo = o terreno e o térreo. Visto de cima, o que fica embaixo desce e vai pra debaixo do andar da tela
    this.folhas = NIVEL.map(() => new Group()); this.baixo = this.folhas[0]; this.grupo.add(...this.folhas); poeAndar(this.folhas, 0);
    const malha = (g, mat, o) => { const k = new Mesh(vazia(), mat); k.frustumCulled = false; Object.assign(k, o); g.add(k); return k; };
    this.andares = this.folhas.map((g, n) => { const portas = new Group(); g.add(portas); return { g, portas, paredes: malha(g, this.matParede, { castShadow: true, receiveShadow: true, customDepthMaterial: this.sombra }), vidros: malha(g, this.matVidro, { renderOrder: 2 }), chao: malha(g, this.matChao, { castShadow: NIVEL[n] > 0, receiveShadow: true }) }; });
    this.lajes = [0, 1].map(n => malha(this.folhas[n], this.matChao, { receiveShadow: true, castShadow: true, visible: false })); this.terraFunda = null; this.terras = {}; this.fixo = malha(this.baixo, this.matChao, { receiveShadow: true }); this.poeTerra(""); this.mesaEmbaixo();
  }
  // qual andar aparece. Quem desenha móvel e enfeite segue a mesma regra (poeAndar)
  vista(a){
    const alto = NIVEL[a] > 0; if (alto && !this.temLaje) this.fazLaje(); poeAndar(this.folhas, a); this.lajes.forEach((l, n) => { l.visible = NIVEL[a] > n && l.geometry.index != null; }); if (alto && !this.matAlta){ this.matAlta = material({ parede: true, alta: 1 }); this.vidroAlta = material({ parede: true, vidro: .34, dupla: true, alta: 1 }); this.sombraAlta = materialSombraParede(1); } if (a === PORAO && !this.terraFunda) this.cava();
    this.andares.forEach((A, n) => { const e = n !== PORAO && NIVEL[n] < NIVEL[a], P1 = e ? this.matAlta : this.matParede, V1 = e ? this.vidroAlta : this.matVidro, S1 = e ? this.sombraAlta : this.sombra; for (const m of [A.paredes, A.vidros, ...A.portas.children]){ const v = m === A.vidros || m.renderOrder === 2; m.material = v ? V1 : P1; if (!v) m.customDepthMaterial = S1; } });
  }
  // a terra em volta do porão: só é desenhada na primeira vez que alguém desce
  cava(){
    const m = new Molde(), L = LOTE, z = UP * PORAO, r = sorteio(9); laje(m, L.x0, L.z0 + z, L.x1, L.z1 + z, .7, -.5, -.03, "#5f4536", { topo: "#6f5140" }); laje(m, L.x0 - .22, L.z0 + z - .22, L.x1 + .22, L.z1 + z + .22, .9, -.62, -.5, COMPENSADO[1], { topo: COMPENSADO[0], camada: PAD.madeira });
    for (let i = 0; i < 90; i++){ const x = L.x0 + .6 + r() * (L.x1 - L.x0 - 1.2), q = L.z0 + z + .6 + r() * (L.z1 - L.z0 - 1.2), k = .05 + r() * .11; m.bola(k, k * .5, k * .8, x, -.01 - k * .5, q, ["#8a6a55", "#94867d", "#573f33"][i % 3], { nu: 7, nv: 4 }); }
    const k = this.terraFunda = new Mesh(m.geo(), this.matChao); k.receiveShadow = true; k.frustumCulled = false; this.folhas[PORAO].add(k);
  }
  // o andar de cima em cima do de baixo, na hora de o telhado cair ou levantar
  empilha(on){ if (VISTA.a) return; for (const n of [1, 2]){ const g = this.folhas[n]; g.visible = !!on && P.tem[n]; g.position.set(0, on ? ALTURA[n] : 0, on ? -UP * n : 0); } if (!on) poeAndar(this.folhas, 0); }
  // o terreno de cada lugar é desenhado uma vez só e guardado: o de casa e os das férias
  terra(k){ return this.terras[k] || (this.terras[k] = (() => { const t = new Molde(); this.terreno(t, k); return { geo: t.geo(), n: t.triangulos }; })()); }
  poeTerra(k){ const t = this.terra(k); this.fixo.geometry = t.geo; this.triFixo = t.n; }
  // monta de novo a partir da planta. decora(molde, andar) desenha o que está pendurado nas paredes
  refaz(decora){
    this.poeTerra(P.solo || ""); this.triangulos = this.triFixo; const enche = (malha, k) => { malha.geometry.dispose(); malha.visible = k.i.length > 0; malha.geometry = k.i.length ? k.geo() : vazia(); this.triangulos += k.triangulos; };
    this.andares.forEach((A, n) => { const m = new Molde(), g = new Molde(), c = new Molde(); if (P.tem[n]){ for (const t of P.trechos) if (andarDe(t.deitada ? t.fixo : t.a) === n) this.parede(m, g, t); if (decora) decora(m, n); this.chaos(c, n); } enche(A.paredes, m); enche(A.vidros, g); enche(A.chao, c); A.portas.clear(); });
    this.temLaje = false; if (P.cima || P.escadas.some(e => !e.a)) this.fazLaje();
    const antes = new Map(this.portas.map(p => [p.chave, p.k])); for (const p of this.portas) p.mesh.geometry.dispose(); this.portas = []; for (const p of P.portas) this.porta(p, antes); this.vista(VISTA.a);
  }
  fazLaje(){ this.temLaje = true; this.lajes.forEach((k, n) => { const l = new Molde(); this.tetos(l, n); k.geometry.dispose(); k.geometry = l.i.length ? l.geo() : vazia(); }); }
  // visto de cima, o cômodo de baixo que não tem nada em cima ganha uma laje. No papel, ela fica um tiquinho abaixo do piso de cima
  tetos(m, n){
    const j0 = n * J2, tem = (i, j) => comodoDe(i, j + j0) >= 0 && !pisoDe(i, j + j0 + J2) && !P.furo.has((j + j0 + J2) * NI + i), feito = new Set(); for (let j = 0; j < NJ1; j++) for (let i = 0; i < NI; i++){
      if (!tem(i, j) || feito.has(j * NI + i)) continue; let w = 1, h = 1; while (i + w < NI && tem(i + w, j) && !feito.has(j * NI + i + w)) w++; cresce: while (j + h < NJ1){ for (let a = 0; a < w; a++) if (!tem(i + a, j + h) || feito.has((j + h) * NI + i + a)) break cresce; h++; } for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) feito.add((j + b) * NI + i + a);
      m.caixa(w * Q + .24, .07, h * Q + .24, OX + (i + w / 2) * Q, SOBE - .11, OZ + (j + h / 2) * Q + n * UP, "#d8d0cc", { r: 0, ao: 0, camada: PAD.cimento });
    }
  }
  // a gradinha em volta do vão da escada, aberta só do lado em que se chega
  grades(m, andar){
    for (const e of P.escadas){ if (e.b !== andar) continue; const [x0, z0, x1, z1] = e.r, f = .06, mu = (x, z, dt) => dt ? temH(colI(x), linJ(z + .01)) : temV(colI(x + .01), linJ(z)); for (const [a, b, dt, nx, nz] of [[[x0, z0], [x1, z0], 1, 0, -1], [[x0, z1], [x1, z1], 1, 0, 1], [[x0, z0], [x0, z1], 0, -1, 0], [[x1, z0], [x1, z1], 0, 1, 0]]){
      if (nx === -e.dx && nz === -e.dz) continue; if (mu((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, dt)) continue; const L = dt ? x1 - x0 : z1 - z0, cx = (a[0] + b[0]) / 2 + nx * f, cz = (a[1] + b[1]) / 2 + nz * f;
      m.caixa(dt ? L + .14 : .06, .05, dt ? .06 : L + .14, cx, .9, cz, "#8f5f41", { r: .014, camada: PAD.madeira }); const n = Math.round(L / .2); for (let i = 0; i <= n; i++){ const s = (i / n - .5) * L, q = i === 0 || i === n; m.caixa(q ? .06 : .028, .9, q ? .06 : .028, cx + (dt ? s : 0), 0, cz + (dt ? 0 : s), BRANCO, { r: .008 }); } } }
  }
  parede(m, g, t){
    const { a, b } = t, k = lapis(m, t), { quad, base, cx } = k; base(0); const fora = d => d < 0 ? t.fA : t.fB;
    const faixa = (e, u, w, ya, yb, D, n) => { const f = []; if (e.b && ya < e.b.h){ f.push([ya, Math.min(e.b.h, yb), e.b]); if (yb > e.b.h) f.push([e.b.h, yb, e]); } else f.push([ya, yb, e]); for (const [s, h, k] of f) quad([[u, s, D], [w, s, D], [w, h, D], [u, h, D]], n, k.c, { camada: PAD[k.p] || 0 }); };
    // onde a pintura muda: vãos e emendas de estilo dos dois lados
    const cortes = new Set([a, b]), o0 = t.deitada ? OX : OZ; for (const v of t.vaos){ cortes.add(v.em); cortes.add(v.em + v.l); } for (let k = t.k0 + 1; k < t.k1; k++){ const s = o0 + k * Q; if (faceDe(t, s - .1, 0) !== faceDe(t, s + .1, 0) || faceDe(t, s - .1, 1) !== faceDe(t, s + .1, 1)) cortes.add(s); }
    const L = [...cortes].sort((x, y) => x - y);
    for (let i = 0; i < L.length - 1; i++){
      const u = L[i], w = L[i + 1], meio = (u + w) / 2, v = t.vaos.find(v => meio > v.em && meio < v.em + v.l), [y0, y1] = v ? alturasDoVao(v) : [0, 0], partes = !v ? [[0, H]] : y0 <= 0 ? [[y1, H]] : [[0, y0], [y1, H]]; if (w - u < 1e-4) continue;
      for (const [ya, yb] of partes){
        base(ya); for (const d of [-1, 1]) faixa(estilo(faceDe(t, meio, d < 0 ? 0 : 1)), u, w, ya, yb, d * E, [0, 0, d]);
        quad([[u, yb, -E], [w, yb, -E], [w, yb, E], [u, yb, E]], [0, 1, 0], COMPENSADO[0], { camada: PAD.madeira }); // o topo cortado mostra o compensado
        if (ya > 0) quad([[u, ya, -E], [w, ya, -E], [w, ya, E], [u, ya, E]], [0, -1, 0], BRANCO);
      }
      base(0); if (!v || y0 > .1) for (const d of [-1, 1]) if (!fora(d)){ const e = estilo(faceDe(t, meio, d < 0 ? 0 : 1)); cx(u, w, 0, .09, d > 0 ? E : -E - .018, d > 0 ? E + .018 : -E, BRANCO, { r: .008 }); if (e.b && (!v || y0 > e.b.h)){ base(e.b.h - .02); cx(u, w, e.b.h - .02, e.b.h + .025, d > 0 ? E : -E - .022, d > 0 ? E + .022 : -E, BRANCO, { r: .01 }); base(0); } }
    }
    // as pontas: na quina continua a pintura da parede vizinha; no resto aparece o compensado
    for (const [p, s, n, l] of [[t.p0, a, -1, 0], [t.p1, b, 1, 1]]){
      if (p.vira){ const e = estilo(p.vira[l]), f = e.b ? [[0, e.b.h, e.b], [e.b.h, H, e]] : [[0, H, e]]; for (const [ya, yb, k] of f) quad([[s, ya, -E], [s, yb, -E], [s, yb, E], [s, ya, E]], [n, 0, 0], k.c, { camada: PAD[k.p] || 0 }); }
      else quad([[s, 0, -E], [s, H, -E], [s, H, E], [s, 0, E]], [n, 0, 0], p.livre ? BRANCO : COMPENSADO[0], { camada: p.livre ? 0 : PAD.madeira });
      if (p.quina && t.deitada) for (const d of [-1, 1]) if (fora(d) && (d > 0) !== (p.quina > 0)) cx(s - .06 + n * .02, s + .06 + n * .02, 0, H, d * E - .035, d * E + .035, BRANCO, { r: .02 }); // cantoneiras
    }
    this.vaos(m, g, t, k);
  }
  vaos(m, g, t, { L3, cx, quad, base }){
    const f = .02, L = .075;
    for (const v of t.vaos){
      const T = VAOS[v.t], u = v.em, w = v.em + v.l, [y0, y1] = alturasDoVao(v), c = v.b || BRANCO, D = E + f;
      base(y0); quad([[u, y0, -E], [u, y1, -E], [u, y1, E], [u, y0, E]], [1, 0, 0], c); quad([[w, y0, -E], [w, y1, -E], [w, y1, E], [w, y0, E]], [-1, 0, 0], c);
      cx(u - L, u + .012, y0, y1 + L, -D, D, c); cx(w - .012, w + L, y0, y1 + L, -D, D, c); base(y1); cx(u - L, w + L, y1 - .012, y1 + L, -D - .012, D + .012, c);
      if (v.t === "passagem"){ for (const [s, n] of [[u, 1], [w, -1]]) for (let i = 0; i < 3; i++) cx(Math.min(s, s + n * .05 * (3 - i)), Math.max(s, s + n * .05 * (3 - i)), y1 - .05 * (i + 1) - .012, y1 - .05 * i, -D, D, c, { r: .01 }); } // cantinho em degrau: meio arco
      if (!T.porta){
        base(y0); cx(u - L - .03, w + L + .03, y0 - .06, y0 + .015, -D - .045, D + .045, c); // peitoril
        const n = Math.max(1, Math.round(v.l / .75)); for (let i = 1; i < n; i++){ const s = u + v.l * i / n; cx(s - .025, s + .025, y0, y1, -.03, .03, c); } const nh = Math.max(2, Math.round((y1 - y0) / .62)); if (y1 - y0 > .4) for (let i = 1; i < nh; i++){ const h = y0 + (y1 - y0) * i / nh; cx(u, w, h - .02, h + .02, -.025, .025, c); }
        g.marca = t.g + y0 / 10; const pos = [], nn = t.deitada ? [0, 0, 1] : [1, 0, 0]; for (const a of [[u, y0, 0], [w, y0, 0], [w, y1, 0], [u, y1, 0]]) pos.push(...L3(...a)); g.poe(pos, [...nn, ...nn, ...nn, ...nn], [0, 1, 2, 0, 2, 3], "#bfe6f5", { ao: 0 });
      }
      if (!v.c || (T.porta && !T.vidro)) continue; // cortina de pano do lado de dentro, aberta nas pontas
      const d = ladoDe(t, v), yb = Math.max(.1, y0 - .22), dobra = v.l > 1.5 ? 4 : 3; base(Math.max(0, y0 - .25)); for (const [s, n] of [[u - .06, -1], [w + .06, 1]]) for (let i = 0; i < dobra; i++){ const ss = s + n * (1 - i) * .085, q = L3(ss, yb, d * (E + .07)); m.capsula(q, [q[0], y1 + .08, q[2]], .05, .034, v.c, { nu: 7, camada: PAD.tecido }); }
      base(y1 + .05); m.capsula(L3(u - .24, y1 + .13, d * (E + .07)), L3(w + .24, y1 + .13, d * (E + .07)), .016, .016, "#c9955f", { nu: 6 });
    }
  }
  // chão dos cômodos (juntando os quadradinhos iguais), soleiras, degraus e o alicerce em volta
  chaos(m, andar = 0){
    const F = andar ? -.1 : CHAO_FORA, ja = andar * J2, jb = ja + NJ1, feito = new Uint8Array(NI * NJ), px = i => OX + i * Q, pz = j => OZ + j * Q, piso = (i, j) => P.furo.has(j * NI + i) ? null : pisoDe(i, j);
    for (let j = ja; j < jb; j++) for (let i = 0; i < NI; i++){
      const s = piso(i, j); if (!s || feito[j * NI + i]) continue; let w = 1, h = 1; while (i + w < NI && piso(i + w, j) === s && !feito[j * NI + i + w]) w++; cresce: while (j + h < jb){ for (let a = 0; a < w; a++) if (piso(i + a, j + h) !== s || feito[(j + h) * NI + i + a]) break cresce; h++; }
      for (let b = 0; b < h; b++) for (let a = 0; a < w; a++) feito[(j + b) * NI + i + a] = 1; const e = estilo(s); m.placa(w * Q, h * Q, px(i) + w * Q / 2, 0, pz(j) + h * Q / 2, e.c, { ao: 0, camada: PAD[e.p] || 0 });
    }
    for (const p of P.portas){ if (andarDe(p.z) !== andar) continue; const dt = p.t.deitada; m.caixa(dt ? p.v.l : ESPESSURA + .02, .02, dt ? ESPESSURA + .02 : p.v.l, p.x, -.006, p.z, "#b77f4e", { r: .006 }); // soleira: a emenda dos dois pisos ganha uma ripa
      for (const [q, d] of [[p.a, -1], [p.b, 1]]) if (!andar && q < 0 && !temPiso(p.x + p.nx * d * .3, p.z + p.nz * d * .3)){ const w = p.v.l + .5; m.caixa(dt ? w : .62, .06, dt ? .62 : w, p.x + p.nx * d * .36, F, p.z + p.nz * d * .36, "#d9cfc4", { r: .02, camada: PAD.cimento }); } }
    // alicerce de tijolo embaixo da parede; onde o piso acaba sem parede (varanda), um saiote da cor do piso
    const borda = (deitada, n0, n, l0, linhas, parede, piso) => { for (let l = l0; l <= linhas; l++){ let r = null; for (let k = n0; k <= n; k++){ const A = k < n && piso(k, l - 1), B = k < n && piso(k, l), e = k < n && !!A !== !!B, d = A ? 1 : -1, w = e && parede(k, l), c = e ? w ? "" : (A || B) : null; if (r && (!e || r.d !== d || r.c !== c)){ this.saia(m, deitada, l, r.k, k, r.d, r.c, F); r = null; } if (e && !r) r = { k, d, c }; } } };
    borda(true, 0, NI, ja, jb, temH, piso); borda(false, ja, jb, 0, NI, (k, l) => temV(l, k), (k, l) => piso(l, k)); this.grades(m, andar); if (andar) return;
    // a escada do porão, vista do térreo: um buraco escuro com os primeiros degraus. O chão do terreno esconde o resto
    for (const e of P.escadas) if (!e.b){ const [x0, z0, x1, z1] = e.r, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, C = Math.max(x1 - x0, z1 - z0), l = Math.min(x1 - x0, z1 - z0), n = 9; m.placa(x1 - x0, z1 - z0, cx, F + .006, cz, "#1d1526", { ao: 0 }); for (let i = 0; i < n - 2; i++){ const s = -C / 2 + (i + .5) * C / n; m.placa(e.dx ? C / n - .05 : l - .1, e.dx ? l - .1 : C / n - .05, cx + e.dx * s, F + .009, cz + e.dz * s, escuro("#b77f4e", .12 + i * .13), { ao: 0 }); } }
    // florzinhas soltas na grama, só onde ainda tem grama
    const rnd = sorteio(5), mov = P.moveis.filter(v => !temPiso(v.x, v.z)); for (let i = 0; i < 46; i++){ const x = LOTE.x0 + .5 + rnd() * 19, z = -2 + rnd() * 13.4; if (P.solo || z > 11.2 || [[0, 0], [.5, 0], [-.5, 0], [0, .5], [0, -.5]].some(([a, b]) => temPiso(x + a, z + b)) || mov.some(v => Math.hypot(v.x - x, v.z - z) < .75)) continue; const c = ["#fff6ea", "#ffd65c", "#f59bb0", "#c7b2e8"][i % 4]; m.bola(.035, .02, .035, x, F + .05, z, c, { nu: 6, nv: 3 }); m.bola(.045, .03, .045, x + .02, F + .012, z, "#5f9a4c", { nu: 6, nv: 3 }); }
  }
  saia(m, deitada, l, a, b, d, c, F){
    const s0 = (deitada ? OX : OZ) + a * Q, s1 = (deitada ? OX : OZ) + b * Q, f = (deitada ? OZ : OX) + l * Q, muro = !c, e = estilo(c || "tijolo" + RODAPE_FORA), pt = muro ? E + .04 : 0, L = s1 - s0 + (deitada ? pt * 2 : pt * 2 - .001), o = f + d * (muro ? E + .02 : -.02); // o tijolo passa por fora da parede e fecha a quina
    m.caixa(deitada ? L : .04, muro ? .1 : -F - .002, deitada ? .04 : L, deitada ? (s0 + s1) / 2 : o, F, deitada ? o : (s0 + s1) / 2, muro ? RODAPE_FORA : escuro(e.c, .18), { r: 0, camada: muro ? PAD.tijolo : PAD.madeira });
  }
  terreno(m, solo){
    const F = CHAO_FORA; if (solo){ desenhaSolo(solo, m, laje); return this.tabua(m); } laje(m, LOTE.x0, LOTE.z0, LOTE.x1, LOTE.z1, .7, F - .1, F, "#7a5a44", { topo: "#79b560", camada: PAD.grama });
    // calçada e rua
    m.camada = PAD.cimento; m.caixa(LOTE.x1 - LOTE.x0 - .5, .05, 1.05, (LOTE.x0 + LOTE.x1) / 2, F - .012, 12.38, "#cfc8c4", { r: .015 });
    m.placa(LOTE.x1 - LOTE.x0 - 1.0, 1.4, (LOTE.x0 + LOTE.x1) / 2, F + .004, 13.62, "#6b6478", {}); m.camada = 0;
    for (let i = 0; i < 9; i++) m.placa(.9, .06, LOTE.x0 + 1.9 + i * 2.05, F + .008, 14.16, "#f7e9c4", {});
    for (let i = 1; i < 14; i++) m.placa(.02, 1.0, LOTE.x0 + .25 + i * 1.45, F + .0395, 12.38, "#aaa19f", {});
    // cerquinha branca com portão aberto
    const cerca = (x0, x1) => { m.caixa(x1 - x0, .05, .025, (x0 + x1) / 2, F + .2, PORTAO.z, BRANCO, { r: .008 }); m.caixa(x1 - x0, .05, .025, (x0 + x1) / 2, F + .44, PORTAO.z, BRANCO, { r: .008 }); const n = Math.round((x1 - x0) / .19); for (let i = 0; i <= n; i++) m.caixa(.085, .62, .03, x0 + (x1 - x0) * i / n, F, PORTAO.z + .025, BRANCO, { r: .02 }); };
    cerca(LOTE.x0 + .4, PORTAO.x0); cerca(PORTAO.x1, LOTE.x1 - .4); for (const x of [PORTAO.x0, PORTAO.x1]){ m.caixa(.13, .8, .13, x, F, PORTAO.z, BRANCO, { r: .03 }); m.bola(.075, .075, .075, x, F + .85, PORTAO.z, "#ef7f6d", { nu: 10, nv: 6 }); }
    this.tabua(m);
  }
  tabua(m){ // embaixo de tudo: camadas de compensado
    const n = 5, y0 = -.62, y1 = CHAO_FORA - .1; for (let i = 0; i < n; i++) laje(m, LOTE.x0 - .22, LOTE.z0 - .22, LOTE.x1 + .22, LOTE.z1 + .22, .9, y0 + (y1 - y0) * i / n, y0 + (y1 - y0) * (i + 1) / n, COMPENSADO[(i + 1) % 2], { soLado: i < n - 1, topo: COMPENSADO[0], camada: PAD.madeira });
  }
  porta(p, antes){
    const { v, t } = p, L = folhas(v, t.g); if (!L.length) return; const chave = [v.t, t.deitada ? 1 : 0, t.fixo, v.em].join(), rua = p.a < 0 || p.b < 0, girar = t.deitada ? 0 : -Math.PI / 2;
    const faz = (m, s, vidro, o) => { const me = new Mesh(m.geo(), vidro ? this.matVidro : this.matParede); if (vidro) me.renderOrder = 2; else { me.customDepthMaterial = this.sombra; me.castShadow = me.receiveShadow = true; } me.frustumCulled = false; me.position.set(t.deitada ? s : t.fixo, 0, t.deitada ? t.fixo : s); me.rotation.y = girar; this.andares[andarDe(p.z)].portas.add(me); this.portas.push(Object.assign({ mesh: me, ry0: girar, s, deitada: t.deitada, x: p.x, z: p.z, a: p.a, b: p.b, v, chave, k: antes.has(chave) ? antes.get(chave) : 0 }, o)); };
    // abre pro cômodo menor, nunca pra rua. A de dentro vive aberta; a que dá pra rua abre quando chega alguém
    const lado = ladoDe(t, v), sinal = (t.deitada ? -lado : lado) * (v.inv ? -1 : 1); for (const f of L){ const o = f.corre ? { corre: f.corre, w: f.w } : { abre: sinal * (rua ? 1.45 : 1.5), rua, k: antes.has(chave) ? antes.get(chave) : rua ? 0 : 1 }; faz(f.m, f.s, 0, o); if (f.g) faz(f.g, f.s, 1, o); }
  }
  // uma porta ou janela solta, com o meio no zero: vai na mão de quem constrói e na foto da vitrine. lado = pra que lado fica a cortina
  avulso(v, marca, lado = 1){
    if (!this.matSolto){ this.matSolto = material(); Object.assign(this.matSolto, { polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 }); this.matSoltoV = material({ vidro: .4, dupla: true }); } const q = Object.assign({}, v, { em: -v.l / 2, d: 1, f: 0 }), t = { deitada: true, fixo: 0, g: marca, vaos: [q], fA: lado > 0, fB: lado < 0 }, m = new Molde(), g = new Molde(), G = new Group(), poe = (k, vidro, x) => { if (!k || !k.i.length) return; const me = new Mesh(k.geo(), vidro ? this.matSoltoV : this.matSolto); me.frustumCulled = false; me.position.x = x; if (vidro) me.renderOrder = 2; else me.castShadow = true; G.add(me); };
    this.vaos(m, g, t, lapis(m, t)); poe(m, 0, 0); poe(g, 1, 0); for (const f of folhas(q, marca)){ poe(f.m, 0, f.s); poe(f.g, 1, f.s); } return G;
  }
  // a mesa em volta da maquete: um fundo sem fim, com a sombra da tábua
  mesaEmbaixo(){
    const g = new CircleGeometry(70, 64, 0, TAU), N = 72, R = 40, pos = [], c = [], idx = [];
    const cx = (LOTE.x0 + LOTE.x1) / 2, cz = (LOTE.z0 + LOTE.z1) / 2, hx = (LOTE.x1 - LOTE.x0) / 2 + .1, hz = (LOTE.z1 - LOTE.z0) / 2 + .1;
    for (let j = 0; j <= 26; j++) for (let i = 0; i <= N; i++){ const a = i / N * TAU, u = j / 26, r = u * u * R + u * 9, x = Math.cos(a) * r, z = Math.sin(a) * r, dx = Math.max(Math.abs(x + .5) - hx, 0), dz = Math.max(Math.abs(z - .3) - hz, 0), d = Math.hypot(dx, dz), k = .66 + .34 * suave(0, 4.2, d); pos.push(cx + x, -.64, cz + z); c.push(k, k * (k * .06 + .94), k); }
    for (let j = 0; j < 26; j++) for (let i = 0; i < N; i++){ const a = j * (N + 1) + i, b = a + N + 1; idx.push(a, a + 1, b + 1, a, b + 1, b); }
    g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3)); g.setAttribute("color", new BufferAttribute(new Float32Array(c), 3)); g.deleteAttribute("normal"); g.deleteAttribute("uv"); g.setIndex(idx);
    this.fundo = new Mesh(g, new MeshBasicMaterial({ vertexColors: true })); this.fundo.frustumCulled = false; this.fundo.renderOrder = -1; this.baixo.add(this.fundo);
  }
  // az = de onde a câmera olha (0 = da rua, PI/2 = do leste). Grupo de parede: deitada (0) ou em pé (4), +1 se o norte/oeste é rua, +2 se o sul/leste é rua
  atualiza(az, dt, gente){
    const dx = Math.sin(az), dz = Math.cos(az);
    for (let k = 0; k < GRUPOS; k++){
      const lado = k < 4 ? dz : dx, f0 = !!(k & 1), f1 = !!(k & 2), atras = lado > 0 ? !f0 : !f1; // tem cômodo atrás dela, visto daqui?
      const a = this.modo === "inteiras" ? H : this.modo === "baixas" ? BAIXA : atras && (Math.abs(lado) > .13 || !(f0 || f1)) ? BAIXA : H;
      this.alvo[k] = a; const c = Math.min(this.cortes[k], H); this.cortes[k] = dt ? perseguir(c, a, 9, dt) : a; if (Math.abs(this.cortes[k] - a) < .002) this.cortes[k] = a;
    }
    for (const p of this.portas){
      let perto = false; if (p.rua || p.corre) for (const g of gente){ const u = p.deitada ? g.x - p.x : g.z - p.z, w = p.deitada ? g.z - p.z : g.x - p.x; if (Math.abs(u) < p.v.l / 2 + .25 && Math.abs(w) < 1.15){ perto = true; break; } }
      const a = p.rua || p.corre ? perto ? 1 : 0 : p.fechada ? 0 : 1; p.k = perseguir(p.k, a, 7, dt || 1);
      if (p.corre){ const s = p.s + p.corre * p.k * p.w; if (p.deitada) p.mesh.position.x = s; else p.mesh.position.z = s; } else p.mesh.rotation.y = p.ry0 + p.k * p.abre;
    }
  }
}
