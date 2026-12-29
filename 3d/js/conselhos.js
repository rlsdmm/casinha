// Casinha 3D · ao sair do modo Construir: o que ainda falta pra dar pra morar ali. São conselhos, nada impede de jogar assim.
import { P, fechados, andarDe } from "./planta.js?v=18";
import { CAT, usoDe } from "./catalogo.js?v=18";
import { oa, nomeDe } from "./projeto.js?v=18";

const junto = l => l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " e " + l[l.length - 1], CAMAS = ["camacasal", "camasolteiro"];
export function conselhos(v){ // v = a vida, com a casa nova já lida
  const r = [], N = v.e.onde ? v.nossos() : v.e.fam, p = v.nossos()[0], tem = (...us) => v.todosDe(us).length > 0, falta = [];
  const sem = fechados().length; if (sem) r.push(["porta", sem > 1 ? "Tem " + sem + " cômodos sem porta" : "Tem um cômodo sem porta"]);
  if (P.cima && !v.mapa.escadas.length) r.push(["escada", P.escadas.length ? "A escada não chega em piso nenhum lá em cima" : "O andar de cima está sem escada"]); else if (!P.cima && P.escadas.length) r.push(["escada", "A escada ainda não leva a lugar nenhum. Falta o andar de cima"]);
  const nenem = N.filter(q => v.ficha(q.id || q).idade === "bebe").length, bercos = v.todosDe(["berco"]).length; const lugares = CAMAS.flatMap(u => v.todosDe([u])).reduce((s, m) => s + CAT[m.t].vagas.length, 0), sobra = N.length - nenem - lugares;
  if (!tem("geladeira")) falta.push("geladeira"); if (!tem("privada")) falta.push("vaso sanitário"); if (!tem("chuveiro", "banheira")) falta.push("chuveiro"); if (sobra > 0) falta.push(sobra === N.length - nenem ? "cama" : "cama pra mais " + (sobra > 1 ? sobra + " pessoas" : "uma pessoa")); if (nenem > bercos) falta.push("berço"); if (falta.length) r.push(["casinha", "Pra família viver bem, falta " + junto(falta)]);
  const longe = new Map(); if (p) for (const m of P.moveis) if (CAT[m.t].vagas.length && usoDe(m) !== "planta" && !v.alcanca(p, m)) longe.set(nomeDe(m), 1); const n = [...longe.keys()]; if (n.length) r.push(["pes", "Ninguém consegue chegar " + (n.length > 3 ? "em " + n.length + " móveis" : "até " + junto(n.map(oa)))]);
  return r;
}
