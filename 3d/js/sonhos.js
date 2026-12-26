// Casinha 3D · o sonho de vida: cada adulto escolhe um objetivo grande, ele anda com o que a pessoa faz de verdade, e realizar dá um presente que fica pra sempre. Só regra, sem desenho.
//  · e.son = { p: { id: { s: sonho, de: dia, alvo, m: já avisou a metade } }, n: { id: { sonho: quanto já fez } }, casas: { id: [casas visitadas] }, ok: { id: [sonhos realizados] }, bom: { id: [presentes] }, pres: { id: [três presentes] } = realizou e espera o jogador escolher, viu }
//  · trocar de sonho não apaga nada: o que já foi feito fica guardado e volta junto se a pessoa voltar pra ele
import { PROFISSOES, profissao, cargo, podeEmprego } from "./empregos.js?v=15";
import { genero, lacoDe } from "./lacos.js?v=15";
import { reais } from "./precos.js?v=15";
import { clamp } from "./base.js?v=15";
import { falta as prazo } from "./idades.js?v=15";
import * as MM from "./memorias.js?v=15";

const DIA = 1440, hoje = v => Math.floor((v.e.min - 300) / DIA), g = (f, o, a) => genero(f) === "a" ? a : o, AMIGO = 50, INIMIGO = -35;
// gosta = jeitos que combinam · faz = ações que a pessoa passa a procurar mais sozinha, e que contam · alvo = quanto precisa · um/uns = como se conta · em = móvel sem o qual não anda, e como pedir
const L = [
  { id: "galeria", nome: "Encher uma galeria", diz: "Pintar 20 quadros no cavalete.", ic: "pincel", gosta: ["artista", "romantico", "timido"], faz: ["pintar"], alvo: 20, uns: ["quadro", "quadros"], em: [["cavalete"], "um cavalete"] },
  { id: "cozinha", nome: "Mão de ouro na cozinha", diz: "Fazer 25 refeições pra família sem deixar queimar.", ic: "panela", gosta: ["cozinheiro", "comilao", "caseiro"], faz: ["cozinhar", "churrasco"], alvo: 25, uns: ["refeição", "refeições"], em: [["fogao", "churrasqueira"], "um fogão"], ev: 1 },
  { id: "musica", nome: "Viver de música", diz: "Tocar piano ou violão 25 vezes.", ic: "violao", gosta: ["artista", "brincalhao", "romantico", "paquerador"], faz: ["piano", "violao"], alvo: 25, uns: ["vez", "vezes"], em: [["piano", "violao"], "um piano ou um violão"] },
  { id: "livros", nome: "Ler a estante inteira", diz: "Ler 30 livros até o fim.", ic: "livro", gosta: ["nerd", "timido", "caseiro"], faz: ["ler"], alvo: 30, uns: ["livro", "livros"], em: [["estante", "estantinha"], "uma estante"] },
  { id: "jardim", nome: "O jardim mais bonito da rua", diz: "Cuidar das plantas e da horta 60 vezes.", ic: "broto", gosta: ["jardineiro", "organizado", "aventureiro"], faz: ["regar", "regarhorta"], alvo: 60, uns: ["vez", "vezes"], em: [["planta", "canteiro", "horta"], "uma planta ou uma horta"] },
  { id: "zerar", nome: "Zerar todos os jogos", diz: "Jogar no computador ou no fliperama 40 vezes.", ic: "controle", gosta: ["nerd", "preguicoso", "bagunceiro", "brincalhao"], faz: ["jogar", "fliper"], alvo: 40, uns: ["partida", "partidas"], em: [["mesapc", "fliperama"], "um computador ou um fliperama"] },
  { id: "fofoca", nome: "Saber de tudo antes de todo mundo", diz: "Contar 25 fofocas.", ic: "fofoca", gosta: ["fofoqueiro"], faz: ["fofocar"], alvo: 25, uns: ["fofoca", "fofocas"] },
  { id: "amigos", nome: "Ter a rua inteira como amiga", diz: "Ser amigo de 5 vizinhos ao mesmo tempo.", ic: "aceno", gosta: ["sociavel", "brincalhao", "fofoqueiro"], faz: ["conversar", "piada", "elogiar"], alvo: 5, uns: ["vizinho", "vizinhos"], ve: (v, id) => laços(v, id).filter(x => x.R.am >= AMIGO).length, falta: "Convidem os vizinhos ou façam visitas: conversa, piada e elogio aproximam." },
  { id: "inimigos", nome: "Comprar briga com a rua", diz: "Ter 3 inimigos declarados ao mesmo tempo.", ic: "raio", gosta: ["rabugento", "ciumento"], faz: ["provocar", "verdades"], alvo: 3, uns: ["inimigo", "inimigos"], ve: (v, id) => laços(v, id).filter(x => x.R.am <= INIMIGO).length, falta: "Provocar, falar umas verdades, brigar. A aba Maldoso tem de tudo." },
  { id: "amor", nome: "Casar por amor", diz: "Encontrar alguém e casar.", ic: "alianca", gosta: ["romantico", "paquerador", "ciumento"], faz: ["paquerar", "elogiar"], alvo: 4, ve: amor, conta: (v, id, n) => ["Ainda não tem ninguém", "Tem clima com alguém", "Está namorando", "Vai casar", "Casou"][n], falta: "Primeiro a amizade, depois a paquera, o namoro e o pedido.", some: (v, id) => amor(v, id) >= 4 },
  { id: "filhos", nome: "Ver dois filhos crescerem", diz: "Criar duas crianças até virarem adultas.", ic: "blocos", gosta: ["caseiro", "romantico", "organizado"], alvo: 2, uns: ["filho", "filhos"], falta: "Casais podem tentar ter um bebê ou adotar uma criança.", some: v => !(v.e.ida && v.e.ida.r) },
  { id: "cheia", nome: "Casa cheia", diz: "Morar com mais 4 pessoas debaixo do mesmo teto.", ic: "casinha", gosta: ["sociavel", "caseiro", "bagunceiro"], alvo: 4, uns: ["pessoa", "pessoas"], ve: v => v.e.fam.length - 1, falta: "Dá pra adotar uma criança ou chamar alguém muito querido pra morar junto. Cada pessoa precisa de uma cama.", some: v => v.e.fam.length > 4 },
  { id: "casas", nome: "Conhecer cada casa da rua", diz: "Fazer uma visita em 5 casas diferentes.", ic: "rua", gosta: ["aventureiro", "sociavel", "fofoqueiro"], alvo: 5, uns: ["casa", "casas"], ve: (v, id) => (v.e.son.casas[id] || []).length, falta: "Toque em Rua, escolha uma casa e faça uma visita." },
  { id: "bem", nome: "Uma vida boa", diz: "Terminar 12 dias com a pessoa feliz ou radiante.", ic: "sol", gosta: ["preguicoso", "dorminhoco", "comilao", "caseiro"], alvo: 12, uns: ["dia bom", "dias bons"], falta: "O que vale é como a pessoa está às 20h." },
  { id: "fortuna", nome: "Juntar uma bolada", ic: "moeda", gosta: ["organizado", "aventureiro", "ciumento"], din: 1, alvo: v => Math.max(8000, Math.ceil((v.saldo + 6000) / 1000) * 1000), diz: (v, id, a) => "Ter " + reais(a) + " guardados.", ve: v => Math.max(0, Math.floor(v.saldo)), conta: (v, id, n, a) => reais(n) + " de " + reais(a), falta: "Salário entra de segunda a sexta. Gastar menos no Construir ajuda." },
  // uma carreira pra cada profissão: chegar no último cargo
  ...PROFISSOES.map(p => ({ id: "c-" + p.id, carreira: p.id, din: 1, ic: p.ic, gosta: p.gosta, alvo: p.n.length - 1, nome: (v, id) => "Virar " + cargo(v.ficha(id), { c: p.id, n: p.n.length - 1 }).toLowerCase(), diz: () => "Carreira em " + p.nome.toLowerCase() + ", até o último cargo.", ve: (v, id) => { const t = v.e.trab && v.e.trab[id]; return t && t.c === p.id ? t.n : 0; },
    conta: (v, id) => { const t = v.e.trab && v.e.trab[id], f = v.ficha(id); return t && t.c === p.id ? "Agora: " + cargo(f, t).toLowerCase() + ". " + (t.n < p.n.length - 1 ? "Próximo: " + cargo(f, { c: p.id, n: t.n + 1 }).toLowerCase() : "") : "Ainda não começou nessa profissão"; }, falta: "Quem corre atrás do sonho é promovido mais rápido, ainda mais saindo de casa bem disposto.", some: (v, id) => v.ficha(id).fase === "idoso" }))
];
const DE = new Map(L.map(s => [s.id, s])), val = (x, ...a) => typeof x === "function" ? x(...a) : x;
export const sonho = id => DE.get(id) || null;
// presentes: cada um segura uma necessidade
export const PRESENTES = { energia: ["Fôlego de sobra", "cansa menos"], fome: ["Estômago de passarinho", "sente menos fome"], banheiro: ["Bexiga de ferro", "vai menos ao banheiro"], higiene: ["Sempre cheirando bem", "demora mais pra precisar de banho"], diversao: ["Se diverte com pouco", "demora mais pra ficar no tédio"], social: ["Boa companhia pra si", "sente menos falta de gente"] };
const SEGURA = .6;

