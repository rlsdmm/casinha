// Casinha 3D · a escola da criança: a lição de casa, a nota e o boletim da sexta. Só regra, sem desenho.
//  · e.p[id].nota = de 0 a 100 (sem nada escrito vale 65) · e.p[id].licao = 1 tem lição pra fazer, 0 não tem
import { clamp } from "./base.js?v=15";
import { genero } from "./lacos.js?v=15";
import { estuda } from "./fases.js?v=15";
import { reais } from "./precos.js?v=15";
import { fez as pratica } from "./saberes.js?v=15";
import { grau } from "./limpeza.js?v=15";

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

// ---- escola particular e atividades depois da aula. e.esc[id] = { part: 1, atv: "musica", ped: dia em que a diretora vem } · e.dire = { id, v: 1 já entrou } a visita de agora
export const MENSAL = 60, ATIVIDADES = [{ id: "musica", nome: "Música", ic: "violao", a: "violao", sabe: "música" }, { id: "esporte", nome: "Esporte", ic: "tenis", a: "correr", sabe: "fôlego" }, { id: "arte", nome: "Arte", ic: "lapis", a: "desenhar", sabe: "pintura" }, { id: "xadrez", nome: "Xadrez", ic: "ideia", a: "ler", sabe: "raciocínio" }], ATV = 20;
const poe = (v, id, o) => { const e = v.e; e.esc = Object.assign({}, e.esc, { [id]: Object.assign({}, (e.esc || {})[id], o) }); }, hoje = v => Math.floor(v.e.min / DIA);
export const matricula = (v, id) => (v.e.esc || {})[id] || {};
const treino = d => d % 7 === 1 || d % 7 === 3; // terça e quinta
export const horas = (v, id, d) => matricula(v, id).atv && treino(d) ? [7.6, 14.5] : null;
export const capricha = (v, id) => mexe(v, id, 1.6);
export function aplicar(v, c){
  const f = v.ficha(c.p), M = matricula(v, c.p); if (!v.e.din || !v.e.fam.includes(c.p) || !f || !estuda(f)) return false; const a = c.v && ATIVIDADES.find(x => x.id === c.v);
  if (c.v === "particular"){ if (M.part || M.ped != null || v.e.dire) return false; if (v.saldo < MENSAL * 5){ v.avisa("moeda", "A escola particular pede " + reais(MENSAL * 5) + " guardados pra primeira semana", null); return false; } const d = hoje(v), hj = d % 7 < 5 && v.hora() < 14; let q = hj ? d : d + 1; while (q % 7 > 4) q++; poe(v, c.p, { ped: q }); v.avisa("livro", "A diretora Helena vem conhecer a família " + (q === d ? "hoje" : q === d + 1 ? "amanhã" : "na segunda") + ", depois das 15h. Casa arrumada conta ponto", null); return true; }
  if (c.v === "publica"){ poe(v, c.p, { part: 0, ped: null }); v.avisa("livro", f.nome + " vai estudar na turma da escola pública", null); return true; }
  if (c.v && c.v !== "nada" && !a) return false; poe(v, c.p, { atv: a ? a.id : null }); v.avisa(a ? a.ic : "livro", a ? f.nome + " entrou na turma de " + a.nome.toLowerCase() + ": terça e quinta, até 14h30" : f.nome + " saiu da atividade", null); return true;
}
// na volta da aula: a mensalidade, o que a atividade ensinou
export function depois(v, id){
  const M = matricula(v, id), p = v.de.get(id), e = v.e, N = v.nome(id); if (M.part){ if (v.saldo < MENSAL){ poe(v, id, { part: 0 }); v.avisa("moeda", "Faltou dinheiro pra escola particular: " + N + " volta pra pública", p); } else { e.din = { g: e.din.g - MENSAL }; mexe(v, id, 2.6); if (p) pratica(v, p, "ler", .6); } }
  const a = M.atv && treino(hoje(v)) && ATIVIDADES.find(x => x.id === M.atv); if (!a) return; if (v.saldo < ATV) return v.avisa("moeda", "Faltou dinheiro pra aula de " + a.nome.toLowerCase() + " de " + N, p); e.din = { g: e.din.g - ATV }; if (p){ pratica(v, p, a.a, 3); v.sente(p, "Treino de " + a.nome.toLowerCase(), 6, 300); }
}
// a visita da diretora: marca, chega, olha a casa, conversa e responde na saída
export function tique(R){
  const v = R.v, e = v.e, H = v.hora(), D = e.dire; if (D){ const p = v.de.get("helena"), k = p && p.s.pl && p.s.pl.k; if (k === "visita" && !D.v){ e.dire = Object.assign({}, D, { v: 1 }); } if (p && k !== "sai") return; e.dire = null; if (!v.ficha(D.id) || !e.fam.includes(D.id)) return; if (!D.v){ let q = hoje(v) + 1; while (q % 7 > 4) q++; poe(v, D.id, { ped: q }); return v.avisa("livro", "A diretora não encontrou ninguém. Ela volta " + (q === hoje(v) + 1 ? "amanhã" : "na segunda"), null); } return decide(v, D.id); }
  if (e.onde || e.fogo || H < 15 || H > 18.5 || !e.esc) return; for (const id in e.esc){ const q = e.esc[id].ped; if (q == null || q > hoje(v)) continue; if (!e.fam.includes(id)){ poe(v, id, { ped: null }); continue; } if (R.livres() < 1 || !R.aberto() || !v.nossos().some(p => p.idade === "adulto" && !p.dormindo && !p.s.pl) || R.naPorta().length) continue; e.dire = { id, v: 0 }; R.vem(["helena"], "diretora"); return; }
}
function decide(v, id){
  const f = v.ficha(id), s = grau(v), n = nota(v, id), am = Math.max(0, ...v.e.fam.map(q => v.rel(q, "helena").am)), hs = v.nossos(), h = hs.length ? hs.reduce((t, p) => t + v.humor(p), 0) / hs.length : 50, t = n * .5 + (1 - s) * 26 + Math.min(12, am * .6) + h * .22, sim = t >= 66; poe(v, id, sim ? { part: 1, ped: null } : { ped: null });
  if (sim){ v.avisa("estrela", f.nome + " passou! A escola particular custa " + reais(MENSAL) + " por dia de aula", null); const p = v.de.get(id); if (p) v.sente(p, "Escola nova", 9, 900); return; } v.avisa("livro", "A diretora não aprovou dessa vez: " + (s > .4 ? "achou a casa bagunçada" : n < 60 ? "a nota de " + f.nome + " ainda está baixa" : "sentiu o clima da casa pesado") + ". Dá pra tentar de novo", null);
}
