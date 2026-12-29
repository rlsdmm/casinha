// Casinha 3D · o ladrão da madrugada e a polícia. Só regra: o ladrão entra, põe um móvel no saco e tenta ir embora; se a polícia chega antes, o móvel volta pro lugar. Se não chega, foi pra sempre, sem dinheiro de volta.
//  · e.roubo = { ini, m, pego, sab, pol, veio } (m = o móvel · pego = já está no saco · sab = alguém da casa percebeu · pol = a que horas a polícia chega)
//  · e.semladrao = antes disso ele não aparece · e.levado = [móveis que foram embora]: quem está simulando tira da planta (jogo.js) e limpa a lista
//  · ninguém se machuca nem chega perto dele: adulto e adolescente ligam pra polícia, criança se esconde. Desliga junto com os imprevistos (e.calmo)
//  · nunca leva o que a casa precisa pra viver (cama, fogão, geladeira, banheiro) nem o que tem outra coisa em cima
import { CAT, usoDe } from "./catalogo.js?v=24";
import { precoDe } from "./precos.js?v=24";
import { oa, nomeDe } from "./projeto.js?v=24";
import { lugar } from "./planta.js?v=24";
import { girarPara } from "./base.js?v=24";
import { perto } from "./apuros.js?v=24";
import { genero } from "./lacos.js?v=24";
import { guarda } from "./bichos.js?v=24";
import { marca } from "./memorias.js?v=24";

export const LADRAO = "ladrao", POLICIA = "policial"; const DIA = 1440, LEVA = new Set(["tv", "som", "violao", "microondas", "cafeteira", "aquario", "fliperama", "relogiope", "bicicleta"]);
export const GENTE = [
  { id: LADRAO, nome: "Gatuno", servico: 1, idade: "adulto", tracos: ["aventureiro"], prof: "Não foi convidado", ap: { idade: "adulto", corpo: "m", alt: .97, porte: "magro", pele: "#c68a62", cabelo: { t: "curto", c: "#2b2430" }, mascara: "#2b2430", chapeu: { t: "bone", c: "#3b3450", fita: "#2b2430" }, cima: { t: "moletom", c: "#f4efe6", listra: "#3b3450" }, baixo: { t: "calca", c: "#3b3450" }, sapato: "#2b2430", sola: "#8a8398" } },
  { id: POLICIA, nome: "Cabo Dirceu", servico: 1, idade: "adulto", tracos: ["aventureiro"], prof: "Policial", ap: { idade: "adulto", corpo: "m", alt: 1.05, porte: "forte", pele: "#8a5a3c", cabelo: { t: "curto", c: "#231a1c" }, barba: "#231a1c", chapeu: { t: "bone", c: "#2f4a86", fita: "#f2b441" }, cima: { t: "camiseta", c: "#3f6fb5" }, baixo: { t: "calca", c: "#26365f" }, sapato: "#231a1c", sola: "#3b3450" } }
];
const frase = mv => oa(nomeDe(mv)), pode = v => !v.e.calmo && !v.e.onde && !!v.rua, telefona = p => p.nosso && (p.idade === "adulto" || p.idade === "jovem");
export const alarmes = v => v.moveis.filter(m => usoDe(m) === "alarme");
const alvos = v => v.moveis.filter(m => LEVA.has(usoDe(m)) && !CAT[m.t].parede && precoDe(m) >= 100 && lugar(m.x, m.z) >= 0 && !v.moveis.some(q => q.sobre === m.id));
export const rolando = v => !v.e.onde && !!v.e.roubo;