function laços(v, id){ const M = new Set(v.rua ? v.rua.moradores() : []), r = []; for (const k in v.e.rel){ const [a, b] = k.split("|"), q = a === id ? b : b === id ? a : null; if (q && M.has(q)) r.push({ q, R: v.e.rel[k] }); } return r; }
function amor(v, id){ let n = 0; for (const k in v.e.rel){ if (!k.split("|").includes(id)) continue; const R = v.e.rel[k], l = lacoDe(R); n = Math.max(n, l === "casados" ? 4 : l === "noivos" ? 3 : l === "namoro" ? 2 : R.ro > 20 ? 1 : 0); } return n; }

export function inicia(v){ if (!v.e.son) v.e.son = { p: {}, n: {}, casas: {}, ok: {}, bom: {}, pres: {} }; return v.e.son; }
export const pode = (v, id) => { const f = v.ficha(id); return !!f && f.idade === "adulto" && v.e.fam.includes(id); };
export const atual = (v, id) => { const o = v.e.son && v.e.son.p[id]; return o && DE.has(o.s) ? o : null; };
const some = (v, id, S) => !!((S.din && !v.e.din) || (S.some && S.some(v, id)) || (v.e.son.ok[id] || []).includes(S.id));
// tudo que a tela precisa saber de um sonho desta pessoa
export function conta(v, id, s, alvo){
  inicia(v); const S = DE.get(s), a = alvo || val(S.alvo, v, id), bruto = S.ve ? S.ve(v, id) : (v.e.son.n[id] || {})[s] || 0, n = Math.min(bruto, a), t = S.carreira && v.e.trab && v.e.trab[id], q = clamp((n + (t && t.c === S.carreira && n < a ? t.d / 100 : 0)) / a, 0, 1);
  const u = S.uns, txt = S.din && !v.e.din ? "Esperando: só anda jogando com dinheiro" : S.conta ? S.conta(v, id, n, a) : n + " de " + a + " " + (a === 1 ? u[0] : u[1]);
  let falta = S.falta || ""; if (S.em && !S.em[0].some(x => v.tem(x)) && !v.e.onde) falta = "Falta " + S.em[1] + " em casa."; else if (S.carreira && v.e.din && !(t && t.c === S.carreira)) falta = podeEmprego(v, id, S.carreira) || "Procure essa vaga em Dinheiro e trabalho."; const d = S.carreira && v.e.din ? prazo(v, id) : null; if (d != null && d < 30) falta += (/[.!?]$/.test(falta) ? " " : ". ") + "A aposentadoria chega em " + (d || 1) + (d > 1 ? " dias." : " dia.");
  return { id: s, ic: S.ic, nome: val(S.nome, v, id), diz: val(S.diz, v, id, a), alvo: a, n, q, txt, falta, comecou: q > 0, feito: bruto >= a && !(S.din && !v.e.din), combina: v.ficha(id).tracos.filter(x => S.gosta.includes(x)).length };
}
// os sonhos que esta pessoa pode ter, os que mais combinam primeiro. Nunca um que já nasceria pronto
export function lista(v, id){ inicia(v); if (!pode(v, id)) return []; const o = atual(v, id); return L.filter(S => !some(v, id, S) && !(o && o.s === S.id)).map(S => conta(v, id, S.id)).filter(c => !c.feito || (v.e.son.n[id] || {})[c.id]).sort((a, b) => b.combina - a.combina); }

