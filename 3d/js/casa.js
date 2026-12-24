// Casinha 3D · a casa de brinquedo: paredes que abaixam sozinhas conforme a câmera, chão, portas, janelas, quintal e a tábua de compensado embaixo.
import { Mesh, Group, MeshBasicMaterial, CircleGeometry, BufferAttribute, Color } from "./tres.js?v=1";
import { Molde, cor, mesclar, escuro, claro } from "./formas.js?v=1";
import { material, materialSombraParede, U, MAX_TRECHOS } from "./materiais.js?v=1";
import { PAD } from "./padroes.js?v=1";
import { LOTE, COMODOS, PAREDES, PORTAO, PE_DIREITO, ESPESSURA, CHAO_FORA, comodoEm } from "./planta.js?v=1";
import { TAU, clamp, suave, sorteio, perseguir, girarPara } from "./base.js?v=1";

const E = ESPESSURA / 2, H = PE_DIREITO, ALT_PORTA = 2.05, JAN = [.88, 2.05];
const COMPENSADO = ["#e9c592", "#c9955f"], BRANCO = "#fff8ec", FACHADA = "#ef8a76", RODAPE_FORA = "#8c6a78";

// retângulo de canto redondo, com lateral
export function laje(m, x0, z0, x1, z1, r, y0, y1, c, o = {}){
  const pts = [], n = 6; for (const [cx, cz, a0] of [[x1 - r, z1 - r, 0], [x0 + r, z1 - r, 1], [x0 + r, z0 + r, 2], [x1 - r, z0 + r, 3]]) for (let i = 0; i <= n; i++){ const a = (a0 + i / n) * Math.PI / 2; pts.push([cx + Math.cos(a) * r, cz + Math.sin(a) * r, Math.cos(a), Math.sin(a)]); }
  const N = pts.length; if (!o.soLado){ const pos = [(x0 + x1) / 2, y1, (z0 + z1) / 2], nor = [0, 1, 0], idx = []; for (const p of pts){ pos.push(p[0], y1, p[1]); nor.push(0, 1, 0); } for (let i = 0; i < N; i++) idx.push(0, 1 + i, 1 + (i + 1) % N); m.poe(pos, nor, idx, o.topo || c, { camada: o.camada }); }
  if (y1 - y0 > .001){ const pos = [], nor = [], idx = []; for (let i = 0; i <= N; i++){ const p = pts[i % N]; pos.push(p[0], y0, p[1], p[0], y1, p[1]); nor.push(p[2], 0, p[3], p[2], 0, p[3]); } for (let i = 0; i < N; i++){ const a = i * 2; idx.push(a, a + 1, a + 3, a, a + 3, a + 2); } m.poe(pos, nor, idx, c, { ao: 0 }); }
}

function trecho(p){
  const deitada = p.de[1] === p.ate[1], s0 = deitada ? p.de[0] : p.de[1], s1 = deitada ? p.ate[0] : p.ate[1], fixo = deitada ? p.de[1] : p.de[0]; return { deitada, s0, s1, fixo };
}
// quanto cada ponta passa ou recua pra encaixar na vizinha sem buraco nem parede dentro de parede
function ponta(k, s){
  const a = trecho(PAREDES[k]); let perp = 0, meio = false;
  for (let i = 0; i < PAREDES.length; i++){
    if (i === k) continue; const b = trecho(PAREDES[i]);
    if (b.deitada === a.deitada){ if (b.fixo === a.fixo && (b.s0 === s || b.s1 === s)) return 0; }
    else if (b.fixo === s && a.fixo >= b.s0 && a.fixo <= b.s1){ perp++; if (a.fixo > b.s0 && a.fixo < b.s1) meio = true; }
  }
  return !perp ? 0 : meio || perp > 1 ? -E : a.deitada ? E : -E;
}

