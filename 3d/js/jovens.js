// Casinha 3D · a adolescência: humor que muda, vontade própria, pedidos, amizade e o primeiro namorico. Só regra, sem desenho.
//  · e.jov = { id: { d: dia, h: -1 de mal, 0, 1 de bem, neg: 1 já disse não hoje, ped: { k, ate } | null, pd: dia do último pedido, raiva: { q, t } } }
//  · namorico = R.nam = 1 num laço entre dois adolescentes que não são parentes: bilhete, sorvete e mais nada. Quando um deles vira adulto, vira amizade
import { ehJovem, ehAdulto } from "./fases.js?v=15";
import { genero, quimica, par } from "./lacos.js?v=15";
import { reais } from "./precos.js?v=15";
import { hash } from "./base.js?v=15";
import { marca } from "./memorias.js?v=15";
import { some } from "./bebes.js?v=15";
import * as ID from "./idades.js?v=15";

const DIA = 1440, MESADA = 40, TAREFA = new Set("lavarlouca levarlixo varrer licao cozinhar secar regar regarhorta arrumar".split(" ")), CORES = ["#e2588a", "#4fa8c9", "#8d6cc9", "#5aa469", "#ef7f3a", "#2b2440"];
const dia = v => Math.floor((v.e.min - 300) / DIA), um = (v, l) => l[Math.floor(v.sorte() * l.length)];
export const doDia = (v, id) => (v.e.jov && v.e.jov[id]) || null;
const poe = (v, id, o) => v.e.jov = Object.assign({}, v.e.jov, { [id]: Object.assign({}, doDia(v, id), o) });
const paisDe = (v, id) => (v.ficha(id).pais || []).filter(q => v.e.fam.includes(q) && ehAdulto(v.ficha(q))), mandam = (v, id) => { const L = paisDe(v, id); return L.length ? L : v.e.fam.filter(q => ehAdulto(v.ficha(q))); };

// ---- os pedidos: k = o que quer · sim e nao = o que acontece
export const PEDIDOS = {
  festa: { ic: "nota", t: (f, a) => f.nome + " quer ir numa festa hoje. Volta às onze", se: v => v.hora() > 14 && v.hora() < 18.5, sim(v, id){ poe(v, id, { festa: dia(v) }); } },
  tarde: { ic: "lua", t: f => f.nome + " quer ficar acordad" + genero(f) + " até mais tarde hoje", se: v => v.hora() > 17 && v.hora() < 20, sim(v, id){ poe(v, id, { tarde: dia(v) }); } },
  cabelo: { ic: "pincel", t: f => f.nome + " quer pintar o cabelo", se: (v, id) => v.hora() > 9 && v.hora() < 20 && !v.ficha(id).pintou, sim(v, id){ const f = v.ficha(id), c = um(v, CORES.filter(c => c !== f.ap.cabelo.c)); v.e.fic[id] = Object.assign({}, f, { pintou: 1, natural: f.ap.cabelo.c, rv: (f.rv || 0) + 1, ap: Object.assign({}, f.ap, { cabelo: Object.assign({}, f.ap.cabelo, { c }) }) }); ID.troca(v, id); } },
  mesada: { ic: "moeda", t: f => f.nome + " pediu " + reais(MESADA) + " de mesada", se: v => !!v.e.din && v.e.din.g - (v.gasto || 0) > MESADA * 2 && v.hora() > 9 && v.hora() < 21, sim(v){ v.e.din = { g: v.e.din.g - MESADA }; } }
};
export const pedido = v => { for (const id in v.e.jov || {}){ const o = v.e.jov[id]; if (o.ped && v.e.fam.includes(id) && ehJovem(v.ficha(id))) return Object.assign({ id }, o.ped); } return null; };
export function aplicar(v, c){
  const o = doDia(v, c.p), P = o && o.ped && PEDIDOS[o.ped.k]; if (!P) return false; const k = o.ped.k, f = v.ficha(c.p), p = v.de.get(c.p), L = mandam(v, c.p); poe(v, c.p, { ped: null });
  if (c.v){ P.sim(v, c.p); if (p){ v.sente(p, "Deixaram!", 11, 600); v.pensa(p, "estrela", 3); } for (const q of L) v.rel(c.p, q).am = Math.min(100, v.rel(c.p, q).am + 5); return true; }
  if (p){ v.sente(p, "Não me deixam fazer nada", -11, 600); v.pensa(p, "raio", 3); } for (const q of L) v.rel(c.p, q).am = Math.max(-100, v.rel(c.p, q).am - 6);
  if (k === "festa" && v.sorte() < (f.tracos.some(t => ["aventureiro", "bagunceiro"].includes(t)) ? .6 : .3)) poe(v, c.p, { festa: dia(v), escondido: 1 }); else if (v.sorte() < .6) briga(v, c.p, L); return true;
}
// a discussão por causa de regra: quem mandou e quem não gostou. Voz alta, e só
function briga(v, id, L){ const p = v.de.get(id), q = L.map(i => v.de.get(i)).find(x => x && !x.dormindo && !x.par && !x.s.pl); if (!p || !q || p.s.pl || p.par || p.dormindo || v.regiaoDe(p) !== v.regiaoDe(q)) return; v.largaTudo(p); v.poe(p, { a: "regra", com: q.id, auto: 1 }); p.folga = 0; }

