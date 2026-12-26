// Casinha 3D · a loja da família: abrir, repor o estoque, pôr preço, contratar vizinho, atender e crescer. Só regra, sem desenho.
//  · e.neg = { t: tipo, nome, nv: tamanho (1 a 3), p: preço (0 barato, 1 justo, 2 caro), est: [[na prateleira, no depósito] de cada produto], f: fama (0 a 100), func: [{ id, xp, dev }], auto: repõe sozinha, inv: quanto já custou, dia: { d, v: vendas, r: entrou, c: custo do que saiu, per: clientes perdidos, fim }, hist: [{ d, l: lucro, v }] }
//  · com a família lá dentro, os clientes são gente de verdade: olham a prateleira, fazem fila e pagam a quem estiver no caixa. Longe dali, as mesmas contas andam por minuto
//  · quem cuida da loja tem o "emprego" c: "loja" (empregos.js): sem salário, fica com o lucro. A planta está em cidade.js e as tarefas, em tarefas.js
import { clamp, hash } from "./base.js?v=15";
import { CAT } from "./catalogo.js?v=15";
import { paraMundo } from "./base.js?v=15";
import { reais } from "./precos.js?v=15";
import * as EC from "./economia.js?v=15";

const DIA = 1440, H0 = 9, H1 = 18, hoje = v => Math.floor(v.e.min / DIA);
export const TIPOS = {
  flor: { nome: "Floricultura", ic: "flores", sug: "Flor do Dia", cor: ["#dff0d8", "#4f9e6d"], sobre: "Buquês, vasos e mudas.", prod: [["Buquê", 14, 26], ["Vaso de planta", 22, 40], ["Arranjo de festa", 36, 64]] },
  doce: { nome: "Doceria", ic: "bolo", sug: "Doce Encontro", cor: ["#fbd3dc", "#c9587c"], sobre: "Docinhos, tortas e bolos de festa.", prod: [["Caixa de docinhos", 13, 25], ["Torta", 23, 42], ["Bolo de festa", 38, 66]] },
  livro: { nome: "Livraria", ic: "livro", sug: "Era Uma Vez", cor: ["#f3e3c3", "#8a5a3c"], sobre: "Gibis, romances e livros de arte.", prod: [["Gibi", 12, 23], ["Romance", 21, 38], ["Livro de arte", 40, 72]] },
  brinq: { nome: "Loja de brinquedos", ic: "blocos", sug: "Faz de Conta", cor: ["#cfe6f7", "#e0683f"], sobre: "Blocos, bichos de pelúcia e trenzinhos.", prod: [["Blocos de montar", 13, 25], ["Bicho de pelúcia", 22, 41], ["Trenzinho", 42, 74]] },
  roupa: { nome: "Brechó", ic: "camiseta", sug: "De Novo Novo", cor: ["#e6dbf5", "#7a5fb8"], sobre: "Camisetas, vestidos e casacos com história.", prod: [["Camiseta", 11, 22], ["Vestido", 22, 41], ["Casaco", 37, 66]] }
};
export const ABRIR = 1800, AMPLIA = [0, 1800, 3200], SALARIO = 90, FIXO = [20, 35, 55], CAPAZ = [6, 10, 16], DEPOSITO = [18, 30, 50], PRECOS = [["Barato", .85, 1.3], ["Justo", 1, 1], ["Caro", 1.22, .66]], NIVEL = ["Lojinha", "Loja", "Lojão"];
// o lugar na cidade: um objeto só, que muda de roupa conforme a loja. Sem loja, é um ponto vago
export const LOJA = { id: "loja", nome: "Ponto vago", em: "Na loja", ao: "à loja", cor: ["#d9d3c8", "#8d8798"], h: [H0, H1], sab: 1, ic: "chave", sobre: "Um salão vazio, bom pra abrir um negócio.", trab: [], pl: null };
export function veste(v){ const N = v.e.neg, T = N && TIPOS[N.t], k = T ? N.t + N.nv + N.nome : ""; if (LOJA.k === k) return false; LOJA.k = k; LOJA.pl = T ? { t: N.t, nv: N.nv, nome: N.nome } : null; Object.assign(LOJA, T ? { nome: N.nome, cor: T.cor, ic: T.ic, sobre: T.sobre } : { nome: "Ponto vago", cor: ["#d9d3c8", "#8d8798"], ic: "chave", sobre: "Um salão vazio, bom pra abrir um negócio." }); return true; }