export class Casa {
  constructor(decora){
    this.grupo = new Group(); this.modo = "auto"; this.trechos = PAREDES.map(trecho); this.cortes = U.uCorte.value; this.cortes.fill(9); this.alvo = new Float32Array(MAX_TRECHOS).fill(H);
    this.fora = this.trechos.map(t => { const m = (t.s0 + t.s1) / 2, q = d => t.deitada ? comodoEm(m, t.fixo + d) : comodoEm(t.fixo + d, m); return [!q(-.3), !q(.3)]; }); // [lado -, lado +] é rua?
    const mp = this.matParede = material({ parede: true }), mv = material({ parede: true, vidro: .34, dupla: true });
    const m = new Molde(), g = new Molde(); PAREDES.forEach((p, k) => this.parede(m, g, p, k)); if (decora) decora(m, (k, base) => { m.marca = k + base / 10; });
    this.paredes = new Mesh(m.geo(), mp); this.paredes.castShadow = this.paredes.receiveShadow = true; this.paredes.customDepthMaterial = this.sombra = materialSombraParede(); this.paredes.frustumCulled = false;
    this.vidros = new Mesh(g.geo(), mv); this.vidros.frustumCulled = false; this.vidros.renderOrder = 2;
    const c = new Molde(); this.chaos(c); this.chao = new Mesh(c.geo(), material()); this.chao.receiveShadow = true; this.chao.castShadow = false;
    this.grupo.add(this.paredes, this.vidros, this.chao); this.portas = []; PAREDES.forEach((p, k) => p.vaos.forEach(v => { if (v.t === "porta") this.porta(p, k, v); }));
    this.mesaEmbaixo(); this.triangulos = m.triangulos + g.triangulos + c.triangulos;
  }
  parede(m, g, p, k){
    const t = this.trechos[k], a = t.s0 - ponta(k, t.s0), b = t.s1 + ponta(k, t.s1), P = t.deitada ? (s, y, d) => [s, y, t.fixo + d] : (s, y, d) => [t.fixo + d, y, s];
    const Nr = t.deitada ? (s, y, d) => [s, y, d] : (s, y, d) => [d, y, s], sala = (s, d) => t.deitada ? comodoEm(s, t.fixo + d) : comodoEm(t.fixo + d, s);
    const quad = (q, n, c, o) => { const pos = [], nor = []; for (const v of q) pos.push(...P(...v)); for (let i = 0; i < 4; i++) nor.push(...Nr(...n)); m.poe(pos, nor, [0, 1, 2, 0, 2, 3], c, Object.assign({ ao: 0 }, o)); };
    const base = y => m.marca = k + y / 10; base(0);
    const cx = (s0, s1, y0, y1, d0, d1, c, o) => { const w = s1 - s0, dd = d1 - d0, q = P((s0 + s1) / 2, y0, (d0 + d1) / 2); m.caixa(t.deitada ? w : dd, y1 - y0, t.deitada ? dd : w, q[0], q[1], q[2], c, Object.assign({ r: .012 }, o)); };
    // onde a pintura muda: vãos e divisas de cômodo dos dois lados
    const cortes = new Set([a, b]); for (const v of p.vaos){ cortes.add(v.em); cortes.add(v.em + v.l); } for (const c of COMODOS) for (const s of t.deitada ? [c.r[0], c.r[2]] : [c.r[1], c.r[3]]) if (s > a + .1 && s < b - .1) cortes.add(s);
    const L = [...cortes].sort((x, y) => x - y);
    for (let i = 0; i < L.length - 1; i++){
      const u = L[i], w = L[i + 1], meio = (u + w) / 2, v = p.vaos.find(v => meio > v.em && meio < v.em + v.l), y0 = v && (v.y0 || JAN[0]), y1 = v && (v.y1 || JAN[1]);
      const partes = !v ? [[0, H]] : v.t === "porta" ? [[ALT_PORTA, H]] : [[0, y0], [y1, H]];
      for (const [ya, yb] of partes){
        base(ya);
        for (const d of [-1, 1]){
          const c = sala(meio, d * (E + .05)), n = [0, 0, d], D = d * E;
          if (!c){ // fachada: pedra embaixo, ripas pintadas em cima
            const f = ya < .3 ? [[ya, .3, RODAPE_FORA, PAD.tijolo], [.3, yb, FACHADA, PAD.ripa]] : [[ya, yb, FACHADA, PAD.ripa]];
            for (const [s, e, cc, k] of f) quad([[u, s, D], [w, s, D], [w, e, D], [u, e, D]], n, cc, { camada: k });
          } else {
            const [pc, pk] = Array.isArray(c.parede) ? c.parede : [c.parede, "liso"], f = [], hb = c.barra ? c.barra[2] : 0;
            if (hb && ya < hb){ f.push([ya, Math.min(hb, yb), c.barra[0], PAD[c.barra[1]]]); if (yb > hb) f.push([hb, yb, pc, PAD[pk]]); } else f.push([ya, yb, pc, PAD[pk]]);
            for (const [s, e, cc, k] of f) quad([[u, s, D], [w, s, D], [w, e, D], [u, e, D]], n, cc, { camada: k });
          }
        }
        quad([[u, yb, -E], [w, yb, -E], [w, yb, E], [u, yb, E]], [0, 1, 0], COMPENSADO[0], { camada: PAD.madeira }); // o topo cortado mostra o compensado
        if (ya > 0) quad([[u, ya, -E], [w, ya, -E], [w, ya, E], [u, ya, E]], [0, -1, 0], BRANCO);
      }
      base(0);
      if (!v || v.t === "janela") for (const d of [-1, 1]){ const c = sala(meio, d * (E + .05)); if (c) cx(u, w, 0, .09, d > 0 ? E : -E - .018, d > 0 ? E + .018 : -E, BRANCO, { r: .008 }); if (c && c.barra) { base(c.barra[2] - .02); if (!v || y0 > c.barra[2]) cx(u, w, c.barra[2] - .02, c.barra[2] + .025, d > 0 ? E : -E - .022, d > 0 ? E + .022 : -E, BRANCO, { r: .01 }); base(0); } }
    }
    quad([[a, 0, -E], [a, H, -E], [a, H, E], [a, 0, E]], [-1, 0, 0], FACHADA, { camada: PAD.ripa }); quad([[b, 0, -E], [b, H, -E], [b, H, E], [b, 0, E]], [1, 0, 0], FACHADA, { camada: PAD.ripa });
    if (!t.deitada && this.fora[k].some(f => f)) return this.vaos(m, g, p, k, P, cx, quad, base, t, sala);
    if (t.deitada && this.fora[k].some(f => f)) for (const [s, d] of [[a, -1], [b, 1]]) for (const l of [-1, 1]) if (this.fora[k][l < 0 ? 0 : 1]) cx(s - .06 + d * .02, s + .06 + d * .02, 0, H, l * E - .035, l * E + .035, BRANCO, { r: .02 }); // cantoneiras
    this.vaos(m, g, p, k, P, cx, quad, base, t, sala);
  }
  vaos(m, g, p, k, P, cx, quad, base, t, sala){
    const f = .02, L = .075;
    for (const v of p.vaos){
      const u = v.em, w = v.em + v.l, porta = v.t === "porta", y0 = porta ? 0 : v.y0 || JAN[0], y1 = porta ? ALT_PORTA : v.y1 || JAN[1], c = v.frente ? BRANCO : BRANCO, D = E + f;
      base(y0); quad([[u, y0, -E], [u, y1, -E], [u, y1, E], [u, y0, E]], [1, 0, 0], c); quad([[w, y0, -E], [w, y1, -E], [w, y1, E], [w, y0, E]], [-1, 0, 0], c);
      cx(u - L, u + .012, y0, y1 + L, -D, D, c); cx(w - .012, w + L, y0, y1 + L, -D, D, c); base(y1); cx(u - L, w + L, y1 - .012, y1 + L, -D - .012, D + .012, c);
      if (porta) continue;
      base(y0); cx(u - L - .03, w + L + .03, y0 - .06, y0 + .015, -D - .045, D + .045, c); // peitoril
      const n = v.l > 1 ? 2 : 1; for (let i = 0; i <= n; i++){ const s = u + v.l * i / n; if (i && i < n) cx(s - .025, s + .025, y0, y1, -.03, .03, c); } cx(u, w, (y0 + y1) / 2 - .02, (y0 + y1) / 2 + .02, -.025, .025, c);
      g.marca = k + y0 / 10; const q = [[u, y0, 0], [w, y0, 0], [w, y1, 0], [u, y1, 0]], pos = [], nn = t.deitada ? [0, 0, 1] : [1, 0, 0]; for (const a of q) pos.push(...P(...a)); g.poe(pos, [...nn, ...nn, ...nn, ...nn], [0, 1, 2, 0, 2, 3], "#bfe6f5", { ao: 0 });
      // cortina de pano do lado de dentro, aberta nas pontas
      const d = this.fora[k][0] ? 1 : -1, sl = sala((u + w) / 2, d * .3); if (!sl || sl.id === "cozinha" || y1 - y0 < .8) continue; const cc = { sala: "#ef7f6d", quarto: "#8d74c4", quartinho: "#ffcf5c" }[sl.id] || "#fff";
      base(y0 - .25); for (const s of [u - .06, w + .06]) for (let i = 0; i < 3; i++){ const ss = s + (i - 1) * .085, q = P(ss, y0 - .22, d * (E + .07)); m.capsula(q, [q[0], y1 + .08, q[2]], .05, .034, cc, { nu: 7, camada: PAD.tecido }); }
      base(y1 + .05); const A = P(u - .24, y1 + .13, d * (E + .07)), B = P(w + .24, y1 + .13, d * (E + .07)); m.capsula(A, B, .016, .016, "#c9955f", { nu: 6 });
    }
  }
  chaos(m){
    for (const c of COMODOS){ const [x0, z0, x1, z1] = c.r; m.camada = PAD[c.piso[1]]; m.placa(x1 - x0, z1 - z0, (x0 + x1) / 2, 0, (z0 + z1) / 2, c.piso[0], { ao: 0 }); }
    m.camada = 0; const F = CHAO_FORA, rnd = sorteio(5);
    // soleiras das portas: a emenda dos dois pisos ganha uma ripa
    for (const p of PAREDES) for (const v of p.vaos) if (v.t === "porta"){ const t = trecho(p), s = v.em + v.l / 2; m.caixa(t.deitada ? v.l : ESPESSURA + .02, .02, t.deitada ? ESPESSURA + .02 : v.l, t.deitada ? s : t.fixo, -.006, t.deitada ? t.fixo : s, "#b77f4e", { r: .006 }); }
    laje(m, LOTE.x0, LOTE.z0, LOTE.x1, LOTE.z1, .7, F - .1, F, "#7a5a44", { topo: "#79b560", camada: PAD.grama });
    m.camada = PAD.cimento; m.caixa(1.5, .06, .62, 6.5, F, 9.36, "#d9cfc4", { r: .02 }); // degrau da porta
    // caminho de pedras até o portão
    for (let i = 0; i < 9; i++){ const z = 9.95 + i * .235; m.caixa(.62 + rnd() * .22, .035, .19, 6.5 + (rnd() - .5) * .22, F - .008, z, mesclar("#cfc3b6", "#b7a99f", rnd()), { r: .02, ry: (rnd() - .5) * .12 }); }
    for (let i = 0; i < 7; i++){ const a = i / 6; m.cilindro(.2, .2, .04, 14.0 - a * .15, F - .01, 9.7 - i * .62, mesclar("#cfc3b6", "#b7a99f", rnd()), { n: 9, r: .015, az: .8, ry: rnd() * 3 }); }
    // calçada e rua
    m.caixa(LOTE.x1 - LOTE.x0 - .5, .05, 1.05, (LOTE.x0 + LOTE.x1) / 2, F - .012, 12.38, "#cfc8c4", { r: .015 }); m.camada = PAD.cimento;
    m.placa(LOTE.x1 - LOTE.x0 - 1.3, .46, (LOTE.x0 + LOTE.x1) / 2, F + .004, 13.14, "#6b6478", {}); m.camada = 0;
    for (let i = 0; i < 9; i++) m.placa(.9, .06, LOTE.x0 + 1.9 + i * 2.05, F + .008, 13.2, "#f7e9c4", {});
    for (let i = 1; i < 14; i++) m.placa(.02, 1.0, LOTE.x0 + .25 + i * 1.45, F + .0395, 12.38, "#aaa19f", {});
    // alicerce
    m.camada = PAD.tijolo; const a = -E - .04, b = 13 + E + .04, c = 9 + E + .04; for (const [w, d, x, z] of [[b - a, .04, (a + b) / 2, a], [b - a, .04, (a + b) / 2, c], [.04, c - a, a, (a + c) / 2], [.04, c - a, b, (a + c) / 2]]) m.caixa(w, .1, d, x, F, z, RODAPE_FORA, { r: 0 }); m.camada = 0;
    // cerquinha branca com portão aberto
    const cerca = (x0, x1) => { m.caixa(x1 - x0, .05, .025, (x0 + x1) / 2, F + .2, PORTAO.z, BRANCO, { r: .008 }); m.caixa(x1 - x0, .05, .025, (x0 + x1) / 2, F + .44, PORTAO.z, BRANCO, { r: .008 }); const n = Math.round((x1 - x0) / .19); for (let i = 0; i <= n; i++) m.caixa(.085, .62, .03, x0 + (x1 - x0) * i / n, F, PORTAO.z + .025, BRANCO, { r: .02 }); };
    cerca(LOTE.x0 + .4, PORTAO.x0); cerca(PORTAO.x1, LOTE.x1 - .4); for (const x of [PORTAO.x0, PORTAO.x1]){ m.caixa(.13, .8, .13, x, F, PORTAO.z, BRANCO, { r: .03 }); m.bola(.075, .075, .075, x, F + .85, PORTAO.z, "#ef7f6d", { nu: 10, nv: 6 }); }
    // poste do caminho
    m.cilindro(.09, .06, .12, 5.35, F, 11.32, "#4a3b63"); m.cilindro(.03, .025, 1.75, 5.35, F, 11.32, "#4a3b63"); m.cilindro(.11, .14, .05, 5.35, F + 1.72, 11.32, "#4a3b63"); m.cilindro(.09, .12, .2, 5.35, F + 1.77, 11.32, "#ffe9b8", { ao: 0 }); m.cilindro(.15, .03, .1, 5.35, F + 1.97, 11.32, "#4a3b63");
    // florzinhas soltas na grama
    for (let i = 0; i < 46; i++){ const x = LOTE.x0 + .5 + rnd() * 19, z = LOTE.z0 + .4 + rnd() * 13.4; if (x > -.5 && x < 13.5 && z > -.5 && z < 9.7 || z > 11.2 || Math.abs(x - 6.5) < .7) continue; const c = ["#fff6ea", "#ffd65c", "#f59bb0", "#c7b2e8"][i % 4]; m.bola(.035, .02, .035, x, F + .05, z, c, { nu: 6, nv: 3 }); m.bola(.045, .03, .045, x + .02, F + .012, z, "#5f9a4c", { nu: 6, nv: 3 }); }
    // a tábua: camadas de compensado
    const n = 5, y0 = -.62, y1 = F - .1; for (let i = 0; i < n; i++) laje(m, LOTE.x0 - .22, LOTE.z0 - .22, LOTE.x1 + .22, LOTE.z1 + .22, .9, y0 + (y1 - y0) * i / n, y0 + (y1 - y0) * (i + 1) / n, COMPENSADO[(i + 1) % 2], { soLado: i < n - 1, topo: COMPENSADO[0], camada: PAD.madeira });
  }
  porta(p, k, v){
    const t = this.trechos[k], m = new Molde(), w = v.l - .03, h = ALT_PORTA - .03, c = v.frente ? "#2f8f8a" : "#f6e8d2", e = v.frente ? "#256f6c" : "#e2cfb2"; m.marca = k;
    m.caixa(w, h, .045, w / 2, .012, 0, c, { r: .012, camada: PAD.madeira }); for (const d of [-1, 1]){
      if (v.frente){ m.caixa(w * .62, .5, .02, w / 2, .2, d * .02, e, { r: .012 }); for (const x of [.33, .67]) m.caixa(w * .26, .62, .02, w * x, .82, d * .02, e, { r: .012 }); m.caixa(w * .5, .24, .02, w / 2, 1.6, d * .021, "#ffe2a0", { r: .01 }); }
      else for (const [y, a] of [[.18, .7], [1.02, .82]]) m.caixa(w * .66, a, .016, w / 2, y, d * .02, e, { r: .01 });
      m.bola(.035, .035, .035, w - .09, .98, d * .06, "#f2b441", { nu: 8, nv: 6 });
    }
    const me = new Mesh(m.geo(), this.matParede), s = v.em + .015; me.customDepthMaterial = this.sombra; me.castShadow = me.receiveShadow = true; me.frustumCulled = false;
    me.position.set(t.deitada ? s : t.fixo, 0, t.deitada ? t.fixo : s); const ry0 = t.deitada ? 0 : -Math.PI / 2; me.rotation.y = ry0; this.grupo.add(me);
    // pra que lado abre: as de dentro abrem pra dentro do quarto; a da frente, pra dentro da sala
    const abre = v.frente ? 1.45 : t.deitada ? 1.5 : 1.5; this.portas.push({ mesh: me, ry0, abre, frente: !!v.frente, x: t.deitada ? v.em + v.l / 2 : t.fixo, z: t.deitada ? t.fixo : v.em + v.l / 2, k: v.frente ? 0 : 1, alvo: v.frente ? 0 : 1, trecho: k, comodo: p });
  }
  // a mesa em volta da maquete: um fundo sem fim, com a sombra da tábua
  mesaEmbaixo(){
    const g = new CircleGeometry(70, 64, 0, TAU), N = 72, R = 40, pos = [], c = [], idx = [];
    const cx = (LOTE.x0 + LOTE.x1) / 2, cz = (LOTE.z0 + LOTE.z1) / 2, hx = (LOTE.x1 - LOTE.x0) / 2 + .1, hz = (LOTE.z1 - LOTE.z0) / 2 + .1;
    for (let j = 0; j <= 26; j++) for (let i = 0; i <= N; i++){ const a = i / N * TAU, u = j / 26, r = u * u * R + u * 9, x = Math.cos(a) * r, z = Math.sin(a) * r, dx = Math.max(Math.abs(x + .5) - hx, 0), dz = Math.max(Math.abs(z - .3) - hz, 0), d = Math.hypot(dx, dz), k = .66 + .34 * suave(0, 4.2, d); pos.push(cx + x, -.64, cz + z); c.push(k, k * (k * .06 + .94), k); }
    for (let j = 0; j < 26; j++) for (let i = 0; i < N; i++){ const a = j * (N + 1) + i, b = a + N + 1; idx.push(a, a + 1, b + 1, a, b + 1, b); }
    g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3)); g.setAttribute("color", new BufferAttribute(new Float32Array(c), 3)); g.deleteAttribute("normal"); g.deleteAttribute("uv"); g.setIndex(idx);
    this.fundo = new Mesh(g, new MeshBasicMaterial({ vertexColors: true })); this.fundo.frustumCulled = false; this.fundo.renderOrder = -1; this.grupo.add(this.fundo);
  }
  // az = de onde a câmera olha (0 = da rua, PI/2 = do leste)
  atualiza(az, dt, gente){
    const dx = Math.sin(az), dz = Math.cos(az), baixa = .26;
    this.trechos.forEach((t, k) => {
      const lado = t.deitada ? dz : dx, [f0, f1] = this.fora[k], atras = lado > 0 ? !f0 : !f1; // tem cômodo atrás dela, visto daqui?
      let a = this.modo === "inteiras" ? H : this.modo === "baixas" ? baixa : atras && (Math.abs(lado) > .13 || !(f0 || f1)) ? baixa : H;
      this.alvo[k] = a; const c = Math.min(this.cortes[k], H); this.cortes[k] = dt ? perseguir(c, a, 9, dt) : a; if (Math.abs(this.cortes[k] - a) < .002) this.cortes[k] = a;
    });
    for (const p of this.portas){
      let perto = false; if (p.frente) for (const g of gente) if (Math.abs(g.x - p.x) < .75 && Math.abs(g.z - p.z) < 1.15){ perto = true; break; }
      const a = p.frente ? perto ? 1 : 0 : p.fechada ? 0 : 1; p.k = perseguir(p.k, a, 7, dt || 1); p.mesh.rotation.y = p.ry0 + p.k * p.abre;
    }
  }
}
