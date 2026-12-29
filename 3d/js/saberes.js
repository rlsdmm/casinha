// Casinha 3D · o que cada um sabe fazer: nove habilidades de 0 a 10, que sobem praticando. Só regra, sem desenho.
//  · e.p[id].sab = { habilidade: prática } · conserto sai do que já existia (e.p[id].mao)
//  · cada uma muda alguma coisa de verdade: comida que não queima, quadro que vende, promoção mais rápida, amizade que cresce mais
import { reais } from "./precos.js?v=24";
import { clamp } from "./base.js?v=24";
import { genero } from "./lacos.js?v=24";

const DIA = 1440, U = 5, hoje = v => Math.floor((v.e.min - 300) / DIA);
export const SABERES = [
  { id: "cozinha", nome: "Cozinha", ic: "panela", faz: { cozinhar: 3, churrasco: 2.5, lanche: .3 }, dom: ["cozinheiro", "comilao"], bom: "A comida queima menos e mata mais a fome.", como: "Cozinhando pra família." },
  { id: "pintura", nome: "Pintura", ic: "pincel", faz: { pintar: 3, desenhar: 1.5 }, dom: ["artista"], bom: "Um quadro por dia acha comprador, e vale cada vez mais.", como: "Pintando no cavalete. Criança aprende desenhando." },
  { id: "musica", nome: "Música", ic: "violao", faz: { piano: 2.5, violao: 2.5 }, dom: ["artista", "romantico"], bom: "Quem está perto gosta cada vez mais de ouvir.", como: "Tocando piano ou violão." },
  { id: "jardim", nome: "Jardim", ic: "broto", faz: { regar: .8, regarhorta: 1.6 }, dom: ["jardineiro"], bom: "A horta dá mais, e a sobra da colheita é vendida.", como: "Regando as plantas e cuidando da horta." },
  { id: "raciocinio", nome: "Raciocínio", ic: "livro", faz: { ler: 2, jogar: .6, licao: 2 }, dom: ["nerd", "timido"], bom: "Ajuda no trabalho do escritório, do hospital e dos computadores.", como: "Lendo. Jogar no computador também ajuda um pouco." },
  { id: "conversa", nome: "Conversa", ic: "balao", faz: { conversar: .45, piada: .45, elogiar: .45, fofocar: .45, historia: .8, cumprimentar: .4, desculpa: .6, consolar: .6 }, dom: ["sociavel", "fofoqueiro", "paquerador", "brincalhao"], bom: "As amizades crescem mais depressa.", como: "Conversando, contando piada, elogiando." },
  { id: "corpo", nome: "Fôlego", ic: "tenis", faz: { correr: 2, ginastica: 3, pulacama: 1.6, piscina: 1.2, nadar: 2.6, brincagua: 1, dancar: 1.2, dancarjunto: .8, pegapega: 1.6 }, dom: ["aventureiro"], bom: "Cansa menos ao longo do dia.", como: "Fazendo ginástica, dançando, correndo." },
  { id: "pesca", nome: "Pesca", ic: "peixe", faz: { pescar: 3 }, dom: ["timido"], bom: "Peixe raro aparece, e escapa menos.", como: "Pescando no laguinho." },
  { id: "conserto", nome: "Conserto", ic: "chave", faz: {}, dom: ["nerd", "organizado"], bom: "Conserta mais rápido e erra menos.", como: "Consertando o que quebra em casa." }
];
const DE = new Map(SABERES.map(s => [s.id, s])), ONDE = new Map(); for (const s of SABERES) for (const a in s.faz) ONDE.set(a, s.id);
const NO_TRABALHO = { padaria: "cozinha", restaurante: "cozinha", escritorio: "raciocinio", hospital: "raciocinio", computador: "raciocinio", escola: "conversa", jardim: "jardim", arte: "pintura", musica: "musica" };
export const doTrabalho = c => NO_TRABALHO[c] || null, saber = id => DE.get(id);
export const precisa = n => U * n * (n + 1) / 2; // prática pra chegar no nível n
const nivelDe = x => { let n = 0; while (n < 10 && x >= precisa(n + 1)) n++; return n; };
// quem já era adulto quando a novidade chegou não começa do zero naquilo que combina com ele
export function inicia(v, id){ const s = v.e.p[id], f = v.ficha(id); if (!s || s.sab || !f) return; const o = {}; if (f.idade === "adulto"){ for (const S of SABERES) if (f.tracos.some(t => S.dom.includes(t)) && S.id !== "conserto") o[S.id] = precisa(2); const t = v.e.trab && v.e.trab[id], k = t && NO_TRABALHO[t.c]; if (k) o[k] = Math.max(o[k] || 0, precisa(1 + (t.n || 0))); } s.sab = o; }
export function nivel(v, id, k){ const s = v.e.p[id]; if (!s) return 0; return k === "conserto" ? Math.min(10, s.mao || 0) : s.sab ? nivelDe(s.sab[k] || 0) : 0; }
// quanto falta pro próximo nível, de 0 a 1
export function rumo(v, id, k){ const n = nivel(v, id, k); if (n >= 10) return 1; if (k === "conserto") return 0; const x = v.e.p[id].sab && v.e.p[id].sab[k] || 0; return clamp((x - precisa(n)) / (precisa(n + 1) - precisa(n)), 0, 1); }
export const PALAVRA = n => n >= 10 ? "Mestre" : n >= 7 ? "Muito bem" : n >= 4 ? "Manda bem" : n >= 1 ? "Aprendendo" : "Ainda não sabe";