const troca = (v, o) => { v.e.neg = Object.assign({}, v.e.neg, o); }, dono = (v, id) => !!(v.e.trab && v.e.trab[id] && v.e.trab[id].c === "loja");
export const temLoja = v => !!(v.e.din && v.e.neg), abreHoje = d => d % 7 !== 6, aberta = v => { const H = v.hora(); return temLoja(v) && abreHoje(hoje(v)) && H >= H0 && H < H1; };
export const func = (v, id) => v.e.neg && v.e.din ? v.e.neg.func.find(x => x.id === id) || null : null, turnoFunc = d => abreHoje(d) ? [H0, H1] : null;
export const dentro = v => !!v.e.onde && v.e.onde.casa === "loja";
// quem está cuidando da loja agora
export const cuidando = v => [...v.e.fam.filter(id => { const s = v.e.p[id]; return dono(v, id) && s && s.fora && s.fora.k === "trab"; }), ...v.e.neg.func.map(x => x.id)];
export const custo = (v, i) => Math.max(1, Math.round(TIPOS[v.e.neg.t].prod[i][1] * (1 + (EC.procura(v, v.e.neg.t) - 1) * .35))), venda = (v, i) => Math.max(1, Math.round(TIPOS[v.e.neg.t].prod[i][2] * PRECOS[v.e.neg.p][1] * (1 + (EC.procura(v, v.e.neg.t) - 1) * .5)));
export const cabem = (v, i) => { const N = v.e.neg; return CAPAZ[N.nv - 1] + DEPOSITO[N.nv - 1] - N.est[i][0] - N.est[i][1]; }, repor = v => v.e.neg.est.reduce((t, _, i) => t + cabem(v, i) * custo(v, i), 0);
// clientes por hora. Com alguém da casa no balcão vem mais gente
export function taxa(v){ const N = v.e.neg, tem = N.est.filter(x => x[0] + x[1] > 0).length; return [.82, 1.32, 1.85][N.nv - 1] * (.6 + .8 * N.f / 100) * PRECOS[N.p][2] * EC.procura(v, N.t) * (hoje(v) % 7 === 5 ? 1.3 : 1) * (tem ? .4 + .2 * tem : 0); }
const fama = (v, x) => troca(v, { f: +clamp(v.e.neg.f + (x > 0 ? x * (100 - v.e.neg.f) / 60 : x), 2, 100).toFixed(2) });
export const estrelas = v => Math.round(v.e.neg.f / 10) / 2, comoFama = f => f > 80 ? "A cidade toda fala bem" : f > 60 ? "Bem falada" : f > 38 ? "Conhecida na rua" : f > 18 ? "Pouca gente conhece" : "Mal falada";

// ---- vender
function escolhe(v){ const N = v.e.neg, W = [5, 3, 2]; let s = v.sorte() * 10, i = W.findIndex(w => (s -= w) <= 0); if (i < 0) i = 0; if (N.est[i][0] > 0) return i; const L = [0, 1, 2].filter(q => N.est[q][0] > 0); return L.length && v.sorte() < .5 ? L[Math.floor(v.sorte() * L.length)] : -1; }
function perdeu(v, x = 1){ const D = v.e.neg.dia; troca(v, { dia: Object.assign({}, D, { per: D.per + 1 }) }); fama(v, -x); }
function vende(v, i, n){ const N = v.e.neg, q = Math.min(n, N.est[i][0]); if (!q) return 0; const r = venda(v, i) * q, D = N.dia; troca(v, { est: N.est.map((x, k) => k === i ? [x[0] - q, x[1]] : x), dia: Object.assign({}, D, { v: D.v + q, r: D.r + r, c: D.c + custo(v, i) * q }) }); v.e.din = { g: v.e.din.g + r }; fama(v, [.55, .3, .02][N.p]); return r; }
// do depósito pra prateleira, até n peças, sempre no produto mais vazio
export function repoe(v, n){ let fez = 0; for (; n > 0; n--){ const N = v.e.neg, C = CAPAZ[N.nv - 1], i = N.est.map((x, k) => [x[0], k]).filter(([a, k]) => a < C && N.est[k][1] > 0).sort((a, b) => a[0] - b[0])[0]; if (!i) break; troca(v, { est: N.est.map((x, k) => k === i[1] ? [x[0] + 1, x[1] - 1] : x) }); fez++; } return fez; }
export const daRepor = v => { const N = v.e.neg, C = N && CAPAZ[N.nv - 1]; return !!N && N.est.some(x => x[0] < C && x[1] > 0); };
function compra(v, i, n){ const q = Math.min(n, cabem(v, i)), x = q * custo(v, i); if (q < 1 || v.saldo < x) return false; const N = v.e.neg, a = Math.min(q, CAPAZ[N.nv - 1] - N.est[i][0]); v.e.din = { g: v.e.din.g - x }; troca(v, { est: N.est.map((y, k) => k === i ? [y[0] + a, y[1] + q - a] : y) }); return true; }

