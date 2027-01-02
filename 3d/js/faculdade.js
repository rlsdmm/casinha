// Casinha 3D · a faculdade, feita de casa: os cursos, a aula do dia, as provas e o diploma. Só regra, sem desenho.
//  · tudo mora na pessoa: e.p[id].fac = { c: curso de agora, g: { curso: aulas feitas }, d: dia da última aula } · e.p[id].dip = [cursos formados]
//  · uma aula por dia, na mesa ou no computador. A cada 4 aulas tem prova; quem não passa tenta de novo no dia seguinte
//  · com diploma, o emprego da área já começa no terceiro cargo e a promoção vem mais rápido
import { faz } from "./acoes.js?v=33";
import { nivel, treina } from "./saberes.js?v=33";
import { reais } from "./precos.js?v=33";
import { clamp } from "./base.js?v=33";
import { CURSOS, COMECA, curso, diplomas, formado } from "./cursos.js?v=33";

export { CURSOS, COMECA, curso, diplomas, formado }; export const AULA = 30, A_CADA = 4;
const DE = new Map(CURSOS.map(c => [c.id, c])), dia = v => Math.floor(v.e.min / 1440);
export const facul = (v, id) => { const s = v.e.p[id], F = s && s.fac; return F && DE.has(F.c) ? { C: DE.get(F.c), g: F.g[F.c] || 0, hoje: F.d === dia(v) } : null; };
export const temProva = (v, id) => { const f = facul(v, id); return !!f && (f.g + 1) % A_CADA === 0; };
const ajuda = (v, p) => v.nossos().find(q => q !== p && q.idade === "adulto" && !q.dormindo && Math.hypot(q.x - p.x, q.z - p.z) < 2.6 && Math.abs((q.y || 0) - (p.y || 0)) < 1);
export function chance(v, id, com){ const f = facul(v, id), p = v.de.get(id); return clamp(.55 + nivel(v, id, f.C.sab) * .05 + (p ? (v.humor(p) - 50) / 160 : 0) + (com ? .15 : 0), .3, .97); }
export function pode(v, id, c){ const f = v.ficha(id); return !DE.has(c) ? "Esse curso não existe" : !f || f.idade !== "adulto" ? "Só depois de virar adulto" : diplomas(v, id).includes(c) ? "Já se formou nesse" : ""; }
export const minha = t => t === "faculdade";
export function aplicar(v, c){
  const s = v.e.p[c.p]; if (!s || !v.e.fam.includes(c.p)) return false;
  if (!c.c){ if (!s.fac || !s.fac.c) return false; s.fac = Object.assign({}, s.fac, { c: null }); v.avisa("livro", v.nome(c.p) + " trancou a faculdade. As aulas feitas ficam guardadas", null); return true; }
  if (pode(v, c.p, c.c) || s.fac && s.fac.c === c.c) return false; const F = s.fac || { g: {} }; s.fac = Object.assign({}, F, { c: c.c }); v.avisa("livro", v.nome(c.p) + " começou a faculdade de " + DE.get(c.c).nome + ". A aula é numa mesa ou no computador", null); return true;
}
export const ACOES_FA = {
  aulafac: { base: .3, nome: "Assistir à aula da faculdade", rotulo: (v, p) => (p && temProva(v, p.id) ? "Fazer a prova da faculdade" : "Assistir à aula da faculdade") + (v.e.din ? " (" + reais(AULA) + ")" : ""), ger: "Estudando pra faculdade", ic: "livro", em: ["mesa", "mesapc"], quem: "adulto", nec: {},
    some: (v, p) => !p.nosso || !facul(v, p.id) || !!v.e.onde, onde: (v, p, m) => v.mesaPraUsar(p, m), hora: (h, v, p) => { const f = facul(v, p.id); return !f || f.hoje || v.e.din && v.saldo < AULA * 6 ? 0 : h >= 18 && h < 22 ? 1.4 : h >= 9 && h < 18 ? .5 : 0; },
    pode: (v, p) => facul(v, p.id).hoje ? "A aula de hoje já foi. Amanhã tem mais" : v.e.din && v.saldo < AULA ? "Faltam " + reais(AULA - Math.max(0, v.saldo)) : true,
    passos(v, p, a){ const c = v.mesaPraUsar(p, a && v.mv.get(a.movel)); if (!c) return null; const pc = !!(v.posto(c.m, c.v) || {}).pc, g = () => faz("", pc ? "digita" : "desenha", 24, { diversao: -3, energia: -4 }, pc ? { soc: 1 } : { item: "lapis", soc: 1 }); return [{ k: "ir", m: c.m, v: c.v }, g(), faz("", "pensa", 4, null, { soc: 1 }), g(), { k: "ev", ev: "aulafac" }]; } },
  formou: { nome: "Formatura", ger: "Comemorando a formatura", ic: "estrela", em: [], fora: 1, nec: {}, passos: () => [faz("pe", "surpresa", 1.6, null, { item: "canudo" }), faz("pe", "viva", 8, { diversao: 40, social: 20 }, { festa: 1, item: "canudo" })] }
};
export const meu = ev => ev === "aulafac";
export function evento(v, p){
  const f = facul(v, p.id), s = p.s; if (!f || f.hoje) return; if (v.e.din){ if (v.saldo < AULA) return v.avisa("moeda", "O dinheiro não deu pra aula", p); v.e.din = { g: v.e.din.g - AULA }; }
  const prova = temProva(v, p.id), q = ajuda(v, p), F = Object.assign({}, s.fac, { d: dia(v) }); treina(v, p, f.C.sab, 3);
  if (q){ v.sinal(p, q, v.mexe(p, q, 3, v.rel(p, q).casal ? 1 : 0)); }
  if (prova && v.sorte() > chance(v, p.id, !!q)){ s.fac = F; v.sente(p, "A prova foi difícil", -6, 300); return v.avisa("livro", p.nome + " não passou na prova de " + f.C.nome + ". Amanhã dá pra tentar de novo", p); }
  const g = f.g + 1; s.fac = Object.assign(F, { g: Object.assign({}, F.g, { [f.C.id]: g }) });
  if (g >= f.C.n) return forma(v, p, f.C); if (prova){ v.sente(p, "Passei na prova", 9, 420); return v.avisa("estrela", p.nome + " passou na prova de " + f.C.nome + (q ? ", com a ajuda de " + q.nome : "") + ". Faltam " + (f.C.n - g) + " aulas", p); }
  v.sente(p, q ? "Estudei com companhia" : "Aula boa", q ? 6 : 4, 240);
}
function forma(v, p, C){
  const e = v.e, s = p.s, T = e.trab && e.trab[p.id]; s.dip = [...(s.dip || []), C.id]; s.fac = Object.assign({}, s.fac, { c: null }); let mais = "";
  if (T && C.em.includes(T.c) && T.n < COMECA){ e.trab = Object.assign({}, e.trab, { [p.id]: Object.assign({}, T, { n: COMECA, d: 40 }) }); mais = " e subiu de cargo no trabalho"; }
  v.avisa("estrela", p.nome + " se formou em " + C.nome + "!" + (mais ? " Pegou o diploma" + mais : ""), p); v.sente(p, "Tenho diploma", 16, 2880); for (const q of v.nossos()) if (q !== p && q.idade !== "bebe") v.sente(q, "Orgulho de " + p.nome, 9, 900); if (v.rua) v.rua.noticia("estrela", p.nome + " se formou em " + C.nome, [p.id]);
  v.largaTudo(p); p.ry = .6; v.poe(p, { a: "formou", auto: 1 }); p.folga = 0;
}
