// Casinha 3D · as janelinhas do bilhete: escrever um pra esconder, e reler os que já foram achados. O texto entra sempre como texto, nunca como página.
import { I } from "./icones.js?v=23";
import { base, novo, botao } from "./carteira.js?v=23";
import { TXT_MAX } from "./carinhos.js?v=23";
import { lugares, podeVir } from "./asos.js?v=23";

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

// chamar pra namorar: onde, e com ou sem camisinha. Quem responde é a outra pessoa
export function chamaPraNamorar(o, p, com){
  const v = o.vida, a = v.de.get(p), b = v.de.get(com); if (!a || !b) return; const L = lugares(v, a, b), bebe = podeVir(a, b), S = { ond: (L.find(x => !x.mot) || {}).id, cam: 1 }, d = base("Namorar com " + v.nome(com)), s = novo("section", "garagem asos"); d.append(s);
  const pinta = () => {
    s.textContent = ""; const u = novo("div", "atvs"); for (const x of L){ const k = botao("", x.nome, () => { S.ond = x.id; pinta(); }); k.setAttribute("aria-pressed", S.ond === x.id); k.disabled = !!x.mot; if (x.mot) k.append(novo("small", "", x.mot)); u.append(k); } s.append(novo("h3", "", "Onde"), u);
    if (bebe){ const c = novo("div", "atvs"); for (const [k, t] of [[1, "Com camisinha"], [0, "Sem camisinha"]]){ const x = botao("", t, () => { S.cam = k; pinta(); }); x.setAttribute("aria-pressed", S.cam === k); c.append(x); } s.append(novo("h3", "", "Proteção"), c, novo("p", "nota", S.cam ? "A chance de vir um bebê é bem pequena." : "Pode vir um bebê.")); }
    const vai = botao("cheio", "Chamar", () => { if (o.manda({ t: "fazer", p, a: "asos", com, ond: S.ond, cam: bebe ? S.cam : 0 }) !== false) d.close(); }); vai.disabled = !S.ond; s.append(vai); if (!S.ond) s.append(novo("p", "nota", "Agora não tem nenhum lugar livre."));
  }; pinta();
}
