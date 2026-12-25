// Casinha 3D · as tintas: a paleta da casa e as cores que cada móvel trocou no modo Construir.
import { cor, claro, escuro } from "./formas.js?v=10";
import { coresDe } from "./catalogo.js?v=10";
import { clamp } from "./base.js?v=10";

export const BASE = {
  mad: "#c98f5c", madE: "#8f5f41", madC: "#e6bd8c", creme: "#fff3e0", branco: "#fffaf2", coral: "#ef7f6d", rosa: "#f59bb0", most: "#f2b441", teal: "#2f8f8a", tealC: "#57b3aa", menta: "#a5dfcf",
  azul: "#5a8fd6", azulE: "#34558f", vio: "#8d74c4", lilas: "#cbb9ea", verde: "#6fae5c", verdeE: "#3f8250", cinza: "#9a94ab", graf: "#3b3450", aco: "#cdd2dc", terra: "#6e4a3a", barro: "#d1734f",
  jeans: "#4f86d0", pedra: "#cfc3b6", ferro: "#4a3b63", cupula: "#ffe9c4", mold: "#c98f5c", t0: "#f7e3c6", t1: "#ef7f6d", t2: "#2f8f8a"
};
export let C = BASE; // a paleta em uso: quem desenha lê C.teal, quem manda desenhar troca a paleta antes
export function comPaleta(p, fn){ const a = C; C = p; try { return fn(); } finally { C = a; } }
export const VIVAS = [BASE.coral, BASE.most, BASE.teal, BASE.vio, BASE.azul, BASE.rosa, BASE.creme, BASE.verde, BASE.azulE, BASE.barro];

const lum = c => { c = cor(c); return c[0] * .3 + c[1] * .59 + c[2] * .11; };
// a cor que acompanha guarda a mesma diferença de claro e escuro que tinha antes
const segue = (nova, base, s) => { const a = lum(base), b = lum(s); return b < a ? escuro(nova, clamp(1 - b / a, 0, .75)) : claro(nova, clamp((b - a) / (1 - a), 0, .8)); };
export function paleta(mv){
  const k = mv.o && mv.o.k; if (!k) return BASE; const p = Object.assign({}, BASE);
  for (const q in k) p[q] = k[q]; for (const [, a, ...r] of coresDe(mv)) if (k[a]) for (const b of r) p[b] = segue(k[a], BASE[a], BASE[b]); return p;
}
// a cor que aparece no botão de cor
export const corDe = (mv, q) => (mv.o && mv.o.k && mv.o.k[q]) || BASE[q];
