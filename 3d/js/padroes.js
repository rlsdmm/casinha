// Casinha 3D · estampas feitas na hora (tábua, azulejo, grama, tecido...). Cada uma é um quadrado de 2 m em tons de cinza
// que multiplica a cor do vértice: cinza médio não muda nada, claro clareia, escuro escurece. Todas moram numa textura só.
import { DataArrayTexture, RedFormat, UnsignedByteType, RepeatWrapping, LinearFilter, LinearMipmapLinearFilter } from "./tres.js?v=30";
import { clamp, mist, suave, sorteio, TAU } from "./base.js?v=30";

// sempre = a folha que não muda de cor com a estação (pinheiro, coqueiro)
export const PAD = { liso: 0, tabua: 1, azulejo: 2, pastilha: 3, grama: 4, listra: 5, ripa: 6, tijolo: 7, tecido: 8, estrela: 9, madeira: 10, folha: 11, cimento: 12, flor: 13, xadrez: 14, bolinha: 15, florzinha: 16, coracao: 17, losango: 18, espinha: 19, marmore: 20, pedra: 21, caquinho: 22, ladrilho: 23, sempre: 24 };
const T = 256;

function ruido(per, sem, perY = per){
  const r = sorteio(sem), g = Float32Array.from({ length: per * perY }, r);
  return (x, y) => {
    x = (x % 1 + 1) % 1 * per; y = (y % 1 + 1) % 1 * perY; const a = Math.floor(x), b = Math.floor(y), a1 = (a + 1) % per, b1 = (b + 1) % perY;
    let fx = x - a, fy = y - b; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
    return mist(mist(g[b * per + a], g[b * per + a1], fx), mist(g[b1 * per + a], g[b1 * per + a1], fx), fy);
  };
}
const borda = (f, larg) => Math.min(f, 1 - f) < larg ? 1 : 0; // perto da emenda?
// pedaços quebrados: a célula mais perto e a distância até a emenda. n = pedaços por lado (um ponto sorteado em cada quadradinho)
function cacos(n, sem){
  const r = sorteio(sem), P = Array.from({ length: n * n }, () => [.15 + r() * .7, .15 + r() * .7, r()]);
  return (u, v) => { const x = u * n, y = v * n, i = Math.floor(x), j = Math.floor(y); let a = 9, b = 9, t = 0; for (let q = -1; q <= 1; q++) for (let p = -1; p <= 1; p++){ const c = P[((j + q + n) % n) * n + (i + p + n) % n], d = Math.hypot(i + p + c[0] - x, j + q + c[1] - y); if (d < a){ b = a; a = d; t = c[2]; } else if (d < b) b = d; } return [b - a, t]; };
}

