// Casinha 3D · a janela da faculdade: o curso de agora, quanto falta e os cursos pra escolher.
import { base, botao, novo } from "./carteira.js?v=25";
import { I } from "./icones.js?v=25";
import { reais } from "./precos.js?v=25";
import { profissao, cargo } from "./empregos.js?v=25";
import { CURSOS, AULA, COMECA, curso, facul, diplomas, temProva, chance, pode } from "./faculdade.js?v=25";

// o = { vida, manda }
export function abreFaculdade(o, id){
  const v = o.vida, f = v.ficha(id), F = facul(v, id), D = diplomas(v, id), T = v.e.trab && v.e.trab[id], d = base("Faculdade de " + f.nome), de = () => setTimeout(() => abreFaculdade(o, id), 60), porque = C => C.em.map(e => cargo(f, { c: e, n: COMECA }).toLowerCase()).join(" ou ");
  if (D.length){ const s = novo("section"), u = novo("ul", "feitos"); s.append(novo("h3", "", D.length > 1 ? "Diplomas" : "Diploma")); for (const c of D) u.append(novo("li", "", curso(c).nome)); s.append(u); d.append(s); }
  if (F){
    const s = novo("section"), b = novo("i", "rumo"), l = novo("div", "linha"), falta = F.C.n - F.g; s.append(novo("h3", "", F.C.nome), novo("p", "", F.g + " de " + F.C.n + " aulas. " + (falta === 1 ? "Falta só a última prova." : "Faltam " + falta + ".")));
    b.style.setProperty("--v", F.g / F.C.n); b.setAttribute("role", "meter"); b.setAttribute("aria-valuemin", 0); b.setAttribute("aria-valuemax", F.C.n); b.setAttribute("aria-valuenow", F.g); b.setAttribute("aria-label", "Aulas feitas"); s.append(b);
    s.append(novo("p", "leve2", (F.hoje ? "A aula de hoje já foi. " : temProva(v, id) ? "A próxima é prova, com " + Math.round(chance(v, id) * 100) + "% de chance de passar. " : "") + "Toque numa mesa com cadeira ou no computador. É uma aula por dia" + (v.e.din ? ", " + reais(AULA) + " cada" : "") + ". Com outro adulto por perto, a prova fica mais fácil."));
    l.append(botao("leve", "Trancar o curso", () => { if (o.manda({ t: "faculdade", p: id, c: null }) !== false) de(); })); s.append(l); d.append(s);
  } else d.append(novo("p", "nota", "As aulas são em casa, uma por dia" + (v.e.din ? ", " + reais(AULA) + " cada" : "") + ". A cada quatro, uma prova. O diploma faz o emprego da área começar mais em cima."));
  const u = novo("ul", "vagas"), combina = C => f.tracos.filter(t => C.gosta.includes(t)).length; for (const C of [...CURSOS].sort((a, b) => combina(b) - combina(a))){
    if (F && F.C === C || D.includes(C.id)) continue; const g = ((v.e.p[id].fac || {}).g || {})[C.id] || 0, nao = pode(v, id, C.id), li = novo("li"), b = botao("vaga", "", () => { if (!nao && o.manda({ t: "faculdade", p: id, c: C.id }) !== false) de(); }), x = novo("span"); b.innerHTML = I(C.ic);
    x.append(novo("b", "", C.nome), novo("em", "", g ? g + " de " + C.n + " aulas" : C.n + " aulas"), novo("small", "", "Já começa como " + porque(C)), novo("small", nao ? "nao" : combina(C) ? "bom" : "", nao || (T && C.em.includes(T.c) ? "É a área do emprego de agora" : combina(C) ? "Combina com " + f.nome : profissao(C.em[0]).nome))); b.append(x); if (nao) b.setAttribute("aria-disabled", "true"); li.append(b); u.append(li); }
  if (F) d.append(novo("p", "nota", "Trocar de curso não apaga as aulas já feitas."));
  d.append(u);
}
