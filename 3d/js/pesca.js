// Casinha 3D · pescar no laguinho: o que cai na linha e o caderno de peixes. Só regra, sem desenho.
//  · tudo é pesca e solta. e.peixes = { peixe: { n: quantos, cm: o maior, p: de quem } }
//  · cada peixe tem hora, estação ou tempo de aparecer, e os raros pedem prática (a habilidade "pesca")
//  · criança só pesca com um adulto acordado lá fora, como na piscina
import { faz, nele } from "./acoes.js?v=28";
import { estacao, diaDe, agora } from "./clima.js?v=28";
import { nivel } from "./saberes.js?v=28";
import { naViagem } from "./destinos.js?v=28";
import { olha } from "./piscina.js?v=28";

const cedo = c => c.h >= 5 && c.h < 10, noite = c => c.h >= 18.5 || c.h < 5, chuva = c => c.k === "chuva";
// q = quanto aparece · cm = [menor, maior] · niv = prática que pede · se = quando
export const PEIXES = [
  { id: "lambari", nome: "Lambari", cor: "#b9c7d6", cm: [6, 13], q: 34, dica: "Sempre tem um por perto" },
  { id: "tilapia", nome: "Tilápia", cor: "#8f9fb5", cm: [18, 38], q: 26, dica: "Aparece o dia inteiro", se: c => !noite(c) },
  { id: "carpa", nome: "Carpa dourada", cor: "#f08a3c", cm: [20, 60], q: 12, dica: "Gosta de primavera e verão", se: c => c.e === "primavera" || c.e === "verao" },
  { id: "bagre", nome: "Bagre", cor: "#6d6258", cm: [20, 55], q: 22, dica: "Só sai de noite", se: noite },
  { id: "traira", nome: "Traíra", cor: "#7d8a4a", cm: [22, 50], q: 24, dica: "Aparece quando chove", se: chuva },
  { id: "truta", nome: "Truta", cor: "#d99a9f", cm: [20, 48], q: 18, dica: "Gosta de frio, no inverno ou na serra", se: c => c.e === "inverno" || c.serra },
  { id: "pacu", nome: "Pacu", cor: "#5a6472", cm: [25, 60], q: 14, dica: "Outono é a época dele", se: c => c.e === "outono" },
  { id: "dourado", nome: "Dourado", cor: "#f2c33c", cm: [35, 90], q: 7, niv: 3, dica: "Bem cedinho, pra quem já tem prática", se: cedo },
  { id: "tucunare", nome: "Tucunaré", cor: "#c9b53a", cm: [30, 80], q: 6, niv: 5, dica: "Dia de sol, pra quem pesca muito bem", se: c => c.k === "sol" && !noite(c) },
  { id: "pintado", nome: "Pintado", cor: "#a9b0b8", cm: [50, 130], q: 5, niv: 7, dica: "O gigante das noites. Só mestre pega", se: noite },
  { id: "bota", nome: "Bota velha", cor: "#7a5236", cm: [26, 31], q: 5, dica: "Acontece com todo mundo", bota: 1 }
];
export const peixe = id => PEIXES.find(p => p.id === id);
const lua = v => { const t = agora(v); return { h: v.hora(), e: estacao(diaDe(v.e.min)), k: t.k, serra: (naViagem(v) || {}).id === "serra" }; };
export function podem(v, id){ const c = lua(v), n = nivel(v, id, "pesca"); return PEIXES.filter(p => (!p.niv || n >= p.niv) && (!p.se || p.se(c))); }
// o que veio na linha: { id, cm }, ou nada
export function puxa(v, id){
  const n = nivel(v, id, "pesca"), r = v.sorte; if (r() < .3 - n * .025) return null; const L = podem(v, id), peso = p => p.bota ? p.q : p.q * (p.q < 15 ? 1 + n * .12 : 1); let x = r() * L.reduce((s, p) => s + peso(p), 0); const P = L.find(p => (x -= peso(p)) < 0) || L[0];
  const k = Math.min(1, Math.pow(r(), 1.4) * (.8 + n * .04)); return { id: P.id, cm: Math.round(P.cm[0] + (P.cm[1] - P.cm[0]) * k) };
}
const dia = (h, v) => (h > 6 && h < 20 ? 1 : .1) * (v.dia() ? 1 : .6);
export const ACOES_PE = {
  pescar: { base: .08, nome: "Pescar", ger: "Pescando", ic: "peixe", em: ["lago"], nec: { diversao: 36 }, pref: .9, hora: dia, some: (v, p) => p.idade === "bebe", pode: (v, p) => p.idade === "crianca" && !olha(v, p) ? "Só com um adulto por perto, no quintal" : agora(v).k === "temporal" ? "Com raio, melhor não" : true,
    passos(v, p, a){ const c = nele(v, p, a, ["lago"]); if (!c) return null; const L = [Object.assign(c, { item: "vara" })]; for (let i = 0; i < 2; i++){ const x = puxa(v, p.id); L.push(faz("pe", "pesca", 10 + v.sorte() * 7, { diversao: 13 }, { item: "vara", soc: 1, linha: 1 }), faz("pe", "fisga", 1.7, { diversao: 3 }, { item: "vara", linha: 1, fisga: 1 })); L.push(...(x ? [{ k: "ev", ev: "pescou", x }, faz("pe", x.id === "bota" ? "surpresa" : "mostra", 3.2, { diversao: 5 }, { item: x.id === "bota" ? "bota" : "peixe" + peixe(x.id).cor, soc: 1 }), faz("pe", "baixo", 1.3)] : [faz("pe", "ri", 1.6, null, { item: "vara" })])); } L.push({ k: "ev", ev: "fimpesca" }); return L; }, sente: ["Pescaria tranquila", 7, 260] }
};
export const meu = ev => ev === "pescou" || ev === "fimpesca";
export function evento(v, p, s){
  if (s.ev === "fimpesca"){ // quem pesca lado a lado fica mais perto
    const m = v.emUso(p), q = m && v.gente.find(q => q !== p && q.acao && q.acao.a === "pescar" && v.emUso(q) === m); if (q){ v.sinal(p, q, v.mexe(p, q, 5, v.rel(p, q).casal ? 3 : 0)); v.sente(p, "Pescamos juntos", 8, 400); } return;
  }
  const P = peixe(s.x.id); if (!P || !p.nosso) return; const A = v.e.peixes || {}, a = A[P.id], novo = !a, maior = !a || s.x.cm > a.cm; v.e.peixes = Object.assign({}, A, { [P.id]: { n: (a ? a.n : 0) + 1, cm: maior ? s.x.cm : a.cm, p: maior ? p.id : a.p } });
  if (P.bota){ if (novo) v.avisa("peixe", p.nome + " pescou… uma bota velha", p); return; } if (novo){ v.avisa("peixe", "Peixe novo no caderno: " + P.nome.toLowerCase() + ", " + s.x.cm + " cm, de " + p.nome, p); v.sente(p, "Um peixe novo", 9, 400); } else if (maior && a.n > 1) v.avisa("peixe", p.nome + " bateu o recorde: " + P.nome.toLowerCase() + " de " + s.x.cm + " cm", p);
}
export const quantos = v => PEIXES.filter(p => (v.e.peixes || {})[p.id]).length;
