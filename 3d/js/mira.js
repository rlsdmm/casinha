// Casinha 3D · a mira: o que está embaixo do dedo. Caixas dos móveis, paredes, portas e chão, nada de testar triângulo por triângulo.
// raio = { o: de onde sai, d: pra onde vai }. As distâncias (k) são em metros a partir da câmera; menor = mais na frente.
import { P, ESPESSURA, PE_DIREITO, CHAO_FORA, temPiso, trechoNaVista } from "./planta.js?v=26";
import { alturasDoVao } from "./projeto.js?v=26";
import { paraLocal } from "./base.js?v=26";

const E = ESPESSURA / 2;
// entrada do raio numa caixa virada: c = { x, z, ry }, largura w, altura a, fundo p, a partir da altura y0
export function caixa({ o, d }, c, w, a, p, y0){
  const [ox, oz] = paraLocal(c, o.x, o.z), k = Math.cos(c.ry), s = Math.sin(c.ry), dx = d.x * k - d.z * s, dz = d.x * s + d.z * k; let t0 = 0, t1 = 1e9;
  for (const [q, v, m, n] of [[ox, dx, -w / 2, w / 2], [oz, dz, -p / 2, p / 2], [o.y, d.y, y0, y0 + a]]){ if (Math.abs(v) < 1e-9){ if (q < m || q > n) return null; continue; } let a0 = (m - q) / v, a1 = (n - q) / v; if (a0 > a1) [a0, a1] = [a1, a0]; t0 = Math.max(t0, a0); t1 = Math.min(t1, a1); if (t0 > t1) return null; } return t0;
}
// onde o raio bate no chão: no piso da casa ou, um degrau abaixo, no quintal
export function noChao({ o, d }){ if (d.y > -1e-4) return [1e9, 1e9, 1e9]; let k = -o.y / d.y, x = o.x + d.x * k, z = o.z + d.z * k; if (!temPiso(x, z)){ k = (CHAO_FORA - o.y) / d.y; x = o.x + d.x * k; z = o.z + d.z * k; } return [k, x, z]; }
export const naAltura = ({ o, d }, y) => { const k = (y - o.y) / d.y; return [k, o.x + d.x * k, o.z + d.z * k]; };
// a parede mais na frente: { k, t, lado, s, y, vao }. cortes = a altura de cada grupo agora; todas = conta também com a parte que está abaixada
export function naParede({ o, d }, cortes, todas){
  let r = null; for (const t of P.trechos){ if (!trechoNaVista(t)) continue;
    const dt = t.deitada, v = dt ? d.z : d.x, vs = dt ? d.x : d.z, o1 = dt ? o.z : o.x, os = dt ? o.x : o.z, topo = todas ? PE_DIREITO : Math.min(cortes[t.g], PE_DIREITO); if (Math.abs(v) < 1e-6) continue; const lado = v < 0 ? 1 : 0;
    let k = (t.fixo + (lado ? E : -E) - o1) / v, s = os + vs * k, y = o.y + d.y * k; if (y > topo){ k = (topo - o.y) / d.y; const f = o1 + v * k - t.fixo; if (Math.abs(f) > E) continue; s = os + vs * k; y = topo; } // pegou por cima
    if (k <= 0 || y < -.02 || s < t.a - .01 || s > t.b + .01 || (r && k >= r.k)) continue; const vao = t.vaos.find(q => { const [y0, y1] = alturasDoVao(q); return s > q.em && s < q.em + q.l && y > y0 && y < y1; }) || null; r = { k, t, lado, s: Math.min(Math.max(s, t.s0), t.s1), y: Math.max(y, 0), vao };
  } return r;
}
// parede de pé na frente esconde o que está a uma distância k (porta e janela deixam passar)
export function tapado({ o, d }, k0, cortes){
  for (const p of P.trechos){ if (!trechoNaVista(p)) continue; const dt = p.deitada, v = dt ? d.z : d.x; if (Math.abs(v) < 1e-6) continue; const k = (p.fixo - (dt ? o.z : o.x)) / v; if (k <= 0 || k > k0 - .12) continue; const s = dt ? o.x + d.x * k : o.z + d.z * k, y = o.y + d.y * k; if (s < p.s0 || s > p.s1 || y < 0 || y > Math.min(cortes[p.g], PE_DIREITO)) continue; if (p.vaos.some(q => { const [y0, y1] = alturasDoVao(q); return s > q.em && s < q.em + q.l && y > y0 && y < y1; })) continue; return true; } return false;
}
