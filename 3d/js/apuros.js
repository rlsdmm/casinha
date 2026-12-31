// Casinha 3D · o que dá errado: aparelho que quebra, cano que vaza, comida que queima e fogo na cozinha. Só regra, sem desenho (desastres.js desenha).
//  · nada aqui mexe na planta da casa: o estrago mora com a família, em e.ruim = { móvel: { k: "quebrado" | "queimado", d } }. Consertou, sai da lista
//  · e.pocas = { móvel: { x, z, r } } (a água é de quem vazou) · e.fogo = { ini, f: [{ m, k, p }], bomb } (k = força de agora, p = a maior que já teve)
//  · e.calmo = o jogador desligou os imprevistos · na casa dos outros nada disso acontece
//  · ninguém se machuca de verdade e nunca tem beco sem saída: consertar em casa é de graça, e peça que falta dinheiro pra pagar sai pelo que tiver
import { marca } from "./memorias.js?v=32";
import { CAT, usoDe, medida } from "./catalogo.js?v=32";
import { precoDe, reais } from "./precos.js?v=32";
import { oa, nomeDe } from "./projeto.js?v=32";
import { lugar } from "./planta.js?v=32";
import { clamp, difAng, girarPara } from "./base.js?v=32";
import { genero } from "./lacos.js?v=32";
import { semLuz } from "./contas.js?v=32";
import * as RO from "./roubo.js?v=32";
import { mao as mestre } from "./saberes.js?v=32";

const DIA = 1440, NADA = {};
// k = de água ou de luz · c = quanto costuma quebrar · o que aparece no aviso
const QUEBRA = {
  privada: ["agua", .7, "entupiu"], chuveiro: ["agua", 1.4, "está vazando"], banheira: ["agua", 1, "está vazando"], pia: ["agua", .7, "está vazando"], piabanheiro: ["agua", .6, "está vazando"],
  tv: ["luz", 1.7, "parou de funcionar"], mesapc: ["luz", 1.8, "parou de ligar"], microondas: ["luz", 2, "queimou o fusível"], cafeteira: ["luz", 1.6, "pifou"], som: ["luz", 1.3, "parou de tocar"], fliperama: ["luz", 1.6, "travou"]
};
const FRACO = { tv: .6, tv2: 1.6, mesapc: .7, mesapc2: 1.5, banheira: .7, fogao: 1.3, fogaolenha: .5, churrasqueira: .8 }; // peça barata quebra mais
const NAO_QUEIMA = new Set(["privada", "pia", "piabanheiro", "chuveiro", "banheira", "piscininha", "piscinao", "lago", "fonte", "poste", "violao", "balanco", "trampolim", "horta", "correio", "arvore", "aquario", "lanterna", "anao", "flamingo"]), FOCOS = 5, APAGA = .088;
const TEC = "tecnico", BOMB = "bombeira", ESSENCIAL = new Set(["geladeira", "fogao", "privada", "chuveiro", "banheira", "camacasal", "camasolteiro"]);
// quem vem de fora resolver: não mora na rua, só aparece com o serviço
export const SERVICO = [
  { id: TEC, nome: "Nilo", servico: 1, idade: "adulto", tracos: ["organizado"], prof: "Técnico de tudo um pouco", ap: { idade: "adulto", corpo: "m", alt: 1.01, porte: "cheio", pele: "#c68a62", cabelo: { t: "curto", c: "#4a3428" }, barba: "#4a3428", chapeu: { t: "pescador", c: "#f2b441", fita: "#3b4a7a" }, cima: { t: "camiseta", c: "#5a8fd6" }, baixo: { t: "calca", c: "#34558f" }, sapato: "#6e4a3a" } },
  { id: BOMB, nome: "Sargento Rute", servico: 1, idade: "adulto", tracos: ["aventureiro"], prof: "Bombeira", ap: { idade: "adulto", corpo: "f", alt: 1.04, porte: "forte", pele: "#8a5a3c", cabelo: { t: "curto", c: "#231a1c" }, cilios: 1, chapeu: { t: "pescador", c: "#e4513f", fita: "#ffd84a" }, cima: { t: "moletom", c: "#d8402f" }, baixo: { t: "calca", c: "#3b3450" }, sapato: "#231a1c", sola: "#f2b441" } }
,
  { id: "doceira", nome: "Dona Neide", servico: 1, idade: "adulto", tracos: ["sociavel"], prof: "Vende algodão doce", ap: { idade: "adulto", corpo: "f", alt: .98, porte: "cheio", pele: "#b67a4e", cabelo: { t: "chanel", c: "#5c3524" }, cilios: 1, chapeu: { t: "palha", c: "#f3dfa8", fita: "#f0648c" }, cima: { t: "vestido", c: "#ff9ec4", c2: "#fff6ea" }, baixo: { t: "saia", c: "#ff9ec4" }, sapato: "#fff6ea", sola: "#f0648c" } }
, ...RO.GENTE];

