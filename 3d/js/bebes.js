// Casinha 3D · gravidez, chegada e cuidados com o bebê. Só regra, sem desenho.
//  · e.tent = { mae: { com, t } } = estão tentando, e em t sai a resposta · e.grav = { mae: { com, de, ate, des: { n, ate } | null, dia, hora: 1 chegou a hora } } · e.nome = { bebe: 1 } = esperando o jogador escolher o nome
//  · o bebê (idade "bebe") não tem fila nem ação: quem cuida é que faz. Ele sente, chora, dorme, engatinha, e mais pra frente anda e fala
//  · s.dorme = 1 dormindo · s.choro = { k: "fome" | "fralda" | "sono" | "colo", de } · s.bb = { anda, fala, q: quem levantou por último } · p.colo = em que colo está (só em cena, nunca guardado)
//  · quem cuida tem uma ação com com = o bebê. O passo "faz" leva bb = o bebê e da = o que ele ganha naquele tempo
import * as FE from "./festas.js?v=25";
import { lugar } from "./planta.js?v=25";
import { ehBebe, ehAdulto, menor, foraComigo } from "./fases.js?v=25";
import { clamp } from "./base.js?v=25";
import { mix, SO_ADULTO } from "./vizinhos.js?v=25";
import { genero } from "./lacos.js?v=25";
import { nova } from "./novidades.js?v=25";
import { CABEM } from "./rua.js?v=25";
import { limpaNome } from "./fichas.js?v=25";
import { marca } from "./memorias.js?v=25";
import { salario, volta } from "./empregos.js?v=25";
import { reais } from "./precos.js?v=25";
import { maisLixo } from "./limpeza.js?v=25";
import * as ID from "./idades.js?v=25";

const DIA = 1440, ESPERA = [4, 8, 4, 2], CRECHE = 70, LANCHE = 12, ACHA = .62; // dias de gravidez em cada ritmo dos anos
const DESEJOS = ["pastel de feira", "melancia gelada", "bolo de milho", "pão de queijo", "jabuticaba", "tapioca", "sorvete de creme", "picles com goiabada"];
const NEC_B = { fome: "Com fome", banheiro: "Fralda suja", energia: "Com sono", social: "Quer colo", diversao: "Quer brincar", higiene: "Precisa de um banho" };
const hora = v => v.hora(), noite = v => hora(v) >= 19.8 || hora(v) < 6.3, dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
export const idadeB = (v, id) => { const I = v.e.ida; return I && I.f[id] != null ? I.f[id] : .5; };
const bb = p => p.s.bb || (p.s.bb = { anda: 0, fala: 0 });
export const anda = (v, p) => idadeB(v, p.id) + bb(p).anda * .3 >= .7, fala = (v, p) => idadeB(v, p.id) + bb(p).fala * .3 >= .72, engatinha = (v, p) => idadeB(v, p.id) >= .3;
export const passo = p => p.bbAnda ? .42 : .3; // o quanto a velocidade dele é da de um adulto
export const chama = (v, p) => !!p.s.choro || !!cuidador(v, p);
export const fase = (v, id) => { const p = v.de.get(id), x = p || { id, s: v.e.p[id] || {} }; return anda(v, x) ? "Já anda" : engatinha(v, x) ? "Engatinha" : "Recém-nascid" + genero(v.ficha(id)); };

// ---- o que ele sente
export function gasta(v, p, h){
  const n = p.nec, d = p.s.dorme, novo = !engatinha(v, p), c = (k, q) => n[k] = clamp(n[k] - q * h, 0, 100);
  c("fome", d ? novo ? .17 : .1 : novo ? .26 : .23); c("banheiro", d ? .09 : .19); c("energia", d ? p.vaga ? -.38 : -.3 : .2); c("higiene", .04); if (!d){ c("diversao", .13); c("social", .11); }
  if (p.s.sent.length) p.s.sent = p.s.sent.filter(x => x.ate > v.e.min);
}
const LIM = { fome: 34, banheiro: 26, energia: 11, social: 15 }, CHORO = { fome: "fome", banheiro: "fralda", energia: "sono", social: "colo" }, DE = { fome: "fome", fralda: "banheiro", sono: "energia", colo: "social" };
export function estado(v, p){ return p.s.choro ? "Chorando" : p.s.dorme ? "Dormindo" : p.colo ? "No colo" : ["fome", "banheiro", "energia", "social", "diversao"].every(k => p.nec[k] > 40) ? "Feliz da vida" : "Bem"; }
export function porque(v, p){ if (p.s.choro) return NEC_B[DE[p.s.choro.k]]; if (p.s.dorme) return ""; let k = null; for (const q in NEC_B) if (p.nec[q] < 36 && (!k || p.nec[q] < p.nec[k])) k = q; return k ? NEC_B[k] : ""; }

const cuida = (c, id) => (!!c.acao && c.acao.com === id) || (!c.acao && c.s.fila.some(a => a.com === id));
export const cuidador = (v, p) => v.gente.find(c => c !== p && !ehBebe(c) && (cuida(c, p.id) || c.s.fila.some(a => a.com === p.id && !a.auto))) || null;
function solta(v, p, c){ // de volta ao chão, do lado de quem segurava
  p.colo = null; const k = c || p, x = k.x + Math.sin(k.ry) * .42, z = k.z + Math.cos(k.ry) * .42, r = v.clareira(x, z, .14, lugar(k.x, k.z), (a, b) => v.mapa.regiao(a, b) === v.regiaoDe(k)) || v.clareira(k.x, k.z, .1) || [k.x, k.z]; p.x = r[0]; p.z = r[1]; p.vaga = null; p.y = v.chaoDe(p); p.pose = "chao"; p.mudou = 1; p.cam = null; p.folga = 3;
}
const noColo = (p, c) => { p.x = c.x + Math.sin(c.ry) * .2; p.z = c.z + Math.cos(c.ry) * .2; p.y = c.y; p.ry = c.ry; p.vaga = null; p.cam = null; };

