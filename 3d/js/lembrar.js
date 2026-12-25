// Casinha 3D · a janela "O que pensa e o que lembra": as opiniões e as lembranças de uma pessoa.
import { I } from "./icones.js?v=11";
import { base, novo } from "./carteira.js?v=11";
import * as MM from "./memorias.js?v=11";

export function abreLembrancas({ vida: v, foto }, id){
  MM.inicia(v); const f = v.ficha(id), nosso = v.e.fam.includes(id), d = base(f.nome + " por dentro"), s = novo("section", "quemtrab"), ft = novo("span", "porta"), cv = novo("canvas"), x = novo("div"), O = MM.dizOpinioes(v, id), L = MM.lista(v, id); cv.width = 200; cv.height = 236; ft.append(cv); foto(id, cv);
  const linha = (t, V) => { if (!V.length) return; const p = novo("p", "pensamentos"); p.append(novo("b", "", t)); for (const o of V){ const i = novo("span"); i.innerHTML = I(o.ic); i.append(o.nome); p.append(i); } x.append(p); }; linha("Gosta de", O.filter(o => o.v > 0)); linha("Não suporta", O.filter(o => o.v < 0));
  const c = O.find(o => o.contra); if (!O.length) x.append(novo("p", "leve2", "Conversando com " + f.nome + " vocês vão descobrindo o que pensa.")); else if (c) x.append(novo("p", "leve2", (c.v > 0 ? "Gosta de " : "Não suporta ") + c.nome + ", e nem parece com o resto do jeito " + (f.g === "a" ? "dela" : "dele") + ".")); s.append(ft, x); d.append(s);
  const m = novo("section"), u = novo("ul", "lembrancas"); m.append(novo("h3", "", "O que não esquece")); if (!L.length) m.append(novo("p", "leve2", nosso ? "Ainda nada. Só fica aqui o que marca de verdade: um primeiro beijo, uma briga feia, quem ajudou num dia ruim." : "Nada que vocês saibam."));
  for (const l of L){ const li = novo("li", l.mau && !l.p ? "mau" : ""), t = novo("span"); li.innerHTML = I(l.ic); t.append(novo("b", "", l.texto), novo("small", "", l.quando + (l.p ? ", já perdoou" : ""))); li.append(t); u.append(li); } if (L.length) m.append(u); d.append(m);
}