// ---- perguntas
export const sumiu = (v, id) => !!(v.e.roubo && v.e.roubo.pego && v.e.roubo.m === id || v.e.levado && v.e.levado.includes(id)); // está no saco do ladrão, ou já foi
export const em = (v, id) => v.e.onde ? null : sumiu(v, id) ? "levado" : v.e.fogo && v.e.fogo.f.some(f => f.m === id) ? "fogo" : v.e.ruim && v.e.ruim[id] ? v.e.ruim[id].k : semLuz(v) && v.mv.has(id) && (QUEBRA[usoDe(v.mv.get(id))] || NADA)[0] === "luz" ? "semluz" : null; // conta atrasada: aparelho nenhum liga
export const uso = (v, mv) => em(v, mv.id) || usoDe(mv);
export const usos = (v, mv) => [uso(v, mv), ...(!v.e.onde && v.e.pocas && v.e.pocas[mv.id] ? ["poca"] : [])];
export const tipoDe = mv => (QUEBRA[usoDe(mv)] || NADA)[0] || "";
export const pecas = mv => Math.max(20, Math.round(precoDe(mv) * .3 / 5) * 5); // consertar em casa o que queimou
export const visita = (v, mv) => { const p = precoDe(mv); return Math.round(clamp(em(v, mv.id) === "queimado" ? p * .45 : p * .12, 60, 900) / 5) * 5; }; // o técnico
const adulto = p => p.idade === "adulto", deServico = (v, id) => v.gente.some(p => p.f.servico && p.id === id && !p.some);
const frase = mv => oa(nomeDe(mv));
const maiuscula = s => s[0].toUpperCase() + s.slice(1);
// onde ficar pra mexer num móvel qualquer, mesmo ocupado ou sem lugar marcado
export function perto(v, p, M, dists = [.3, .5, .75]){
  if (!M) return null; const R = v.regiaoDe(p), [w, d] = M.t ? medida(M) : [.2, .2], L = lugar(M.x, M.z), c = Math.cos(M.ry), s = Math.sin(M.ry); let r = null, md = 1e9;
  dists.forEach((f, i) => { for (let a = 0; a < 16; a++){ const lx = clamp(Math.sin(a * Math.PI / 8) * 1.3, -1, 1) * (w / 2 + f), lz = clamp(Math.cos(a * Math.PI / 8) * 1.3, -1, 1) * (d / 2 + f), x = M.x + lx * c + lz * s, z = M.z - lx * s + lz * c; if (!v.mapa.livre(x, z) || v.mapa.regiao(x, z) !== R || v.gente.some(q => q !== p && Math.hypot(q.x - x, q.z - z) < .5)) continue; const k = Math.hypot(x - p.x, z - p.z) + i * .9 + (lugar(x, z) === L ? 0 : 6) + (lz > 0 ? 0 : .4); if (k < md){ md = k; r = { k: "irx", x, z, olha: [M.x, M.z], m: null, d: k }; } } }); if (r) delete r.m; return r;
}
const escolhe = (v, p, l) => l.map(id => v.mv.get(id)).filter(Boolean).sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))[0];
export const alvo = (v, p, k, m) => m && (k === "poca" ? v.e.pocas && v.e.pocas[m.id] : em(v, m.id) === k) ? m : escolhe(v, p, k === "poca" ? Object.keys(v.e.pocas || NADA) : k === "fogo" ? (v.e.fogo ? v.e.fogo.f.map(f => f.m) : []) : Object.keys(v.e.ruim || NADA).filter(id => v.e.ruim[id].k === k && em(v, id) === k));
export const mexendo = (v, p, m) => !!m && v.gente.some(q => q !== p && ((q.passos && q.passos.some(s => s.conserta === m.id)) || (q.s.pl && q.s.pl.k === "servico" && q.s.pl.m === m.id)));
export const podeRestaurar = (v, m) => mexendo(v, null, m) ? "Já tem gente mexendo nisso" : !v.e.din || v.saldo >= pecas(m) || ESSENCIAL.has(usoDe(m)) ? true : "Faltam " + reais(pecas(m) - Math.max(0, v.saldo)) + " pras peças"; // cama, fogão e banheiro saem pelo que tiver no bolso
export const podeTecnico = (v, m) => { const H = v.hora(); if (deServico(v, TEC) || v.e.tec) return "O técnico já está vindo"; if (H < 7 || H >= 20) return "O técnico atende das 7h às 20h"; if (v.e.din && v.saldo < visita(v, m)) return "Falta dinheiro pro técnico"; return true; };

