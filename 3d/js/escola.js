// Casinha 3D · a escola da criança: a lição de casa, a nota e o boletim da sexta. Só regra, sem desenho.
//  · e.p[id].nota = de 0 a 100 (sem nada escrito vale 65) · e.p[id].licao = 1 tem lição pra fazer, 0 não tem
import { clamp } from "./base.js?v=13";
import { genero } from "./lacos.js?v=13";

const DIA = 1440, INICIO = 65;
export const nota = (v, id) => { const s = v.e.p[id]; return s && s.nota != null ? s.nota : INICIO; };
export const mostra = n => (Math.round(n / 5) / 2).toLocaleString("pt-BR", { minimumFractionDigits: 1 }); // de 0 a 10, de meio em meio
export const temLicao = (v, id) => !!(v.e.p[id] && v.e.p[id].licao);
export const como = n => n >= 85 ? "Vai muito bem" : n >= 65 ? "Vai bem" : n >= 45 ? "Dá pra melhorar" : "Precisa de ajuda";
const mexe = (v, id, d) => { const s = v.e.p[id]; if (d > 0) d *= Math.min(1, (104 - nota(v, id)) / 40); if (s) s.nota = Math.round(clamp(nota(v, id) + d, 0, 100) * 10) / 10; };

// saiu pra escola: a lição que ficou sem fazer desconta
export function foi(v, id){ const s = v.e.p[id]; if (!s) return; if (s.licao){ mexe(v, id, -7); s.licao = 0; } }
// voltou: tem lição nova, e na sexta vem o boletim. h = o humor com que saiu de casa
export function voltou(v, id, h){
  const s = v.e.p[id], p = v.de.get(id), sexta = Math.floor(v.e.min / DIA) % 7 === 4; if (!s) return; mexe(v, id, clamp((h - 50) * .05, -2, 2) + (v.ficha(id).tracos.includes("nerd") ? 1 : 0)); s.licao = 1; if (!sexta) return;
  const n = nota(v, id), bom = n >= 80, mal = n < 45, f = v.ficha(id); v.avisa(bom ? "estrela" : "papel", "Boletim de " + f.nome + ": " + mostra(n) + (bom ? ". Parabéns!" : mal ? ". A escola pediu pra alguém ajudar na lição" : ""), p); if (p && (bom || mal)) v.sente(p, bom ? "Boletim ótimo" : "Boletim ruim", bom ? 11 : -8, 900);
  if (bom) for (const q of v.gente) if (q.nosso && q.idade === "adulto") v.sente(q, "Orgulho de " + f.nome, 6, 600);
}
export function fez(v, p){ if (!p.s.licao) return; p.s.licao = 0; mexe(v, p.id, 4); v.sente(p, "Lição feita", 4, 240); }
export function ajudou(v, a, b){ mexe(v, b.id, 4); v.avisa("lapis", a.nome + " ajudou " + b.nome + " na lição", b); }
export const chama = f => genero(f) === "a" ? "Aluna" : "Aluno";