// ---- "agora não": de mal com a vida, às vezes recusa uma tarefa. Uma vez por dia; mandando de novo, vai
export function nega(v, p, c){
  if (!ehJovem(p) || !TAREFA.has(c.a)) return false; const o = doDia(v, p.id); if (!o || o.h >= 0 || o.neg) return false; poe(v, p.id, { neg: 1 }); v.avisa("raio", p.nome + ": “" + um(v, ["Agora não!", "Ah, por que eu?", "Depois eu faço."]) + "” Mandando de novo, vai", p); v.pensa(p, "raio", 3); v.sente(p, "Me pediram uma chatice", -3, 90); return true;
}

// ---- namorico
const LIVRE = (v, id) => !namoricoDe(v, id);
export function namoricoDe(v, id){ for (const k in v.e.rel) if (v.e.rel[k].nam){ const [a, b] = k.split("|"); if (a === id) return b; if (b === id) return a; } return null; }
export const podeNamorico = (v, p, q) => ehJovem(p) && ehJovem(q) && !v.parente(p, q) && !v.mesmaCasa(p, q);
export function depois(v, o){
  const { tipo, a, b } = o, R = v.rel(a, b); if (tipo === "bilhete"){ if (podeNamorico(v, a, b) && !R.nam && R.am >= 30 && LIVRE(v, a.id) && LIVRE(v, b.id) && quimica(a.f, b.f) > -.35){ R.nam = 1; v.avisa("coracao", a.nome + " e " + b.nome + " estão de namorico", a); if (v.rua) v.rua.noticia("coracao", a.nome + " e " + b.nome + " trocaram bilhetinhos", [a.id, b.id]); for (const [x, y] of [[a, b], [b, a]]){ marca(v, x.id, "namorico", y.id); v.sente(x, "Frio na barriga", 13, 720); } } else v.sente(a, "Ficou só na amizade", -3, 180); }
  if (tipo === "regra"){ R.am = Math.max(-100, R.am - 2); if (v.sorte() < .4){ v.avisa("coracao", a.nome + " e " + b.nome + " discutiram, mas se entenderam no fim", a); R.am = Math.min(100, R.am + 6); } else { v.avisa("raio", a.nome + " e " + b.nome + " discutiram por causa de regra", a); R.mag = v.e.min + 300; } }
}
function terminaNamorico(v, k){
  const [a, b] = k.split("|"), R = v.e.rel[k], A = v.ficha(a), B = v.ficha(b); if (A && B && ehJovem(A) && ehJovem(B)) return; delete R.nam; if (!A || !B) return; if (v.e.fam.includes(a) || v.e.fam.includes(b)) v.avisa("balao", A.nome + " e " + B.nome + " cresceram: o namorico virou amizade", null);
}
// o que os dois fazem com as mãos: [gesto de a, gesto de b, item de a, item de b]
export function cena(tipo, k, v){
  if (tipo === "regra") return v % 2 ? ["bravo", "emburra"] : ["emburra", "bravo"]; if (tipo === "bilhete") return k < .45 ? ["da", "surpresa", "bilhete"] : k < .8 ? ["constrangido", "le2", null, "bilhete"] : ["constrangido", "ri"]; if (tipo === "sorvete") return [v % 3 === 1 ? "fala" : "lambe", v % 3 === 2 ? "ri" : "lambe", "sorvete", "sorvete"]; return null;
}