// ---- mudar o estado (sempre trocando o objeto inteiro: assim quem joga do outro lado recebe)
const tira = (o, id) => { const r = Object.assign({}, o); delete r[id]; return Object.keys(r).length ? r : null; };
const poe = (v, id, k) => { v.e.ruim = Object.assign({}, v.e.ruim, { [id]: { k, d: Math.round(v.e.min) } }); };
export function conserta(v, id){ if (v.e.ruim && v.e.ruim[id]) v.e.ruim = tira(v.e.ruim, id); }
function paga(v, n){ if (!v.e.din) return 0; n = Math.min(n, Math.max(0, v.saldo)); v.e.din = { g: v.e.din.g - n }; return n; }
function molha(v, mv, r){ const o = v.posto(mv.id, 0), a = v.e.pocas && v.e.pocas[mv.id], de = o && o.de && o.de[0], [x, z] = a ? [a.x, a.z] : de || (o ? [o.x, o.z] : [mv.x, mv.z]); v.e.pocas = Object.assign({}, v.e.pocas, { [mv.id]: { x: +x.toFixed(2), z: +z.toFixed(2), r: clamp(r, .1, .8) } }); }
export function seca(v, id){ if (v.e.pocas && v.e.pocas[id]) v.e.pocas = tira(v.e.pocas, id); }

// ---- o que está fora de uso sai das listas de "onde tem fogão, onde tem sofá". Roda a cada passo, mas só trabalha quando algo mudou
export function confere(v){
  const e = v.e, on = !!e.onde; if (v._rm === v.moveis && v._ro === on && v._ru === e.ruim && v._rc === semLuz(v) && v._rp === e.pocas && v._rf === e.fogo && v._rr === e.roubo && v._rl === e.levado) return; v._rr = e.roubo; v._rl = e.levado; const novo = v._rm !== v.moveis; v._rm = v.moveis; v._ro = on;
  if (!on && !v.longe){ for (const id in e.ruim || NADA) if (!v.mv.has(id)) conserta(v, id); for (const id in e.pocas || NADA) if (!v.mv.has(id)) seca(v, id); if (e.fogo && e.fogo.f.some(f => !v.mv.has(f.m))){ const f = e.fogo.f.filter(f => v.mv.has(f.m)); e.fogo = f.length ? Object.assign({}, e.fogo, { f }) : null; } }
  v._ru = e.ruim; const corte = semLuz(v), caiu = corte && !v._rc; v._rc = corte; v._rp = e.pocas; v._rf = e.fogo; const s = on ? "" : Object.keys(e.ruim || NADA).map(i => i + e.ruim[i].k).join() + "/" + Object.keys(e.pocas || NADA).join() + "/" + (e.fogo ? e.fogo.f.map(f => f.m).join() : "") + (corte ? "/luz" : "") + sumidos(v); if (s === v._rs && !novo) return; v._rs = s; v.reparte(); if (caiu && !on) for (const o of [...v.gente]) if (o.acao && [o.faz && o.faz.liga, o.faz && o.faz.tv, o.faz && o.faz.musica, o.vaga && o.vaga.pc].some(i => i && em(v, i) === "semluz")) v.larga(o);
}
export const sumidos = v => v.e.onde ? "" : [...(v.e.levado || []), ...(v.e.roubo && v.e.roubo.pego ? [v.e.roubo.m] : [])].join();
export const queimados = v => v.e.onde ? "" : Object.keys(v.e.ruim || NADA).filter(id => v.e.ruim[id].k === "queimado").sort().join();