// ---- cada instante do bebê
export function vive(v, p, h){
  const s = p.s, n = p.nec; if (s.fila.length) s.fila.length = 0; p.acao = null; p.item = null; p.gesto = null; p.vel = 0; p.desliza = null; if (s.pl) delete s.pl; p.bbAnda = anda(v, p) ? 1 : 0;
  for (const c of v.gente) if (c.faz && c.faz.bb === p.id && c.faz.da) for (const k in c.faz.da) n[k] = clamp(n[k] + c.faz.da[k] * h / c.faz.min, 0, 100);
  if (s.dorme){ const ruim = n.fome < 20 || n.banheiro < 10, chega = n.energia >= 98 && !noite(v) || n.energia >= 85 && hora(v) > 6.8 && hora(v) < 10; if (ruim || chega){ s.dorme = 0; if (chega && !ruim) v.pensa(p, "sol", 2.5); } }
  else { const C = cuidador(v, p), nina = C && C.faz && C.faz.nina; if (n.energia < 3 || (nina && C.faz.t > C.faz.min * .7 && n.energia < 90) || (p.vaga && !s.choro && noite(v) && n.energia < 72 && !C)){ s.dorme = 1; s.choro = null; } }
  if (s.choro){ const k = DE[s.choro.k]; if (s.dorme || n[k] > LIM[k] + 22) s.choro = null; } else if (!s.dorme) for (const k in LIM) if (n[k] < LIM[k]){ s.choro = { k: CHORO[k], de: Math.round(v.e.min) }; break; }
  p.dormindo = !!s.dorme; if (s.choro){ p.gesto = "bchora"; if (!p.balao) v.pensa(p, { fome: "mamadeira", fralda: "fralda", sono: "zzz", colo: "abraco" }[s.choro.k], 4); }
  if (p.colo){ const c = v.de.get(p.colo); if (c && cuida(c, p.id)) return noColo(p, c); solta(v, p, c); }
  if (p.vaga){ p.x = p.vaga.x; p.z = p.vaga.z; p.ry = p.vaga.ry; p.pose = "deita"; if (!s.dorme && !s.choro) p.gesto = "bmexe"; return; }
  p.pose = "chao"; if (s.dorme || s.choro || !engatinha(v, p)) { p.cam = null; if (!p.gesto && !s.dorme) p.gesto = "bmexe"; return; } const C = cuidador(v, p); if (C){ p.cam = null; p.vira = null; if (dist(C, p) < 3) v.vira(p, Math.atan2(C.x - p.x, C.z - p.z), h); return; }
  if (p.cam && p.cam.length){ v.anda(p, h); p.pose = p.vel > 0 ? "pe" : "chao"; return; } p.pose = "chao"; if (!p.brinca && v.sorte() < h * .02) p.brinca = 8; if (p.brinca > 0){ p.brinca -= h; p.gesto = "bbrinca"; n.diversao = Math.min(100, n.diversao + h * .5); if (p.brinca <= 0) p.brinca = 0; return; }
  if ((p.folga -= h) > 0) return; p.folga = 6 + v.sorte() * 16; const L = lugar(p.x, p.z), R = v.regiaoDe(p); for (let i = 0; i < 8; i++){ // passeia no mesmo cômodo, sempre em linha reta
    const a = v.sorte() * 6.283, d = .8 + v.sorte() * 2, x = p.x + Math.sin(a) * d, z = p.z + Math.cos(a) * d; let bom = v.limpo(x, z, .2) && lugar(x, z) === L && v.mapa.regiao(x, z) === R; for (let k = .15; bom && k < 1; k += .12) bom = v.mapa.livre(p.x + (x - p.x) * k, p.z + (z - p.z) * k) && lugar(p.x + (x - p.x) * k, p.z + (z - p.z) * k) === L; if (bom){ p.cam = [[x, z]]; return; } }
}
// como ele aparece: no colo acompanha quem segura, deitado no braço pra mamar e dormir, em pé no ombro no resto
export function visual(v, p, o){
  const c = p.colo && v.de.get(p.colo); o.trav = 0; o.h = 0; o.coberto = false; o.curva = 0; o.fecha = p.s.dorme ? 1 : 0; if (o.fecha){ o.humor = .7; o.gesto = "dorme"; }
  if (c){ const g = c.faz && c.faz.bb === p.id ? c.gesto : null, deita = g === "mamadeira" || g === "nina" || p.s.dorme, k = c.y + (c.vaga && c.vaga.pose === "senta" ? -.36 : 0); o.leve = 1; o.vel = 0; if (c.faz && c.faz.mesa && v.mv.has(c.faz.mesa)){ const M = v.mv.get(c.faz.mesa); o.pose = "bebedeita"; o.x = M.x; o.z = M.z; o.ry = c.ry + Math.PI / 2; o.y = c.y; o.h = .86; o.trav = -.14; return; } if (deita){ o.pose = "bercado"; o.x = c.x + Math.sin(c.ry) * .23; o.z = c.z + Math.cos(c.ry) * .23; o.ry = c.ry + Math.PI / 2; o.y = k + 1.02; } else { o.pose = "colo"; const a = c.ry + .5; o.x = c.x + Math.sin(a) * .22; o.z = c.z + Math.cos(a) * .22; o.ry = c.ry + Math.PI - .5; o.y = k + (g === "levanta" ? 1.12 : .9); if (g === "levanta"){ o.x = c.x + Math.sin(c.ry) * .42; o.z = c.z + Math.cos(c.ry) * .42; o.ry = c.ry + Math.PI; o.gesto = "bbrinca"; } } return; }
  o.leve = 0; if (p.vaga){ o.h = p.vaga.h; o.pose = "bebedeita"; o.trav = p.vaga.g.trav || 0; return; } if (p.vel > .02){ o.pose = p.bbAnda ? "anda" : "engatinha"; o.vel = p.vel; return; } o.pose = p.s.dorme || !engatinha(v, p) ? "bebedeita" : "chao"; if (o.pose === "bebedeita"){ o.h = .02; o.trav = -.14; }
}