// ---- quem pode trabalhar na loja
const OCUPADO = new Set(["hideo", "marcos"]); // já tocam o próprio lugar na cidade
export function podeContratar(v, id){
  const N = v.e.neg, f = v.ficha(id), R = v.rua; if (!f || f.idade !== "adulto") return "Só adulto trabalha"; if (f.fase === "idoso") return "Já se aposentou"; if (func(v, id)) return "Já trabalha na loja"; if (OCUPADO.has(id)) return "Já tem o próprio trabalho na cidade"; if (N.func.length >= N.nv) return N.nv < 3 ? "Ampliando a loja, cabe mais gente" : "A equipe está completa"; const M = R.melhor(id); return !M.con ? "Vocês ainda não se conhecem" : M.am < 0 ? "Não quer trabalhar com vocês" : "";
}
export const jeitoDe = f => f.tracos.some(t => ["organizado", "sociavel"].includes(t)) ? "Leva jeito pra loja" : f.tracos.some(t => ["bagunceiro", "preguicoso", "rabugento"].includes(t)) ? "Vai precisar de paciência" : "";
const rende = (v, id) => { const q = func(v, id), f = v.ficha(id); if (!q) return 1.05; const j = jeitoDe(f); return (j ? j[0] === "L" ? 1 : .78 : .9) + Math.min(.15, q.xp * .01); };

