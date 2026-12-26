// Casinha 3D · a janela dos bichinhos: escolher gato ou cachorro, o pelo, a coleira e o nome; e ver como estão os que já moram na casa.
import { base, novo, botao } from "./carteira.js?v=18";
import { I } from "./icones.js?v=18";
import { reais } from "./precos.js?v=18";
import { ESPECIES, COLEIRAS, ENXOVAL, bichos, ficha, podeAdotar, dizBicho, favorito } from "./bichos.js?v=18";

const NOMES = [["fome", "Barriga cheia"], ["carinho", "Carinho"], ["brincar", "Brincadeira"], ["energia", "Energia"], ["banho", "Pelo limpo"]];
const retrato = (o, f) => { const p = novo("span", "porta"), c = novo("canvas"); c.width = 200; c.height = 236; p.append(c); requestAnimationFrame(() => o.fotoBicho(f, c)); return [p, c]; };
// o = { vida, manda, fotoBicho }
export function abreBichos(o){
  const v = o.vida, L = bichos(v); if (!L.length) return escolheBicho(o); const d = base("Nossos bichinhos"), s = novo("section", "nossosbichos");
  for (const b of L){ const li = novo("button", "umbicho"), x = novo("span"), f = favorito(b); li.type = "button"; x.append(novo("b", "", b.nome), novo("small", "", dizBicho(b)), novo("small", "", f ? "Gosta mais de " + v.nome(f) : "Ainda não tem uma pessoa preferida")); li.append(retrato(o, b)[0], x); li.addEventListener("click", () => abreBicho(o, b.id, 1)); s.append(li); }
  const m = podeAdotar(v), n = botao("leve", "Adotar mais um", () => escolheBicho(o, 1)); n.disabled = !!m; s.append(n); if (m) s.append(novo("p", "nota", m)); d.append(s);
}
export function abreBicho(o, id, volta){
  const v = o.vida, b = ficha(v, id); if (!b) return; const d = base(b.nome, volta ? () => abreBichos(o) : null), s = novo("section", "bicho"), c = novo("div", "cabbicho"), x = novo("span"), f = favorito(b); x.append(novo("b", "", dizBicho(b)), novo("small", "", f ? "Gosta mais de " + v.nome(f) : "Ainda não tem uma pessoa preferida")); c.append(retrato(o, b)[0], x); s.append(c);
  const l = novo("dl", "barrasbicho"); for (const [k, n] of NOMES){ const q = novo("dd"), i = novo("i"); i.style.width = Math.max(4, b.nec[k]) + "%"; if (b.nec[k] < 30) q.className = "baixo"; q.append(i); q.setAttribute("aria-label", Math.round(b.nec[k]) + " de 100"); l.append(novo("dt", "", n), q); } s.append(l);
  const fm = novo("form", "nomebicho"), r = novo("label", "campo"), i = novo("input"), ok = novo("button", "leve", "Mudar nome"); ok.type = "submit"; i.maxLength = 14; i.value = b.nome; i.autocomplete = "off"; r.append(novo("span", "", "Nome"), i); fm.append(r, ok); fm.addEventListener("submit", e => { e.preventDefault(); if (i.value.trim() && o.manda({ t: "bicho", f: "nome", b: id, nome: i.value })) d.close(); }); s.append(fm);
  const doa = botao("leve", "Procurar outra família", () => { if (doa.dataset.ok){ o.manda({ t: "bicho", f: "doa", b: id }); d.close(); return; } doa.dataset.ok = 1; doa.textContent = "Toque de novo: " + b.nome + " vai embora de vez"; }); s.append(doa); d.append(s);
}
export function escolheBicho(o, volta){
  const v = o.vida, d = base("Adotar um bichinho", volta ? () => abreBichos(o) : null), s = novo("section", "adota"), S = { e: "gato", c: 0, k: 0 }, t = Math.random; let mexeu = false;
  const jeito = novo("div", "atvs"), cab = novo("div", "cabbicho"), P = novo("div", "pelos"), K = novo("div", "pelos coleiras"), i = novo("input"), l = novo("label", "campo"), [porta, cv] = retrato(o, { id: "b1", ...S }), sug = () => { const N = ESPECIES[S.e].sugere.filter(n => n !== i.value && !bichos(v).some(b => b.nome === n)); return N[Math.floor(t() * N.length)] || ESPECIES[S.e].sugere[0]; };
  i.maxLength = 14; i.autocomplete = "off"; i.addEventListener("input", () => { mexeu = true; }); l.append(novo("span", "", "Nome"), i); const outro = botao("leve", "Outro nome", () => { i.value = sug(); mexeu = false; }), nome = novo("div"); nome.append(l, outro); cab.append(porta, nome);
  const pinta = () => { o.fotoBicho({ id: "b1", ...S }, cv); jeito.textContent = P.textContent = K.textContent = ""; for (const e in ESPECIES){ const b = botao("", ESPECIES[e].nome, () => { S.e = e; S.c = 0; if (!mexeu || !i.value.trim()) i.value = sug(); pinta(); }); b.setAttribute("aria-pressed", S.e === e); jeito.append(b); }
    ESPECIES[S.e].pelos.forEach(([n, q], k) => { const b = botao("", "", () => { S.c = k; pinta(); }); b.title = n; b.setAttribute("aria-label", n); b.setAttribute("aria-pressed", S.c === k); b.style.background = `linear-gradient(135deg, ${q.c} 0 50%, ${q.j === "ponta" || q.j === "mancha" || q.j === "tigre" ? q.m : q.b} 50%)`; P.append(b); }); COLEIRAS.forEach((c, k) => { const b = botao("", "", () => { S.k = k; pinta(); }); b.setAttribute("aria-label", "Coleira " + (k + 1)); b.setAttribute("aria-pressed", S.k === k); b.style.background = c; K.append(b); }); };
  i.value = sug(); pinta(); s.append(jeito, cab, novo("h3", "", "Pelo"), P, novo("h3", "", "Coleira"), K); const m = podeAdotar(v); s.append(novo("p", "nota", m || (v.e.din ? "Coleira, vacinas e a primeira ração custam " + reais(ENXOVAL) + ". " : "") + "Bichinho precisa de comida, carinho e brincadeira todo dia. Se faltar, fica triste, mas nunca vai embora sozinho."));
  const vai = botao("cheio", "Adotar", () => { if (o.manda({ t: "bicho", f: "adota", e: S.e, c: S.c, k: S.k, nome: i.value }) !== false) d.close(); }); vai.disabled = !!m; s.append(vai); d.append(s);
}

