// Casinha 3D · o chão dos destinos de férias: areia e mar, serra com estradinha de terra, calçadão da cidade grande. Troca o terreno de casa (casa.js) quando P.solo diz.
import { LOTE, CHAO_FORA as F } from "./planta.js?v=31";
import { PAD } from "./padroes.js?v=31";
import { sorteio } from "./base.js?v=31";

const { x0: X0, x1: X1, z0: Z0, z1: Z1 } = LOTE, RAIO = .7, { sin, sqrt, min, max } = Math;
// até onde o terreno vai em cada x: os cantos são redondos
const fundo = x => { const d = max(X0 + RAIO - x, x - X1 + RAIO, 0); return Z1 - RAIO + sqrt(max(0, RAIO * RAIO - d * d)); };
export const PRAIA = x => 10.95 + .28 * sin(x * .62 + .6) + .12 * sin(x * 1.7); // onde a areia acaba
// uma faixa de lado a lado entre duas linhas, um fiozinho acima do chão
function faixa(m, de, ate, y, c, camada = 0, a = X0 + .02, b = X1 - .02, n = 44){
  const pos = [], nor = [], idx = []; for (let i = 0; i <= n; i++){ const x = a + (b - a) * i / n, f = fundo(x), u = min(de(x), f), w = min(ate(x), f); pos.push(x, y, u, x, y, w); nor.push(0, 1, 0, 0, 1, 0); if (i < n){ const k = i * 2; idx.push(k, k + 1, k + 3, k, k + 3, k + 2); } } m.poe(pos, nor, idx, c, { camada });
}
const pedra = (m, r, x, z, c = "#9a93a0") => m.bola(r, r * .62, r * .82, x, F + r * .3, z, c, { nu: 9, nv: 6, camada: PAD.pedra });
const SOLOS = {
  praia(m, laje){
    laje(m, X0, Z0, X1, Z1, RAIO, F - .1, F, "#c9a26a", { topo: "#f3dca8", camada: PAD.cimento }); const p = d => x => PRAIA(x) + d;
    faixa(m, p(-.5), p(.1), F + .003, "#dcbd84", PAD.cimento); faixa(m, p(-.04), p(.12), F + .006, "#fdfbf4"); faixa(m, p(.08), p(1), F + .005, "#8edbdc"); faixa(m, p(.95), p(2.1), F + .007, "#5cc3d2"); faixa(m, p(2.05), () => 99, F + .009, "#3aa7c4");
    const r = sorteio(8); for (let i = 0; i < 26; i++){ const x = X0 + .8 + r() * 18.4, z = 6 + r() * 4.2; if (i % 3) m.bola(.04, .018, .03, x, F + .006, z, ["#fff6ea", "#f7c2b0", "#e9b9a0"][i % 3], { nu: 7, nv: 4 }); else m.bola(.3 + r() * .3, .035, .16 + r() * .1, x, F, z, "#f7e4b8", { nu: 12, nv: 4, camada: PAD.cimento }); }
    for (const [a, x, z] of [[.42, -2.7, 12.6], [.3, -2.1, 12.1], [.24, -2.95, 11.7], [.36, 15.6, 12.9]]) pedra(m, a, x, z);
  },
  serra(m, laje){
    laje(m, X0, Z0, X1, Z1, RAIO, F - .1, F, "#6d4f3c", { topo: "#6ba35a", camada: PAD.grama }); const e = d => x => 12.55 + .22 * sin(x * .5) + d;
    faixa(m, e(-.75), e(.75), F + .004, "#b98a5e", PAD.cimento); for (const s of [-.38, .38]) faixa(m, e(s - .13), e(s + .13), F + .007, "#a2754c", PAD.cimento);
    const r = sorteio(3); for (let i = 0; i < 54; i++){ const x = X0 + .5 + r() * 19, z = 6 + r() * 5.4; m.bola(.035, .02, .035, x, F + .05, z, ["#fff6ea", "#c7b2e8", "#ffd65c"][i % 3], { nu: 6, nv: 3 }); m.bola(.05, .034, .05, x + .02, F + .012, z, "#548a49", { nu: 6, nv: 3 }); }
    for (const [a, x, z] of [[.4, 15.7, 11.5], [.26, 15.1, 11.75], [.34, -3, 11.3], [.22, -2.5, 11.55], [.3, 1.4, 13.7], [.24, 10.8, 13.8]]) pedra(m, a, x, z);
  },
  capital(m, laje){
    laje(m, X0, Z0, X1, Z1, RAIO, F - .1, F, "#8b8494", { topo: "#d8d2d6", camada: PAD.cimento }); const o = (b, f) => x => b + .16 * sin(x * 2.1 + f);
    faixa(m, () => 10.35, () => 12.95, F + .003, "#f4efe8", PAD.cimento, X0 + .02, X1 - .02, 2); for (let i = 0; i < 5; i++) faixa(m, o(10.62 + i * .46, 0), o(10.84 + i * .46, 0), F + .006, "#4b4757", 0, X0 + .02, X1 - .02, 110); // o calçadão de ondas
    faixa(m, () => 13.05, () => 99, F + .004, "#5d5868"); for (let i = 0; i < 9; i++) m.placa(.9, .06, X0 + 1.9 + i * 2.05, F + .009, 13.9, "#f7e9c4", {}); for (let i = 0; i < 5; i++) m.placa(.3, 1.1, 5.7 + i * .5, F + .01, 13.68, "#fbf7ff", {});
    for (let i = 0; i < 12; i++) m.placa(.02, 4.4, X0 + 1 + i * 1.65, F + .002, 8.1, "#bdb5bf", {}); for (let i = 0; i < 3; i++) m.placa(X1 - X0 - .6, .02, (X0 + X1) / 2, F + .002, 6.6 + i * 1.5, "#bdb5bf", {});
  }
};
export const desenhaSolo = (k, m, laje) => SOLOS[k](m, laje);
// por onde não se anda: no lugar da cerca de casa. No mar só se entra pela brincadeira
export const LIMITES = { praia: [[X0, 11.2, X1, Z1]], serra: [], capital: [] };
