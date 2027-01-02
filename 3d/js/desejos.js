// Casinha 3D · os desejos do dia: toda manhã cada um acorda querendo três coisas pequenas. Só regra, sem desenho.
//  · e.des = { id: { d: dia, L: [{ k: desejo, com: outra pessoa, ok: 1 }] } } · e.fel = { id: quantos já realizou } · a cada 12, a pessoa ganha um presente (sonhos.js)
//  · desejo que não acontece não cobra nada: some de noite e vem outro no dia seguinte
import { SABERES, nivel } from "./saberes.js?v=33";
import { grau } from "./limpeza.js?v=33";
import { premia, PRESENTES } from "./sonhos.js?v=33";

const DIA = 1440, hoje = v => Math.floor((v.e.min - 300) / DIA); export const QUANTOS = 12;
const vale = (nome, ic, a, em, o) => Object.assign({ nome, ic, a: [].concat(a), em }, o), gente = (nome, ic, a, o) => Object.assign({ nome, ic, a: [].concat(a), par: 1 }, o);
// a = ação que realiza (a primeira é a do botão) · em = móveis que precisa ter · gosta = jeitos que puxam · par = com alguém de casa · quem = adulto ou crianca · se = só aparece quando
const D = {
  comidinha: vale("Comer comida feita em casa", "prato", ["comer", "comertv"], ["fogao", "churrasqueira"], { gosta: ["comilao", "caseiro"], botao: 0 }),
  cozinhar: vale("Cozinhar pra família", "panela", ["cozinhar", "churrasco"], ["fogao"], { quem: "adulto", gosta: ["cozinheiro"] }), pintar: vale("Pintar um quadro", "pincel", "pintar", ["cavalete"], { gosta: ["artista"] }),
  piano: vale("Tocar piano", "piano", "piano", ["piano"], { gosta: ["artista"] }), violao: vale("Tocar violão", "violao", "violao", ["violao"], { gosta: ["artista", "romantico"] }), ler: vale("Ler um livro", "livro", "ler", ["estante", "estantinha"], { gosta: ["nerd", "timido", "caseiro"] }),
  tv: vale("Ver televisão", "tv", ["tv", "comertv"], ["tv"], { gosta: ["preguicoso", "caseiro"] }), jogar: vale("Jogar no computador", "controle", "jogar", ["mesapc"], { gosta: ["nerd", "brincalhao"] }), fliper: vale("Jogar fliperama", "fliper", "fliper", ["fliperama"], { gosta: ["brincalhao"] }),
  banheira: vale("Um banho demorado de banheira", "banheira", "banheira", ["banheira"], { gosta: ["romantico", "preguicoso"] }), dancar: vale("Dançar um pouco", "nota", ["dancar", "dancarjunto"], ["som"], { gosta: ["brincalhao", "sociavel"] }), pipoca: vale("Fazer pipoca", "pipoca", "pipoca", ["microondas"], { gosta: ["comilao", "preguicoso"] }),
  horta: vale("Cuidar da horta", "broto", "regarhorta", ["horta"], { gosta: ["jardineiro"] }), regar: vale("Regar as plantas", "regador", "regar", ["planta", "canteiro"], { gosta: ["jardineiro", "organizado"] }), balanco: vale("Ir no balanço", "balanco", "balancar", ["balanco"], { gosta: ["aventureiro"] }), pula: vale("Pular na cama elástica", "pula", "pulacama", ["trampolim"], { gosta: ["aventureiro"] }),
  pescar: vale("Pescar um pouco", "peixe", "pescar", ["lago"], { gosta: ["timido", "aventureiro", "preguicoso"] }), laranja: vale("Pegar uma laranja no pé", "laranja", "laranja", ["arvore"], { gosta: ["comilao", "aventureiro"], se: v => v.moveis.some(m => m.t === "arvore" && !(m.o && (m.o.flor || m.o.liso))) }), cochilo: vale("Tirar um cochilo", "zzz", "cochilar", ["sofa", "poltrona", "espreguicadeira"], { gosta: ["dorminhoco", "preguicoso"] }),
  brincar: vale("Brincar com os blocos", "blocos", "brincar", ["brinquedos"], { quem: "crianca" }), desenhar: vale("Fazer um desenho", "lapis", "desenhar", ["mesa", "mesapc"], { quem: "crianca", gosta: ["artista"] }), correr: vale("Correr no quintal", "tenis", ["correr", "pegapega"], ["arvore", "canteiro", "correio"], { quem: "crianca" }),
  ginastica: vale("Fazer ginástica", "tenis", "ginastica", null, { quem: "adulto", gosta: ["aventureiro"] }),
  papo: gente("Conversar com %", "balao", "conversar", { gosta: ["sociavel", "fofoqueiro"] }), piada: gente("Fazer % dar risada", "riso", "piada", { gosta: ["brincalhao"] }), abraco: gente("Ganhar um abraço de %", "coracao", "abracar", { gosta: ["romantico", "timido"] }), beijo: gente("Dar um beijo em %", "beijo", "beijar", { gosta: ["romantico"], casal: 1 }), juntinho: gente("Dançar com %", "nota", "dancarjunto", { gosta: ["romantico"], casal: 1, usa: "som" }),
  historia: gente("Ouvir uma história de %", "livro", "historia", { quem: "crianca", adulto: 1, vem: 1 }), pega: gente("Brincar de pega-pega com %", "tenis", "pegapega", { quem: "crianca" }),
  casa: { nome: "Ver a casa um brinco", ic: "vassoura", gosta: ["organizado"], se: v => grau(v) > .3, ja: v => grau(v) < .15 }, visita: { nome: "Fazer uma visita", ic: "rua", quem: "adulto", gosta: ["sociavel", "fofoqueiro", "aventureiro"], se: v => !!v.rua, ja: (v, id) => !!v.e.onde && v.e.onde.quem.includes(id) },
  subir: { nome: "Ficar melhor em alguma coisa", ic: "estrela", gosta: ["nerd", "aventureiro", "artista"], se: (v, id) => SABERES.some(s => nivel(v, id, s.id) < 5) }, dia: { nome: "Estar feliz às oito da noite", ic: "sol", gosta: ["preguicoso", "romantico"], ja: (v, id) => v.hora() >= 20 && v.quem(id) && v.humor(v.quem(id)) >= 62 },
  bolada: { nome: "Ver entrar dinheiro hoje", ic: "moeda", quem: "adulto", se: (v, id) => v.e.din && v.e.trab && v.e.trab[id] && Math.floor(v.e.min / DIA) % 7 < 5, ja: (v, id) => v.e.p[id].foiDia === Math.floor(v.e.min / DIA) && !v.e.p[id].fora }
};
const doDia = (v, id) => { const o = v.e.des && v.e.des[id]; return o && o.d === hoje(v) ? o : null; };
export const lista = (v, id) => { const o = doDia(v, id); return o ? o.L.filter(x => D[x.k]).map(x => { const W = D[x.k]; return { k: x.k, ok: !!x.ok, ic: W.ic, nome: (typeof W.nome === "function" ? W.nome(v) : W.nome).replace("%", v.nome(x.com)), a: W.a && W.botao !== 0 && !W.vem ? W.a[0] : null, com: x.com }; }) : []; };
export const feitos = (v, id) => (v.e.fel && v.e.fel[id] || 0) % QUANTOS, temMais = (v, id) => Object.keys(PRESENTES).length > ((v.e.son && v.e.son.bom[id]) || []).length;