// ---- as ações de quem cuida (ACOES com em: ["bebe"], juntadas em acoes.js)
const faz = (gesto, min, o) => Object.assign({ k: "faz", pose: "pe", gesto, min, nec: {} }, o), ev = (e, id) => ({ k: "ev", ev: e, com: id });
const emOutro = (v, p, q) => q.colo && q.colo !== p.id && v.de.has(q.colo) ? q.nome + " está no colo de " + v.nome(q.colo) : "";
export function berco(v, p, q){ // o berço livre mais perto (ou o que já é dele)
  let r = null, md = 1e9; const R = v.regiaoDe(p); for (const m of v.todosDe(["berco"])){ const a = v.posto(m.id, 0), b = v.posto(m.id, 1); if (!a || !b || !b.regs.has(R) || v.gente.some(x => x !== q && x.vaga && x.vaga.k === a.k)) continue; const d = Math.hypot(b.x - p.x, b.z - p.z); if (d < md){ md = d; r = m.id; } } return r;
}
const chega = (v, p, q) => { if (q.colo === p.id) return []; if (q.vaga) return [{ k: "ir", m: q.vaga.m, v: 1 }]; const c = v.roda(q.x, q.z, .44, p) || v.roda(q.x, q.z, .62, p); return c ? [{ k: "irx", x: c[0], z: c[1], olha: [q.x, q.z] }] : null; };
const pega = (v, p, q) => { const c = chega(v, p, q); return c && (q.colo === p.id ? [] : [...c, faz(q.vaga ? "da" : "baixo", 1), ev("pegabb", q.id)]); };
const guarda = (v, p, q) => { const m = berco(v, p, q); return m ? [{ k: "ir", m, v: 1 }, faz("da", 1), ev("noberco", q.id)] : [faz("baixo", 1), ev("nochao", q.id)]; };
const noChao = q => [faz("baixo", 1), ev("nochao", q.id)];
const com = (A, f) => Object.assign({ em: ["bebe"], fora: 1, nec: {}, cat: "bem", passos(v, p, a, q){ if (!q || !ehBebe(q)) return "Agora não dá"; const k = emOutro(v, p, q); return k || f(v, p, q) || "Não dá pra chegar lá"; } }, A);
const junta = (...L) => L.some(x => !x) ? null : L.flat();
export const ACOES_BB = {
  mamadeira: com({ nome: "Dar mamadeira", ger: "Dando mamadeira", ic: "mamadeira", pode: (v, p, q) => q.nec.fome < 88 || q.nome + " está sem fome" }, (v, p, q) => {
    const g = v.vagaLivre(p, ["geladeira", "fogao"]), b = pega(v, p, q); return b && junta(g && q.colo !== p.id ? [{ k: "ir", m: g.m, v: g.v }, faz("pega", 2.5)] : [], b, [faz("mamadeira", 11, { bb: q.id, da: { fome: 74, social: 20, banheiro: -12 }, item: "mamadeira", olhaPar: q.id, nina: q.nec.energia < 45 || noite(v) })], q.nec.energia < 45 || noite(v) ? guarda(v, p, q) : noChao(q)); }),
  trocarfralda: com({ nome: "Trocar a fralda", ger: "Trocando a fralda", ic: "fralda", pode: (v, p, q) => q.nec.banheiro < 85 || "A fralda está limpinha" }, (v, p, q) => {
    if (q.vaga) return junta(chega(v, p, q), [faz("troca", 6, { bb: q.id, da: { banheiro: 100, higiene: 40, social: 6 } }), ev("fralda", q.id)]); const t = v.vagaLivre(p, ["trocador"]); return junta(pega(v, p, q), t ? [{ k: "ir", m: t.m, v: t.v }] : [], t ? [faz("troca", 5, { bb: q.id, da: { banheiro: 100, higiene: 60, social: 8 }, mesa: t.m }), ev("fralda", q.id)] : [faz("baixo", 1), ev("nochao", q.id), faz("troca2", 6, { bb: q.id, da: { banheiro: 100, higiene: 40, social: 6 }, item: "fralda" }), ev("fralda", q.id)], t ? noChao(q) : []); }),
  ninar: com({ nome: "Ninar", rotulo: q => "Ninar " + q.nome, ger: "Ninando", ic: "lua", pode: (v, p, q) => q.s.dorme ? q.nome + " já está dormindo" : q.nec.energia < 86 || "Está sem sono nenhum" }, (v, p, q) => junta(pega(v, p, q), [faz("nina", 10, { bb: q.id, da: { social: 26, energia: 6 }, nina: 1, olhaPar: q.id })], guarda(v, p, q))),
  pegarcolo: com({ nome: "Pegar no colo", ger: "Com o bebê no colo", ic: "abraco", nec2: 1 }, (v, p, q) => junta(pega(v, p, q), [faz("ncolo", 9, { bb: q.id, da: { social: 46, diversao: 12 }, nec: { social: 8, diversao: 4 }, olhaPar: q.id })], q.s.dorme ? guarda(v, p, q) : noChao(q))),
  colocarberco: com({ nome: "Pôr no berço", ger: "Pondo no berço", ic: "berco", some: (v, p, q) => !!q.vaga, pode: (v, p, q) => !!berco(v, p, q) || "Falta um berço livre" }, (v, p, q) => junta(pega(v, p, q), guarda(v, p, q))),
  brincarbebe: com({ nome: "Brincar", rotulo: q => "Brincar com " + q.nome, ger: "Brincando com o bebê", ic: "chocalho", todos: 1, pode: (v, p, q) => !q.s.dorme || q.nome + " está dormindo" }, (v, p, q) => {
    if (p.idade === "crianca") return q.vaga ? junta(chega(v, p, q), [faz("ri", 10, { bb: q.id, da: { diversao: 40, social: 22 }, nec: { diversao: 14, social: 14 }, olhaPar: q.id })]) : junta(chega(v, p, q), [{ k: "faz", pose: "chao", gesto: "brinca", min: 12, nec: { diversao: 18, social: 16 }, bb: q.id, da: { diversao: 44, social: 24 }, olhaPar: q.id }]);
    return junta(pega(v, p, q), [faz("levanta", 9, { bb: q.id, da: { diversao: 58, social: 30 }, nec: { diversao: 14, social: 16 }, olhaPar: q.id })], noChao(q)); }),
  ensinarandar: com({ nome: "Ensinar a andar", ger: "Ensinando a andar", ic: "pes", some: (v, p, q) => !engatinha(v, q) || anda(v, q), pode: (v, p, q) => q.s.dorme ? q.nome + " está dormindo" : q.nec.energia > 25 || q.nome + " está com sono" }, (v, p, q) => junta(pega(v, p, q), noChao(q), [faz("baixo", 14, { bb: q.id, da: { diversao: 22, social: 20, energia: -8 }, nec: { social: 14 }, aula: "anda", olhaPar: q.id }), Object.assign(ev("aula", q.id), { oq: "anda" })])),
  ensinarfalar: com({ nome: "Ensinar a falar", ger: "Ensinando a falar", ic: "balao", some: (v, p, q) => !engatinha(v, q) || fala(v, q), pode: (v, p, q) => !q.s.dorme || q.nome + " está dormindo" }, (v, p, q) => junta(pega(v, p, q), [faz("fala", 12, { bb: q.id, da: { diversao: 18, social: 30 }, nec: { social: 16 }, aula: "fala", olhaPar: q.id, papo: 1 }), Object.assign(ev("aula", q.id), { oq: "fala" })], noChao(q))),
  festinha: com({ nome: "Fazer a festinha de aniversário", ger: "Na festinha do bebê", ic: "bolo", some: (v, p, q) => !ID.fazHoje(v, q.id) || !q.nosso }, (v, p, q) => junta(pega(v, p, q), [faz("ncolo", 2, { bb: q.id, olhaPar: q.id }), ev("cantabb", q.id), faz("levanta", 9, { bb: q.id, da: { diversao: 40, social: 40 }, olhaPar: q.id }), ev("crescebb", q.id)]))
};
export function opcoes(v, p, q){ // o menu de tocar no bebê
  const r = [], longe = v.regiaoDe(p) !== v.regiaoDe(q), solto = emOutro(v, p, q); for (const a in ACOES_BB){ const A = ACOES_BB[a]; if ((A.some && A.some(v, p, q)) || (p.idade === "crianca" && !A.todos) || (!q.nosso && a !== "brincarbebe" && a !== "pegarcolo") || (!v.parente(p, q) && !v.mesmaCasa(p, q) && !ehAdulto(p))) continue; const k = solto || (longe ? "Não dá pra chegar lá" : A.pode ? A.pode(v, p, q) : true); r.push({ a, cat: "bem", nome: A.nome, ic: A.ic, com: q.id, pode: k === true || k === "", motivo: k === true ? "" : k }); } return r;
}