// ---- os comandos do jogador
export function aplicar(v, c){
  const s = inicia(v); if (!v.e.fam.includes(c.p)) return false; const f = v.ficha(c.p);
  if (c.t === "presente"){ const P = s.pres[c.p]; if (!P || !P.includes(c.v)) return false; delete s.pres[c.p]; (s.bom[c.p] = s.bom[c.p] || []).push(c.v); v.avisa("estrela", f.nome + " agora " + PRESENTES[c.v][1], v.de.get(c.p)); return true; }
  if (!pode(v, c.p) || !DE.has(c.s) || (s.p[c.p] && s.p[c.p].s === c.s) || !lista(v, c.p).some(x => x.id === c.s)) return false;
  s.p[c.p] = { s: c.s, de: hoje(v), alvo: val(DE.get(c.s).alvo, v, c.p) }; s.viu = 1; v.avisa("estrela", "O sonho de " + f.nome + " agora é: " + val(DE.get(c.s).nome, v, c.p).replace(/^./, x => x.toLowerCase()), v.de.get(c.p)); return true;
}

// ---- o que conta. Só o sonho de agora anda
function mais(v, id, k = 1){ const o = atual(v, id); if (!o) return; const N = v.e.son.n[id] = v.e.son.n[id] || {}; N[o.s] = (N[o.s] || 0) + k; }
export function fez(v, id, a, ev){ const o = v.e.fam.includes(id) && atual(v, id), S = o && DE.get(o.s); if (S && !S.ve && S.faz && S.faz.includes(a) && !!S.ev === !!ev) mais(v, id); }
export function cresceu(v, f){ for (const q of v.e.fam){ const o = atual(v, q); if (o && o.s === "filhos" && (f.pais || []).includes(q)) mais(v, q); } }
export const puxa = (v, id, a) => { const o = atual(v, id), F = o && DE.get(o.s).faz; return F && F.includes(a) ? 1.5 : 1; };
export const segura = (v, id, n) => { const b = v.e.son && v.e.son.bom[id]; return b && b.includes(n) ? SEGURA : 1; };

