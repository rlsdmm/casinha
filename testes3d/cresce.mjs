// a família vivendo de verdade, com aniversários, adoção e dinheiro: node cresce.mjs dias semente ritmo [ver]
const J = new URL("../3d/js/", import.meta.url).href; globalThis.localStorage ??= { getItem: () => null, setItem(){} };
const [{ Vida }, { FAMILIA, CASAIS }, T, { Mapa }, B, ID] = await Promise.all(["vida", "familia", "planta", "mapa", "base", "idades"].map(n => import(J + n + ".js?v=30"))); const { P, CERCAS } = T;
const [,, dias = 24, sem = 1, ritmo = 3, ver = ""] = process.argv; const { poe } = await import("./monta-casas.mjs"); const c = T.casaDoComeco(); if (process.argv[6] === "camas"){ for (const [x, z] of [[9, 8], [11, 8], [2, 8], [7, 7]]) poe("camasolteiro", x, z); } if (P.gasto == null) P.gasto = 0; const mapa = new Mapa(P.moveis, CERCAS), e = Vida.nova(FAMILIA, CASAIS); e.din = { g: P.gasto + 2000 }; e.trab = {};
let v = new Vida(FAMILIA, mapa, e, B.sorteio(+sem), { rua: 1 }); for (const p of ["lia", "bento"]) v.aplicar({ t: "emprego", p, c: p === "lia" ? "padaria" : "restaurante" }); v.tique(.1); v.tique(1); v.aplicar({ t: "ritmo", v: +ritmo });
const erros = {}, E = k => erros[k] = (erros[k] || 0) + 1, log = [], fim = e.min + dias * 1440, vistos = {}; let festas = 0, quieto = 0, max = 0, adotou = 0, sozinha = 0;
const fase = id => ID.fase(v.ficha(id)); const era = {};
while (e.min < fim){
  const a = performance.now(); v.tique(.1); max = Math.max(max, performance.now() - a); v.pede = null;
  for (const id of e.fam){ if (era[id] && era[id] !== fase(id)){ const p = v.de.get(id), f = p && p.acao && p.acao.a === "festejar"; f ? festas++ : quieto++; log.push(`${v.nome(id)} ${fase(id)} d${(e.min / 1440).toFixed(1)}${f ? " com festa" : " sem festa"}`); if (p && (p.idade !== v.ficha(id).idade || p.f !== v.ficha(id))) E("corpo velho"); } era[id] = fase(id); }
  for (const id in e.ida.jeito) v.aplicar({ t: "jeito", p: id, v: e.ida.jeito[id][1] });
  for (const x of v.avisos.splice(0)) if (ver && ["bolo", "estrela", "casinha", "cama", "partido"].includes(x.ic)) console.log(`${Math.floor(e.min / 1440) + 1} ${String(Math.floor(v.hora())).padStart(2, "0")}h ${x.texto}`);
  for (const id in e.trab) if (fase(id) !== "adulto") E("trabalha sem poder"); if (e.fam.some(id => fase(id) === "crianca" && !e.p[id].fora) && !e.onde && !e.fam.some(id => fase(id) !== "crianca" && !e.p[id].fora && !(e.p[id].pl && e.p[id].pl.k === "trab"))) sozinha += .1;
  if (adotou < 2 && e.min > 1440 * (3 + adotou * 5) && v.hora() > 18 && v.hora() < 20){ const L = v.de.get("lia"), Bq = v.de.get("bento"); if (L && Bq && !L.par && !Bq.par && !L.dormindo && !Bq.dormindo){ const o = v.opcoes("lia", { pessoa: "bento" }).find(o => o.a === "adotar"); if (o && !o.pode) vistos[o.motivo] = 1; const n = e.fam.length; if (o && o.pode && !L.s.fila.some(a => a.a === "adotar")) v.aplicar({ t: "fazer", p: "lia", a: "adotar", com: "bento" }); } }
  if (e.fam.length > 3 + adotou) adotou = e.fam.length - 3;
  for (const p of v.gente) if (!Number.isFinite(p.x + p.z + p.y)) E("NaN");
}
console.log("sem", sem, "ritmo", ritmo, "| festas", festas, "quietos", quieto, "| adotou", adotou, Object.keys(vistos).join(";"), "|", log.join(", "), "| pen", JSON.stringify(e.ida.pen), "| saldo", Math.round(v.saldo), "| min sozinha", sozinha.toFixed(0), "| pior", max.toFixed(0), "ms | erros", JSON.stringify(erros));
