// Casinha 3D · o que é de vocês de verdade, só a regra: as datas do casal, a cápsula do tempo e a aposta do joguinho. As janelas moram em nossas.js e valendo.js.
//  · e.dcas = [{ i, k: "namoro" | "niver" | "outra", n: nome, d, m, a: ano ou null }] datas digitadas no jogo. Nunca entram no código · e.fcas = { dia: "2030-01-31", ids, g: dia do jogo em que o bolo já saiu } a festa de hoje
//  · e.cap = { i, fase: "carta" | "terra", l: [{ ap, de, t }], meses, em, abre, x, z } · e.capv = [cápsulas já abertas] · e.deve = quem perdeu o joguinho e lava a louça assim que der
//  · tudo aqui segue o relógio de verdade, e não o do jogo
import { LOTE, PORTAO, lugar } from "./planta.js?v=28";
import { suja } from "./limpeza.js?v=28";

export const relogio = { agora: () => Date.now() }; // os testes trocam
export const CARTA = 1500, NOME = 24, DATAS = 12, MESES = [1, 3, 6, 12]; const DIA = 1440;
const dois = n => String(n).padStart(2, "0"), id = () => relogio.agora().toString(36) + Math.random().toString(36).slice(2, 6), hojeD = () => new Date(relogio.agora());
const bissexto = a => new Date(a, 1, 29).getMonth() === 1, NODIA = (x, D) => { const d = x.d === 29 && x.m === 2 && !bissexto(D.getFullYear()) ? 28 : x.d; return d === D.getDate() && x.m === D.getMonth() + 1; };
export const chaveDia = (D = hojeD()) => D.getFullYear() + "-" + dois(D.getMonth() + 1) + "-" + dois(D.getDate());
export const deHoje = v => (v.e.dcas || []).filter(x => NODIA(x, hojeD()));
export const festaDeHoje = v => { const f = v.e.fcas; if (!f || v.e.onde) return ""; const L = (v.e.dcas || []).filter(x => f.ids.includes(x.i)); return !L.length ? "" : L.some(x => x.k !== "niver") ? "casal" : "festa"; };
export function faltam(x){ const D = hojeD(), z = new Date(D.getFullYear(), D.getMonth(), D.getDate()); for (let n = 0; n <= 366; n++){ if (NODIA(x, new Date(z.getFullYear(), z.getMonth(), z.getDate() + n))) return n; } return 366; }
export function frase(x){ const n = x.a ? hojeD().getFullYear() - x.a : 0, anos = n > 0 ? n + (n > 1 ? " anos" : " ano") : ""; return x.k === "namoro" ? anos ? "Hoje faz " + anos + " que vocês começaram a namorar" : "Hoje é aniversário de namoro de vocês" : x.k === "niver" ? "Hoje é aniversário de " + x.n + (anos ? ": " + anos : "") : "Hoje é dia de " + x.n + (anos ? ", faz " + anos : ""); }
export const nomeData = x => x.k === "namoro" ? "Começo do namoro" : x.k === "niver" ? "Aniversário de " + x.n : x.n;
export const dataVale = (d, m, a) => Number.isInteger(d) && Number.isInteger(m) && m >= 1 && m <= 12 && d >= 1 && d <= new Date(2024, m, 0).getDate() && (a == null || Number.isInteger(a) && a > 1900 && a <= hojeD().getFullYear());

// ---- cápsula
export const maisMeses = (t, n) => { const D = new Date(t), d = D.getDate(); D.setDate(1); D.setMonth(D.getMonth() + n); D.setDate(Math.min(d, new Date(D.getFullYear(), D.getMonth() + 1, 0).getDate())); D.setHours(0, 0, 0, 0); return +D; };
export const pronta = v => { const c = v.e.cap; return !!c && c.fase === "terra" && relogio.agora() >= c.abre; };
const chave = s => String(s || "").trim().toLowerCase(), minha = (c, l) => l.ap === c.ap || !!chave(c.nome) && chave(l.de) === chave(c.nome); export const minhaCarta = (v, eu) => v.e.cap && v.e.cap.l.find(l => minha(eu, l)) || null;
function buraco(v){ let q = null, md = 1e9; for (const r of [.6, .4]){ for (let z = LOTE.z0 + 1; z < PORTAO.z - .8; z += .5) for (let x = LOTE.x0 + 1; x < LOTE.x1 - 1; x += .5){ if (lugar(x, z) >= 0 || !v.limpo(x, z, r)) continue; const s = Math.hypot(x - (PORTAO.x1 + 2.5), z - (PORTAO.z - 1.4)); if (s < md){ md = s; q = [x, z]; } } if (q) return q; } return null; }
const seria = c => c && typeof c.i === "string" && c.fase === "terra" && Array.isArray(c.l) && c.l.length === 2 && c.l.every(l => l && typeof l.t === "string" && l.t.length <= CARTA) && Number.isFinite(c.abre) && Number.isFinite(c.em);

