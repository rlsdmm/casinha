import { M, P, CAT } from "./monta-casas.mjs"; const { ABAS, nomeDe, um, oa } = M; let ruim = 0;
for (const a of ABAS) for (const e of a.p){ const n = nomeDe({ t: e.t, o: e.o }); if (n !== e.nome && !["tapete"].includes(e.t)) { ruim++; console.log("diferente:", e.nome, "→", n); } }
const l = new Set(ABAS.flatMap(a => a.p.map(e => e.nome))); console.log([...l].map(n => oa(n) + " / " + um(n)).join("; ")); for (const c of M.CASAS){ c.faz(); console.log(c.id, [...new Set(P.moveis.map(nomeDe))].join(", ")); } console.log("diferentes", ruim);
