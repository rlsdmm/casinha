// Casinha 3D · a luz: sol e céu conforme a hora do jogo, e o mapa de luz visto de cima (abajur que não atravessa parede,
// sombrinha de contato embaixo dos móveis). O mapa é calculado uma vez e só refeito quando uma lâmpada acende ou apaga.
import { DirectionalLight, HemisphereLight, Color, DataTexture, RGBAFormat, UnsignedByteType, LinearFilter, ClampToEdgeWrapping, Vector3 } from "./tres.js?v=25";
import { clamp, mist, suave, perseguir, paraLocal } from "./base.js?v=25";
import { LOTE, P, ESPESSURA, VISTA, lote, naVista, trechoNaVista } from "./planta.js?v=25";
import { CAT, VAOS, medida } from "./catalogo.js?v=25";
import { U } from "./materiais.js?v=25";

// hora: [cor do sol, força, céu, chão, força do ambiente, fundo, lâmpadas 0..1]
const HORAS = [
  [0,    "#8fa0ff", .62, "#5a62b8", "#2f2960", 1.05, "#2a2450", 1],
  [4.6,  "#8fa0ff", .62, "#5a62b8", "#2f2960", 1.05, "#2a2450", 1],
  [5.6,  "#ffab8a", .9,  "#a48cc8", "#6a5078", 1.3,  "#9a6a9a", .8],
  [6.6,  "#ffc79a", 1.7, "#e0cfe0", "#a88c88", 1.7,  "#f5b7a0", .25],
  [8,    "#ffe6c4", 2.1, "#e6eef4", "#c2aea2", 1.9,  "#c4e2d4", 0],
  [10,   "#fff2dc", 2.2, "#e8f2f8", "#cbb9ad", 2.0,  "#9cdbd1", 0],
  [13,   "#fff6e8", 2.3, "#eaf4fa", "#cdbbae", 2.0,  "#92d6cd", 0],
  [16,   "#ffe9c4", 2.15,"#e6eef6", "#cab4a4", 1.9,  "#a6dccb", 0],
  [16.9, "#ffd29a", 2.05,"#ecdcdc", "#c4a294", 1.8,  "#e0dcb0", .04],
  [17.7, "#ffb070", 1.9, "#dcc0d0", "#a67c7c", 1.6,  "#f9bf8a", .2],
  [18.5, "#ff8a68", 1.25,"#b494c4", "#77587e", 1.4,  "#e8857e", .6],
  [19.3, "#c48ac8", .8,  "#7f72c0", "#463a70", 1.2,  "#7d4f8c", .92],
  [20.2, "#8fa0ff", .62, "#646abf", "#332b64", 1.1,  "#3a3066", 1],
  [24,   "#8fa0ff", .62, "#5a62b8", "#2f2960", 1.05, "#2a2450", 1]
].map(h => [h[0], new Color(h[1]), h[2], new Color(h[3]), new Color(h[4]), h[5], new Color(h[6]), h[7]]);

const CINZA = new Color("#cdd8e6"), CLARAO = new Color("#e4ecff"), cinza = new Color();
const MW = 256, MH = Math.round(MW * (LOTE.z1 - LOTE.z0) / (LOTE.x1 - LOTE.x0));

