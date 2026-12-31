// Casinha 3D · por onde dá pra andar: o terreno em quadradinhos de 20 cm, com parede e móvel engordados do tamanho de uma pessoa,
// e o caminho mais curto entre dois pontos (A*), já alisado pra ninguém andar em zigue-zague.
import { paraLocal } from "./base.js?v=32";
import { LOTE, LOTES, P, ESPESSURA, NIVEL, andarDe, temPiso } from "./planta.js?v=32";
import { CAT, VAOS, medida } from "./catalogo.js?v=32";

const ALTOS = LOTES.map(l => Math.round((l.z1 - LOTE.z0) / .2)), POR_ESCADA = 9;
const Q = .2, FOLGA = .19, RAIZ2 = Math.SQRT2;

export class Mapa {
  constructor(moveis, extras = []){
    this.w = Math.round((LOTE.x1 - LOTE.x0) / Q); this.h = ALTOS[3]; // só cresce até onde a casa tem andar
    this.b = new Uint8Array(this.w * this.h); // 1 = parede, 2 = móvel, 3 = fora do terreno
    this.dono = new Array(this.w * this.h).fill(null);
    this.g = new Float32Array(this.w * this.h); this.pai = new Int32Array(this.w * this.h); this.visto = new Uint32Array(this.w * this.h); this.feito = new Uint32Array(this.w * this.h); this.volta = 0;
    this.refaz(moveis, extras);
  }
  ix(x){ return Math.floor((x - LOTE.x0) / Q); }
  iz(z){ return Math.floor((z - LOTE.z0) / Q); }
  cx(i){ return LOTE.x0 + (i + .5) * Q; }
  cz(j){ return LOTE.z0 + (j + .5) * Q; }
  refaz(moveis, extras = []){
    this.h = ALTOS[P.tem.lastIndexOf(true)]; const { w, h, b } = this; b.fill(0); this.dono.fill(null);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (i < 1 || j < 1 || i >= w - 1 || j >= h - 1 || (j >= ALTOS[0] - 1 && !this.firme(i, j))) b[j * w + i] = 3;
    const pinta = (x0, z0, x1, z1, v) => { for (let j = Math.max(this.iz(z0) - 1, 0); j <= Math.min(this.iz(z1) + 1, h - 1); j++) for (let i = Math.max(this.ix(x0) - 1, 0); i <= Math.min(this.ix(x1) + 1, w - 1); i++){ const x = this.cx(i), z = this.cz(j); if (x > x0 && x < x1 && z > z0 && z < z1) b[j * w + i] = v; } };
    for (const mv of moveis){
      const c = CAT[mv.t]; if (c.chao || c.parede || mv.sobre) continue; const [mw, md] = medida(mv), r = Math.hypot(mw, md) / 2 + FOLGA + Q;
      for (let j = Math.max(this.iz(mv.z - r), 0); j <= Math.min(this.iz(mv.z + r), h - 1); j++) for (let i = Math.max(this.ix(mv.x - r), 0); i <= Math.min(this.ix(mv.x + r), w - 1); i++){
        const [lx, lz] = paraLocal(mv, this.cx(i), this.cz(j)), dx = Math.max(Math.abs(lx) - mw / 2, 0), dz = Math.max(Math.abs(lz) - md / 2, 0);
        if ((c.redonda ? Math.hypot(lx, lz) < mw / 2 + FOLGA : dx * dx + dz * dz < FOLGA * FOLGA) && !b[j * w + i]){ b[j * w + i] = 2; this.dono[j * w + i] = mv.id; }
      }
    }
    for (const s of P.escadas) if (P.tem[s.b]) pinta(s.r[0] - FOLGA, s.r[1] - FOLGA, s.r[2] + FOLGA, s.r[3] + FOLGA, 2); // o vão da escada, lá em cima
    const e = ESPESSURA / 2 + FOLGA;
    for (const t of P.trechos){
      let a = t.s0 - e; const f = t.fixo, risca = (u, v) => t.deitada ? pinta(u, f - e, v, f + e, 1) : pinta(f - e, u, f + e, v, 1);
      for (const v of t.vaos) if (VAOS[v.t].porta){ risca(a, v.em + FOLGA); a = v.em + v.l - FOLGA; } risca(a, t.s1 + e);
    }
    for (const r of extras) pinta(r[0] - FOLGA, r[1] - FOLGA, r[2] + FOLGA, r[3] + FOLGA, 1);
    // pedaços ligados a pé: quem está num não chega no outro (cômodo sem porta, móvel tapando a passagem)
    const R = this.reg || (this.reg = new Int16Array(b.length)), pilha = []; R.fill(0); this.tam = [0]; let n = 0; for (let k = 0; k < w * h; k++){ if (b[k] || R[k]) continue; R[k] = ++n; this.tam[n] = 0; pilha.push(k); while (pilha.length){ const c = pilha.pop(); this.tam[n]++; for (const d of [c - 1, c + 1, c - w, c + w]) if (!b[d] && !R[d]){ R[d] = n; pilha.push(d); } } }
    // a escada liga os dois andares: os dois pedaços viram um só
    this.escadas = []; for (const s of P.escadas){ if (!P.tem[s.b]) continue; const [a, c] = [s.base, s.topo].map(q => this.livre(...q) ? R[this.iz(q[1]) * w + this.ix(q[0])] : 0); if (!a || !c) continue; this.escadas.push(s); if (a === c) continue; for (let k = 0; k < w * h; k++) if (R[k] === c) R[k] = a; this.tam[a] += this.tam[c]; this.tam[c] = 0; }
  }
  // lá em cima só se pisa onde tem piso, e nunca na beiradinha
  firme(i, j){ const x = this.cx(i), z = this.cz(j); return andarDe(z) > 0 && [[-.17, 0], [.17, 0], [0, -.17], [0, .17]].every(([a, c]) => temPiso(x + a, z + c)); }
  // um enfeite no jardim: ninguém passa por dentro dele. Devolve o que tampou, pra destampar depois
  tampa(x, z, r){ const L = []; for (let j = Math.max(this.iz(z - r), 0); j <= Math.min(this.iz(z + r), this.h - 1); j++) for (let i = Math.max(this.ix(x - r), 0); i <= Math.min(this.ix(x + r), this.w - 1); i++){ const k = j * this.w + i; if (!this.b[k] && Math.hypot(this.cx(i) - x, this.cz(j) - z) < r){ this.b[k] = 2; L.push(k); } } return L; }
  destampa(L){ for (const k of L) this.b[k] = 0; }
  regiao(x, z){ const k = this.livre(x, z) ? this.iz(z) * this.w + this.ix(x) : this.perto(x, z); return k < 0 ? 0 : this.reg[k]; }
  livre(x, z){ const i = this.ix(x), j = this.iz(z); return i >= 0 && j >= 0 && i < this.w && j < this.h && !this.b[j * this.w + i]; }
  // quadradinho livre mais perto (procura em anel). reg = só desse pedaço ligado a pé
  perto(x, z, max = 12, reg = 0){
    const i0 = this.ix(x), j0 = this.iz(z); let melhor = -1, md = 1e9;
    for (let r = 0; r <= max; r++){
      for (let j = j0 - r; j <= j0 + r; j++) for (let i = i0 - r; i <= i0 + r; i++){
        if (Math.max(Math.abs(i - i0), Math.abs(j - j0)) !== r || i < 0 || j < 0 || i >= this.w || j >= this.h || this.b[j * this.w + i] || (reg && this.reg[j * this.w + i] !== reg)) continue;
        const d = Math.hypot(this.cx(i) - x, this.cz(j) - z); if (d < md){ md = d; melhor = j * this.w + i; }
      }
      if (melhor >= 0 && md <= r * Q) break;
    }
    return melhor;
  }
  reto(x0, z0, x1, z1){
    const d = Math.hypot(x1 - x0, z1 - z0), n = Math.ceil(d / (Q * .45));
    for (let k = 1; k < n; k++){ const t = k / n; if (!this.livre(x0 + (x1 - x0) * t, z0 + (z1 - z0) * t)) return false; } return true;
  }
  // devolve [[x, z], ...] sem o ponto de partida, ou null se não tem jeito. evita = [[x, z], ...] gente parada no caminho
  // mudando de andar, no meio vai um passo diferente: [x, z, escada], com x e z de onde ela sai. Quem anda sobe (ou desce) por ela
  caminho(x0, z0, x1, z1, evita){
    const a = andarDe(z0), b = andarDe(z1); if (a === b || !this.escadas.length) return this.plano(x0, z0, x1, z1, evita);
    const mede = (l, x, z) => { let s = 0; for (const [p, q] of l){ s += Math.hypot(p - x, q - z); x = p; z = q; } return s; }, d = NIVEL[b] > NIVEL[a] ? 1 : -1; let L = [{ x: x0, z: z0, c: [], l: 0 }]; // L = as saídas de escada já alcançadas, com o caminho até ali
    for (let n = NIVEL[a]; n !== NIVEL[b]; n += d){ const N = []; for (const s of this.escadas){ if (NIVEL[d > 0 ? s.a : s.b] !== n) continue; const [de, pra] = d > 0 ? [s.base, s.topo] : [s.topo, s.base]; let m = null; for (const o of L){ const p = this.plano(o.x, o.z, ...de, evita); if (!p) continue; const l = o.l + mede(p, o.x, o.z) + POR_ESCADA; if (!m || l < m.l) m = { x: pra[0], z: pra[1], c: [...o.c, ...p, [...pra, s.id]], l }; } if (m) N.push(m); } L = N; }
    let r = null, md = 1e9; for (const o of L){ const q = this.plano(o.x, o.z, x1, z1, evita); if (!q) continue; const l = o.l + mede(q, o.x, o.z); if (l < md){ md = l; r = [...o.c, ...q]; } }
    return r;
  }
  plano(x0, z0, x1, z1, evita){
    const { w, h, b, g, pai, visto, feito } = this, ini = this.perto(x0, z0), fim = this.perto(x1, z1, 5); if (ini < 0 || fim < 0) return null;
    const volta = ++this.volta, fi = fim % w, fj = fim / w | 0, heap = [], F = [];
    const estima = k => { const dx = Math.abs(k % w - fi), dy = Math.abs((k / w | 0) - fj); return Math.max(dx, dy) + (RAIZ2 - 1) * Math.min(dx, dy); };
    const poe = (k, f) => { let i = heap.push(k) - 1; F[i] = f; while (i){ const p = (i - 1) >> 1; if (F[p] <= F[i]) break; const a = heap[p], c = F[p]; heap[p] = heap[i]; F[p] = F[i]; heap[i] = a; F[i] = c; i = p; } };
    const tira = () => { const r = heap[0], u = heap.pop(), fu = F.pop(); if (heap.length){ heap[0] = u; F[0] = fu; let i = 0; for (;;){ let m = i, a = 2 * i + 1; if (a < heap.length && F[a] < F[m]) m = a; if (a + 1 < heap.length && F[a + 1] < F[m]) m = a + 1; if (m === i) break; const p = heap[m], c = F[m]; heap[m] = heap[i]; F[m] = F[i]; heap[i] = p; F[i] = c; i = m; } } return r; };
    const pesado = k => { if (!evita || !evita.length) return 0; const x = this.cx(k % w), z = this.cz(k / w | 0); let s = 0; for (const [a, c] of evita){ const d = (a - x) * (a - x) + (c - z) * (c - z); if (d < .3) s += 5; } return s; };
    g[ini] = 0; pai[ini] = -1; visto[ini] = volta; poe(ini, estima(ini)); let achou = false;
    while (heap.length){
      const k = tira(); if (k === fim){ achou = true; break; } if (feito[k] === volta) continue; feito[k] = volta; const i = k % w, j = k / w | 0;
      for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++){
        if (!di && !dj) continue; const a = i + di, c = j + dj; if (a < 0 || c < 0 || a >= w || c >= h) continue; const n = c * w + a;
        if (b[n] || feito[n] === volta || (di && dj && (b[j * w + a] || b[c * w + i]))) continue;
        const ng = g[k] + (di && dj ? RAIZ2 : 1) + pesado(n); if (visto[n] === volta && ng >= g[n] - 1e-5) continue; // a folguinha: somar 1 e raiz de 2 em outra ordem dá um arredondamento menor, e sem ela o campo aberto era refeito sem parar
        g[n] = ng; pai[n] = k; visto[n] = volta; poe(n, ng + estima(n));
      }
    }
    if (!achou) return null;
    const cru = []; for (let k = fim; k >= 0; k = pai[k]) cru.push([this.cx(k % w), this.cz(k / w | 0)]); cru.reverse();
    if (this.livre(x1, z1)) cru[cru.length - 1] = [x1, z1];
    const r = []; let a = this.livre(x0, z0) ? [x0, z0] : cru[0], i = 0; if (a === cru[0]) r.push(a);
    const temGente = evita && evita.length;
    while (i < cru.length - 1){ let j = cru.length - 1; if (temGente) j = Math.min(j, i + 6); while (j > i + 1 && !this.reto(a[0], a[1], cru[j][0], cru[j][1])) j--; a = cru[j]; r.push(a); i = j; }
    if (!r.length) r.push(cru[cru.length - 1]); return r;
  }
}