// uma vez por minuto do jogo
export function tique(v, h){
  const e = v.e, s = inicia(v); if ((v._st = (v._st || 0) + h) < 1) return; v._st = 0;
  if (!s.viu && e.min % DIA > 600 && !Object.keys(s.p).length){ s.viu = 1; v.avisa("estrela", "Cada adulto pode ter um sonho de vida. Toque na estrela, do lado do nome", null); }
  for (const c of ["p", "pres"]) for (const id in s[c]) if (!e.fam.includes(id)) delete s[c][id];
  if (e.onde && v.rua && v.rua.r.mora[e.onde.casa]) for (const id of e.onde.quem) if (e.fam.includes(id) && v.ficha(id).idade === "adulto"){ const C = s.casas[id] = s.casas[id] || []; if (!C.includes(e.onde.casa)) C.push(e.onde.casa); }
  for (const id in s.p){
    const o = atual(v, id), f = v.ficha(id); if (!o){ delete s.p[id]; continue; } const S = DE.get(o.s), p = v.de.get(id);
    if (o.s === "bem" && v.hora() >= 20 && o.dia !== hoje(v)){ o.dia = hoje(v); const q = p || v.quem(id); if (q && v.humor(q) >= 62) mais(v, id); }
    const c = conta(v, id, o.s, o.alvo); if (S.carreira && f.fase === "idoso" && !c.feito){ delete s.p[id]; v.avisa("nuvem", f.nome + " se aposentou antes de " + c.nome.toLowerCase() + ". Dá pra escolher outro sonho", p); continue; }
    if (!c.feito){ if (!o.m && c.q >= .5){ o.m = 1; v.avisa("estrela", f.nome + " já está na metade do sonho", p); } continue; }
    // realizou: espera a pessoa estar em cena e de pé pra comemorar
    if (!p || p.dormindo || p.par || p.tranca || p.desliza || e.fogo || (p.s.pl && p.s.pl.k !== "visita") || (p.acao && !p.acao.auto)) continue; realiza(v, p, c);
  }
}
// três presentes pra escolher. por = de onde veio, se não foi de um sonho
export function premia(v, id, por){
  const s = inicia(v), tem = s.bom[id] || [], P = Object.keys(PRESENTES).filter(k => !tem.includes(k)), T = []; if (s.pres[id]) return false; while (T.length < 3 && P.length) T.push(P.splice(Math.floor(v.sorte() * P.length), 1)[0]); if (!T.length) return false; s.pres[id] = T; s.por = Object.assign({}, s.por, { [id]: por || "" }); return true;
}
function realiza(v, p, c){
  const s = v.e.son, id = p.id; delete s.p[id]; (s.ok[id] = s.ok[id] || []).push(c.id);
  premia(v, id);
  v.avisa("estrela", p.nome + " realizou o sonho: " + c.nome.toLowerCase() + "!", p); if (v.rua) v.rua.noticia("estrela", p.nome + " realizou o sonho da vida: " + c.nome.toLowerCase(), [id]); MM.marca(v, id, "sonho", null, null, c.nome.toLowerCase()); v.sente(p, "Realizei meu sonho", 14, 3 * DIA); for (const q of v.gente) if (q !== p && q.nosso) v.sente(q, "Orgulho de " + p.nome, 6, 600);
  v.largaTudo(p); p.ry = .6; v.poe(p, { a: "realizou", auto: 1 }); p.folga = 0;
}
// pra tela: nome de um sonho já realizado
export const nomeDoSonho = (v, id, s) => DE.has(s) ? val(DE.get(s).nome, v, id) : "";
