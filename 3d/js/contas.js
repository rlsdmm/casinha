// Casinha 3D · as contas da casa: chegam na caixa de correio duas vezes por semana, e quem deixa passar fica sem luz até pagar. Só regra, sem desenho.
//  · e.conta = { d: último dia em que o carteiro passou, L: [{ v: valor, de: dia }], corte: 1 } · só existe com dinheiro ligado (e.din)
//  · nunca tem beco sem saída: sem luz ainda dá pra cozinhar, dormir, tomar banho e trabalhar, e pagando a luz volta na hora
import * as PD from "./predio.js?v=27";
import { reais } from "./precos.js?v=27";
import { naViagem } from "./destinos.js?v=27";

const DIA = 1440, PRAZO = 3, hoje = v => Math.floor(v.e.min / DIA), CARTEIRO = d => d % 7 === 0 || d % 7 === 3;
export const abertas = v => v.e.din && v.e.conta && v.e.conta.L || [];
export const semLuz = v => !!(v.e.din && v.e.conta && v.e.conta.corte);
export const total = v => abertas(v).reduce((t, c) => t + valor(v, c), 0), atrasada = (v, c) => hoje(v) > c.de + PRAZO;
export const valor = (v, c) => atrasada(v, c) ? Math.round(c.v * 1.1) : c.v; // atrasou, vem com 10% de multa
export const deQuanto = v => Math.round((18 + v.e.fam.length * 6 + Math.max(0, v.gasto || 0) * .004) / 5) * 5 + PD.aluguel();
// até quando dá pra pagar, em palavras
export function prazo(v, c){ const f = c.de + PRAZO - hoje(v); return f < 0 ? "Atrasada, com 10% de multa" : f === 0 ? "Vence hoje" : f === 1 ? "Vence amanhã" : "Vence em " + f + " dias"; }
export const pode = v => !abertas(v).length ? "Nenhuma conta pra pagar" : v.saldo < total(v) ? "Faltam " + reais(total(v) - Math.max(0, v.saldo)) + " pra pagar tudo" : true;
export function paga(v, p){
  if (pode(v) !== true) return false; const t = total(v), n = abertas(v).length, cortada = semLuz(v); v.e.din = { g: v.e.din.g - t }; v.e.conta = { d: v.e.conta.d, L: [] };
  v.avisa("moeda", (n > 1 ? "Contas pagas: " : "Conta paga: ") + reais(t) + (cortada ? ". A luz voltou!" : ""), p || null); if (p) v.sente(p, "Contas em dia", 4, 300); return true;
}
// uma vez por minuto do jogo
export function tique(v){
  const e = v.e; if (!e.din || naViagem(v)) return; const d = hoje(v), H = v.hora(); if (!e.conta) e.conta = { d, L: [] }; const c = e.conta;
  if (H >= 9 && d > c.d){ const L = CARTEIRO(d) ? [...c.L, { v: deQuanto(v), de: d }] : c.L; e.conta = Object.assign({}, c, { d, L }); if (L !== c.L) v.avisa("carta", (PD.tem() ? "Chegaram as contas e o aluguel: " : "Chegou uma conta de ") + reais(L[L.length - 1].v) + ". Dá pra pagar na caixa de correio", null);
    const velha = e.conta.L[0]; if (velha && L === c.L && d === velha.de + PRAZO) v.avisa("carta", "A conta de " + reais(velha.v) + " vence hoje", null);
    if (velha && !c.corte && d > velha.de + PRAZO + 1){ e.conta = Object.assign({}, e.conta, { corte: 1 }); v.avisa("raio", "Cortaram a luz! Pagando as contas, ela volta na hora", null); for (const p of v.gente) if (p.nosso) v.sente(p, "Ficamos sem luz", -5, 300); } }
}