// ---- acabou de usar um aparelho
const pode = v => !v.e.calmo && !v.e.onde && !!v.rua;
export function usou(v, p, s){
  const e = v.e; if (!pode(v) || !p.acao || p.acao.usou || e.fogo) return; const id = s.liga || s.tv || (p.vaga && ["jogar", "videos"].includes(p.acao.a) && p.vaga.pc) || (v.emUso(p) || NADA).id, mv = id && v.mv.get(id); if (s.min < 1.5 || !mv || em(v, id)) return; const u = usoDe(mv);
  if (u === "lareira"){ p.acao.usou = 1; if (e.min > (e.semfogo || 0) && v.sorte() < .006) pegaFogo(v, mv, p); return; } const q = QUEBRA[u]; if (!q) return; p.acao.usou = 1; if (e.min < (e.azar || 0) || Object.keys(e.ruim || NADA).length >= 3) return;
  const j = p.tracos.includes("bagunceiro") ? 1.5 : p.tracos.includes("organizado") ? .7 : 1; if (v.sorte() < .012 * q[1] * j * (FRACO[mv.t] || 1)) quebra(v, mv, p);
}
export function quebra(v, mv, p){
  const q = QUEBRA[usoDe(mv)]; if (!q) return false; poe(v, mv.id, "quebrado"); v.e.azar = Math.round(v.e.min + 800 + v.sorte() * 1100); if (q[0] === "agua") molha(v, mv, .28); v.avisa("chave", maiuscula(frase(mv)) + " " + q[2], p || null); if (p && !p.dormindo) v.pensa(p, "chave", 3); confere(v);
  for (const o of v.gente) if (o !== p && o.acao && ((o.faz && (o.faz.liga === mv.id || o.faz.tv === mv.id || o.faz.musica === mv.id)) || (o.vaga && o.vaga.pc === mv.id && ["jogar", "videos"].includes(o.acao.a)))) v.larga(o); return true;
}
// a panela saiu do fogão: "" deu certo, "queimou" ou "fogo"
export function cozinhou(v, p, mv){
  const e = v.e; if (!pode(v) || !mv) return ""; const k = (FRACO[mv.t] || 1) * (p.tracos.includes("cozinheiro") ? .25 : 1) * (p.nec.energia < 25 ? 2 : 1) / (1 + (p.s.fogoes || 0) * .04 + mestre(v, p.id) * .15); p.s.fogoes = Math.min(25, (p.s.fogoes || 0) + 1);
  if (e.min > (e.semfogo || 0) && v.sorte() < .08 * k){ pegaFogo(v, mv, p); return "fogo"; } return v.sorte() < .13 * k ? "queimou" : "";
}

