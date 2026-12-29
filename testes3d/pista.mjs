// onde a dupla dança, briga e casa: chão livre, longe de quem está parado, sem atravessar parede. node pista.mjs casa sementes [velho]
import { abre, P, FAMILIA, CASAIS, Vida, sorteio } from "./monta-casas.mjs";
const casa = process.argv[2] || "comeco", N = +process.argv[3] || 60; const mapa = abre(casa); const R = {}, soma = (k, n = 1) => R[k] = (R[k] || 0) + n; const perto = [], esp = []; const casos = [["dancarjunto", 60, 60], ["brigar", -60, 0], ["casar", 80, 90]];
for (let s = 1; s <= N; s++) for (const [tipo, am, ro] of casos){
  const sorte = sorteio(s * 7 + 3), v = new Vida(FAMILIA, mapa, Vida.nova(FAMILIA, CASAIS), sorte, { rua: 1 }); v.e.min = 1440 + 11 * 60; v.e.auto = false; v.rua.r.boas = 1; v.rua.r.prox = v.rua.r.sino = v.e.min + 5000;
  const gente = v.gente; for (const p of gente){ v.largaTudo(p); if (p.vaga) v.emPe(p); for (const n in p.nec) p.nec[n] = 85; for (let k = 0; k < 400; k++){ const x = P.x0 != null ? P.x0 + sorte() * (P.x1 - P.x0) : sorte() * 16 - 3, z = sorte() * 14 - 1; if (mapa.livre(x, z) && mapa.regiao(x, z) === v.bom()){ p.x = x; p.z = z; break; } } }
  const a = v.de.get("bento"), b = v.de.get("lia"), c = v.de.get("caca"); const L = v.rel(a, b); Object.assign(L, { con: 1, am, ro, casal: tipo === "casar", laco: tipo === "casar" ? "noivos" : "", mag: 0 });
  // a criança senta no lugar mais perto da Lia
  const cad = v.vagaLivre(c, ["sofa", "cadeira", "banco", "poltrona"], { perto: b }); if (cad){ const o = v.posto(cad.m, cad.v); c.x = o.x; c.z = o.z; c.ry = o.ry; v.entra(c, o); c.desliza = null; }
  if (!v.cabe(tipo, a, b)){ soma(tipo + " não cabe"); continue; } v.aplicar({ t: "fazer", p: "bento", a: tipo, com: "lia" }); let t = 0, o = null, sal = 0; const pos = () => [a.x, a.z, b.x, b.z]; let q = pos();
  while (t < 90){ v.tique(.05); t += .05; const n = pos(); for (const i of [0, 2]){ const d = Math.hypot(n[i] - q[i], n[i + 1] - q[i + 1]); if (d > .14 && !(i ? b : a).desliza) sal = Math.max(sal, d); } q = n; o = v.pares.find(o => o.tipo === tipo); if (o && o.fase === "faz") break; if (o && o.fase === "recusa") break; }
  if (!o || o.fase !== "faz"){ soma(tipo + (o ? " " + o.fase : " sem par")); continue; } soma(tipo + " certo"); esp.push(t); if (sal) soma(tipo + " pulo"); for (const p of [a, b]) if (!mapa.livre(p.x, p.z)) soma(tipo + " em cima de coisa"); const x = (a.x + b.x) / 2, z = (a.z + b.z) / 2, d = Math.hypot(c.x - x, c.z - z); perto.push([tipo, d]); if (d < .8) soma(tipo + " colado");
  if (tipo === "brigar"){ let mg = 0; v.tique(.05); const S = o.saidas || []; soma("saídas " + (S.length ? S.length >= 6 ? "6+" : "1-5" : "0")); while (v.pares.includes(o)){ v.tique(.05); for (const p of [a, b]) if (!mapa.livre(p.x, p.z)) mg++; } if (mg) soma("briga termina em cima de coisa"); }
}
esp.sort((a, b) => a - b); console.log(casa, JSON.stringify(R), "| chega em: meio", esp[esp.length >> 1]?.toFixed(0), "máx", esp.at(-1)?.toFixed(0), "s | colado mais perto", Math.min(...perto.map(p => p[1])).toFixed(2));
