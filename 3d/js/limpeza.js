// Casinha 3D · a sujeira de todo dia: louça na pia, lixo e chão. Só regra: quem desenha é arrumacao.js.
//  · e.suja = { l: pratos na pia, x: quanto tem no lixo, p: [{ i, x, z, r }] = os cantos sujos do chão } · só na casa da família
//  · ninguém fica doente nem perde nada: casa suja só pesa no humor de quem mora nela, mais no de quem é organizado, nada no de quem é bagunceiro
import { lugar } from "./planta.js?v=14";
import { usoDe } from "./catalogo.js?v=14";

export const CHEIA = 6, LIXO = 10, CANTOS = 8;
const VAZIO = { l: 0, x: 0, p: [] }, r2 = n => Math.round(n * 100) / 100;
export const suja = v => v.e.onde ? VAZIO : v.e.suja || VAZIO;
const poe = (v, o) => { v.e.suja = Object.assign({}, v.e.suja || VAZIO, o); };
const temPia = v => v.moveis.some(m => usoDe(m) === "pia");
export const lixeira = v => v.moveis.find(m => usoDe(m) === "lixeira") || v.moveis.find(m => usoDe(m) === "geladeira") || null; // sem lixeira, a sacola fica do lado da geladeira
// de 0 (brilhando) pra cima. 1 já incomoda
export const grau = v => { const s = suja(v); return Math.max(0, s.l - 1) / 7 + Math.max(0, s.x - 5) / 9 + s.p.length / 7; };
export const palavra = v => { const g = grau(v); return g < .15 ? "Um brinco" : g < .6 ? "Arrumada" : g < 1.1 ? "Pedindo uma faxina" : "Uma bagunça"; };

export const lavaJa = (v, p) => p.tracos.includes("organizado") || (!p.tracos.includes("bagunceiro") && v.sorte() < .3); // uns lavam o prato na hora, outros largam na pia
export const maisLixo = (v, n) => { if (!v.e.onde) poe(v, { x: Math.min(16, r2(suja(v).x + n)) }); };
export function largaPrato(v, n = 1){ if (!v.e.onde && temPia(v)) poe(v, { l: Math.min(14, suja(v).l + n) }); }
export const canto = (v, p, fora) => suja(v).p.filter(c => !fora || !fora.has(c.i)).sort((a, b) => Math.hypot(a.x - p.x, a.z - p.z) - Math.hypot(b.x - p.x, b.z - p.z))[0] || null;
export const pertoDe = (v, x, z, d = .8) => suja(v).p.some(c => Math.hypot(c.x - x, c.z - z) < d);

const EVS = new Set(["resto", "prato", "lavou", "lixofora", "varreu"]); export const meu = ev => EVS.has(ev);
export function evento(v, p, s){
  if (v.e.onde) return; if (grau(v) > .5) v._sujou = 1; if (s.ev === "resto") return maisLixo(v, .5); if (s.ev === "prato") return largaPrato(v); if (s.ev === "lavou") poe(v, { l: 0 }); else if (s.ev === "lixofora") poe(v, { x: 0 }); else poe(v, { p: suja(v).p.filter(c => c.i !== s.i) });
  if (v._sujou && grau(v) < .15){ v._sujou = 0; v.sente(p, "A casa ficou um brinco", 7, 360); for (const q of v.gente) if (q !== p && q.nosso) v.sente(q, "Casa limpinha", 4, 240); }
}
// uma vez por minuto do jogo
export function tique(v){
  const e = v.e; if (e.onde || v.longe) return; if (!e.suja) poe(v, {}); const s = e.suja;
  for (const p of v.gente) if (p.vel > 0 && !p.vaga && !p.desliza && lugar(p.x, p.z) >= 0 && v.sorte() < .006 * (p.tracos.includes("bagunceiro") ? 1.8 : p.tracos.includes("organizado") ? .6 : 1) * (p.idade === "crianca" ? 1.3 : 1)){
    const c = s.p.find(c => Math.hypot(c.x - p.x, c.z - p.z) < .6); if (c) poe(v, { p: e.suja.p.map(q => q === c ? Object.assign({}, c, { r: Math.min(.46, r2(c.r + .06)) }) : q) }); else if (e.suja.p.length < CANTOS){ const i = 1 + e.suja.p.reduce((m, q) => Math.max(m, q.i), 0); poe(v, { p: [...e.suja.p, { i, x: r2(p.x), z: r2(p.z), r: r2(.24 + v.sorte() * .1) }] }); } break; }
  const g = grau(v); if (g > .5) v._sujou = 1; if (g < 1 || (v._su = (v._su || 0) + 1) < 45) return; v._su = 0; for (const p of v.gente) if (p.nosso && !p.dormindo && !p.tracos.includes("bagunceiro")) v.sente(p, "Que bagunça esta casa", p.tracos.includes("organizado") ? -8 : -4, 70);
}