function sorteia(v, id){
  const f = v.ficha(id), casa = v.e.fam.filter(q => q !== id && v.ficha(q)), ontem = (v.e.des && v.e.des[id] && v.e.des[id].L || []).map(x => x.k), C = [];
  for (const k in D){ const W = D[k]; if (ontem.includes(k) || f.idade === "bebe" || (W.quem && W.quem !== f.idade) || (W.em && !W.em.some(t => v.tem(t))) || (W.usa && !v.tem(W.usa)) || (W.se && !W.se(v, id))) continue; let com = null;
    if (W.par){ const L = casa.filter(q => { const R = v.e.rel[id < q ? id + "|" + q : q + "|" + id]; return R && (W.casal ? R.casal : R.am > 5) && (!W.adulto || v.ficha(q).idade === "adulto"); }); if (!L.length) continue; com = L[Math.floor(v.sorte() * L.length)]; }
    C.push([(1 + (W.gosta ? f.tracos.filter(t => W.gosta.includes(t)).length * 1.6 : 0)) * (.3 + v.sorte()), k, com]); }
  C.sort((a, b) => b[0] - a[0]); const L = []; let pares = 0; for (const [, k, com] of C){ if (L.length >= 3) break; if (com && ++pares > 1) continue; L.push(com ? { k, com } : { k }); } return { d: hoje(v), L };
}
function realiza(v, id, i){
  const o = v.e.des[id], x = o.L[i], n = (v.e.fel && v.e.fel[id] || 0) + 1, p = v.de.get(id), nome = lista(v, id)[i].nome; v.e.des = Object.assign({}, v.e.des, { [id]: { d: o.d, L: o.L.map((y, j) => j === i ? Object.assign({}, x, { ok: 1 }) : y) } }); v.e.fel = Object.assign({}, v.e.fel, { [id]: n });
  if (p){ v.sente(p, "Meu desejo aconteceu", 9, 360); v.pensa(p, "estrela", 3); } v.avisa("estrela", v.nome(id) + " realizou um desejo: " + nome.charAt(0).toLowerCase() + nome.slice(1), p || null); v.realizou = { p: id, n }; if (n % QUANTOS === 0) premia(v, id, "desejos");
}
// alguém acabou de fazer alguma coisa. com = com quem
export function fez(v, id, a, com){ const o = doDia(v, id); if (!o) return; const i = o.L.findIndex(x => !x.ok && D[x.k] && D[x.k].a && D[x.k].a.includes(a) && (!x.com || x.com === com)); if (i >= 0) realiza(v, id, i); }
export function aprendeu(v, id){ const o = doDia(v, id); if (!o) return; const i = o.L.findIndex(x => !x.ok && x.k === "subir"); if (i >= 0) realiza(v, id, i); }
// uma vez por minuto do jogo
export function tique(v){
  const e = v.e, d = hoje(v); if (v.hora() >= 5 && !v.e.onde) for (const id of e.fam) if (e.p[id] && v.ficha(id) && !doDia(v, id)) e.des = Object.assign({}, e.des, { [id]: sorteia(v, id) });
  if (v.aprendeu){ aprendeu(v, v.aprendeu.p); v.aprendeu = null; } for (const id in e.des || {}){ if (!e.fam.includes(id)){ e.des = Object.assign({}, e.des); delete e.des[id]; continue; } const o = e.des[id]; if (o.d !== d || !e.p[id]) continue; o.L.forEach((x, i) => { const W = D[x.k]; if (!x.ok && W && W.ja && W.ja(v, id)) realiza(v, id, i); }); }
}