// ---- os comandos do jogador
export function aplicar(v, c){
  const e = v.e, N = e.neg; if (!e.din) return false; const ic = N && TIPOS[N.t].ic;
  if (c.f === "abre"){
    const T = TIPOS[c.v]; if (N || !T || v.saldo < ABRIR) return false; const nome = limpaNome(c.nome) || T.sug; e.din = { g: e.din.g - ABRIR }; e.neg = { t: c.v, nome, nv: 1, p: 1, est: T.prod.map(() => [CAPAZ[0], 0]), f: 40, func: [], auto: 0, inv: ABRIR, dia: { d: hoje(v), v: 0, r: 0, c: 0, per: 0 }, hist: [] }; veste(v); v.avisa(T.ic, nome + " é de vocês! Falta escolher quem cuida da loja", null); for (const p of v.nossos()) if (p.idade !== "bebe") v.sente(p, "A loja é nossa", 10, 1440); if (v.rua) v.rua.noticia(T.ic, "Abriu uma loja nova na cidade: " + nome, []); return true;
  }
  if (!N) return false;
  if (c.f === "preco"){ if (!PRECOS[c.v]) return false; troca(v, { p: c.v | 0 }); return true; }
  if (c.f === "auto"){ troca(v, { auto: c.v ? 1 : 0 }); return true; }
  if (c.f === "nome"){ const n = limpaNome(c.v); if (!n || dentro(v)) return false; troca(v, { nome: n }); veste(v); return true; }
  if (c.f === "compra") return !!N.est[c.k] && compra(v, c.k, clamp(c.n | 0, 1, 99));
  if (c.f === "repor") return enche(v, 0) > 0;
  if (c.f === "contrata"){ if (podeContratar(v, c.v)) return false; troca(v, { func: [...N.func, { id: c.v, xp: 0 }] }); if (v.rua._pas) v.rua._pas.clear(); const R = v.rel(c.v, v.rua.melhor(c.v).com || e.fam[0]); R.am = Math.min(100, R.am + 6); v.avisa("abraco", v.nome(c.v) + " agora trabalha na loja, de segunda a sábado", null); v.rua.noticia(ic, v.nome(c.v) + " foi trabalhar na loja " + N.nome, [c.v]); return true; }
  if (c.f === "demite"){ if (!func(v, c.v)) return false; sai(v, c.v); const M = v.rua.melhor(c.v); if (M.com) v.rel(c.v, M.com).am = Math.max(-100, M.am - 12); v.avisa("partido", v.nome(c.v) + " não trabalha mais na loja", null); return true; }
  if (c.f === "amplia"){ if (podeAmpliar(v)) return false; const x = AMPLIA[N.nv]; e.din = { g: e.din.g - x }; troca(v, { nv: N.nv + 1, inv: N.inv + x }); veste(v); v.avisa(ic, "A loja cresceu: cabe mais coisa, mais gente e mais freguês", null); return true; }
  if (c.f === "vende"){ if (podeVender(v)) return false; const x = quantoVale(v); e.din = { g: e.din.g + x }; if (e.trab){ const T = Object.assign({}, e.trab); for (const id in T) if (T[id].c === "loja") delete T[id]; e.trab = T; } e.neg = null; veste(v); v.avisa("moeda", N.nome + " foi vendida por " + reais(x), null); if (v.rua) v.rua.noticia("chave", N.nome + " fechou as portas", []); return true; }
  return false;
}
export const limpaNome = t => String(t || "").replace(/[^\p{L} ]/gu, "").replace(/\s+/g, " ").trim().slice(0, 14).trim();
export const podeAmpliar = v => { const N = v.e.neg; return N.nv > 2 ? "Já é do maior tamanho" : dentro(v) ? "Só com todo mundo fora da loja" : v.saldo < AMPLIA[N.nv] ? "Faltam " + reais(AMPLIA[N.nv] - Math.max(0, v.saldo)) : ""; }, podeVender = v => dentro(v) ? "Só com todo mundo fora da loja" : v.e.fam.some(id => dono(v, id) && v.e.p[id].fora) ? "Só depois que a loja fechar" : "";
export const quantoVale = v => Math.round((v.e.neg.inv * .6 + v.e.neg.est.reduce((t, x, i) => t + (x[0] + x[1]) * custo(v, i) * .5, 0)) / 10) * 10;
function enche(v, sobra){ let n = 0; for (;;){ const N = v.e.neg, i = N.est.map((x, k) => [x[0] + x[1], k]).filter(([, k]) => cabem(v, k) > 0).sort((a, b) => a[0] - b[0])[0]; if (!i || v.saldo - custo(v, i[1]) < sobra || !compra(v, i[1], 1)) return n; n++; } }
const sai = (v, id) => { troca(v, { func: v.e.neg.func.filter(x => x.id !== id) }); if (v.rua && v.rua._pas) v.rua._pas.clear(); };