export class Luz {
  constructor(cena){
    this.sol = new DirectionalLight("#fff", 2); this.ceu = new HemisphereLight("#fff", "#888", 1.4); this.fundo = new Color();
    const s = this.sol.shadow, m = 11.4; s.mapSize.set(2048, 2048); s.camera.left = -m; s.camera.right = m; s.camera.top = m; s.camera.bottom = -m; s.camera.near = 6; s.camera.far = 60; s.bias = -.0009; s.normalBias = .03; s.radius = 2.2;
    this.centro = new Vector3((LOTE.x0 + LOTE.x1) / 2, 0, (LOTE.z0 + LOTE.z1) / 2); this.sol.target.position.copy(this.centro); this.sol.castShadow = true;
    cena.add(this.sol, this.sol.target, this.ceu); this.lamp = 0; this.dir = new Vector3(0, 1, 0);
    this.dados = new Uint8Array(MW * MH * 4); this.tex = new DataTexture(this.dados, MW, MH, RGBAFormat, UnsignedByteType);
    this.tex.magFilter = this.tex.minFilter = LinearFilter; this.tex.wrapS = this.tex.wrapT = ClampToEdgeWrapping; this.tex.generateMipmaps = false;
    U.uMapa.value = this.tex; U.uOrigem.value.set(LOTE.x0, LOTE.z0, 1 / (LOTE.x1 - LOTE.x0), 1 / (LOTE.z1 - LOTE.z0)); this.lamps = [];
  }
  x(i){ return LOTE.x0 + (i + .5) / MW * (LOTE.x1 - LOTE.x0); }
  z(j){ return lote().z0 + (j + .5) / MH * (LOTE.z1 - LOTE.z0); }
  // paredes que barram a luz (porta e janela deixam passar) e a sombra de contato
  prepara(moveis, lampadas){ // só do andar que está na tela
    const z00 = lote().z0; moveis = moveis.filter(m => naVista(m.z)); lampadas = lampadas.filter(l => naVista(l.z)); U.uOrigem.value.y = z00; this.centro.z = z00 + (LOTE.z1 - LOTE.z0) / 2; this.sol.target.position.copy(this.centro); if (this.andar !== VISTA.a){ this.andar = VISTA.a; this.desenhoParede = null; }
    const px = (LOTE.x1 - LOTE.x0) / MW, barra = new Uint8Array(MW * MH), ao = new Float32Array(MW * MH), e = ESPESSURA / 2 + px * .3;
    const I = x => clamp(Math.floor((x - LOTE.x0) / px), 0, MW - 1), J = z => clamp(Math.floor((z - z00) / px), 0, MH - 1);
    const caixa = (x0, z0, x1, z1, fn) => { for (let j = J(z0); j <= J(z1); j++) for (let i = I(x0); i <= I(x1); i++) fn(j * MW + i, this.x(i), this.z(j)); };
    for (const t of P.trechos){ if (!trechoNaVista(t)) continue;
      const f = t.fixo, tira = (u, v, fn) => t.deitada ? caixa(u, f - e, v, f + e, fn) : caixa(f - e, u, f + e, v, fn), risca = (u, v) => tira(u, v, k => { barra[k] = 1; ao[k] = 1; }); let a = t.s0 - e;
      for (const v of t.vaos){ risca(a, v.em); a = v.em + v.l; if (!VAOS[v.t].porta) tira(v.em, a, k => ao[k] = 1); } risca(a, t.s1 + e);
    }
    for (const mv of moveis){
      const c = CAT[mv.t]; if (c.chao || c.parede || mv.sobre) continue; const [w, d, h] = medida(mv), r = Math.hypot(w, d) / 2 + .1, forca = h > .8 ? .95 : .8;
      caixa(mv.x - r, mv.z - r, mv.x + r, mv.z + r, (k, x, z) => { const [a, b] = paraLocal(mv, x, z); if (c.redonda ? Math.hypot(a, b) < w / 2 : Math.abs(a) < w / 2 && Math.abs(b) < d / 2) ao[k] = Math.max(ao[k], forca); });
    }
    let A = ao, B = new Float32Array(MW * MH); const R = 3; // três borrões de caixa = quase um borrão redondo
    for (let v = 0; v < 3; v++){
      for (let j = 0; j < MH; j++){ let s = 0; for (let i = -R; i <= R; i++) s += A[j * MW + clamp(i, 0, MW - 1)]; for (let i = 0; i < MW; i++){ B[j * MW + i] = s / (2 * R + 1); s += A[j * MW + Math.min(i + R + 1, MW - 1)] - A[j * MW + Math.max(i - R, 0)]; } }
      [A, B] = [B, A];
      for (let i = 0; i < MW; i++){ let s = 0; for (let j = -R; j <= R; j++) s += A[clamp(j, 0, MH - 1) * MW + i]; for (let j = 0; j < MH; j++){ B[j * MW + i] = s / (2 * R + 1); s += A[Math.min(j + R + 1, MH - 1) * MW + i] - A[Math.max(j - R, 0) * MW + i]; } }
      [A, B] = [B, A];
    }
    for (let k = 0; k < A.length; k++) this.dados[k * 4 + 3] = 255 * (1 - .46 * suave(0, 1, A[k] * 1.15));
    // cada lâmpada: até onde a luz chega sem parede no meio. Se as paredes não mudaram, o que já foi calculado continua valendo
    let h = 7; for (let k = 0; k < barra.length; k++) h = (Math.imul(h, 31) + barra[k]) | 0; if (h !== this.desenhoParede){ this.desenhoParede = h; this.feitas = new Map(); }
    const antes = new Map(this.lamps.map(l => [l.id, l])), usadas = new Map(); this.lamps = lampadas.map(l => {
      const chave = [l.x.toFixed(2), l.z.toFixed(2), l.raio].join(); let g = this.feitas.get(chave);
      if (!g){
        const i0 = I(l.x - l.raio), i1 = I(l.x + l.raio), j0 = J(l.z - l.raio), j1 = J(l.z + l.raio), W = i1 - i0 + 1, H = j1 - j0 + 1, luz = new Float32Array(W * H), li = (l.x - LOTE.x0) / px, lj = (l.z - z00) / px;
        for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++){
          const dx = this.x(i) - l.x, dz = this.z(j) - l.z, d = Math.hypot(dx, dz) / l.raio; if (d >= 1 || barra[j * MW + i]) continue;
          const n = Math.ceil(Math.max(Math.abs(i - li), Math.abs(j - lj)) / 1.2); let ok = true;
          for (let k = 1; k < n; k++){ const t = k / n; if (barra[Math.floor(lj + (j + .5 - lj) * t) * MW + Math.floor(li + (i + .5 - li) * t)]){ ok = false; break; } }
          if (ok) luz[(j - j0) * W + i - i0] = (1 - d * d) * (1 - d * d) / (1 + d * d * 2.2);
        }
        g = { i0, j0, W, H, luz };
      }
      usadas.set(chave, g); const v = antes.get(l.id); return Object.assign({ k: v ? v.k : 0, alvo: v ? v.alvo : 0, rgb: new Color(l.cor) }, l, g);
    });
    this.feitas = usadas; this.pinta();
  }
  // liga e desliga: quem = Set de ids acesos
  acende(quem){ for (const l of this.lamps) l.alvo = quem.has(l.id) ? 1 : 0; }
  pinta(){
    const d = this.dados, soma = this.soma || (this.soma = new Float32Array(MW * MH * 3)); soma.fill(0);
    for (const l of this.lamps){ if (l.k < .01) continue; const f = l.k * l.f, r = l.rgb.r * f, g = l.rgb.g * f, b = l.rgb.b * f; for (let j = 0, n = 0; j < l.H; j++) for (let i = 0, k = ((l.j0 + j) * MW + l.i0) * 3; i < l.W; i++, n++, k += 3){ const v = l.luz[n]; if (v){ soma[k] += r * v; soma[k + 1] += g * v; soma[k + 2] += b * v; } } }
    for (let k = 0, n = MW * MH; k < n; k++){ const a = k * 3, b = k * 4; d[b] = Math.min(255, soma[a] * 170); d[b + 1] = Math.min(255, soma[a + 1] * 170); d[b + 2] = Math.min(255, soma[a + 2] * 170); }
    this.tex.needsUpdate = true;
  }
  atualiza(min, dt, foto){ // foto = retrato e vitrine: sempre com tempo bom
    const h = min / 60 % 24; let i = 0; while (i < HORAS.length - 2 && HORAS[i + 1][0] <= h) i++;
    const a = HORAS[i], b = HORAS[i + 1], k = clamp((h - a[0]) / (b[0] - a[0]), 0, 1);
    this.sol.color.lerpColors(a[1], b[1], k); this.sol.intensity = mist(a[2], b[2], k); this.ceu.color.lerpColors(a[3], b[3], k); this.ceu.groundColor.lerpColors(a[4], b[4], k); this.ceu.intensity = mist(a[5], b[5], k); this.fundo.lerpColors(a[6], b[6], k); this.lamp = mist(a[7], b[7], k);
    const c = foto ? null : this.tempo; U.uNeve.value = c ? c.neve : 0; U.uMolha.value = c ? c.molhado : 0; if (c){ U.uEstG.value.set(...c.g); U.uEstF.value.set(...c.f); } else U.uEstG.value.w = U.uEstF.value.w = 0;
    if (c && c.n + c.raio + c.neve > .001){ const n = c.n, F = this.fundo, l = F.r * .3 + F.g * .59 + F.b * .11, dia = 1 - this.lamp; this.sol.intensity *= 1 - .66 * n; this.ceu.intensity *= 1 - .1 * n * dia; this.ceu.color.lerp(CINZA, n * .55 * dia); F.lerp(cinza.setRGB(l * .8, l * .87, l * .98), n * .8); this.lamp = Math.max(this.lamp, n * .34); if (c.raio){ this.ceu.intensity += c.raio * 1.5; F.lerp(CLARAO, c.raio * .3); } }
    U.uLamp.value = 2.6 * this.lamp; U.uAro.value.copy(this.ceu.color);
    // o sol nasce no leste (direita), passa pela frente da casa e some no oeste; de noite quem alumia é a lua, parada
    const dia = h > 5.2 && h < 19.4, t = clamp((h - 5.2) / 14.2, 0, 1), az = mist(1.25, -1.25, t), el = mist(.42, 1.0, Math.sin(t * Math.PI));
    const alvo = dia ? [Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)] : [-.42, .8, .43], v = dt ? 1 - Math.exp(-2.5 * dt) : 1;
    this.dir.x += (alvo[0] - this.dir.x) * v; this.dir.y += (alvo[1] - this.dir.y) * v; this.dir.z += (alvo[2] - this.dir.z) * v; this.dir.normalize();
    this.sol.position.copy(this.centro).addScaledVector(this.dir, 32);
    let mudou = false; for (const l of this.lamps) if (Math.abs(l.k - l.alvo) > .004){ l.k = dt ? perseguir(l.k, l.alvo, 7, dt) : l.alvo; if (Math.abs(l.k - l.alvo) <= .004) l.k = l.alvo; mudou = true; }
    if (mudou) this.pinta();
  }
}
