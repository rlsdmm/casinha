// Casinha 3D · a piscina de nadar: nadar de um lado pro outro ou brincar na água. Só regra, sem desenho.
//  · vagas 0 e 1 = raias (g.nada), 2 e 3 = de pé dentro d'água (g.pe). O vai e vem é conta do relógio do passo (raia), não muda o lugar guardado da pessoa
//  · criança só entra com um adulto acordado lá fora, e sai se ele for embora. Bebê não entra
import { suave } from "./base.js?v=25";
import { lugar } from "./planta.js?v=25";
import { faz } from "./acoes.js?v=25";
import { estacao, diaDe } from "./clima.js?v=25";

export const VOLTA = 4.4, METADE = 1.05; // quanto demora uma ida e até onde vai
// onde o nadador está na raia: [deslocamento, giro]
export function raia(t){ const n = Math.floor(t / VOLTA), k = t / VOLTA - n; return [(n % 2 ? -1 : 1) * METADE * (2 * suave(0, 1, k) - 1), Math.PI * (n + (k > .88 ? (k - .88) / .24 : k < .12 && n ? (k - .12) / .24 : 0))]; }
// no outro aparelho (espelho) quem anda é o relógio do passo, não o da cópia em faz
export const relogio = p => { const s = p.passos && p.passos[p.k]; return s && s.nada ? s.t || 0 : p.faz.t || 0; };
export const nadando = p => !!(p.vaga && p.vaga.g.nada && !p.desliza && p.faz && p.faz.nada);
const naAgua = p => !!(p.vaga && p.vaga.t === "piscinao"), crianca = p => p.idade === "crianca"; export const olha = (v, p) => v.gente.some(q => q !== p && q.idade === "adulto" && !q.some && !q.dormindo && !(q.faz && q.faz.oculto) && lugar(q.x, q.z) < 0 && q.z < 12);
function vaga(v, p, a, L){
  const R = v.regiaoDe(p), ms = a && a.movel && v.serveDe(a.movel, ["piscinao"]) ? [v.mv.get(a.movel)] : v.moveisDe(["piscinao"]); let r = null, md = 1e9;
  for (const m of ms) for (const i of L){ const o = v.posto(m.id, i); if (!o || !o.regs.has(R) || v.ocupada(o, p)) continue; const d = Math.hypot(o.x - p.x, o.z - p.z); if (d < md){ md = d; r = { k: "ir", m: m.id, v: i }; } } return r;
}
const pode = (v, p) => crianca(p) && !olha(v, p) ? "Só com um adulto por perto, no quintal" : true, hora = (h, v) => (h > 9 && h < 18 ? 1.2 : h < 21 && h > 7 ? .25 : .02) * ({ verao: 1.5, inverno: .15 }[estacao(diaDe(v.e.min))] || .8);
export const ACOES_PI = {
  nadar: { base: .1, nome: "Nadar", ger: "Nadando", ic: "piscina", em: ["piscinao"], nec: { diversao: 34, higiene: 10 }, pref: 1, hora, pode: (v, p) => p.nec.energia < 15 ? "Sem energia pra nadar" : pode(v, p), some: (v, p) => p.idade === "bebe", passos(v, p, a){ const c = vaga(v, p, a, [0, 1]); return c && [c, faz("nada", null, VOLTA * 7, { diversao: 34, energia: -9, higiene: 12 }, { nada: 1, respinga: 1 }), faz("naagua", null, 1.5)]; }, sente: ["Nadei bastante", 8, 260] },
  brincagua: { base: .1, nome: "Brincar na água", ger: "Brincando na água", ic: "gota", em: ["piscinao"], nec: { diversao: 44, social: 6, higiene: 8 }, pref: 1.1, hora, pode, some: (v, p) => p.idade === "bebe", passos(v, p, a){ const c = vaga(v, p, a, [2, 3]); return c && [c, faz("naagua", "espirra", 26, { diversao: 44, social: 6, higiene: 8 }, { soc: 1, respinga: 1 })]; }, sente: ["Refrescante", 7, 200] }
};
export function tique(v){ for (const p of v.gente) if (crianca(p) && naAgua(p) && !p.desliza && !olha(v, p)){ v.largaTudo(p); if (p.nosso) v.avisa("piscina", p.nome + " saiu da piscina: não tinha adulto por perto", p); } }
