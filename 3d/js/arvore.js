// Casinha 3D · a janela "Árvore da família": avós, pais, irmãos, par, filhos e netos de uma pessoa, e as coisas que passaram de um pro outro.
import { I } from "./icones.js?v=13";
import { base, novo } from "./carteira.js?v=13";
import { arvore, seFoi, temHeranca } from "./geracoes.js?v=13";
import { diz } from "./fases.js?v=13";
import { genero } from "./lacos.js?v=13";

const LINHAS = [["avos", "Avós"], ["pais", "Pais"], ["eu", ""], ["filhos", "Filhos"], ["netos", "Netos"], ["bisnetos", "Bisnetos"]];
export function abreArvore({ vida: v, foto }, id){
  const f = v.ficha(id), A = arvore(v, id), d = base("Família de " + f.nome), t = novo("section", "arvoregen"), cartao = (q, eu) => {
    const F = v.ficha(q), m = seFoi(v, q), b = novo(eu ? "div" : "button", "parente" + (eu ? " eu" : "") + (m ? " foi" : "")), p = novo("span", "porta"), cv = novo("canvas"); cv.width = 200; cv.height = 236; p.append(cv); foto(q, cv); const nome = v.parente(id, q), par = A.par.includes(q);
    b.append(p, novo("b", "", F.nome), novo("small", "", eu ? diz(F, genero(F)) : m ? "Deixou saudade" : par ? "Par" : nome ? nome[0].toUpperCase() + nome.slice(1) : diz(F, genero(F)))); if (!eu){ b.type = "button"; b.addEventListener("click", () => abreArvore({ vida: v, foto }, q)); b.setAttribute("aria-label", "Ver a família de " + F.nome); } return b; };
  let n = 0; for (const [k, nome] of LINHAS){ const L = k === "eu" ? [...A.irmaos, id, ...A.par] : A[k]; if (!L.length) continue; const l = novo("div", "geracao"), g = novo("div", "gente"); if (nome) l.append(novo("h3", "", nome)); else if (A.irmaos.length || A.par.length) l.append(novo("h3", "", [A.irmaos.length ? "Irmãos" : "", A.par.length ? "par" : ""].filter(Boolean).join(" e ").replace(/^./, c => c.toUpperCase()))); for (const q of L) g.append(cartao(q, q === id)); n += L.length; l.append(g); t.append(l); }
  if (n < 2) t.append(novo("p", "leve2", "Por enquanto é só " + f.nome + ". Casando, tendo filhos ou adotando, a família cresce aqui.")); d.append(t);
  const H = temHeranca(v, id); if (H.length){ const s = novo("section"), u = novo("ul", "lembrancas"); s.append(novo("h3", "", "Coisas da família")); for (const h of H){ const li = novo("li"), x = novo("span"); li.innerHTML = I("presente"); x.append(novo("b", "", h.n.replace(/^(o|a) /, "").replace(/^./, c => c.toUpperCase())), novo("small", "", "Era de " + v.nome(h.de))); li.append(x); u.append(li); } s.append(u); d.append(s); }
}