// ---- começa e termina
export function comeca(v, m){
  const e = v.e, L = alvos(v); if (!v.rua || e.roubo || e.fogo || e.onde || v.de.has(LADRAO) || (!m && !L.length)) return false; if (!m){ let s = 0; for (const q of L) s += Math.sqrt(precoDe(q)); s *= v.sorte(); m = (L.find(q => (s -= Math.sqrt(precoDe(q))) <= 0) || L[0]).id; }
  e.roubo = { ini: Math.round(e.min), m }; v.rua.chega([LADRAO], v.sorte() < .5 ? -1 : 1, () => ({ k: "roubo" })); if (!v.de.has(LADRAO)){ e.roubo = null; return false; } if (e.vel > 1) e.vel = 1; return true;
}
const muda = (v, o) => { v.e.roubo = Object.assign({}, v.e.roubo, o); };
function fim(v){ const e = v.e; e.roubo = null; e.semladrao = Math.round(e.min + DIA * (9 + v.sorte() * 8)); for (const p of v.gente) if (p.acao && ["policia", "seesconder"].includes(p.acao.a)) v.larga(p); }
const vai = (v, p, lado = 1) => { const c = v.rua.ponta(lado, 1) || [12, 12.5]; p.s.pl = { k: "sai", g: p.s.pl.g, n: 0, x: c[0], z: c[1] }; p.cam = null; p.gesto = p.item = null; };
function fugiu(v, p){ // saiu do terreno: o que estava no saco foi embora pra sempre
  const e = v.e, r = e.roubo, M = r.pego && v.mv.get(r.m), vindo = r.pol; fim(v); if (!M) return v.avisa("mascara", "O ladrão foi embora de mãos vazias", null); e.levado = [...(e.levado || []), r.m]; const n = frase(M);
  v.avisa("mascara", "O ladrão fugiu e levou " + n + (vindo ? ". A polícia não chegou a tempo" : ""), null); v.rua.noticia("mascara", "Entrou ladrão na casa de vocês e levou " + n, [...e.fam]); for (const id of e.fam){ marca(v, id, "roubo", null, null, n); const q = v.de.get(id); if (q && q.idade !== "bebe") v.sente(q, "Levaram " + n, -9, 900); }
}
export function percebe(v, p, como){ // acordou, viu ou o alarme tocou
  if (!v.e.roubo) return; if (!v.e.roubo.sab){ muda(v, { sab: 1 }); v.avisa("mascara", como || (p ? p.nome + " ouviu um barulho. Tem ladrão em casa!" : "Tem ladrão em casa!"), p || null); }
  if (p && p.nosso){ v.largaTudo(p); p.folga = 0; p.falhou = {}; p.pausa = .8 + v.sorte(); v.pensa(p, "susto", 3); v.sente(p, "Tem ladrão em casa", -6, 200); }
}
export function chama(v, p){ const r = v.e.roubo; if (!r || r.pol) return false; muda(v, { sab: 1, pol: Math.round(v.e.min + (alarmes(v).length ? 6 : 7) + v.sorte() * 4) }); v.avisa("distintivo", (p ? p.nome + " ligou pra polícia. Já estão vindo" : "O alarme chamou a polícia. Já estão vindo"), null); return true; }

// ---- ordem do jogador: acorda alguém, se precisar, e essa pessoa liga
export function aplicar(v, c){
  const r = v.e.roubo; if (!r || r.pol) return false; const L = v.gente.filter(p => telefona(p) && !p.some).sort((a, b) => (b.id === c.p) - (a.id === c.p) || a.dormindo - b.dormindo || (b.idade === "adulto") - (a.idade === "adulto")); if (!L.length) return chama(v, null);
  const p = L[0]; if (p.acao && p.acao.a === "policia") return true; percebe(v, p); p.pausa = .4; p.s.cmd = v.e.min; v.poe(p, { a: "policia" }, true); return true;
}
// quem está acordado e solto: liga, ou se esconde. true = já tem o que fazer
export function alarme(v, p){ const r = v.e.roubo; if (!r || !r.sab || !p.nosso || v.e.onde) return false; v.poe(p, { a: telefona(p) && !r.pol && !v.gente.some(q => q !== p && q.acao && q.acao.a === "policia") ? "policia" : "seesconder", auto: 1 }); p.folga = 0; return true; }