// ---- fogo
export function pegaFogo(v, mv, p){
  const e = v.e; if (e.fogo || e.onde) return false; e.fogo = { ini: Math.round(e.min), f: [{ m: mv.id, k: .42, p: .42 }], bomb: 0 }; for (const id of e.fam) if (v.de.has(id) && !v.fora(v.de.get(id))) marca(v, id, "fogo"); if (e.vel > 1) e.vel = 1; conserta(v, mv.id); confere(v);
  v.avisa("fogo", "Fogo n" + frase(mv) + "!", p); for (const q of [...v.gente]){ if (q.f.servico || (v.rua && v.rua.naRua(q))) continue; if (v.rua && v.rua.deVisita(q)){ v.rua.despede(q, false); continue; } v.largaTudo(q); q.folga = 0; q.falhou = {}; q.pausa = 1.4 + v.sorte() * 1.6; v.pensa(q, "susto", 3); if (q.nosso) v.sente(q, "Fogo em casa", -8, 300); } return true;
}
const brasa = (v, id, k) => { const F = v.e.fogo, f = F.f.find(f => f.m === id); if (!f) return; f.k = clamp(f.k + k, 0, 1); f.p = Math.max(f.p, f.k); if (f.k <= .04) apagou(v, id); };
function apagou(v, id){
  const e = v.e, F = e.fogo, f = F.f.find(f => f.m === id), mv = v.mv.get(id); F.perdas = F.perdas || []; if (f.p > .74 && mv){ poe(v, id, "queimado"); F.perdas.push(id); } const L = F.f.filter(q => q !== f); if (L.length){ e.fogo = Object.assign({}, F, { f: L }); return confere(v); }
  const P = F.perdas.map(i => v.mv.get(i)).filter(Boolean); e.fogo = null; e.semfogo = Math.round(e.min + DIA * (3 + v.sorte() * 3)); confere(v); const n = P.length; v.avisa("extintor", "Fogo apagado, e todo mundo está bem. " + (!n ? "Não estragou nada" : n > 2 ? n + " móveis queimaram" : "Queimou " + P.map(frase).join(" e ")), null); if (v.rua) v.rua.noticia("fogo", "Teve fogo na casa de vocês. Todo mundo está bem", [...e.fam]);
  for (const q of v.gente) if (q.nosso){ if (q.acao && ["apagarfogo", "fugir"].includes(q.acao.a)){ if (q.acao.a === "apagarfogo"){ v.sente(q, "Salvei a casa", 12, 600); v.largaTudo(q); v.poe(q, { a: "pular", auto: 1 }); q.folga = 0; } else v.largaTudo(q); } }
}
const beira = (a, b) => Math.hypot(a.x - b.x, a.z - b.z) - (Math.min(a.w || 1, a.d || 1) + Math.min(b.w || 1, b.d || 1)) / 2;
function espalha(v, f){
  const M = v.mv.get(f.m), l = lugar(M.x, M.z); let r = null, md = .75; for (const m of v.moveis){ const c = CAT[m.t]; if (m === M || c.chao || c.parede || m.sobre || NAO_QUEIMA.has(usoDe(m)) || em(v, m.id) === "fogo" || em(v, m.id) === "queimado" || lugar(m.x, m.z) !== l) continue; const [w, d] = medida(m), [W, D] = medida(M), k = beira(Object.assign({}, m, { w, d }), Object.assign({}, M, { w: W, d: D })); if (k < md){ md = k; r = m; } }
  if (r){ v.e.fogo = Object.assign({}, v.e.fogo, { f: [...v.e.fogo.f, { m: r.id, k: .22, p: .22 }] }); confere(v); v.avisa("fogo", "O fogo passou pr" + frase(r), null); }
}
export function chamaBombeiros(v, quem){ const F = v.e.fogo; if (!F || F.bomb) return false; F.bomb = Math.round(v.e.min + 9); v.avisa("capacete", (quem ? "Os bombeiros estão vindo" : "Um vizinho viu a fumaça e chamou os bombeiros"), null); return true; }
// apagando: chamado enquanto a pessoa segura o extintor. true = acabou esse foco
export function apaga(v, p, id, h, forca = 1){ const F = v.e.fogo; if (!F || !F.f.some(f => f.m === id)) return true; brasa(v, id, -h * APAGA * forca); return !v.e.fogo || !v.e.fogo.f.some(f => f.m === id); }

// ---- com fogo em casa ninguém fica à toa: adulto apaga, criança corre pra fora. true = já tem o que fazer
export function alarme(v, p){
  const F = v.e.fogo; if (!F || !p.nosso || v.e.onde) return false; const ad = adulto(p) && v.e.min - (p.falhou.apagarfogo == null ? -99 : p.falhou.apagarfogo) > 5; v.poe(p, { a: ad ? "apagarfogo" : "fugir", auto: 1 }); p.folga = 0; return true;
}
export function praFora(v, p){ const c = v.rua && v.rua.entrada(p.i % 2); if (!c) return null; const k = v.mapa.perto(c[0] + (p.i % 3 - 1) * .7, Math.min(c[1] + 1.6, 11), 8, v.regiaoDe(p)); return k < 0 ? null : { k: "irx", x: v.mapa.cx(k % v.mapa.w), z: v.mapa.cz(k / v.mapa.w | 0), corre: 1 }; }