// ---- o dia a dia, uma vez por minuto do jogo
export function tique(v){
  const e = v.e, R = v.rua; veste(v); if (!temLoja(v) || !R) return; const d = hoje(v), H = v.hora(), M = new Set(R.moradores()); for (const x of e.neg.func) if (!M.has(x.id)) sai(v, x.id);
  if (e.neg.dia.d !== d){ fecha(v); troca(v, { dia: { d, v: 0, r: 0, c: 0, per: 0 } }); } if (H >= H1 && !e.neg.dia.fim) return fecha(v);
  if (e.neg.auto && H >= 8 && H < H1 && e.neg.dia.enc == null && abreHoje(d)){ const g = v.saldo, n = enche(v, 150); troca(v, { dia: Object.assign({}, e.neg.dia, { enc: 1 }) }); if (n) v.avisa("sacola", "Chegou mercadoria na loja: " + reais(g - v.saldo), null); }
  if (!aberta(v)) return; const T = cuidando(v); if (e.min % 5 < 1 && (T.length || dentro(v))) repoe(v, dentro(v) ? e.neg.func.length : T.length * 2); if (dentro(v) || !T.length) return;
  const q = Math.min(taxa(v) * (T.some(id => dono(v, id)) ? 1.25 : 1), T.reduce((t, id) => t + 1.5 * rende(v, id), 0)) / 60; if (v.sorte() > q) return; const i = escolhe(v); if (i < 0) return perdeu(v, .8); vende(v, i, 1 + (v.sorte() < .35)); repoe(v, 1);
}
// fim do dia: paga a equipe, as contas da loja, e diz como foi
function fecha(v){
  const e = v.e, N = e.neg, D = N.dia; if (D.fim) return; if (!abreHoje(D.d)) return troca(v, { dia: Object.assign({}, D, { fim: 1 }) }); const fam = v.e.fam.some(id => dono(v, id) && e.trab[id].foi === D.d), ab = N.func.length || fam || D.v > 0; let s = 0; if (!ab){ troca(v, { dia: Object.assign({}, D, { fim: 1 }), hist: [{ d: D.d, l: 0, v: 0 }, ...N.hist].slice(0, 7) }); return fama(v, -1); }
  const vao = []; const F = N.func.map(x => { const p = Math.max(0, Math.min(SALARIO, v.saldo - s)); s += p; const dev = p < SALARIO ? (x.dev || 0) + 1 : 0; if (dev > 2) vao.push(x.id); const R = v.rua.melhor(x.id); if (R.com && !dev) v.mexe({ id: x.id }, { id: R.com }, .8, 0); return { id: x.id, xp: x.xp + 1, dev }; }); const fx = Math.max(0, Math.min(FIXO[N.nv - 1], v.saldo - s)); s += fx; e.din = { g: e.din.g - s };
  const l = D.r - D.c - s; troca(v, { func: F, dia: Object.assign({}, D, { fim: 1, s }), hist: [{ d: D.d, l, v: D.v }, ...N.hist].slice(0, 7) }); v.avisa(TIPOS[N.t].ic, N.nome + " fechou o dia com " + D.v + (D.v === 1 ? " venda e " : " vendas e ") + (l >= 0 ? "lucro de " + reais(l) : "prejuízo de " + reais(-l)) + (D.per > 2 ? ". " + D.per + " clientes saíram de mãos vazias" : ""), null);
  for (const id of vao){ sai(v, id); v.avisa("partido", v.nome(id) + " saiu da loja: ficou três dias sem receber direito", null); } if (N.est.every(x => x[0] + x[1] < 3)) v.avisa("sacola", "A loja está quase sem nada pra vender: falta repor o estoque", null);
}