// acabou de fazer uma coisa que ensina
export function fez(v, p, a, k = 1){
  const id = ONDE.get(a); if (!id || !p.nosso) return; inicia(v, p.id); const S = DE.get(id), s = p.s, n0 = nivel(v, p.id, id); s.sab = Object.assign({}, s.sab, { [id]: Math.min(precisa(10), Math.round(((s.sab[id] || 0) + S.faz[a] * k * (p.tracos.some(t => S.dom.includes(t)) ? 1.4 : 1)) * 100) / 100) });
  const n = nivel(v, p.id, id); if (n > n0){ v.avisa(S.ic, p.nome + (n >= 10 ? " virou mestre em " + S.nome.toLowerCase() + "!" : " chegou ao nível " + n + " em " + S.nome.toLowerCase()), p); v.sente(p, genero(p.f) === "a" ? "Estou ficando boa nisso" : "Estou ficando bom nisso", 5, 240); v.aprendeu = { p: p.id, k: id, n }; }
  if (a === "pintar") vende(v, p, n); else if (a === "regarhorta") colhe(v, p, n); else if (id === "musica" && n >= 2) for (const q of v.gente) if (q !== p && !q.dormindo && Math.hypot(q.x - p.x, q.z - p.z) < 5){ v.sente(q, "Música boa em casa", Math.min(8, 2 + n * .6), 120); q.nec.diversao = Math.min(100, q.nec.diversao + n); }
}
// aprendeu com alguém, sem praticar
export function treina(v, p, id, x){ inicia(v, p.id); if (p.s.sab && DE.has(id)) p.s.sab = Object.assign({}, p.s.sab, { [id]: Math.min(precisa(10), (p.s.sab[id] || 0) + x) }); }
const ganha = (v, n) => { v.e.din = { g: v.e.din.g + n }; };
function vende(v, p, n){ if (!v.e.din || n < 1 || p.idade !== "adulto" || p.s.vendeu === hoje(v)) return; p.s.vendeu = hoje(v); const g = Math.round((14 + 9 * n) * (.8 + .45 * v.sorte()) / 5) * 5; ganha(v, g); v.avisa("moeda", p.nome + " vendeu o quadro por " + reais(g), p); }
function colhe(v, p, n){ if (!v.e.din || n < 1 || v.e.colheu === hoje(v) || v.e.onde) return; v.e.colheu = hoje(v); const g = Math.round((7 + 5 * n) / 5) * 5; ganha(v, g); v.avisa("broto", "A horta deu bastante. " + p.nome + " vendeu a sobra por " + reais(g), p); }
// o que muda no resto do jogo
export const cansa = (v, p) => 1 - .025 * nivel(v, p.id, "corpo"), simpatia = (v, p) => 1 + .035 * nivel(v, p.id, "conversa"), mao = (v, id) => nivel(v, id, "cozinha");
export const noTrabalho = (v, id, c) => NO_TRABALHO[c] ? nivel(v, id, NO_TRABALHO[c]) * .9 : 0;