// ---- o que acontece no fim de um conserto
export function evento(v, p, s){
  const mv = v.mv.get(s.m), nerd = p.tracos.includes("nerd") || p.tracos.includes("organizado"); if (s.ev === "bombeiros") return chamaBombeiros(v, p); if (!mv) return;
  if (s.ev === "tecnico"){ const q = podeTecnico(v, mv); if (q !== true) return v.avisa("chave", q, p); v.e.tec = { m: mv.id, em: Math.round(v.e.min + 14 + v.sorte() * 14) }; return v.avisa("chave", "O técnico está vindo ver " + frase(mv), p); }
  if (s.ev === "secou"){ seca(v, mv.id); if (em(v, mv.id) === "quebrado" && tipoDe(mv) === "agua") molha(v, mv, .1); return; }
  const k = em(v, mv.id), n = p.s.mao || 0; if (k !== "quebrado" && k !== "queimado") return; p.s.mao = Math.min(12, n + 1);
  if (k === "queimado"){ const g = paga(v, pecas(mv)); conserta(v, mv.id); v.sente(p, "Ficou como novo", 6, 300); return v.avisa("chave", p.nome + " recuperou " + frase(mv) + (v.e.din ? " e gastou " + reais(g) + " em peças" : ""), p); }
  if (v.sorte() < (nerd ? .05 : .17) - n * .013){
    if (tipoDe(mv) === "luz"){ p.nec.energia = Math.max(6, p.nec.energia - 16); p.nec.higiene = Math.max(0, p.nec.higiene - 22); v.poe(p, { a: "choque", auto: 1 }, true); return v.avisa("raio", p.nome + " levou um choquinho. " + maiuscula(frase(mv)) + " continua sem funcionar", p); }
    p.nec.higiene = Math.max(0, p.nec.higiene - 26); molha(v, mv, .8); v.sente(p, "Tomei um banho de cano", -5, 160); return v.avisa("gota", "Espirrou água pra todo lado, e " + frase(mv) + " continua com problema", p);
  }
  conserta(v, mv.id); v.sente(p, "Consertei sozinh" + genero(p.f), 7, 360); v.avisa("chave", p.nome + " consertou " + frase(mv), p);
}
export const tempo = (p, k) => (k === "queimado" ? 44 : 24) / (1 + (p.s.mao || 0) * .07) * (p.tracos.includes("nerd") || p.tracos.includes("organizado") ? .8 : 1);