const EVS = new Set(["pegabb", "noberco", "nochao", "fralda", "aula", "cantabb", "crescebb", "enjoo", "acordabb"]); export const meu = e => EVS.has(e);
export function evento(v, p, s){
  const q = v.de.get(s.com); if (s.ev === "enjoo") return v.sente(p, "Enjoo", -4, 90); if (!q || !ehBebe(q)) return; const R = v.rel(p, q);
  if (s.ev === "pegabb"){ if (q.colo && q.colo !== p.id) return v.falha(p, emOutro(v, p, q) || "ocupado"); if (dist(p, q) > 1.6) return v.falha(p, "caminho"); q.vaga = null; q.colo = p.id; q.cam = null; q.brinca = 0; if (q.s.dorme && p.acao && !["ninar", "colocarberco", "pegarcolo"].includes(p.acao.a)) q.s.dorme = 0; }
  else if (s.ev === "noberco"){ const m = p.usa && p.usa.split(":")[0], o = m && v.posto(m, 0), livre = o && !v.gente.some(x => x !== q && x.vaga && x.vaga.k === o.k); if (!livre) return solta(v, q, p); q.colo = null; q.vaga = o; q.x = o.x; q.z = o.z; q.ry = o.ry; q.y = o.y; q.pose = "deita"; q.mudou = 1; if ((noite(v) || q.nec.energia < 45) && !q.s.choro) q.s.dorme = 1; }
  else if (s.ev === "nochao") solta(v, q, p);
  else if (s.ev === "fralda"){ maisLixo(v, .5); v.sente(q, "Fralda limpinha", 5, 120); }
  else if (s.ev === "aula"){ const antes = s.oq === "anda" ? anda(v, q) : fala(v, q), b = Object.assign({}, bb(q)); b[s.oq] = Math.min(1, b[s.oq] + .34); q.s.bb = b; R.am = Math.min(100, R.am + 3); v.sente(p, "Ensinei uma coisa", 4, 160); if (!antes && (s.oq === "anda" ? anda(v, q) : fala(v, q))) conquista(v, q, s.oq); }
  else if (s.ev === "cantabb") ID.canta(v, p, q.id);
  else if (s.ev === "crescebb"){ solta(v, q, p); if (ID.fazHoje(v, q.id)) ID.cresce(v, q.id); }
  R.am = Math.min(100, R.am + (["pegabb", "fralda"].includes(s.ev) ? 1 : 0));
}
function conquista(v, q, oq){ const n = q.nome, F = q.f; if (q.s.bb && q.s.bb["v" + oq]) return; q.s.bb = Object.assign({}, bb(q), { ["v" + oq]: 1 }); if (oq === "anda") v.avisa("pes", n + " deu os primeiros passos!", q); else { const pai = (F.pais || []).filter(i => v.de.has(i)).sort((a, b) => v.rel(b, q).am - v.rel(a, q).am)[0]; v.avisa("balao", n + " falou a primeira palavra: “" + (pai ? genero(v.ficha(pai)) === "a" ? "mamãe" : "papai" : "bola") + "”!", q); } for (const i of F.pais || []) if (v.e.fam.includes(i)){ marca(v, i, oq === "anda" ? "andou" : "falou", q.id); const w = v.de.get(i); if (w) v.sente(w, oq === "anda" ? "Os primeiros passos" : "A primeira palavra", 11, 900); } }
export function cresceu(v, id){ const p = v.de.get(id), s = v.e.p[id]; if (!s) return; if (p){ if (p.colo || p.vaga) { const c = p.colo && v.de.get(p.colo), o = p.vaga; p.colo = null; if (o && !c){ const k = v.clareira(o.x, o.z, .2, null, (a, b) => v.mapa.regiao(a, b) === v.bom()) || [o.x, o.z]; p.x = k[0]; p.z = k[1]; } } v.emPe(p); p.folga = 1; p.falhou = {}; } delete s.choro; delete s.dorme; delete s.bb; s.vaga = null; Object.assign(s.nec, { fome: Math.max(60, s.nec.fome), energia: Math.max(60, s.nec.energia), banheiro: 80 }); }

