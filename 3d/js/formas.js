// Casinha 3D · massinha de modelar: caixas com quina arredondada, cilindros, bolas, almofadas e cápsulas viram uma malha só.
// Tudo que aparece no jogo é feito com isto (nenhum modelo de fora). A cor vai em cada vértice, então uma casa inteira
// de móveis é um desenho só pra placa de vídeo.
import { BufferGeometry, BufferAttribute, Color, Euler, Matrix4, Quaternion, Vector3 } from "./tres.js?v=15";
import { TAU, clamp, mist } from "./base.js?v=15";
import { PAD } from "./padroes.js?v=15";

const cores = new Map();
// cor = "#ef7f6d", ou com estampa junto: "flor#ef7f6d". A estampa vai atrás da cor (em .k) mesmo quando ela clareia ou escurece
export function cor(c){
  if (Array.isArray(c)) return c;
  let r = cores.get(c); if (!r){ const i = typeof c === "string" ? c.indexOf("#") : 0, k = new Color(i > 0 ? c.slice(i) : c); r = [k.r, k.g, k.b]; if (i > 0 && PAD[c.slice(0, i)] != null) r.k = PAD[c.slice(0, i)]; cores.set(c, r); }
  return r;
}
const herda = (r, a) => { if (a.k != null) r.k = a.k; return r; };
export const mesclar = (a, b, k) => { a = cor(a); b = cor(b); return herda([mist(a[0], b[0], k), mist(a[1], b[1], k), mist(a[2], b[2], k)], a); };
export const escuro = (c, k = .2) => { c = cor(c); return herda([c[0] * (1 - k), c[1] * (1 - k), c[2] * (1 - k)], c); };
export const claro = (c, k = .25) => mesclar(c, 0xffffff, k);
export const vivo = (c, k = 1.6) => cor(c).map(v => Math.min(1, v * k + .002 * k)); // mais luz sem desbotar (cabelo, pele)

const pot = (v, e) => Math.abs(v) < 1e-9 ? 0 : Math.sign(v) * Math.pow(Math.abs(v), e);
const V = new Vector3(), N = new Vector3();