// ---- o relógio, uma vez por minuto do jogo
export function tique(v, h){
  const e = v.e; if (e.onde) return; if (e.azar == null) e.azar = Math.round(e.min + 900); if (e.semfogo == null) e.semfogo = Math.round(e.min + DIA * 1.5); confere(v); if ((v._at = (v._at || 0) + h) < 1) return; const m = v._at; v._at = 0; const F = e.fogo;
  if (F){
    const idade = e.min - F.ini; for (const f of [...F.f]){ if (!e.fogo) break; brasa(v, f.m, idade > 75 ? -.09 * m : .046 * m); if (e.fogo && f.k > .66 && e.fogo.f.length < FOCOS && v.sorte() < .045 * m) espalha(v, f); }
    if (e.fogo){ if (!e.fogo.bomb && (e.fogo.f.length > 2 || idade > 24 || !v.nossos().some(adulto))) chamaBombeiros(v, null); if (e.fogo.bomb && e.min >= e.fogo.bomb && !v.de.has(BOMB)) chegaServico(v, BOMB, null); }
  }
  if (e.tec){ const mv = v.mv.get(e.tec.m); if (!mv || !em(v, mv.id)) e.tec = null; else if (e.min >= e.tec.em && !v.de.has(TEC) && !e.fogo){ chegaServico(v, TEC, mv.id); e.tec = null; } }
  for (const id in e.pocas || NADA){ const c = e.pocas[id], mv = v.mv.get(id); if (!mv) continue; if (em(v, id) === "quebrado" && tipoDe(mv) === "agua"){ if (c.r < .72) c.r = Math.min(.72, c.r + .004 * m); } else { c.r -= .0018 * m; if (c.r < .12) seca(v, id); } // com o cano bom, o chão seca sozinho
    for (const p of v.gente) if (p.vel > 0 && !p.dormindo && Math.hypot(p.x - c.x, p.z - c.z) < c.r && e.min - (p.molhou || -99) > 90){ p.molhou = e.min; p.nec.higiene = Math.max(0, p.nec.higiene - 7); if (p.nosso) v.sente(p, "Meia molhada", -3, 70); v.pensa(p, "gota", 2); } }
}
function chegaServico(v, id, m){ const R = v.rua; if (!R) return; R.chega([id], 1, () => ({ k: "servico", m, t: 0, lim: Math.round(v.e.min + (id === BOMB ? 70 : 55)) })); const p = v.de.get(id); if (p && id === BOMB) v.avisa("capacete", "Os bombeiros chegaram", p); }
// técnico e bombeira: entram, resolvem e vão embora
export function trabalha(v, p, h){
  const R = v.rua, pl = p.s.pl, e = v.e, vai = () => { const c = R.ponta(1, 1) || [12, 12.5]; p.s.pl = { k: "sai", g: pl.g, n: 0, x: c[0], z: c[1] }; p.cam = null; p.gesto = p.item = null; }, B = p.id === BOMB; p.item = B ? "extintor" : "chave";
  if (B){ if (!e.fogo) return vai(); if (!pl.m || !e.fogo.f.some(f => f.m === pl.m)){ const M = v.mv.get([...e.fogo.f].sort((a, b) => b.k - a.k)[0].m); pl.m = M.id; pl.x = null; } } else if (!em(v, pl.m) || !v.mv.has(pl.m)) return vai();
  const M = v.mv.get(pl.m), acaba = () => { if (B) for (const f of [...e.fogo.f]) apaga(v, p, f.m, 99); else pronto(); vai(); }, pronto = () => { const g = paga(v, visita(v, M)); conserta(v, M.id); seca(v, M.id); v.avisa("chave", p.nome + " consertou " + frase(M) + (e.din ? " por " + reais(g) : ""), p); };
  if (e.min > pl.lim) return acaba(); // não achou caminho? resolve pela janela mesmo
  if (pl.x == null){ const c = perto(v, p, M, B ? [.7, 1, .5, 1.4] : undefined); if (!c){ p.gesto = "pensa"; p.item = null; return; } pl.x = c.x; pl.z = c.z; p.cam = null; }
  if (Math.hypot(p.x - pl.x, p.z - pl.z) > .12){ if (R.segue(p, pl.x, pl.z, h * (B ? 1.5 : 1)) && Math.hypot(p.x - pl.x, p.z - pl.z) > .12) pl.x = null; return; }
  const a = Math.atan2(M.x - p.x, M.z - p.z); p.ry = girarPara(p.ry, a, 9, h); if (Math.abs(difAng(p.ry, a)) > .3) return; if (B){ p.gesto = "apaga"; apaga(v, p, pl.m, h, 2.6); return; } p.gesto = "conserta"; if ((pl.t += h) > 13){ pronto(); vai(); }
}
// ligar e desligar os imprevistos. Desligou: o que estava com problema volta a funcionar
export function calma(v, sim){ const e = v.e; if (!!e.calmo === !!sim) return false; e.calmo = sim ? 1 : null; if (sim){ e.ruim = e.pocas = e.fogo = e.tec = null; RO.calma(v); confere(v); for (const p of v.gente) if (p.acao && ["apagarfogo", "fugir", "consertar", "restaurar", "secar"].includes(p.acao.a)) v.larga(p); } else { e.azar = Math.round(e.min + 300); e.semfogo = Math.round(e.min + DIA); } return true; }
const EVS = new Set(["bombeiros", "tecnico", "secou", "consertou"]); export const meu = ev => EVS.has(ev);
