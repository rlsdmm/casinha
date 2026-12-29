// Casinha 3D · morar em prédio: vizinhos de porta, a porta de casa no corredor, o barulho de noite e o aluguel. Só regra, sem desenho.
//  · prédio = casa com "portaviz" (a porta de outra família). o.ap = "ap1" ou "ap2"; quem mora lá fica em rua.r.mora, igual às casas da rua
//  · e.baru = { ap, ate }: alguém do prédio fazendo barulho
import { P, lugar } from "./planta.js?v=22";
import { nova } from "./novidades.js?v=22";
import { par, novoLaco } from "./lacos.js?v=22";

const junta = l => l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " e " + l[l.length - 1], DIA = 1440, ALUGUEL = 55, FORA = .62; // passo de quem sai da porta
let vis = -1, L = [], LAR = null;
function ve(){ if (vis === P.versao) return; vis = P.versao; const T = P.moveis.filter(m => m.t === "portaviz"); L = T.filter(m => !(m.o && m.o.enf)); LAR = T.length ? acha() : null; }
export const tem = () => { ve(); return L.length > 0; };
export const portaDe = ap => { ve(); return L.find(m => apDe(m) === ap); };
export const apDe = m => m.o && m.o.ap || "ap1";
export const eh = c => c === "ap1" || c === "ap2";
export const aluguel = () => tem() ? ALUGUEL : 0;
// área comum = o que se alcança da rua sem passar pela porta de casa. Porta de casa = a de entrada que fica dentro do prédio
function acha(){
  const S = new Set([-1]), interna = d => d.v.t === "portafrente" && d.a >= 0 && d.b >= 0; for (let mais = true; mais;){ mais = false; const une = (a, b) => { if (S.has(a) !== S.has(b)){ S.add(a).add(b); mais = true; } }; for (const d of P.portas) if (!interna(d)) une(d.a, d.b); for (const e of P.escadas) une(lugar(...e.base), lugar(...e.topo)); }
  const d = P.portas.find(d => interna(d) && S.has(d.a) !== S.has(d.b)); return d ? { d, k: S.has(d.b) ? 1 : -1, l: S.has(d.b) ? d.b : d.a } : null;
}
export const lar = () => { ve(); return LAR; };
// onde um vizinho de porta aparece e some: na frente da porta dele
export function ponto(v, id, n = 0){ if (!tem() || !v.rua) return null; const c = v.rua.casaDe(id), m = c && eh(c) && portaDe(c); if (!m) return null; const s = Math.sin(m.ry), k = Math.cos(m.ry); for (const q of n ? [.32, -.32, 0] : [0, .3, -.3]){ const x = m.x + s * FORA + k * q, z = m.z + k * FORA - s * q; if (v.mapa.livre(x, z)) return [x, z, m.ry]; } return null; }
// quem mora em cada porta. Na primeira vez, chega gente
export function mora(v, ap){ return v.rua && v.rua.r.mora[ap] || []; }
const nomes = (v, l) => junta(l.map(id => v.nome(id)));
export function placa(v, m){ const l = mora(v, apDe(m)).filter(id => v.ficha(id).idade !== "bebe"); return l.length ? nomes(v, l.slice(0, 2)) : ""; }
export function podeBater(v, m){
  if (!m) return true; const l = mora(v, apDe(m)), R = v.rua; if (!l.length) return "Ninguém mora aí por enquanto"; if (l.some(id => R.onde(id) === "casa")) return R.livres() < 1 ? "Já tem gente demais por aqui" : true;
  const ad = l.filter(id => v.ficha(id).idade === "adulto"); if (l.some(id => R.onde(id) === "aqui")) return "Já saíram de casa"; return ad.some(id => R.onde(id) === "dorme") ? "Estão dormindo" : "Não tem ninguém em casa agora";
}
export const barulho = (v, m) => !!v.e.baru && (!m || apDe(m) === v.e.baru.ap);
// entrar pra visitar: quem sabe se dá é visita.js, que chega por liga()
let VI = null; export const liga = o => { VI = o; };
export function podeEntrar(v, p, m){ if (!m) return true; const q = VI.podeVisitar(v.rua, apDe(m), [p.id]); return q || true; }
export const meu = ev => ev === "entrouap" || ev === "bateu" || ev === "reclamou";
export function evento(v, p, s){
  const m = v.mv.get(s.m), R = v.rua; if (!m || !R) return; const ap = apDe(m); if (s.ev === "entrouap"){ const q = VI.podeVisitar(R, ap, [p.id]); if (q) return v.avisa("porta", q, p); v.pede = { casa: ap, quem: VI.quemVai(R, [p.id]).ids }; return; } const l = mora(v, ap).filter(id => R.onde(id) === "casa" && v.ficha(id).idade !== "bebe");
  if (s.ev === "reclamou"){ const b = v.e.baru; if (!b) return; v.e.baru = null; const id = mora(v, ap).find(i => v.ficha(i).idade === "adulto"); if (!id) return; const f = v.ficha(id), manso = !f.tracos.includes("rabugento"), rel = v.e.rel[par(p.id, id)] || (v.e.rel[par(p.id, id)] = novoLaco()); rel.con = 1; rel.am = Math.max(-100, rel.am - (manso ? 1 : 6)); v.avisa(manso ? "aceno" : "raio", f.nome + (manso ? " pediu desculpa e abaixou o som" : " abaixou o som, mas não gostou nada"), null); v.sente(p, "Silêncio, enfim", 5, 240); return; }
  const vem = l.sort((a, b) => (v.ficha(a).idade !== "adulto") - (v.ficha(b).idade !== "adulto")).slice(0, Math.max(0, Math.min(2, R.livres()))); if (!vem.length){ v.avisa("porta", "Ninguém atendeu", p); return; }
  R.chega(vem, 1, () => ({ k: "toca", por: "porta", t: 0 })); const b = v.de.get(vem[0]); if (b) R.entra(b, p);
}
// uma vez por minuto, com a família em casa
export function tique(v){
  const e = v.e, R = v.rua; if (!R || e.onde) return; if (!tem()){ if (e.baru) e.baru = null; return; }
  const M = R.r.mora; if (!M.ap1){ const a = nova(R, { corpo: "f" }), b = nova(R, { idade: "crianca", pais: [a] }), rel = e.rel[par(a.id, b.id)] || (e.rel[par(a.id, b.id)] = novoLaco()); Object.assign(rel, { am: 78, con: 1 }); M.ap1 = [a.id, b.id]; } if (!M.ap2){ const c = nova(R, {}); M.ap2 = [c.id]; }
  const H = v.hora(), d = Math.floor((e.min - 720) / DIA);
  if (e.baru){ if (e.min > e.baru.ate || !mora(v, e.baru.ap).length){ e.baru = null; return; } for (const p of v.nossos()) if (Math.floor(e.min) % 30 === 0) v.sente(p, "Barulho do vizinho", -5, 45); return; }
  if (!e.calmo && H >= 20.5 && H < 22 && e.barud !== d && !e.fogo && !e.roubo){ e.barud = d; if (v.sorte() < .3){ const ap = v.sorte() < .7 ? "ap2" : "ap1", l = mora(v, ap).filter(i => v.ficha(i).idade === "adulto" && R.onde(i) === "casa"); if (l.length && portaDe(ap)){ e.baru = { ap, ate: Math.round(e.min + 150) }; v.avisa("nota", v.nome(l[0]) + " ligou o som bem alto. Dá pra bater lá e reclamar", null); } } }
}