// ---- quem está por perto cuida: primeiro quem está à toa, depois quem está dormindo (um de cada vez)
const OQ = { fome: "mamadeira", fralda: "trocarfralda", sono: "ninar", colo: "pegarcolo" };
function acode(v, q, a, t){
  const pais = q.f.pais || [], R = v.regiaoDe(q), L = v.gente.filter(p => p.nosso && ehAdulto(p) && !p.some && !p.s.pl && !p.tranca && !p.desliza && !(p.faz && p.faz.priv && !p.dormindo) && !v.gente.some(b => ehBebe(b) && b !== q && cuida(p, b.id)) && v.regiaoDe(p) === R && !(p.falhou[a] > v.e.min - 12)), livre = L.filter(p => !p.dormindo && !(p.par && !p.par.a.acao?.auto) && (!p.acao || (p.acao.auto && !["parabens", "festejar", "apagar"].includes(p.acao.a))) && !p.s.fila.some(x => !x.auto)), perto = p => dist(p, q) - (pais.includes(p.id) ? 4 : 0);
  let p = livre.sort((x, y) => perto(x) - perto(y))[0]; if (!p && (t > 7 && !L.some(x => !x.dormindo) || t > 25)){ const D = L.filter(x => x.dormindo).sort((x, y) => (bb(q).q === x.id) - (bb(q).q === y.id) || perto(x) - perto(y)); p = D[0]; if (p){ q.s.bb = Object.assign({}, bb(q), { q: p.id }); v.sente(p, "Acordei de madrugada", -5, 200); } }
  if (!p) return false; v.largaTudo(p); v.poe(p, { a, com: q.id, auto: 1 }); p.folga = 0; return true;
}
export function tique(v){
  const e = v.e; if (e.tent) tentando(v); if (e.grav) gravidez(v); fora(v);
  for (const q of v.gente){
    if (!ehBebe(q) || !q.nosso) continue; const b = bb(q); if (b.vanda === undefined && anda(v, q)) conquista(v, q, "anda"); if (b.vfala === undefined && fala(v, q)) conquista(v, q, "fala"); if (cuidador(v, q)) continue;
    if (q.s.choro){ const t = e.min - q.s.choro.de; if (e.auto ? t > 3 : t > 60) acode(v, q, OQ[q.s.choro.k], t); continue; } if (!e.auto || e.fogo) continue;
    if (ID.fazHoje(v, q.id) && !FE.seguraBolo(v) && (hora(v) > 17.5 || FE.horaDoBolo(v)) && hora(v) < 23 && !e.onde && !q.s.dorme && !v.gente.some(p => p.acao && p.acao.a === "festejar") && acode(v, q, "festinha", 0)) continue; if (q.s.dorme) continue;
    if (!q.vaga && (hora(v) > 19.3 || hora(v) < 5.5) && q.nec.energia < 78){ acode(v, q, "ninar", 0); continue; } if (q.nec.banheiro < 40){ if (v.sorte() < .06) acode(v, q, "trocarfralda", 0); continue; } if (q.nec.fome < 48){ if (v.sorte() < .07) acode(v, q, "mamadeira", 0); continue; }
    const quer = q.vaga && !noite(v) ? .05 : q.nec.diversao < 60 || q.nec.social < 60 ? .025 : .006; if (v.sorte() < quer) acode(v, q, engatinha(v, q) && v.sorte() < .5 ? !anda(v, q) && v.sorte() < .5 ? "ensinarandar" : !fala(v, q) ? "ensinarfalar" : "brincarbebe" : "brincarbebe", 0);
  }
}

