// Casinha 3D · as janelinhas do bilhete: escrever um pra esconder, e reler os que já foram achados. O texto entra sempre como texto, nunca como página.
import { I } from "./icones.js?v=19";
import { base, novo, botao } from "./carteira.js?v=19";
import { TXT_MAX } from "./carinhos.js?v=19";

// o = { vida, manda, ap }
export function escreveBilhete(o, p, com){
  const v = o.vida, d = base("Um bilhetinho pra " + v.nome(com)), s = novo("form", "bilhetinho"), t = novo("textarea"), pe = novo("div", "linha"), n = novo("small", "", TXT_MAX + " letras"), b = botao("cheio", "Esconder", () => {}); b.type = "submit"; t.maxLength = TXT_MAX; t.rows = 4; t.setAttribute("aria-label", "O que está escrito no bilhete"); t.placeholder = "Escreva aqui…";
  const conta = () => { const q = TXT_MAX - t.value.length; n.textContent = q + (q === 1 ? " letra" : " letras"); b.disabled = !t.value.trim(); }; t.addEventListener("input", conta); conta(); pe.append(b, n);
  s.append(novo("p", "", v.nome(p) + " vai esconder o bilhete num canto da casa. Quem abre é " + v.nome(com) + ", quando esbarrar nele, mesmo que seja outro dia."), t, pe); s.addEventListener("submit", e => { e.preventDefault(); if (!t.value.trim()) return; if (o.manda({ t: "bilhetinho", p, com, txt: t.value, ap: o.ap || null }) !== false) d.close(); }); const x = novo("section"); x.append(s); d.append(x); t.focus();
}
export const temBilhete = (v, id) => (v.e.bilv || []).some(b => b.para === id || b.de === id);
export function abreBilhetes(o, id){
  const v = o.vida, d = base("Bilhetes guardados"), s = novo("section"), L = (v.e.bilv || []).filter(b => b.para === id || b.de === id).reverse(), u = novo("ul", "bilhetes"); for (const b of L){ const li = novo("li"); li.append(novo("p", "", b.txt), novo("small", "", "De " + v.nome(b.de) + " pra " + v.nome(b.para))); u.append(li); } s.append(u); d.append(s);
}
export const icone = () => I("carta");
