// Casinha 3D · ao sair do modo Construir: o que ainda falta pra dar pra morar ali. São conselhos, nada impede de jogar assim.
import { P } from "./planta.js?v=2";
import { CAT, usoDe } from "./catalogo.js?v=2";
import { oa, nomeDe } from "./projeto.js?v=2";

const junto = l => l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " e " + l[l.length - 1], CAMAS = ["camacasal", "camasolteiro"];
export function conselhos(v){ // v = a vida, com a casa nova já lida
  const r = [], p = v.gente[0], chega = (...us) => v.moveisDe(us).filter(m => v.alcanca(p, m)), tem = (...us) => v.moveisDe(us).length > 0, falta = [];
  const sem = P.comodos.filter(c => !P.portas.some(q => q.a === c.id || q.b === c.id)).length; if (sem) r.push(["porta", sem > 1 ? "Tem " + sem + " cômodos sem porta" : "Tem um cômodo sem porta"]);
  const lugares = CAMAS.flatMap(u => v.moveisDe([u])).reduce((s, m) => s + CAT[m.t].vagas.length, 0), sobra = v.gente.length - lugares;
  if (!tem("geladeira")) falta.push("geladeira"); if (!tem("privada")) falta.push("vaso sanitário"); if (!tem("chuveiro", "banheira")) falta.push("chuveiro"); if (sobra > 0) falta.push(sobra === v.gente.length ? "cama" : "cama pra mais " + (sobra > 1 ? sobra + " pessoas" : "uma pessoa")); if (falta.length) r.push(["casinha", "Pra família viver bem, falta " + junto(falta)]);
  const longe = new Map(); for (const m of P.moveis) if (CAT[m.t].vagas.length && usoDe(m) !== "planta" && !v.alcanca(p, m)) longe.set(nomeDe(m), 1); const n = [...longe.keys()]; if (n.length) r.push(["pes", "Ninguém consegue chegar " + (n.length > 3 ? "em " + n.length + " móveis" : "até " + junto(n.map(oa)))]);
  return r;
}