// ---- tentar, esperar, nascer
const R_ = v => v.rua, mulher = f => f.ap.corpo === "f", cabe = (v, n = 1) => v.e.fam.length + n <= CABEM, vem = v => Object.values(v.e.grav || {}).reduce((s, g) => s + (g.n || 1), 0);
export const gravida = (v, id) => !!(v.e.grav && v.e.grav[id]);
export const quemGera = (a, b) => mulher(a) ? a.id : mulher(b) ? b.id : null;
// sem estar tentando: k = a chance. Se não vier, ninguém fica triste nem recebe aviso
export function semquerer(v, a, b, k, conta){ const m = quemGera(a.f, b.f); if (!m || travaTentar(v, a, b, 1) || !conta && v.sorte() >= k) return; v.e.tent = Object.assign({}, v.e.tent, { [m]: { com: m === a.id ? b.id : a.id, t: Math.round(v.e.min + 150 + v.sorte() * 90), k: conta ? k : 1 } }); }
export function travaTentar(v, p, q, livre){ const e = v.e, F = [p, q]; if (F.some(x => x.f.fase === "idoso")) return "Agora a vez é dos mais novos"; if (F.some(x => gravida(v, x.id))) return "Já tem um bebê a caminho"; if (e.tent && F.some(x => e.tent[x.id])) return "Já estão esperando pra saber"; if (!cabe(v, 1 + vem(v))) return "Não cabe mais gente nessa casa"; if (e.onde && !livre) return "Só na casa de vocês"; if (v.gente.some(b => ehBebe(b) && b.nosso && idadeB(v, b.id) < .4)) return "Deem um tempo: o bebê de vocês é muito novinho"; return ""; }
export function travaAdotar(v, p, q){ const e = v.e; if (e.onde) return "Só na casa de vocês"; if (!cabe(v, 1 + vem(v))) return "Não cabe mais gente nessa casa"; if (p.f.fase === "idoso" || q.f.fase === "idoso") return "Agora a vez é dos mais novos"; if (e.fogo) return "Agora não: tem fogo em casa"; const r = v.rua.r; if (r.adotou != null && e.min - r.adotou < 3 * DIA) return "Deem uns dias pra quem acabou de chegar"; return berco(v, p, null) ? "" : "Falta um berço livre"; }
export function depois(v, o){
  const { tipo, a, b } = o; if (tipo === "tentarbebe"){ const m = quemGera(a.f, b.f); if (!m || travaTentar(v, a, b)) return; v.e.tent = Object.assign({}, v.e.tent, { [m]: { com: m === a.id ? b.id : a.id, t: Math.round(v.e.min + 150 + v.sorte() * 90) } }); v.avisa("bebe", a.nome + " e " + b.nome + " querem um bebê. Daqui a pouco dá pra saber", a); }
  if (tipo === "adotarbebe" && !travaAdotar(v, a, b)){ v.rua.r.adotou = Math.round(v.e.min); chegaBebe(v, a, [a.id, b.id], 1); }
  if (tipo === "matardesejo"){ const g = v.e.grav && v.e.grav[b.id]; if (g && g.des){ v.e.grav = Object.assign({}, v.e.grav, { [b.id]: Object.assign({}, g, { des: null }) }); if (v.e.din) v.e.din = { g: v.e.din.g - LANCHE }; b.nec.fome = Math.min(100, b.nec.fome + 22); v.sente(b, "Mataram meu desejo", 12, 480); v.avisa("coracao", a.nome + " trouxe " + g.des.n + " pra " + b.nome, b); } }
}
export const vaiVer = (v, id) => { const g = v.e.grav && v.e.grav[id]; return !!g && !g.sabe && quanto(v, id) >= .12; }; // grávida que ainda não fez o exame
export const desejo = (v, id) => { const g = v.e.grav && v.e.grav[id]; return g && g.des || null; };
function tentando(v){
  const e = v.e; for (const m in e.tent){ const t = e.tent[m]; if (e.min < t.t) continue; const n = Object.assign({}, e.tent); delete n[m]; e.tent = Object.keys(n).length ? n : null; const f = v.ficha(m), p = v.de.get(m); if (!f || !e.fam.includes(m) || !cabe(v)) continue; const nao = (e.falhou && e.falhou[m]) || 0;
    if (v.sorte() < (t.k != null ? t.k : ACHA + nao * .2)){ e.falhou = null; e.grav = Object.assign({}, e.grav, { [m]: { com: t.com, de: Math.round(e.min), ate: Math.round(e.min + ESPERA[e.ida ? e.ida.r : 2] * DIA), n: 1 } }); if (cabe(v, 1 + vem(v)) && v.sorte() < (f.gem || (v.ficha(t.com) || {}).gem ? GEMEOS * 2 : GEMEOS)) e.grav = Object.assign({}, e.grav, { [m]: Object.assign({}, e.grav[m], { n: 2, ig: v.sorte() < .4 ? 1 : 0 }) }); v.avisa("bebe", f.nome + " está esperando um bebê!", p); if (v.rua) v.rua.noticia("bebe", f.nome + " está esperando um bebê", [m]); for (const id of [m, t.com]) if (e.fam.includes(id)){ marca(v, id, "gravidez", id === m ? t.com : m); const q = v.de.get(id); if (q){ v.sente(q, "Vem bebê aí!", 14, 1440); v.pensa(q, "bebe", 5); } } if (!v.todosDe(["berco"]).length) v.avisa("berco", "Dá tempo de comprar um berço no modo Construir, na aba Criança", null); }
    else { e.falhou = Object.assign({}, e.falhou, { [m]: nao + 1 }); v.avisa("bebe", "Ainda não foi dessa vez. Dá pra tentar de novo", p); if (p) v.sente(p, "Ainda não foi dessa vez", -4, 300); } }
}
const barriga = (v, id, k) => { const f = v.ficha(id); if ((f.ap.barriga || 0) === k) return; const ap = Object.assign({}, f.ap); if (k) ap.barriga = k; else delete ap.barriga; v.e.fic[id] = Object.assign({}, f, { ap, rv: (f.rv || 0) + 1 }); ID.troca(v, id); };
export const quanto = (v, id) => { const g = v.e.grav && v.e.grav[id]; return g ? clamp((v.e.min - g.de) / (g.ate - g.de), 0, 1) : 0; };
export const dizGravida = (v, id) => { const g = v.e.grav && v.e.grav[id]; if (!g) return ""; const d = Math.ceil((g.ate - v.e.min) / DIA); const s = g.n === 2 && g.sabe; return d <= 0 ? s ? "Os gêmeos podem chegar a qualquer momento" : "O bebê pode chegar a qualquer momento" : (s ? "Os gêmeos chegam em " : "O bebê chega em ") + d + (d > 1 ? " dias" : " dia") + (vaiVer(v, id) ? ". O exame no hospital já mostra como ele está" : ""); };
// são dois: descobre no check-up do hospital, ou quando a barriga entrega
export function descobre(v, m, medica){
  const e = v.e, g = e.grav && e.grav[m]; if (!g || g.sabe) return false; if (medica && quanto(v, m) < .12){ v.avisa("bebe", "Ainda é cedo pra ver o bebê no exame. Mais uns dias", v.de.get(m)); return true; } if (!medica && g.n !== 2) return false; e.grav = Object.assign({}, e.grav, { [m]: Object.assign({}, g, { sabe: 1 }) }); const p = v.de.get(m), N = v.nome(m);
  if (g.n !== 2){ v.avisa("bebe", "O exame mostrou: é um bebê só, e está tudo bem com ele", p); if (p) v.sente(p, "Vi o bebê no exame", 9, 900); return true; }
  v.avisa("bebe", medica ? "O exame mostrou dois bebês: são gêmeos!" : "Essa barriga não engana: " + N + " está esperando gêmeos!", p); if (v.rua) v.rua.noticia("bebe", N + " está esperando gêmeos", [m]); for (const id of [m, g.com]){ const q = v.de.get(id); if (q && q.nosso){ v.sente(q, "São gêmeos!", 14, 1440); v.pensa(q, "bebe", 5); } }
  if (v.todosDe(["berco"]).length < 2) v.avisa("berco", "Vão precisar de dois berços: ficam no modo Construir, na aba Criança", null); return true;
}
function gravidez(v){
  const e = v.e, d = Math.floor(e.min / DIA), H = hora(v); for (const m in e.grav){
    const g = e.grav[m], q = quanto(v, m), p = v.de.get(m), poe = o => e.grav = Object.assign({}, e.grav, { [m]: Object.assign({}, e.grav[m], o) }); if (!e.fam.includes(m)){ const n = Object.assign({}, e.grav); delete n[m]; e.grav = Object.keys(n).length ? n : null; continue; }
    barriga(v, m, q < .22 ? 0 : g.n === 2 ? q < .5 ? .5 : q < .8 ? .95 : 1.25 : q < .5 ? .35 : q < .8 ? .7 : 1); if (g.n === 2 && !g.sabe && q >= .5) descobre(v, m);
    if (p && g.dia !== d && H > 6.5 && H < 11 && !p.dormindo){ poe({ dia: d, enj: q > .08 && q < .5 && v.sorte() < .6 ? 1 : 0 }); if (e.grav[m].enj) v.sente(p, "Enjoada", -6, 260); }
    if (p && e.grav[m].enj && !p.s.pl && !p.par && !p.tranca && !p.dormindo && (!p.acao || p.acao.auto) && v.sorte() < .03){ poe({ enj: 0 }); v.largaTudo(p); v.poe(p, { a: "enjoo", auto: 1 }); p.folga = 0; }
    if (p && !g.des && g.ddia !== d && H > 14 && H < 21 && q > .12 && !p.dormindo && v.sorte() < .008){ const n = DESEJOS[Math.floor(v.sorte() * DESEJOS.length)]; poe({ ddia: d, des: { n, ate: Math.round(e.min + 420) } }); v.avisa("desejo", p.nome + " está com desejo de " + n, p); v.pensa(p, "desejo", 5); }
    if (g.des){ if (e.min > g.des.ate){ poe({ des: null }); if (p) v.sente(p, "Passei vontade", -6, 240); } else if (e.auto && p && v.sorte() < .02){ const c = v.de.get(g.com); if (c && c.nosso && !c.dormindo && !c.acao && !c.par && !c.s.pl && !c.s.fila.length){ v.poe(c, { a: "matardesejo", com: m, auto: 1 }); c.folga = 0; } } }
    if (e.min >= g.ate && !g.hora && !e.onde && !e.fogo && p && !p.s.pl && !p.par && !p.tranca) parto(v, p, g);
  }
}
export function some(v, id, k, ate){ const e = v.e, p = v.de.get(id), s = e.p[id]; if (!s) return; if (p){ v.largaTudo(p); if (p.vaga) v.emPe(p); delete s.pl; v.salva(); v.tiraGente(id, true); } s.vaga = null; s.fila = []; delete s.pl; s.fora = { k, de: Math.round(e.min), ate: Math.round(ate), h: 60 }; v.versao++; }
function parto(v, p, g){
  const e = v.e, casa = e.fam.filter(id => e.p[id] && !e.p[id].fora), pai = casa.includes(g.com) && ehAdulto(v.ficha(g.com)) ? g.com : null, ficam = casa.filter(id => id !== p.id && id !== pai), so = ficam.some(id => ehAdulto(v.ficha(id))), dep = ficam.filter(id => menor(v.ficha(id))), vao = [p.id]; if (pai) vao.push(pai); if (!so) vao.push(...dep);
  v.avisa("bebe", "Chegou a hora! " + p.nome + (pai ? " e " + v.nome(pai) : "") + (pai ? " foram" : " foi") + " pro hospital", null); e.grav = Object.assign({}, e.grav, { [p.id]: Object.assign({}, g, { hora: 1 }) }); for (const id of vao) some(v, id, "hospital", e.min + 230); if (e.trab) for (const id of [p.id, pai]) if (id) licenca(v, id);
}
function licenca(v, id){ const T = v.e.trab && v.e.trab[id]; if (!T) return; const d = Math.floor(v.e.min / DIA); let n = 0, x = d; while (n < 3){ if (x % 7 < 5) n++; x++; } v.e.trab = Object.assign({}, v.e.trab, { [id]: Object.assign({}, T, { de: Math.max(T.de, x) }) }); const g = salario(T) * 3; v.e.din = { g: v.e.din.g + g }; v.avisa("moeda", v.nome(id) + " tem três dias de licença" + (g ? ": " + reais(g) : ""), null); }
// quem está no hospital, na creche ou numa festa volta por aqui
function fora(v){
  const e = v.e; for (const id of [...e.fam]){
    const s = e.p[id], f = s && s.fora; if (f && foraComigo(f) && e.min >= f.ate){ if (ehBebe(v.ficha(id))){ if (e.onde) continue; const a = v.gente.find(p => p.nosso && ehAdulto(p) && !p.s.pl && !p.some); if (a){ s.fora = null; s.fila = []; [s.x, s.z] = [a.x, a.z]; Object.assign(s.nec, f.k === "creche" ? { fome: Math.max(62, s.nec.fome), banheiro: 80, energia: Math.max(60, s.nec.energia), social: 70, diversao: 78 } : {}); const q = v.poeGente(id); q.mora = true; solta(v, q, a); } } else if (!(v.ficha(id).idade === "crianca" && !e.fam.some(q => q !== id && ehAdulto(v.ficha(q)) && !e.p[q].fora))) volta(v, id); } }
  for (const m in e.grav || {}){ const g = e.grav[m], p = v.de.get(m); if (!g.hora || !p || e.p[m].fora || p.s.pl || e.onde) continue; const n = Object.assign({}, e.grav); delete n[m]; e.grav = Object.keys(n).length ? n : null; barriga(v, m, 0); const id = chegaBebe(v, p, [m, g.com], 0, g.n === 2 ? 1 : 0); if (g.n === 2) chegaBebe(v, p, [m, g.com], 0, 2, id, g.ig); }
}
const GEMEOS = .08, claroDe = f => f.fase === "idoso"; // cabelo branco não passa pro neto
function parecido(v, f, A, B){
  const r = v.sorte, L = [A, B].filter(Boolean); if (!L.length) return f; const de = () => L[Math.floor(r() * L.length)], ap = Object.assign({}, f.ap, { idade: "bebe" }), cab = (L.filter(x => !claroDe(x)).length ? L.filter(x => !claroDe(x)) : L), c = cab[Math.floor(r() * cab.length)]; ap.pele = mix(A.ap.pele, (B || A).ap.pele, .2 + r() * .6); ap.cabelo = Object.assign({}, ap.cabelo, { c: c.ap.cabelo.c }); const crespo = L.some(x => ["cacheado", "black", "cachos", "dreads", "trancas"].includes(x.ap.cabelo.t)); if (crespo && r() < .7) ap.cabelo.t = ap.corpo === "f" && r() < .5 ? "puffs" : "cacheado"; ap.olho = de().ap.olho || "#3a2230"; delete ap.oculos;
  const T = [...new Set(L.flatMap(x => x.tracos))].filter(t => !SO_ADULTO.includes(t)); const n = Object.assign({}, f, { idade: "bebe", ap, tracos: T.length ? [T[Math.floor(r() * T.length)]] : f.tracos.slice(0, 1), g: ap.corpo === "m" ? "o" : "a", alt0: +(L.reduce((s, x) => s + (x.ap.alt || 1), 0) / L.length * (.985 + r() * .03)).toFixed(3) }); delete n.prof; return n;
}
// gem: 1 = o primeiro dos gêmeos, 2 = o segundo; irmao = quem nasceu antes; igual = os dois têm a mesma cara
function chegaBebe(v, a, pais, adotado, gem, irmao, igual){
  const e = v.e, R = v.rua, F = pais.map(i => v.ficha(i)).filter(Boolean); let f = nova(R, { idade: "crianca", pais: F }); const id = f.id; f = adotado ? Object.assign({}, f, { idade: "bebe", ap: Object.assign({}, f.ap, { idade: "bebe", oculos: undefined }), tracos: f.tracos.slice(0, 1), g: f.ap.corpo === "m" ? "o" : "a" }) : parecido(v, f, F[0], F[1]); f.nasceu = Math.floor(e.min / DIA); if (gem === 2){ const I = v.ficha(irmao); f = Object.assign({}, f, { gem: irmao }, igual ? { ap: Object.assign(JSON.parse(JSON.stringify(I.ap)), { cima: f.ap.cima, baixo: f.ap.baixo }), g: I.g, alt0: I.alt0 } : {}); f.nasceu = I.nasceu; e.fic[irmao] = Object.assign({}, I, { gem: id }); ID.troca(v, irmao); } e.fic[id] = f; if (e.ida) e.ida.f[id] = adotado ? .15 : 0;
  e.p[id] = R.corpo(id, a.x, a.z, a.ry); Object.assign(e.p[id].nec, { fome: 70, energia: 45, banheiro: 85, higiene: 90, social: 70, diversao: 60 }); e.p[id].bb = { anda: 0, fala: 0 }; e.fam.push(id); const p = v.poeGente(id); p.nosso = true; p.mora = true; for (const q of e.fam) if (q !== id) Object.assign(v.rel(id, q), { con: 1, am: pais.includes(q) ? 72 : 48 });
  if (!v.gente.some(b => b.colo === a.id)){ v.largaTudo(a); v.poe(a, { a: "ninar", com: id, auto: 1 }); a.folga = 0; p.colo = a.id; noColo(p, a); } else solta(v, p, a); e.nome = Object.assign({}, e.nome, { [id]: 1 }); for (const q of pais) if (e.fam.includes(q)){ marca(v, q, adotado ? "adotou" : "nasceu", id); const w = v.de.get(q); if (w) v.sente(w, gem ? "Nossos gêmeos chegaram" : "Nosso bebê chegou", 17, 2880); }
  for (const q of e.fam) if (q !== id && !pais.includes(q)){ const w = v.de.get(q); if (w) v.sente(w, "Tem bebê novo em casa", 8, 900); } const N = pais.map(i => v.nome(i)).join(" e "); if (gem !== 2){ v.avisa("bebe", gem ? "Nasceram! Os gêmeos de " + N + " chegaram em casa" : adotado ? N + " adotaram um bebê!" : "Nasceu! O bebê de " + N + " chegou em casa", p); R.noticia("bebe", N + (adotado ? " adotaram um bebê" : gem ? " tiveram gêmeos" : " tiveram um bebê"), [id, ...pais]); } if (gem === 2){ const x = v.rel(irmao, id); x.am = 80; } if (gem !== 1 && !berco(v, a, p)) v.avisa("berco", "Falta um berço pro bebê: fica no modo Construir, na aba Criança", null); return id;
}
export function aplicar(v, c){ // o nome
  const e = v.e; if (!e.nome || !e.nome[c.p]) return false; const t = limpaNome(c.v), f = v.ficha(c.p), n = Object.assign({}, e.nome); delete n[c.p]; e.nome = Object.keys(n).length ? n : null; if (t && t !== f.nome){ e.fic[c.p] = Object.assign({}, f, { nome: t, rv: (f.rv || 0) + 1 }); ID.troca(v, c.p); } v.avisa("coracao", "Oi, " + (t || f.nome) + "!", v.de.get(c.p)); return true;
}
// o último adulto está saindo pro trabalho: quem é bebê vai pra creche
export function creche(v, ate){ const e = v.e, L = e.fam.filter(id => ehBebe(v.ficha(id)) && e.p[id] && !e.p[id].fora); if (!L.length || e.fam.some(id => ehAdulto(v.ficha(id)) && e.p[id] && !e.p[id].fora && !(v.de.get(id) && v.de.get(id).s.pl && v.de.get(id).s.pl.k === "trab"))) return; for (const id of L){ if (e.din) e.din = { g: e.din.g - CRECHE }; some(v, id, "creche", ate + 4); } v.avisa("moeda", L.map(i => v.nome(i)).join(" e ") + (L.length > 1 ? " foram" : " foi") + " pra creche: " + reais(CRECHE * L.length), null); }