function desenhos(){
  const fino = ruido(128, 1), medio = ruido(24, 2), largo = ruido(6, 3), veio = ruido(5, 4, 90), veio2 = ruido(9, 5, 40), pano = ruido(64, 6), salpico = ruido(90, 7);
  const tom = n => { const r = sorteio(n * 7919 + 13); r(); return r(); };
  // folhas: cada ponto pertence à folha mais perto
  const pedras = cacos(7, 55), quebrados = cacos(13, 56), rf = sorteio(77), folhas = Array.from({ length: 150 }, () => [rf(), rf(), rf()]);
  return {
    liso: (u, v) => 1 + (medio(u, v) - .5) * .05 + (fino(u, v) - .5) * .05,
    tabua: (u, v) => {
      const n = 10, j = Math.floor(v * n), f = v * n - j, x = u * 2 + tom(j) * 2, i = Math.floor(x), g = x - i, t = tom(j * 31 + (i % 2) * 7 + 3);
      return (borda(f, .035) || borda(g, .004) ? .74 : 1) * (1 + (t - .5) * .2 + (veio(u + t, v) - .5) * .16 + (veio2(u + t * .7, v * 2) - .5) * .06);
    },
    azulejo: (u, v) => {
      const n = 5, i = Math.floor(u * n), j = Math.floor(v * n), f = u * n - i, g = v * n - j;
      if (borda(f, .022) || borda(g, .022)) return .84;
      return 1 + (tom(i * 5 + j * 17) - .5) * .08 + ((i + j) % 2 ? .035 : -.035) + suave(.1, .02, Math.min(f, g)) * .05 + (largo(u, v) - .5) * .05;
    },
    pastilha: (u, v) => {
      const n = 12, m = 16, j = Math.floor(v * m), a = u * n + (j % 2) * .5, i = Math.floor(a) % n, f = a - Math.floor(a), g = v * m - j;
      if (borda(f, .035) || borda(g, .05)) return .86;
      return 1 + (tom(i * 11 + j * 29) - .5) * .1 + suave(.35, .05, 1 - g) * .06;
    },
    grama: (u, v) => {
      const a = ruidoFolha(u, v); return .97 + (largo(u, v) - .5) * .18 + (medio(u, v) - .5) * .16 + a;
    },
    listra: (u, v) => { const f = (u * 10) % 2; return (f < 1 ? 1.045 : .955) * (Math.abs(f - 1) < .06 || f < .03 || f > 1.97 ? .97 : 1) * (1 + (fino(u, v) - .5) * .03); },
    ripa: (u, v) => { const f = (v * 9) % 1; return (f > .93 ? .72 : mist(1.05, .95, f)) * (1 + (veio(u, v) - .5) * .05); },
    tijolo: (u, v) => {
      const m = 14, n = 7, j = Math.floor(v * m), a = u * n + (j % 2) * .5, i = Math.floor(a) % n, f = a - Math.floor(a), g = v * m - j;
      return borda(f, .03) || borda(g, .07) ? .8 : 1 + (tom(i * 13 + j * 7) - .5) * .24 + (fino(u, v) - .5) * .1;
    },
    tecido: (u, v) => 1 + (Math.sin(u * TAU * 60) * Math.sin(v * TAU * 60)) * .035 + (pano(u, v) - .5) * .09 + (medio(u, v) - .5) * .05,
    estrela: (u, v) => {
      let k = 1 + (fino(u, v) - .5) * .03; const n = 5, i = Math.floor(u * n), j = Math.floor(v * n), x = u * n - i - .5 + ((j % 2) - .5) * .36, y = v * n - j - .5;
      const a = Math.atan2(x, y), r = Math.hypot(x, y), p = .1 + .055 * Math.cos(a * 5); if (r < p) k *= 1.13; return k;
    },
    madeira: (u, v) => 1 + (veio(u, v) - .5) * .17 + (veio2(u, v) - .5) * .08,
    folha: (u, v) => {
      let d = 9, t = 0; for (const [x, y, k] of folhas){ let dx = Math.abs(x - u), dy = Math.abs(y - v); if (dx > .5) dx = 1 - dx; if (dy > .5) dy = 1 - dy; const q = dx * dx * 1.6 + dy * dy; if (q < d){ d = q; t = k; } }
      return .8 + t * .26 + suave(.05, 0, Math.sqrt(d)) * .16;
    },
    cimento: (u, v) => 1 + (largo(u, v) - .5) * .08 + (salpico(u, v) - .5) * .14,
    flor: (u, v) => {
      let k = 1 + (fino(u, v) - .5) * .03; const n = 4, i = Math.floor(u * n), j = Math.floor(v * n), x = u * n - i - .5 + ((j % 2) - .5) * .4, y = v * n - j - .5, a = Math.atan2(x, y), r = Math.hypot(x, y);
      if (r < .1 + .05 * Math.cos(a * 5)) k *= r < .045 ? 1.16 : .86; return k;
    },
    xadrez: (u, v) => { const n = 20, a = Math.floor(u * n) % 2, b = Math.floor(v * n) % 2; return (a + b === 2 ? .8 : a + b ? .94 : 1.1) * (1 + (pano(u, v) - .5) * .05); },
    bolinha: (u, v) => { const n = 16, j = Math.floor(v * n), a = u * n + (j % 2) * .5, x = a - Math.floor(a) - .5, y = v * n - j - .5; return (Math.hypot(x, y) < .23 ? 1.2 : .97) * (1 + (pano(u, v) - .5) * .04); },
    florzinha: (u, v) => { const n = 12, j = Math.floor(v * n), a = u * n + (j % 2) * .5, x = a - Math.floor(a) - .5, y = v * n - j - .5, g = Math.atan2(x, y), r = Math.hypot(x, y); return (r < .09 ? .8 : r < .24 + .09 * Math.cos(g * 5) ? 1.2 : .97) * (1 + (pano(u, v) - .5) * .04); },
    coracao: (u, v) => { const n = 9, j = Math.floor(v * n), a = u * n + (j % 2) * .5, x = (a - Math.floor(a) - .5) * 3.3, y = (.5 - (v * n - j)) * -3.3 + .15, q = x * x + y * y - .55; return (q * q * q - x * x * y * y * y < 0 ? 1.18 : .97) * (1 + (fino(u, v) - .5) * .03); },
    losango: (u, v) => { const n = 8, a = (u + v) * n, b = (u - v) * n, i = Math.floor(a), j = Math.floor(b), f = a - i, g = b - j; return (borda(f, .03) || borda(g, .03) ? 1.14 : ((i + j) % 2 + 2) % 2 ? .93 : 1.04) * (1 + (fino(u, v) - .5) * .03); },
    // taco em espinha de peixe: tábuas de 1 por 4 deitadas e em pé
    espinha: (u, v) => { const n = 16, x = u * n, y = v * n, i = Math.floor(x), j = Math.floor(y), k = ((i - j) % 8 + 8) % 8, dt = k < 4, at = dt ? k : k - 4, o = dt ? x - i : y - j, fx = dt ? (at + o) / 4 : (3 - at + o) / 4, fy = dt ? y - j : x - i, t = tom(dt ? ((i - at + 64) % 16) * 7 + j * 13 : i * 11 + ((j - 3 + at + 64) % 16) * 5 + 99); return (borda(fy, .045) || borda(fx, .012) ? .76 : 1) * (1 + (t - .5) * .2 + (dt ? veio(u, v) : veio(v, u)) * .1 - .05); },
    marmore: (u, v) => { const n = 4, f = u * n % 1, g = v * n % 1; if (borda(f, .008) || borda(g, .008)) return .86; const w = Math.abs(Math.sin((u * 2 + v * 3 + (largo(u, v) - .5) * 1.7 + (medio(u, v) - .5) * .35) * TAU)); return 1.03 - suave(.09, 0, w) * .13 - suave(.5, 0, w) * .03 + (largo(v, u) - .5) * .05; },
    pedra: (u, v) => { const [d, t] = pedras(u, v); return (d < .07 ? .72 : 1 + suave(.07, .3, d) * .05) * (1 + (t - .5) * .22 + (salpico(u, v) - .5) * .1); },
    caquinho: (u, v) => { const [d, t] = quebrados(u, v); return d < .09 ? 1.16 : (t < .16 ? .72 : t < .32 ? 1.1 : .97) * (1 + (t * 7 % 1 - .5) * .08); },
    ladrilho: (u, v) => { const n = 8, x = Math.abs(u * n % 1 - .5) * 2, y = Math.abs(v * n % 1 - .5) * 2, r = Math.hypot(x, y), q = Math.hypot(1 - x, 1 - y), a = Math.atan2(x, y); if (x > .965 || y > .965) return .88; return r < .16 ? 1.18 : r < .5 + .16 * Math.cos(a * 4) ? .8 : q < .34 ? .84 : q < .46 ? 1.16 : 1.05; }
  };
}
// lâminas de grama: risquinhos claros e escuros, sorteados uma vez
let lam = null;
function ruidoFolha(u, v){
  if (!lam){
    lam = new Float32Array(T * T); const r = sorteio(99);
    for (let k = 0; k < 2600; k++){ let x = r() * T, y = r() * T; const a = (r() - .5) * 1.6, f = (r() - .42) * .34, L = 4 + r() * 7; for (let s = 0; s < L; s++){ const i = ((y | 0) % T + T) % T * T + ((x | 0) % T + T) % T; lam[i] = f * (1 - s / L * .5); x += Math.sin(a); y += Math.cos(a); } }
  }
  return lam[((v * T) | 0) % T * T + ((u * T) | 0) % T];
}

let CINZA = null; // os desenhos prontos, em tons de cinza: a vitrine mostra a mesma estampa que vai pra parede
export const cinzaDe = nome => CINZA && CINZA.subarray(PAD[nome] * T * T, (PAD[nome] + 1) * T * T), LADO = T;
export function texturaDePadroes(aniso = 4){
  const nomes = Object.keys(PAD), fs = desenhos(), d = CINZA = new Uint8Array(T * T * nomes.length);
  nomes.forEach((nome, k) => { if (nome === "sempre") return d.copyWithin(k * T * T, PAD.folha * T * T, (PAD.folha + 1) * T * T); const f = fs[nome]; for (let j = 0, i = k * T * T; j < T; j++) for (let x = 0; x < T; x++, i++) d[i] = clamp(Math.round(f((x + .5) / T, (j + .5) / T) * 127.5), 0, 255); });
  const t = new DataArrayTexture(d, T, T, nomes.length);
  t.format = RedFormat; t.type = UnsignedByteType; t.wrapS = t.wrapT = RepeatWrapping; t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = aniso; t.unpackAlignment = 1; t.needsUpdate = true;
  return t;
}
