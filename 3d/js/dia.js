// Casinha 3D · a janela do dia: os três desejos de hoje e o que a pessoa sabe fazer.
import { I } from "./icones.js?v=15";
import { base, novo, botao } from "./carteira.js?v=15";
import * as DS from "./desejos.js?v=15";
import * as SA from "./saberes.js?v=15";

let o = null, tela = null; const D = () => document.getElementById("trabalho");
const chave = id => { const v = o.vida; return JSON.stringify([DS.lista(v, id), DS.feitos(v, id), v.de.has(id), SA.SABERES.map(s => [SA.nivel(v, id, s.id), Math.round(SA.rumo(v, id, s.id) * 20)])]); };
export function abreDia(opcoes, id){ o = opcoes; SA.inicia(o.vida, id); pinta(id); }
// o jogo continua atrás da janela
export function pintaDia(){ if (!tela || !D().open) return; const [id, k] = tela; if (!o.vida.e.fam.includes(id)) return D().close(); if (chave(id) !== k) pinta(id, 1); }
function pinta(id, fica){
  const v = o.vida, f = v.ficha(id), alto = D().scrollTop, d = base("O dia de " + f.nome), L = DS.lista(v, id), n = DS.feitos(v, id), aqui = v.de.has(id), s = novo("section"), u = novo("ul", "desejos"); d.onclose = () => { tela = null; }; tela = [id, chave(id)];
  s.append(novo("h3", "", "O que quer hoje")); if (!L.length) s.append(novo("p", "leve2", "Os desejos de hoje aparecem de manhã, às 5h."));
  for (const x of L){ const li = novo("li", x.ok ? "ok" : ""), t = novo("span", "", x.nome); li.innerHTML = I(x.ok ? "certo" : x.ic); li.append(t); if (x.ok) li.append(novo("small", "", "Aconteceu")); else if (x.a && aqui) li.append(botao("leve", "Fazer agora", () => { if (o.manda({ t: "fazer", p: id, a: x.a, com: x.com }) !== false) D().close(); })); u.append(li); } s.append(u);
  if (DS.temMais(v, id)){ const q = DS.QUANTOS - n, b = novo("i", "rumo"); medidor(b, n / DS.QUANTOS, "Desejos realizados", n, DS.QUANTOS); s.append(b, novo("p", "leve2", "Mais " + q + (q > 1 ? " desejos" : " desejo") + " e " + f.nome + " ganha um presente que fica pra sempre.")); } d.append(s);
  const h = novo("section"), g = novo("ul", "saberes"), T = SA.SABERES.map(S => ({ S, n: SA.nivel(v, id, S.id), q: SA.rumo(v, id, S.id) })).sort((a, b) => b.n + b.q - a.n - a.q); h.append(novo("h3", "", "O que sabe fazer"));
  for (const { S, n, q } of T){ const li = novo("li", n || q ? "" : "zero"), x = novo("div"), b = novo("i", "degraus"); li.innerHTML = I(S.ic); medidor(b, 0, S.nome, n, 10); for (let i = 0; i < 10; i++){ const e = novo("s"); e.style.setProperty("--v", i < n ? 1 : i === n ? q : 0); b.append(e); } const l = novo("p"); l.append(novo("b", "", S.nome), novo("em", "", SA.PALAVRA(n) + (n ? ", nível " + n : ""))); x.append(l, b, novo("small", "", n ? S.bom : S.como)); li.append(x); g.append(li); } h.append(g); d.append(h); if (fica) d.scrollTop = alto;
}
function medidor(b, v, nome, n, max){ b.style.setProperty("--v", v); for (const [k, t] of [["role", "meter"], ["aria-label", nome], ["aria-valuemin", 0], ["aria-valuemax", max], ["aria-valuenow", n]]) b.setAttribute(k, t); }