// ---- lá dentro: a equipe e os clientes de verdade
// quem é da família tem a vez no caixa: a equipe vai cuidar das prateleiras
const caixaLivre = (v, a) => { const M = v.mv.get("caixa1"), A = M && CAT.caixa.atras[a]; if (!A) return true; const [x, z] = paraMundo(M, A.x, A.z); return !v.gente.some(q => q.nosso && Math.hypot(q.x - x, q.z - z) < .6); };
export const postos = v => temLoja(v) && aberta(v) ? v.e.neg.func.map((x, n) => { const cx = a => caixaLivre(v, a) ? ["caixa1", "a" + a] : ["exp" + (n + 1), 0, "pega"]; return [x.id, H0, H1, n % 2 ? [cx(1), ["exp" + (n + 1), 0, "pega"], ["exp3", 0, "pega"]] : [cx(0), ["exp1", 0, "pega"], ["exp2", 0, "pega"]]]; }) : [];
// de tempos em tempos alguém resolve entrar. Vem da rua, da equipe dos outros lugares que está de folga, ou é gente da cidade
export function fregues(R, lugarzinho){
  const v = R.v, e = v.e, on = e.onde; if (!aberta(v) || v.hora() > H1 - .7) return; const F = on.fre || (on.fre = {}), n = v.gente.filter(p => F[p.id] === 1).length + Object.keys(on.vem || {}).filter(id => F[id] === 1 && !v.de.has(id)).length; if (e.min < (on.prox || 0) || n >= 2 + e.neg.nv || v.gente.length >= 9) return; on.prox = Math.round(e.min + 60 / Math.max(.25, taxa(v) * 1.9) * (.6 + v.sorte() * .8)); if (v.sorte() > taxa(v) * 4) return;
  const foi = on.foi || (on.foi = {}), C = [...R.moradores().filter(id => R.agenda(id) === "casa" && v.ficha(id).idade !== "crianca" && v.ficha(id).idade !== "bebe" && !func(v, id)), ...lugarzinho].filter(id => !v.de.has(id) && !e.fam.includes(id) && !(foi[id] > e.min)); if (!C.length) return; const id = C[Math.floor(v.sorte() * C.length)]; F[id] = 1; foi[id] = Math.round(e.min + 170); on.vem = Object.assign({}, on.vem, { [id]: Math.round(e.min + 85) });
}
const caixaDe = v => v.mv.get("caixa1"), vaiEmbora = (v, p) => { const on = v.e.onde; if (!on || !on.fre) return; on.fre[p.id] = 2; on.vem = Object.assign({}, on.vem, { [p.id]: 0 }); };
export const compraAqui = (v, p) => !p.nosso && dentro(v) && !!(v.e.onde.fre && v.e.onde.fre[p.id] === 1);
const noCaixa = v => { const M = caixaDe(v); if (!M) return null; for (const a of CAT.caixa.atras){ const [x, z] = paraMundo(M, a.x, a.z), q = v.gente.find(q => Math.hypot(q.x - x, q.z - z) < .5 && !q.par && (q.nosso ? q.acao && q.acao.a === "t_atende" : q.s.pl && q.s.pl.k === "posto")); if (q) return q; } return null; };
export const fila = v => v.gente.filter(p => p.faz && p.faz.ate === "caixa").length;
export function atendido(v, p, s){ const q = noCaixa(v); if (q){ s.at = (s.at || 0) + (s.t - (s.u || 0)); if (s.at > 5){ p.s.at = q.id; return true; } } s.u = s.t; p.gesto = s.t > 22 && s.t % 9 < 3 ? "aceno" : null; if (s.t > 45){ p.s.at = null; return true; } return false; }
export function evento(v, p, s){
  const e = v.e; if (!e.neg) return; if (s.ev === "repos"){ const n = repoe(v, 8); if (n) v.pensa(p, "certo", 1.6); return; }
  if (s.ev === "arrumou"){ if ((p.s.arr || 0) < e.min - 90){ p.s.arr = Math.round(e.min); fama(v, .8); } return; }
  if (s.ev === "chamou"){ const on = e.onde; if (on && !((p.s.cha || 0) > e.min - 60)){ p.s.cha = Math.round(e.min); on.prox = 0; fama(v, .3); } return; }
  if (s.ev === "escolheu"){ if (e.neg.p === 2 && v.sorte() < .3){ v.pensa(p, "moeda", 2.4); v.avisa("moeda", p.nome + " achou caro e foi embora", p); perdeu(v, .6); vaiEmbora(v, p); return v.larga(p); } const i = escolhe(v); if (i < 0){ v.pensa(p, "partido", 2.4); v.avisa("sacola", p.nome + " não achou o que queria", p); perdeu(v, 1.2); vaiEmbora(v, p); return v.larga(p); } p.s.quer = [i, 1 + (v.sorte() < .35)]; return; }
  if (s.ev === "levou"){ vaiEmbora(v, p); const a = p.s.at && v.de.get(p.s.at), Q = p.s.quer || [0, 1]; delete p.s.at; delete p.s.quer; if (!a){ perdeu(v, 2.5); v.pensa(p, "raio", 2.4); return v.avisa("relogio", p.nome + " cansou de esperar no caixa e foi embora", p); } const r = vende(v, Q[0], Q[1]); if (!r) return perdeu(v, 1); fama(v, .5); v.pensa(p, "sacola", 2.4); v.avisa("moeda", p.nome + " levou " + TIPOS[e.neg.t].prod[Q[0]][0].toLowerCase() + (Q[1] > 1 ? " (2)" : "") + ": " + reais(r), a); if (a.nosso){ v.sinal(a, p, v.mexe(a, p, 1.5, 0)); a.s.vend = (a.s.vend || 0) + 1; if (a.s.vend % 5 === 0) v.sente(a, "Loja cheia", 5, 240); } }
}
// chegou do turno: sem salário, o que entrou já está na conta
export function voltou(v, id, cap){ const N = v.e.neg; if (!N) return; if (cap > 0) fama(v, cap * 2.5); v.avisa(TIPOS[N.t].ic, v.nome(id) + " voltou da loja. Hoje entraram " + reais(N.dia.r) + " em vendas", null); }