export class Molde {
  // marca = número gravado em cada vértice (peça da mobília ou trecho da parede); camada = estampa do padroes.js (0 = lisa)
  // sel = número da peça presa na parede, escondido na fração da estampa (é como ela acende quando escolhida)
  // osso = função (x, y, z) -> [i, j, pesoDeJ] ou [i, j, pesoDeJ, k, pesoDeK], só pros bonecos
  constructor(){ this.p = []; this.n = []; this.c = []; this.i = []; this.a = []; this.si = []; this.sw = []; this.marca = 0; this.camada = 0; this.sel = 0; this.osso = null; this.M = [new Matrix4()]; }
  get m(){ return this.M[this.M.length - 1]; }
  em(x, y, z, fn, ry = 0, rx = 0, rz = 0, s = 1){
    const k = new Matrix4().compose(new Vector3(x, y, z), new Quaternion().setFromEuler(new Euler(rx, ry, rz, "YXZ")), new Vector3(s, s, s));
    this.M.push(new Matrix4().multiplyMatrices(this.m, k)); fn(this); this.M.pop(); return this;
  }
  // pos/nor em listas de 3; idx em triângulos. A volta de cada triângulo é acertada pela normal, então ninguém precisa pensar nisso
  poe(pos, nor, idx, c, o = {}){
    const base = this.p.length / 3, n = pos.length / 3, k = cor(c), topo = o.topo ? cor(o.topo) : null, m = this.m;
    let y0 = Infinity, y1 = -Infinity; for (let i = 0; i < n; i++){ const y = pos[i * 3 + 1]; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    const alt = y1 - y0, ao = alt < .03 ? 0 : o.ao != null ? o.ao : .16, est = (k.k != null ? k.k : o.camada != null ? o.camada : this.camada) + this.sel;
    for (let i = 0; i < n; i++){
      V.set(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]); N.set(nor[i * 3], nor[i * 3 + 1], nor[i * 3 + 2]);
      const t = alt ? (V.y - y0) / alt : 1, f = 1 - ao * (1 - t) * (1 - t), cc = o.pinta ? cor(o.pinta(V.x, V.y, V.z)) : topo ? mesclar(k, topo, clamp(t, 0, 1)) : k;
      V.applyMatrix4(m); N.transformDirection(m);
      const b = this.osso && this.osso(V.x, V.y, V.z, o);
      this.p.push(V.x, V.y, V.z); this.n.push(N.x, N.y, N.z); this.c.push(cc[0] * f, cc[1] * f, cc[2] * f); this.a.push(this.marca, est);
      if (b){ const w = b[4] || 0; this.si.push(b[0], b[1], b[3] || 0, 0); this.sw.push(1 - b[2] - w, b[2], w, 0); }
    }
    for (let t = 0; t < idx.length; t += 3){
      const a = idx[t] * 3, b = idx[t + 1] * 3, d = idx[t + 2] * 3;
      const ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2], vx = pos[d] - pos[a], vy = pos[d + 1] - pos[a + 1], vz = pos[d + 2] - pos[a + 2];
      const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
      if (nx * nx + ny * ny + nz * nz < 1e-16) continue; // ponta de bola: triângulo sem área
      const s = nx * (nor[a] + nor[b] + nor[d]) + ny * (nor[a + 1] + nor[b + 1] + nor[d + 1]) + nz * (nor[a + 2] + nor[b + 2] + nor[d + 2]);
      this.i.push(base + idx[t], base + idx[s < 0 ? t + 2 : t + 1], base + idx[s < 0 ? t + 1 : t + 2]);
    }
    return this;
  }
  _girado(x, y, z, o, fn){ return o.rx || o.ry || o.rz ? this.em(x, y, z, () => fn(0, 0, 0), o.ry || 0, o.rx || 0, o.rz || 0) : (fn(x, y, z), this); }
  // caixa com a quina cortada (44 triângulos). (x, z) = meio, y = parte de baixo; com giro, gira em volta do próprio meio
  caixa(w, h, d, x, y, z, c, o = {}){
    const r = Math.min(o.r != null ? o.r : .025, w * .46, h * .46, d * .46);
    return this._girado(x, y + h / 2, z, o, (cx, cy, cz) => {
      const pos = [], nor = [], idx = [], X = w / 2, Y = h / 2, Z = d / 2, id = (a, b, e, eixo) => ((a > 0 ? 4 : 0) + (b > 0 ? 2 : 0) + (e > 0 ? 1 : 0)) * 3 + eixo;
      for (const a of [-1, 1]) for (const b of [-1, 1]) for (const e of [-1, 1]){
        pos.push(cx + a * X, cy + b * (Y - r), cz + e * (Z - r), cx + a * (X - r), cy + b * Y, cz + e * (Z - r), cx + a * (X - r), cy + b * (Y - r), cz + e * Z);
        nor.push(a, 0, 0, 0, b, 0, 0, 0, e);
      }
      const quad = (a, b, e, f) => idx.push(a, b, e, a, e, f);
      for (const s of [-1, 1]){
        quad(id(s, -1, -1, 0), id(s, 1, -1, 0), id(s, 1, 1, 0), id(s, -1, 1, 0));
        quad(id(-1, s, -1, 1), id(1, s, -1, 1), id(1, s, 1, 1), id(-1, s, 1, 1));
        quad(id(-1, -1, s, 2), id(1, -1, s, 2), id(1, 1, s, 2), id(-1, 1, s, 2));
        for (const t of [-1, 1]){
          quad(id(s, t, -1, 0), id(s, t, -1, 1), id(s, t, 1, 1), id(s, t, 1, 0));
          quad(id(s, -1, t, 0), id(s, -1, t, 2), id(s, 1, t, 2), id(s, 1, t, 0));
          quad(id(-1, s, t, 1), id(-1, s, t, 2), id(1, s, t, 2), id(1, s, t, 1));
          for (const u of [-1, 1]) idx.push(id(s, t, u, 0), id(s, t, u, 1), id(s, t, u, 2));
        }
      }
      this.poe(pos, nor, idx, c, o);
    });
  }
  // perfil girado em volta do eixo: [[raio, y, normalFora, normalCima], ...]
  torno(perfil, x, y, z, c, o = {}){
    const n = o.n || 14; return this._girado(x, y, z, o, (cx, cy, cz) => {
      const pos = [], nor = [], idx = [], L = perfil.length;
      for (let j = 0; j <= n; j++){ const a = j / n * TAU, s = Math.sin(a), k = Math.cos(a); for (const [r, h, nf, nc] of perfil){ pos.push(cx + s * r, cy + h, cz + k * r * (o.az || 1)); nor.push(s * nf, nc, k * nf); } }
      for (let j = 0; j < n; j++) for (let i = 0; i < L - 1; i++){ const a = j * L + i, b = a + L; idx.push(a, a + 1, b + 1, a, b + 1, b); }
      this.poe(pos, nor, idx, c, o);
    });
  }
  cilindro(r0, r1, h, x, y, z, c, o = {}){
    const r = Math.min(o.r != null ? o.r : .02, h * .45, Math.max(r0, r1) * .6), a = Math.max(r0 - r, 0), b = Math.max(r1 - r, 0), k = (r0 - r1) / Math.hypot(h, r0 - r1);
    return this.torno([[0, 0, 0, -1], [a, 0, 0, -1], [r0, r, 1, k], [r1, h - r, 1, k], [b, h, 0, 1], [0, h, 0, 1]], x, y, z, c, o);
  }
  // superfície qualquer: f(u, v) -> [x, y, z], u dá a volta e v vai de ponta a ponta. A normal sai da própria forma
  superficie(f, nu, nv, c, o = {}){
    const pos = [], nor = [], idx = [], E = 1e-3, m = o.meio || [0, 0, 0];
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++){
      const u = i / nu, v = j / nv, p = f(u, v), v0 = Math.max(v - E, 0), v1 = Math.min(v + E, 1);
      const a = f(u - E, v), b = f(u + E, v), d = f(u, v0), e = f(u, v1);
      const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = e[0] - d[0], vy = e[1] - d[1], vz = e[2] - d[2];
      let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, l = Math.hypot(nx, ny, nz);
      const c0 = m.call ? m(u, v) : m, rx = p[0] - c0[0], ry = p[1] - c0[1], rz = p[2] - c0[2];
      if (l < 1e-9){ l = Math.hypot(rx, ry, rz) || 1; nx = rx; ny = ry; nz = rz; } else if ((nx * rx + ny * ry + nz * rz) * (o.dentro ? -1 : 1) < 0){ nx = -nx; ny = -ny; nz = -nz; }
      if (o.liso){ ny *= .1; l = Math.hypot(nx, ny, nz) || 1; } // emenda que não aparece: a luz bate como se a parede fosse reta
      pos.push(p[0], p[1], p[2]); nor.push(nx / l, ny / l, nz / l);
    }
    const L = nu + 1; for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++){ const a = j * L + i; idx.push(a, a + 1, a + L + 1, a, a + L + 1, a + L); }
    return this.poe(pos, nor, idx, c, o);
  }
  bola(rx, ry, rz, x, y, z, c, o = {}){
    return this._girado(x, y, z, o, (cx, cy, cz) => this.superficie((u, v) => { const a = u * TAU, b = (v - .5) * Math.PI, k = Math.cos(b); return [cx + Math.sin(a) * k * rx, cy + Math.sin(b) * ry, cz + Math.cos(a) * k * rz]; }, o.nu || 12, o.nv || 8, c, Object.assign({}, o, { meio: [cx, cy, cz] })));
  }
  // almofada: entre a caixa e a bola (e = 1 bola, .3 quase caixa). y = parte de baixo
  fofo(w, h, d, x, y, z, c, o = {}){
    const e = o.e || .45, f = o.f || .7;
    return this._girado(x, y + h / 2, z, o, (cx, cy, cz) => this.superficie((u, v) => { const a = u * TAU, b = (v - .5) * Math.PI, k = pot(Math.cos(b), f); return [cx + pot(Math.sin(a), e) * k * w / 2, cy + pot(Math.sin(b), f) * h / 2, cz + pot(Math.cos(a), e) * k * d / 2]; }, o.nu || 16, o.nv || 6, c, Object.assign({}, o, { meio: [cx, cy, cz] })));
  }
  // cápsula de A até B, com raio diferente em cada ponta
  capsula(A, B, ra, rb, c, o = {}){
    const dx = B[0] - A[0], dy = B[1] - A[1], dz = B[2] - A[2], L = Math.hypot(dx, dy, dz) || 1e-6, q = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), new Vector3(dx / L, dy / L, dz / L));
    const nu = o.nu || 8, meio = o.nm || 1, P = new Vector3();
    const f = (u, v) => {
      const a = u * TAU, t = v * (meio + 2); let y, r;
      if (t < 1){ const b = (t - 1) * Math.PI / 2; y = Math.sin(b) * ra; r = Math.cos(b) * ra; }
      else if (t > meio + 1){ const b = (t - meio - 1) * Math.PI / 2; y = L + Math.sin(b) * rb; r = Math.cos(b) * rb; }
      else { const k = (t - 1) / meio; y = L * k; r = mist(ra, rb, k); }
      P.set(Math.sin(a) * r, y, Math.cos(a) * r).applyQuaternion(q); return [P.x + A[0], P.y + A[1], P.z + A[2]];
    };
    // o meio da normal acompanha a altura: cápsula comprida não fica com a luz torta
    const pos = [], nor = [], idx = [], nv = (meio + 2) * (o.nv || 2);
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++){
      const v = j / nv, p = f(i / nu, v), t = v * (meio + 2), a = i / nu * TAU; let cy = 0, cr = 1;
      if (t < 1){ const b = (t - 1) * Math.PI / 2; cy = Math.sin(b); cr = Math.cos(b); } else if (t > meio + 1){ const b = (t - meio - 1) * Math.PI / 2; cy = Math.sin(b); cr = Math.cos(b); } else cy = (ra - rb) / L;
      P.set(Math.sin(a) * cr, cy, Math.cos(a) * cr).normalize().applyQuaternion(q); pos.push(p[0], p[1], p[2]); nor.push(P.x, P.y, P.z);
    }
    const K = nu + 1; for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++){ const a = j * K + i; idx.push(a, a + 1, a + K + 1, a, a + K + 1, a + K); }
    return this.poe(pos, nor, idx, c, o);
  }
  // chapa deitada (tapete, chão): só a face de cima
  placa(w, d, x, y, z, c, o = {}){
    const X = w / 2, Z = d / 2; return this._girado(x, y, z, o, (cx, cy, cz) => this.poe([cx - X, cy, cz - Z, cx + X, cy, cz - Z, cx + X, cy, cz + Z, cx - X, cy, cz + Z], [0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0], [0, 1, 2, 0, 2, 3], c, o));
  }
  // coração gordinho em pé, de frente pro z
  coracao(s, x, y, z, c, o = {}){
    return this._girado(x, y, z, o, (cx, cy, cz) => this.superficie((u, v) => {
      const a = u * TAU, b = (v - .5) * Math.PI, k = Math.cos(b), sn = Math.sin(a), hx = sn * sn * sn, hy = (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) / 16;
      return [cx + hx * k * s, cy + hy * k * s, cz + Math.sin(b) * s * .42];
    }, o.nu || 20, o.nv || 6, c, Object.assign({}, o, { meio: [cx, cy, cz] })));
  }
  // cópia enxuta do que foi feito até aqui, pra montar muitas vezes sem calcular de novo
  solta(){ return { p: new Float32Array(this.p), n: new Float32Array(this.n), c: new Float32Array(this.c), e: Float32Array.from({ length: this.a.length / 2 }, (_, i) => this.a[i * 2 + 1]), i: new Uint32Array(this.i) }; }
  // cola uma dessas cópias aqui, girada em pé
  cola(g, x, y, z, ry = 0){
    const base = this.p.length / 3, c = Math.cos(ry), s = Math.sin(ry), { p, n } = g; for (let k = 0, v = 0; k < p.length; k += 3, v++){ const a = p[k], b = p[k + 2], d = n[k], e = n[k + 2]; this.p.push(x + a * c + b * s, y + p[k + 1], z - a * s + b * c); this.n.push(d * c + e * s, n[k + 1], -d * s + e * c); this.c.push(g.c[k], g.c[k + 1], g.c[k + 2]); this.a.push(this.marca, g.e[v] + this.sel); }
    for (const k of g.i) this.i.push(base + k); return this;
  }
  get triangulos(){ return this.i.length / 3; }
  geo(){
    const g = new BufferGeometry(), F = (a, n) => new BufferAttribute(new Float32Array(a), n);
    g.setAttribute("position", F(this.p, 3)); g.setAttribute("normal", F(this.n, 3)); g.setAttribute("color", F(this.c, 3));
    g.setAttribute("aInfo", F(this.a, 2));
    if (this.si.length){ g.setAttribute("skinIndex", new BufferAttribute(new Uint16Array(this.si), 4)); g.setAttribute("skinWeight", F(this.sw, 4)); }
    g.setIndex(this.p.length / 3 > 65535 ? new BufferAttribute(new Uint32Array(this.i), 1) : new BufferAttribute(new Uint16Array(this.i), 1));
    g.computeBoundingSphere(); return g;
  }
}