// ---- uma vez por minuto
export function tique(v){
  const e = v.e; if (e.onde || !v.rua) return; if (e.semladrao == null) e.semladrao = Math.round(e.min + DIA * (4 + v.sorte() * 3)); const H = v.hora(), r = e.roubo;
  if (!r){ if (H > .4 && H < 3.4 && e.min > e.semladrao && !e.fogo && !e.fes && pode(v) && v.sorte() < .02 && v.nossos().length === e.fam.length && v.gente.every(p => p.nosso ? p.dormindo : p.s.pl && p.s.pl.k === "passa") && v.nossos().some(p => p.idade === "adulto")) comeca(v); return; }
  const l = v.de.get(LADRAO); if (!l || l.some) return fugiu(v); if (!v.mv.has(r.m)) return fim(v); const dentro = lugar(l.x, l.z) >= 0;
  if (dentro && !r.sab){ const au = guarda(v, l); if (au && v.sorte() < .75){ for (const p of v.nossos()) if (p.idade !== "bebe") percebe(v, p, au + " latiu e acordou a casa. Tem ladrão!"); } else if (alarmes(v).length){ for (const p of v.nossos()) if (p.idade !== "bebe") percebe(v, p, "O alarme disparou. Tem ladrão em casa!"); chama(v, null); } else for (const p of v.nossos()) if (p.idade !== "bebe" && v.sorte() < (p.dormindo ? lugar(p.x, p.z) === lugar(l.x, l.z) ? .14 : p.idade === "adulto" ? .04 : .02 : .5)){ percebe(v, p); break; } }
  if (r.pol && e.min >= r.pol && !v.de.has(POLICIA)){ v.rua.chega([POLICIA], l.x < 6.5 ? -1 : 1, () => ({ k: "policia" })); if (v.de.has(POLICIA)) v.avisa("distintivo", "A polícia chegou!", v.de.get(POLICIA)); }
}
// ---- os passos dele e dela, chamados pela rua a cada instante
export function vive(R, p, h){
  const v = R.v, e = v.e, r = e.roubo, pl = p.s.pl;
  if (p.id === POLICIA){
    const l = v.de.get(LADRAO); if (!r || !l || l.some){ if (pl.t == null){ pl.t = 0; } pl.t += h; p.gesto = "pensa"; if (pl.t > 4) vai(v, p, 1); return; }
    const d = Math.hypot(l.x - p.x, l.z - p.z); if (d < 1.35){ p.cam = null; v.vira(p, Math.atan2(l.x - p.x, l.z - p.z), h); return pega(v, p, l); } if (pl.x == null || Math.hypot(pl.x - l.x, pl.z - l.z) > .8){ pl.x = l.x; pl.z = l.z; p.cam = null; } if (R.segue(p, pl.x, pl.z, h * 2.1)) pl.x = null; return;
  }
  if (!r){ vai(v, p, -1); return; } const M = v.mv.get(r.m); if (r.pego) p.item = "saco"; if (e.min - r.ini > 130) return fugiu(v), vai(v, p, -1);
  if (!r.pego){
    if (!M){ fim(v); return vai(v, p, -1); } if (pl.x == null){ const c = perto(v, p, M, [.3, .5, .8, 1.2]); if (!c){ fugiu(v); return vai(v, p, -1); } pl.x = c.x; pl.z = c.z; p.cam = null; }
    if (Math.hypot(p.x - pl.x, p.z - pl.z) > .14){ if (R.segue(p, pl.x, pl.z, h * (lugar(p.x, p.z) >= 0 ? .6 : 1)) && Math.hypot(p.x - pl.x, p.z - pl.z) > .14) pl.x = null; return; }
    p.ry = girarPara(p.ry, Math.atan2(M.x - p.x, M.z - p.z), 9, h); pl.t = (pl.t || 0) + h; p.gesto = pl.t % 4 < 1.4 ? "espia" : "baixo"; if (pl.t > 12){ muda(v, { pego: 1 }); pl.x = null; pl.t = 0; } return;
  }
  if (pl.fx == null){ const c = R.ponta(p.x < 6.5 ? -1 : 1, 0) || [6.5, 12.5]; pl.fx = c[0]; pl.fz = c[1]; p.cam = null; } if (R.segue(p, pl.fx, pl.fz, h * (r.sab ? 1.05 : .85))){ fugiu(v); vai(v, p, p.x < 6.5 ? -1 : 1); }
}
function pega(v, p, l){
  const e = v.e, r = e.roubo, M = v.mv.get(r.m), n = M ? frase(M) : ""; fim(v); v.avisa("distintivo", "A polícia pegou o ladrão! " + (r.pego && n ? n[0].toUpperCase() + n.slice(1) + " voltou pro lugar" : "Ele não levou nada"), p); v.rua.noticia("distintivo", "A polícia pegou um ladrão na casa de vocês. Todo mundo está bem", [...e.fam]);
  for (const q of v.gente) if (q.nosso && q.idade !== "bebe"){ v.sente(q, "Pegaram o ladrão", 8, 500); if (!q.dormindo){ v.largaTudo(q); q.folga = 0; v.poe(q, { a: "pular", auto: 1 }); } } for (const id of e.fam) marca(v, id, "salvos");
  vai(v, l, 1); l.pausa = 1.6; l.gesto = "constrangido"; vai(v, p, 1); p.pausa = 2.6; p.s.pl.n = 1;
}
export function calma(v){ if (!v.e.roubo) return; fim(v); for (const id of [LADRAO, POLICIA]){ const p = v.de.get(id); if (p) p.some = 1; } }
export const opcoes = (v, p, q) => { const r = v.e.roubo; if (q.id !== LADRAO || !r) return []; const m = !telefona(p) ? "Só adulto ou adolescente" : r.pol ? "A polícia já está vindo" : ""; return [{ a: "policia", cat: "bem", nome: "Chamar a polícia", ic: "distintivo", pode: !m, motivo: m }]; };
export const meu = ev => ev === "policia"; export const evento = (v, p) => { if (!chama(v, p) && !v.e.roubo) v.avisa("distintivo", "Não precisa mais: ele já foi embora", p); };
