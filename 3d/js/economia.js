// Casinha 3D · a economia da cidade: preços e salários sobem e descem conforme o movimento. Só regra, sem desenho.
//  · quem mexe nos preços são os moradores: os passeios de ontem de cada vizinho e o que a família comprou. Lugar cheio fica mais caro e paga melhor; vazio, faz promoção
//  · e.eco = { d: último dia calculado, i: { lugar: índice }, m: { lugar: movimento de costume }, g: { lugar: compras da família hoje }, o: { tipo de loja: onda de procura } } · índice 1 = preço de sempre
import { clamp } from "./base.js?v=15";
import { ehAdulto } from "./fases.js?v=15";

const DIA = 1440, LUG = ["padaria", "mercado", "cantina", "praca", "estudio"], NOME = { padaria: "A padaria", mercado: "O mercadinho", cantina: "A cantina", praca: "O carrinho de sorvete", estudio: "O ateliê" }, IC = { padaria: "sanduba", mercado: "laranja", cantina: "prato", praca: "sorvete", estudio: "pincel" };
// de que cada jeito gosta mais: é daqui que sai a procura por cada tipo de loja na rua de vocês
const GOSTO = { flor: ["romantico", "jardineiro", "organizado", "caseiro"], doce: ["comilao", "cozinheiro", "sociavel", "preguicoso"], livro: ["nerd", "timido", "caseiro", "dorminhoco"], brinq: ["brincalhao", "nerd", "bagunceiro", "comilao"], roupa: ["artista", "paquerador", "fofoqueiro", "aventureiro"] }, FALA = { flor: "flores", doce: "doces", livro: "livros", brinq: "brinquedos", roupa: "roupas" };
export const TIPOS = Object.keys(GOSTO);
export const indice = (v, l) => v.e.din && v.e.eco && v.e.eco.i[l] || 1;
export const preco = (v, l, x) => Math.max(1, Math.round(x * indice(v, l)));
export const salarial = (v, l) => 1 + (indice(v, l) - 1) * .4;
export function anota(v, l){ const E = v.e.eco; if (E && v.e.din && LUG.includes(l)) v.e.eco = Object.assign({}, E, { g: Object.assign({}, E.g, { [l]: (E.g[l] || 0) + 1 }) }); }
// "" = preço de sempre; senão, o que está acontecendo ali
export function diz(v, l){ const q = Math.round((indice(v, l) - 1) * 100); return Math.abs(q) < 4 ? "" : q > 0 ? "Movimento alto: tudo " + q + "% mais caro hoje." : "Movimento fraco: tudo " + -q + "% mais barato hoje."; }
export const quadro = v => LUG.map(l => ({ l, nome: NOME[l], ic: IC[l], q: Math.round((indice(v, l) - 1) * 100) }));

// quanto a rua quer o que uma loja dessas vende: o gosto de quem mora aqui e a onda da semana
export function gosto(v, t){ const L = v.rua ? v.rua.moradores().map(id => v.ficha(id)).filter(Boolean) : [], ad = L.filter(ehAdulto), n = ad.filter(f => f.tracos.some(x => GOSTO[t].includes(x))).length / Math.max(1, ad.length), cr = L.length - ad.length; return clamp(.78 + n * .4 + (t === "brinq" ? Math.min(.24, cr * .06) : 0), .78, 1.18); }
export const procura = (v, t) => clamp(gosto(v, t) + (v.e.eco && v.e.eco.o[t] || 0), .72, 1.32);
export const comoVai = q => q > 1.14 ? "Procura muito alta" : q > 1.03 ? "Procura alta" : q > .93 ? "Procura normal" : "Procura baixa";

// uma vez por dia, de madrugada. ondas = passeios(R, id, dia), que mora em lugares.js
export function tique(v, passeios){
  const e = v.e, R = v.rua; if (!e.din || !R) return; const d = Math.floor((e.min - 300) / DIA); if (e.eco && e.eco.d >= d) return; const A = e.eco || { i: {}, m: {}, g: {}, o: {} }, novo = !e.eco, i = {}, m = {}, o = {}, n = {};
  for (const id of R.moradores()) for (const x of passeios(R, id, Math.max(0, d - 1))) n[x[2]] = (n[x[2]] || 0) + 1;
  for (const l of LUG){ const q = (n[l] || 0) + (A.g[l] || 0) * .8, c = A.m[l] == null ? q : A.m[l], alvo = clamp(1 + (q - c) / (c + 2.5) * .55, .8, 1.25), a = A.i[l] || 1; m[l] = +(c + (q - c) * .16).toFixed(2); i[l] = novo ? 1 : +(a + (alvo - a) * .5).toFixed(3); }
  for (const t of TIPOS) o[t] = +clamp((A.o[t] || 0) * .8 + (v.sorte() - .5) * .16, -.2, .2).toFixed(3); e.eco = { d, i, m, o, g: {} }; if (novo) return;
  const C = []; for (const l of LUG){ const a = A.i[l] || 1, b = i[l]; if (b > 1.09 && a <= 1.09) C.push([IC[l], NOME[l] + " anda com muito movimento e subiu os preços"]); else if (b < .92 && a >= .92) C.push([IC[l], NOME[l] + " anda sem movimento e baixou os preços"]); }
  for (const t of TIPOS) if (o[t] > .12 && (A.o[t] || 0) <= .12) C.push(["fofoca", "A rua inteira anda querendo " + FALA[t]]); if (C.length) R.noticia(...C[Math.floor(v.sorte() * C.length)]);
}