const ordens = new Set(["dcas", "cap", "deve"]); export const minhaOrdem = t => ordens.has(t);
export function aplicar(v, c){
  const e = v.e, L = e.dcas || [];
  if (c.t === "deve"){ if (!e.fam.includes(c.p) || v.ficha(c.p).idade !== "adulto") return false; e.deve = c.p; v.avisa("esponja", (c.nome ? String(c.nome).slice(0, 18) + " perdeu no jogo da memória: " + v.nome(c.p) : v.nome(c.p) + " perdeu no jogo da memória e") + " vai lavar a louça", v.de.get(c.p) || null); return true; }
  if (c.t === "dcas"){
    if (c.f === "tira"){ e.dcas = L.filter(x => x.i !== c.i); if (e.fcas) e.fcas = null; return true; }
    const n = String(c.n || "").replace(/\s+/g, " ").trim().slice(0, NOME), a = c.a == null ? null : c.a; if (L.length >= DATAS || !["namoro", "niver", "outra"].includes(c.k) || c.k !== "namoro" && !n || !dataVale(c.d, c.m, a)) return false; e.dcas = [...L.filter(x => !(c.k === "namoro" && x.k === "namoro")), { i: id(), k: c.k, n: c.k === "namoro" ? "" : n, d: c.d, m: c.m, a }]; return true;
  }
  const C = e.cap;
  if (c.f === "carta"){ if (C && C.fase !== "carta") return false; const t = String(c.txt || "").replace(/\r/g, "").trim().slice(0, CARTA), l = (C ? C.l : []).filter(l => !minha(c, l)); if (t && l.length > 1) return false; if (t) l.push({ ap: String(c.ap || ""), de: String(c.nome || "").slice(0, 18), t }); e.cap = l.length ? Object.assign({ i: id(), fase: "carta", meses: 6 }, C, { l }) : null; return true; }
  if (c.f === "meses"){ if (!C || C.fase !== "carta" || !MESES.includes(c.v)) return false; e.cap = Object.assign({}, C, { meses: c.v }); return true; }
  if (c.f === "enterra"){ if (!C || C.fase !== "carta" || C.l.length !== 2) return false; const q = e.onde ? null : buraco(v), em = relogio.agora(); e.cap = Object.assign({}, C, { fase: "terra", em, abre: maisMeses(em, C.meses), x: q ? q[0] : null, z: q ? q[1] : null }); v.avisa("presente", "A cápsula do tempo foi enterrada", null); return true; }
  if (c.f === "abre"){ if (!pronta(v)) return false; e.capv = [...(e.capv || []), Object.assign({}, C, { fase: "aberta", ab: relogio.agora() })]; e.cap = null; v.avisa("presente", "A cápsula do tempo foi aberta", null); return true; }
  if (c.f === "volta"){ const x = c.cap, V = e.capv || [], velhas = (Array.isArray(c.capv) ? c.capv : []).filter(q => seria(Object.assign({}, q, { fase: "terra" })) && !V.some(w => w.i === q.i)); let fez = false; if (velhas.length){ e.capv = [...V, ...velhas].sort((a, b) => a.em - b.em); fez = true; } if (seria(x) && !(e.capv || []).some(w => w.i === x.i) && (!C || C.fase === "carta" && C.i === x.i)){ e.cap = x; fez = true; } if (fez) v.avisa("presente", "A cápsula do tempo voltou, pela cópia guardada num aparelho", null); return fez; }
  return false;
}
// a cópia que cada aparelho guarda. Devolve a ordem de volta quando a família perdeu uma cápsula que este aparelho ainda tem
export function falta(v, copia){
  if (!copia) return null; const V = new Set((v.e.capv || []).map(c => c.i)), capv = (copia.capv || []).filter(c => !V.has(c.i)), x = copia.cap, some = x && x.fase === "terra" && !V.has(x.i) && (!v.e.cap || v.e.cap.i === x.i && v.e.cap.fase === "carta") ? x : null; return some || capv.length ? { t: "cap", f: "volta", cap: some, capv } : null;
}
export function copiaNova(v, copia){ const c = v.e.cap && v.e.cap.fase === "terra" ? v.e.cap : null, capv = v.e.capv || [], velho = copia && copia.cap; return { cap: c || (velho && !capv.some(q => q.i === velho.i) ? velho : null), capv: capv.length >= ((copia || {}).capv || []).length ? capv : copia.capv }; }

// uma vez por minuto do jogo, só em quem simula
export function tique(v){
  const e = v.e; if (v.longe) return;
  if (e.dcas && e.dcas.length || e.fcas){
    const k = chaveDia(), L = deHoje(v), ids = L.map(x => x.i), f = e.fcas; if (!L.length){ if (f) e.fcas = null; } else if (!f || f.dia !== k || f.ids.join() !== ids.join()){ e.fcas = { dia: k, ids, g: f && f.dia === k ? f.g : -1 }; for (const p of v.nossos()) v.sente(p, "Hoje é um dia especial", 8, DIA); v._foco = undefined; }
    const F = e.fcas, g = Math.floor((e.min - 300) / DIA), H = v.hora(); if (F && F.g !== g && H >= 6 && !e.onde && !e.comida && !e.fogo && !e.fes){ const m = v.ondeServe(null); e.fcas = Object.assign({}, F, { g }); if (m) e.comida = { n: Math.min(10, v.nossos().length + 4), ate: e.min + 600, m, bolo: 1, velas: 1 }; }
  }
  if (e.deve && !e.onde && !e.fogo && suja(v).l >= 1){ const p = v.de.get(e.deve); if (!p || !p.nosso){ if (!e.fam.includes(e.deve)) e.deve = null; } else if (p.acao && p.acao.a === "lavarlouca" || p.s.fila.some(a => a.a === "lavarlouca")) e.deve = null; else if (!p.dormindo && !p.s.pl && !(p.s.fila || []).some(a => !a.auto)){ const h = v.convida; v.convida = null; if (v.aplicar({ t: "fazer", p: p.id, a: "lavarlouca" })) e.deve = null; v.convida = h; } }
}