// ---- uma vez por minuto do jogo
export function tique(v){
  const e = v.e, d = dia(v), H = v.hora(); if (Math.floor(e.min) % 30 === 0) for (const k in e.rel) if (e.rel[k].nam) terminaNamorico(v, k);
  for (const id of e.fam){
    const f = v.ficha(id); if (!ehJovem(f)) continue; const o = doDia(v, id), p = v.de.get(id);
    if (!o || o.d !== d){ const r = v.sorte(), m = r < .3 ? -1 : r > .72 ? 1 : 0; poe(v, id, { d, h: m, neg: 0 }); if (p && m) v.sente(p, m < 0 ? "Acordei de mal com o mundo" : "Hoje é o meu dia", m < 0 ? -10 : 8, 720); if (v.rua) turma(v, id); continue; }
    if (o.ped){ if (e.min > o.ped.ate){ poe(v, id, { ped: null }); if (p) v.sente(p, "Ninguém me escuta", -6, 300); } }
    else if (p && !p.dormindo && !p.s.pl && !e.onde && !e.fogo && (o.pd == null || d - o.pd >= 2) && v.sorte() < .006 && mandam(v, id).length){ const L = Object.keys(PEDIDOS).filter(k => PEDIDOS[k].se(v, id)); if (L.length){ const k = um(v, L); poe(v, id, { pd: d, ped: { k, ate: Math.round(Math.min(e.min + 240, e.min + (k === "festa" ? 19.2 - H : 9) * 60)) } }); v.avisa(PEDIDOS[k].ic, PEDIDOS[k].t(f), p); } }
    if (o.festa === d && H > 19 && H < 21.5 && p && !p.par && !p.tranca && !e.onde && !p.s.pl){ const esc = o.escondido; poe(v, id, { festa: null, escondido: 0, foi: esc ? 2 : 1 }); some(v, id, "festa", (Math.floor(e.min / DIA) * 24 + 23) * 60); v.avisa("nota", esc ? f.nome + " saiu de fininho pra festa" : f.nome + " foi pra festa", null); }
    if (o.foi && p && !p.s.pl && !(e.p[id].fora)){ const esc = o.foi === 2; poe(v, id, { foi: 0 }); v.sente(p, "Que festa!", 12, 600); p.nec.diversao = Math.max(p.nec.diversao, 85); p.nec.social = Math.max(p.nec.social, 85); p.nec.energia = Math.min(p.nec.energia, 35); if (esc && v.sorte() < .75){ v.avisa("raio", "Descobriram que " + f.nome + " saiu escondid" + genero(f), p); for (const q of mandam(v, id)) v.rel(id, q).am -= 8; const L = mandam(v, id), w = L.map(i => v.de.get(i)).find(x => x && !x.s.pl); if (w && w.dormindo) v.largaTudo(w), w.folga = 9; briga(v, id, L); } }
    if (o.raiva && e.min > o.raiva.t) poe(v, id, { raiva: null });
  }
}
export const acordadoTarde = (v, p) => { const o = doDia(v, p.id); return !!o && o.tarde === dia(v); };
// adolescente sozinho na rua não tem graça: se não há nenhum outro por perto, uma criança da vizinhança cresce junto
function turma(v, id){ const R = v.rua, M = R.moradores(); if (M.some(q => ehJovem(v.ficha(q)))) return; const L = M.filter(q => v.ficha(q).idade === "crianca" && !v.parente(q, id)).sort((a, b) => hash(a + id) - hash(b + id)); if (L[0] && v.e.ida && v.e.ida.r) ID.cresce(v, L[0], 1); for (const q of L.slice(0, 1)){ const x = v.e.rel[par(id, q)] || v.rel(id, q); x.con = 1; x.am = Math.max(x.am, 22); } }
