// Casinha 3D · o caderno de peixes: o que já caiu na linha, o maior de cada um e uma dica do que falta.
import { base, novo } from "./carteira.js?v=26";
import { PEIXES, quantos } from "./pesca.js?v=26";
const figura = P => P.bota ? `<svg viewBox="0 0 48 30" aria-hidden="true"><path d="M14 3h12v13l12 4q4 1.500 4 6v1H14z" fill="${P.cor}"/><path d="M13 27h30" stroke="#33224d" stroke-width="2.500" stroke-linecap="round"/></svg>` : `<svg viewBox="0 0 48 30" aria-hidden="true"><path d="M35 15 46 6v18z" fill="${P.cor}"/><path d="M19 6l8-5 2 6z" fill="${P.cor}"/><ellipse cx="21" cy="15" rx="18" ry="10" fill="${P.cor}"/><path d="M8 21q13 6 26-2-6 6-13 6-8 0-13-4z" fill="#fff" opacity=".45"/><circle cx="11" cy="12.500" r="2.200" fill="#33224d"/></svg>`;
export function abreCaderno(o){
  const v = o.vida, E = v.e.peixes || {}, d = base("Caderno de peixes"), s = novo("section"), u = novo("ul", "peixes"); s.append(novo("p", "", quantos(v) + " de " + PEIXES.length + ". Aqui todo peixe volta pra água."));
  for (const P of PEIXES){ const e = E[P.id], li = novo("li", e ? "" : "falta"), t = novo("div"); li.innerHTML = figura(P); t.append(novo("b", "", e ? P.nome : "Ainda não veio"), novo("small", "", e ? (e.n === 1 ? "1 vez" : e.n + " vezes") + " · o maior tem " + e.cm + " cm, de " + v.nome(e.p) : P.dica)); li.append(t); u.append(li); } s.append(u); d.append(s);
}
