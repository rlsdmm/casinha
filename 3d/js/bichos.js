// Casinha 3D · gato e cachorro: adoção, vontades, o que eles fazem sozinhos e o que dá pra fazer com eles. Só regra, sem desenho (bicharada.js desenha).
//  · e.bic = [{ id, e: "gato" | "cachorro", c: pelo, nome, nec: { fome, carinho, brincar, energia, banho }, am: { pessoa: 0 a 100 }, em }]
//  · e.bpos = [[id, x, z, y, ry, estado, extra]] é o que muda o tempo todo. Quem joga do outro aparelho desenha só com isto
//  · e.racao = porções no potinho. Bicho nenhum morre, foge nem envelhece: sem cuidado ele fica triste e pede atenção, e melhora assim que alguém cuida
import { clamp, girarPara, difAng, hash } from "./base.js?v=26";
import { lugar, chao, P, OX, OZ, NI, Q, andarDe, naEscada, ESC } from "./planta.js?v=26";
import { usoDe } from "./catalogo.js?v=26";
import { faz, ACOES } from "./acoes.js?v=26";
import { genero } from "./lacos.js?v=26";
import { marca } from "./memorias.js?v=26";
import * as AP from "./apuros.js?v=26";
import { chove } from "./clima.js?v=26";

export const MAX = 3, ENXOVAL = 120, SACO = 12, POTE = 4;
// pelo: c = cor do corpo · b = barriga e focinho · m = manchas · o = orelha · j = desenho do pelo
export const ESPECIES = {
  gato: { nome: "Gato", ic: "gato", sugere: ["Mingau", "Paçoca", "Nina", "Tapioca", "Pitanga", "Frajola", "Amora", "Pudim"], pelos: [["Laranja", { c: "#e8964a", b: "#fff1dc", m: "#c9702c", o: "#e8964a", j: "tigre" }], ["Preto", { c: "#3a3440", b: "#4a4351", m: "#3a3440", o: "#3a3440", j: "" }], ["Branco", { c: "#fbf6ee", b: "#ffffff", m: "#fbf6ee", o: "#fbf6ee", j: "" }], ["Cinza", { c: "#9a9aa8", b: "#eeeef2", m: "#74748a", o: "#8a8a9a", j: "tigre" }], ["Frajola", { c: "#3a3440", b: "#fffaf2", m: "#3a3440", o: "#3a3440", j: "peito" }], ["Siamês", { c: "#f0dfc6", b: "#f7ecda", m: "#6b4a3c", o: "#6b4a3c", j: "ponta" }], ["Três cores", { c: "#fbf3e6", b: "#ffffff", m: "#e8964a", o: "#3a3440", j: "mancha", n: "#3a3440" }]] },
  cachorro: { nome: "Cachorro", ic: "cachorro", sugere: ["Bolota", "Farofa", "Pipoca", "Tobias", "Mel", "Biscoito", "Feijão", "Cocada"], pelos: [["Caramelo", { c: "#d2914f", b: "#f1cf9e", m: "#b87636", o: "#b87636", j: "" }], ["Branco com manchas", { c: "#fbf4e8", b: "#ffffff", m: "#7a5240", o: "#7a5240", j: "mancha", n: "#7a5240" }], ["Preto e canela", { c: "#38323c", b: "#cf8a4c", m: "#38323c", o: "#2c2730", j: "sobrancelha" }], ["Chocolate", { c: "#7b5140", b: "#a47a62", m: "#5f3c2e", o: "#5f3c2e", j: "" }], ["Dourado", { c: "#ecc27e", b: "#fbe6bf", m: "#d9a85e", o: "#d9a45a", j: "" }], ["Cinza", { c: "#a3a3ad", b: "#f2f2f4", m: "#7c7c8a", o: "#74748a", j: "peito" }]] }
};
export const COLEIRAS = ["#e4574a", "#3f8fd0", "#f2b441", "#5fb878", "#8d74c4", "#f0648c"];
const GASTA = { fome: 100 / 1300, carinho: 100 / 1500, brincar: 100 / 1100, energia: 100 / 1000, banho: 100 / 7200 }, DORME = 100 / 420, VEL = { gato: 1.25, cachorro: 1.35 };
export const bichos = v => v.e.bic || [], ficha = (v, id) => bichos(v).find(b => b.id === id) || null, onde = (v, id) => { const p = !v.e.onde && (v.e.bpos || []).find(q => q[0] === id); return p ? { id, x: p[1], z: p[2], y: p[3], ry: p[4], est: p[5] } : null; };
export const humor = b => { const n = b.nec, L = [n.fome, n.carinho, n.brincar, n.energia, n.banho]; return Math.round(Math.min(...L) * .55 + L.reduce((a, x) => a + x, 0) / 5 * .45); };
export const querO = b => { const n = b.nec, L = []; if (n.fome < 32) L.push("com fome"); if (n.energia < 22) L.push("com sono"); if (n.carinho < 30) L.push("querendo carinho"); if (n.brincar < 30) L.push("querendo brincar"); if (n.banho < 28) L.push("precisando de banho"); return L; };
export const dizBicho = b => { const h = humor(b), L = querO(b); return (h > 66 ? "Feliz" : h > 42 ? "Bem" : "Tristonho") + (L.length ? ", " + L.slice(0, 2).join(" e ") : ""); };
export const favorito = b => { let r = null, m = 24; for (const id in b.am) if (b.am[id] > m){ m = b.am[id]; r = id; } return r; };
const muda = (v, id, f) => { v.e.bic = bichos(v).map(b => b.id === id ? f(Object.assign({}, b, { nec: Object.assign({}, b.nec) })) : b); };
const da = (v, id, nec, p, am) => muda(v, id, b => { for (const n in nec) b.nec[n] = Math.round(clamp(b.nec[n] + nec[n], 0, 100) * 10) / 10; if (p) b.am = Object.assign({}, b.am, { [p.id]: Math.round(clamp((b.am[p.id] || 0) + am, 0, 100)) }); return b; });

// ---- o corpo de cada um: só na memória de quem está simulando
function corpo(v, b){
  const M = v._bi || (v._bi = new Map()); let q = M.get(b.id); if (q) return q; const p = (v.e.bpos || []).find(r => r[0] === b.id), c = p ? [p[1], p[2]] : longe(v) || [6.5, 7]; q = { id: b.id, e: b.e, x: c[0], z: c[1], y: chao(...c), ry: p ? p[4] : 0, est: "senta", t: 2 + v.sorte() * 5, cam: null, com: null, ex: 0, sobe: null }; M.set(b.id, q); return q;
}
const longe = v => { const k = v.mapa.perto(6.5, 9, 60, v.bom()); return k < 0 ? null : [v.mapa.cx(k % v.mapa.w), v.mapa.cz(k / v.mapa.w | 0)]; };
const rota = (v, q, x, z) => { const E = q.esc, [a, b] = E ? E.up ? E.s.topo : E.s.base : [q.x, q.z]; return v.mapa.caminho(a, b, x, z, []); }, reg = (v, q) => v.mapa.regiao(q.x, q.z);
function anda(v, q, h, k = 1){ // true = chegou
  const c = q.cam; if (q.esc) return false; if (!c || !c.length) return true;
  if (c[0].length > 2){ const w = c.shift(), s = P.escadas.find(e => e.id === w[2]); if (!s){ q.cam = null; return true; } q.esc = { s, up: andarDe(w[1]) === s.b, t: 0 }; return false; } const a = Math.atan2(c[0][0] - q.x, c[0][1] - q.z), f = Math.abs(difAng(q.ry, a)); q.ry = girarPara(q.ry, a, 11, h); let d = VEL[q.e] * k * h * (f > 1.2 ? .3 : 1);
  while (d > 0 && c.length && c[0].length < 3){ const [x, z] = c[0], l = Math.hypot(x - q.x, z - q.z); if (l <= d){ q.x = x; q.z = z; c.shift(); d -= l; } else { q.x += (x - q.x) / l * d; q.z += (z - q.z) / l * d; d = 0; } } q.est = k > 1.5 ? "corre" : "anda"; return !c.length;
}
const vaiPra = (v, q, x, z, est, t, k) => { const c = rota(v, q, x, z); if (!c) return false; q.cam = c; q.fim = [est, t]; q.k = k || 1; return true; };
const vira = (v, q, x, z, h) => { q.ry = girarPara(q.ry, Math.atan2(x - q.x, z - q.z), 9, h); };
// ponto livre em volta de alguma coisa, do jeito que um bicho chega: pertinho
function lado(v, q, x, z, L){ let r = null, md = 1e9; const R = reg(v, q); for (const f of L) for (let i = 0; i < 12; i++){ const a = i * Math.PI / 6, X = x + Math.sin(a) * f, Z = z + Math.cos(a) * f; if (!v.mapa.livre(X, Z) || v.mapa.regiao(X, Z) !== R) continue; const d = Math.hypot(X - q.x, Z - q.z) + f; if (d < md){ md = d; r = [X, Z]; } } return r; }
const desce = (v, q) => { if (!q.sobe) return; const s = q.sobe; q.sobe = null; q.x = s[0]; q.z = s[1]; q.est = "pula"; q.t = .6; };
function solta(v, q){ q.com = null; q.busca = null; q.ex = 0; q.cam = null; q.est = "senta"; q.t = 1.5 + v.sorte() * 3; }

// ---- chega pela calçada, como todo mundo
export function adota(v, c){
  const e = v.e, E = ESPECIES[c.e]; if (!E || podeAdotar(v)) return false; const nome = String(c.nome || "").trim().slice(0, 14) || E.sugere[0]; let n = 1; while (bichos(v).some(b => b.id === "b" + n)) n++; const id = "b" + n; if (e.din) e.din = { g: e.din.g - ENXOVAL };
  e.bic = [...bichos(v), { id, e: c.e, c: clamp(c.c | 0, 0, E.pelos.length - 1), k: clamp(c.k | 0, 0, COLEIRAS.length - 1), nome, nec: { fome: 70, carinho: 55, brincar: 50, energia: 85, banho: 90 }, am: {}, em: Math.round(e.min) }]; if (e.racao == null) e.racao = 2; const b = ficha(v, id), q = corpo(v, b), a = v.rua && v.rua.aberto() && v.rua.ponta(1, 1); if (a){ q.x = a[0]; q.z = a[1]; const l = longe(v); if (l) vaiPra(v, q, ...l, "festa", 5, 1.7); } escreve(v);
  for (const f of e.fam){ marca(v, f, "bicho", null, null, nome); const p = v.de.get(f); if (p && p.idade !== "bebe"){ v.sente(p, nome + " chegou em casa", 12, 1100); if (!p.dormindo) v.pensa(p, "pata", 4); } } v.avisa("pata", nome + " está chegando pra morar com vocês!", null); if (v.rua) v.rua.noticia("pata", (c.e === "gato" ? "Um gatinho" : "Um cachorrinho") + " foi morar na casa de vocês: " + nome, [...e.fam]); return true;
}
export const podeAdotar = v => v.e.onde ? "Só na casa de vocês" : bichos(v).length >= MAX ? "Já tem " + MAX + " bichinhos em casa" : v.e.din && v.saldo < ENXOVAL ? "Falta dinheiro pra ração, a coleira e as vacinas" : "";
export function aplicar(v, c){
  if (c.f === "adota") return adota(v, c); const b = ficha(v, c.b); if (!b) return false; if (c.f === "nome"){ const n = String(c.nome || "").trim().slice(0, 14); if (!n) return false; muda(v, b.id, x => Object.assign(x, { nome: n })); return true; }
  if (c.f === "doa"){ for (const p of v.gente) if (p.acao && p.acao.b === b.id) v.larga(p); for (const p of v.gente) p.s.fila = p.s.fila.filter(a => a.b !== b.id); v.e.bic = bichos(v).filter(x => x !== b); if (v._bi) v._bi.delete(b.id); escreve(v); v.avisa("pata", b.nome + " foi morar com uma família que mora perto", null); for (const id of v.e.fam){ const p = v.de.get(id); if (p && p.idade !== "bebe") v.sente(p, "Saudade de " + b.nome, -5, 500); } return true; } return false;
}

// ---- uma vez por minuto: o que falta em cada um e o que a casa sente por eles
export function tique(v){
  const e = v.e; if (!e.bic || !e.bic.length) return; const H = v.hora(), fora = !!e.onde;
  e.bic = e.bic.map(b => { const q = v._bi && v._bi.get(b.id), n = Object.assign({}, b.nec), dorme = q && q.est === "dorme"; for (const k in GASTA) n[k] = clamp(n[k] - GASTA[k] * (dorme && k !== "banho" ? .35 : 1), fora ? 25 : 0, 100); if (dorme) n.energia = clamp(b.nec.energia + DORME, 0, 100); for (const k in n) n[k] = Math.round(n[k] * 100) / 100; return Object.assign({}, b, { nec: n }); }); if (fora) return;
  for (const b of e.bic){
    const q = corpo(v, b), A = v._bav || (v._bav = {}), diz = (k, txt) => { const t = A[b.id + k]; if (t != null && e.min - t < 600) return; A[b.id + k] = e.min; v.avisa("pata", txt, null); };
    if (b.nec.fome < 16 && !e.racao) diz("f", b.nome + " está com fome, e " + (v.tem("potinho") ? "o potinho está vazio" : "ninguém deu ração hoje")); else if (b.nec.carinho < 10) diz("c", b.nome + " anda triste: faz tempo que ninguém faz um carinho");
    // recebe na porta quem chegou da rua
    const V = q.viu || (q.viu = new Set(v.gente.map(p => p.id))); for (const p of v.gente) if (p.nosso && p.idade !== "bebe" && lugar(p.x, p.z) < 0 && !V.has(p.id) && !q.com && q.est !== "dorme" && !(H < 6)){ V.add(p.id); if (Math.hypot(p.x - q.x, p.z - q.z) < 14){ desce(v, q); const c = lado(v, q, p.x, p.z, [.8, 1.1]); if (c && vaiPra(v, q, ...c, "festa", 4, 1.7)){ q.segue = { p: p.id, ate: e.min + 6 }; v.sente(p, b.nome + " me esperava em casa", 5, 200); } } } for (const id of [...V]) if (!v.de.has(id)) V.delete(id); for (const p of v.gente) if (!p.nosso) V.add(p.id); else if (lugar(p.x, p.z) >= 0) V.add(p.id);
  }
}
// ---- cachorro de guarda: late quando tem estranho dentro de casa. Devolve o nome de quem latiu
export function guarda(v, l){ for (const b of bichos(v)) if (b.e === "cachorro"){ const q = corpo(v, b), d = Math.hypot(q.x - l.x, q.z - l.z); if (reg(v, q) !== v.mapa.regiao(l.x, l.z) || v.sorte() > (d < 4 ? .3 : .14) * (q.est === "dorme" ? .6 : 1)) continue; desce(v, q); q.cam = null; q.com = null; q.est = "late"; q.t = 9; q.para = l.id; return b.nome; } return ""; }

// ---- a cada passo do relógio
export function passo(v, h){
  const e = v.e; if (!e.bic || !e.bic.length || e.onde) return; for (const b of e.bic) vive(v, b, corpo(v, b), h); if ((v._bt = (v._bt || 0) + h) > .12){ v._bt = 0; escreve(v); }
}
export function escreve(v){ const r = n => Math.round(n * 100) / 100; v.e.bpos = bichos(v).map(b => { const q = corpo(v, b); return [b.id, r(q.x), r(q.z), r(q.y), r(q.ry), q.est, q.ex || 0]; }); }
function vive(v, b, q, h){
  const e = v.e; if (q.esc){ const E = q.esc; if (!P.escadas.includes(E.s)) q.esc = null; else { E.t = Math.min(1, E.t + VEL[q.e] * h * .8 / (ESC.pisa * 2)); [q.x, q.z, q.y] = naEscada(E.s, E.up, E.t); q.ry = E.up ? Math.atan2(-E.s.dx, -E.s.dz) : Math.atan2(E.s.dx, E.s.dz); q.est = "anda"; if (E.t >= 1) q.esc = null; return; } }
  q.y = q.sobe ? q.sobe[2] : chao(q.x, q.z);
  if (q.com){ const p = v.de.get(q.com); if (!p || p.some || !p.acao || p.acao.b !== b.id || !p.passos) solta(v, q); else return junto(v, b, q, p, h); }
  if (q.para){ const l = v.de.get(q.para); if (l && !l.some) vira(v, q, l.x, l.z, h); else q.para = null; }
  if (q.sobe){ const o = q.lug; if (v.gente.some(p => (p.vaga && p.vaga.k === o) || (p.usa === o && Math.hypot(p.x - q.x, p.z - q.z) < 1.6)) || !v.mv.has(o.slice(0, o.lastIndexOf(":")))) return desce(v, q); }
  else if (!(q.cam && q.cam.length) && (!v.mapa.livre(q.x, q.z) || reg(v, q) !== v.bom())){ const k = v.mapa.perto(q.x, q.z, 60, v.bom()); if (k >= 0){ const x = v.mapa.cx(k % v.mapa.w), z = v.mapa.cz(k / v.mapa.w | 0); if (Math.hypot(x - q.x, z - q.z) < .5){ q.x = x; q.z = z; } else { q.x = x; q.z = z; q.cam = null; } } }
  if (q.cam && q.cam.length){ const chegou = anda(v, q, h, q.k); if (chegou && q.fim){ [q.est, q.t] = q.fim; q.fim = null; if (q.chega){ const f = q.chega; q.chega = null; f(); } } return; }
  if (q.est === "come") q.bocado = (q.bocado || 0) + h; if ((q.t -= h) > 0 && !(q.est === "dorme" && b.nec.energia > 96)) return; if (q.est === "come" && q.bocado > 3){ e.racao = Math.max(0, (e.racao || 0) - 1); da(v, b.id, { fome: 78 }); } q.bocado = 0; escolhe(v, b, q);
}
// o que dá na telha quando ninguém está mexendo com ele
function escolhe(v, b, q){
  const n = b.nec, H = v.hora(), noite = H > 22.3 || H < 6, r = v.sorte(); q.para = null; const alerta = b.e === "cachorro" && v.e.roubo && v.e.roubo.sab; if (!alerta && q.est === "dorme" && (n.energia < 92 || noite) && n.fome > 12){ q.t = 8; return; } if (alerta){ const l = v.de.get("ladrao"), c = l && !l.some && lado(v, q, l.x, l.z, [1.5, 2]); if (c){ desce(v, q); if (vaiPra(v, q, ...c, "late", 2, 2)){ q.para = l.id; return; } } }
  if (n.fome < 48 && v.e.racao > 0){ const m = v.moveisDe(["potinho"])[0], c = m && lado(v, q, m.x, m.z, [.34, .42, .5, .62]); if (c){ desce(v, q); if (vaiPra(v, q, ...c, "come", 7)){ q.chega = () => { const k = .098, x = m.x - Math.cos(m.ry) * k, z = m.z + Math.sin(m.ry) * k; q.ry = Math.atan2(x - q.x, z - q.z); }; return; } } }
  if (n.energia < 24 || (noite && n.energia < 88)) return deita(v, b, q, "dorme", 30); if (b.e === "cachorro" && v.rua && v.rua.naPorta().length && !noite){ q.est = "late"; q.t = 3; q.para = v.rua.naPorta()[0].id; return; }
  if (q.segue){ const p = v.de.get(q.segue.p); if (p && v.e.min < q.segue.ate){ const c = lado(v, q, p.x, p.z, [.7, .95]); if (c && Math.hypot(p.x - q.x, p.z - q.z) > 1.2 && vaiPra(v, q, ...c, "senta", 2)) return; q.est = "senta"; q.t = 2; q.para = p.id; return; } q.segue = null; }
  const f = favorito(b), g = v.gente.filter(p => p.nosso && !p.tranca && !p.some && reg(v, p) === reg(v, q) && !v.ehBanheiro(lugar(p.x, p.z))), quem = g.find(p => p.id === f) || g[Math.floor(v.sorte() * g.length)];
  if ((n.carinho < 40 || r < .24) && quem && !quem.dormindo){ desce(v, q); const c = lado(v, q, quem.x, quem.z, [.6, .8, 1.05]); if (c && vaiPra(v, q, ...c, n.carinho < 40 ? "pede" : "senta", 5 + v.sorte() * 6)){ q.para = quem.id; return; } }
  if (n.brincar < 55 && r < .55){ q.est = "brinca"; q.t = 4 + v.sorte() * 4; if (!q.sobe){ da(v, b.id, { brincar: 9 }); return; } }
  if (r < .48) return deita(v, b, q, "deita", 14 + v.sorte() * 18); if (r < .58){ q.est = b.e === "gato" ? "lambe" : "coca"; q.t = 4; return; } if (r < .66){ q.est = "senta"; q.t = 6; return; }
  const a = volta(v, q); desce(v, q); if (a && vaiPra(v, q, ...a, "senta", 3 + v.sorte() * 6)) return; q.est = "senta"; q.t = 4;
}
function volta(v, q){ const R = v.bom(); for (let i = 0; i < 8; i++){ let x, z; if (P.comodos.length && v.sorte() < (chove(v) || v.hora() < 7 || v.hora() > 20 ? 1 : .6)){ const L = P.comodos.filter(c => c.tipo !== "banheiro"), c = L[Math.floor(v.sorte() * L.length)]; if (!c) continue; const k = c.cel[Math.floor(v.sorte() * c.cel.length)]; x = OX + (k % NI + .5) * Q; z = OZ + ((k / NI | 0) + .5) * Q; } else { const a = v.sorte() * 6.28, d = 1.5 + v.sorte() * 3; x = q.x + Math.sin(a) * d; z = q.z + Math.cos(a) * d; if (z > 11.6) continue; } if (v.limpo(x, z, .2) && v.mapa.regiao(x, z) === R) return [x, z]; } return null; }
// caminha primeiro; gato adora um sofá; senão, o chão perto de quem ele mais gosta
function deita(v, b, q, est, t){
  if (q.sobe){ q.est = est; q.t = t; return; } const livre = m => !bichos(v).some(o => o.id !== b.id && corpo(v, o).lug === m.id + ":0" && corpo(v, o).sobe), pra = (o, x, z, y, ry, k) => { const c = lado(v, q, o.x, o.z, [.36, .5, .66, .85, 1.05]); if (!c || !vaiPra(v, q, ...c, "pula", .5)) return false; q.chega = () => { if (v.gente.some(p => p.vaga && p.vaga.k === k)) return; q.sobe = [q.x, q.z, y]; q.lug = k; q.x = x; q.z = z; q.ry = ry; q.est = est; q.t = t; }; return true; };
  const C = v.moveisDe(["caminha"]).filter(livre).sort((x, y) => Math.hypot(x.x - q.x, x.z - q.z) - Math.hypot(y.x - q.x, y.z - q.z)); for (const m of C) if ((est === "dorme" || v.sorte() < .6) && pra(m, m.x, m.z, m.y + .07, m.ry, m.id + ":0")) return;
  if (b.e === "gato" && v.sorte() < .8){ const L = []; for (const m of v.moveisDe(["sofa", "poltrona"])) for (let i = 0; i < 3; i++){ const o = v.posto(m.id, i); if (o && o.assento && !v.ocupada(o, null) && !v.gente.some(p => p.usa === o.k) && !bichos(v).some(x => corpo(v, x).sobe && corpo(v, x).lug === o.k)) L.push(o); } const o = L[Math.floor(v.sorte() * L.length)]; if (o && pra(o, o.x, o.z, o.y + o.h, o.ry + 1.2, o.k)) return; }
  const f = v.de.get(favorito(b)), c = f && !v.ehBanheiro(lugar(f.x, f.z)) && lado(v, q, f.x, f.z, [.9, 1.2, 1.5]); if (c && vaiPra(v, q, ...c, est, t)) return; const a = lugar(q.x, q.z) < 0 && volta(v, q); if (a && lugar(...a) >= 0 && vaiPra(v, q, ...a, est, t)) return; q.est = est; q.t = t;
}
// ---- enquanto alguém está com ele
function junto(v, b, q, p, h){
  const s = p.passos[p.k] || {}, d = Math.hypot(p.x - q.x, p.z - q.z), A = p.acao.a; q.ex = 0; q.y = chao(q.x, q.z);
  if (A === "passearbicho"){ if (!s.k || s.k !== "irx" || !p.k){ if (!(q.cam && q.cam.length)){ q.est = "senta"; vira(v, q, p.x, p.z, h); } } if (p.k > 0){ q.ex = p.id; if (d > .85){ q.r = (q.r || 0) - h; if (q.r <= 0 || !(q.cam && q.cam.length)){ q.r = .5; q.cam = rota(v, q, p.x - Math.sin(p.ry - .5) * .55, p.z - Math.cos(p.ry - .5) * .55); } anda(v, q, h, d > 1.6 ? 1.6 : 1.05); } else if (d > .6 && p.vel > .02 && q.cam && q.cam.length) anda(v, q, h, .95); else q.est = p.vel > .02 ? "anda" : "senta"; } return; }
  if (q.busca){ const B = q.busca; if (!B.f){ q.ex = [B.x, B.z]; if (anda(v, q, h, 2.3)){ B.f = 1; q.cam = rota(v, q, p.x + Math.sin(p.ry) * .55, p.z + Math.cos(p.ry) * .55); } } else { q.ex = 1; if (anda(v, q, h, 1.9)){ q.busca = null; q.est = "festa"; } } return; }
  if (s.k === "faz" && s.bic){ if (s.joga && s.t > .9 && !s.foi){ s.foi = 1; const c = alvoBola(v, q, p); if (c){ q.busca = { x: c[0], z: c[1], f: 0 }; q.cam = rota(v, q, c[0], c[1]); return; } } q.est = s.bic; if (s.bic !== "come" || !s.pote) vira(v, q, p.x, p.z, h); return; } q.est = q.est === "festa" ? "festa" : "senta"; vira(v, q, p.x, p.z, h);
}
function alvoBola(v, q, p){ const R = reg(v, q), L = lugar(q.x, q.z); let r = null, m = 0; for (let i = 0; i < 14; i++){ const a = p.ry + (v.sorte() - .5) * 2.4, d = 1.6 + v.sorte() * 2.6, x = p.x + Math.sin(a) * d, z = p.z + Math.cos(a) * d; if (z < 11.6 && v.mapa.livre(x, z) && v.mapa.regiao(x, z) === R && lugar(x, z) === L && v.mapa.reto(p.x, p.z, x, z) && d > m){ m = d; r = [x, z]; } } return r; }

// ---- o que uma pessoa faz com eles. a.acao.b = qual bicho
const qual = a => a && a.acao && a.acao.b;
function chega(v, p, a, f){ // ele para e espera; a pessoa vai até lá
  const id = qual(a), b = id && ficha(v, id); if (!b) return "Ele não mora mais aqui"; const q = corpo(v, b); if (q.com && q.com !== p.id) return b.nome + " já está com alguém"; desce(v, q); q.cam = null; q.fim = q.chega = null; q.segue = null; q.busca = null;
  const c = v.roda(q.x, q.z, .46, p) || v.roda(q.x, q.z, .62, p); if (!c || v.mapa.regiao(...c) !== v.regiaoDe(p)) return "Não dá pra chegar perto agora"; q.com = p.id; q.est = "senta"; return [{ k: "irx", x: c[0], z: c[1], olha: [q.x, q.z] }, ...f(b, q)];
}
const base = { em: [], nec: {} }, G = b => b.e === "gato", fimB = (ev, id) => ({ k: "ev", ev, b: id });
export const ACOES_BI = {
  carinhobicho: { ...base, nome: "Fazer carinho", frase: "Fazer carinho em %", ger: "Fazendo carinho", ic: "pata", nec: { diversao: 10, social: 14 }, passos: (v, p, a) => chega(v, p, a, b => [faz("pe", "baixo", 6, { diversao: 10, social: 14 }, { bic: "mimo" }), fimB("bmimo", b.id)]) },
  brincarbicho: { ...base, nome: "Brincar", frase: "Brincar com %", ger: "Brincando", ic: "bola", nec: { diversao: 30, social: 8 }, passos: (v, p, a) => chega(v, p, a, b => G(b) ? [faz("pe", "baixo", 13, { diversao: 26, social: 8 }, { bic: "caca" }), faz("pe", "ri", 2, null, { bic: "caca" }), fimB("bjogo", b.id)] : [...[0, 1, 2].flatMap(() => [faz("pe", "arremessa", 1.8, { diversao: 4 }, { bic: "alerta", joga: 1 }), faz("pe", "palmas", 5.5, { diversao: 6, social: 3, energia: -.6 }, { bic: "festa" })]), faz("pe", "baixo", 2.5, null, { bic: "mimo" }), fimB("bjogo", b.id)]) },
  darracao: { ...base, nome: "Dar comida", frase: "Dar comida pra %", ger: "Dando comida", ic: "potinho", passos: (v, p, a) => chega(v, p, a, b => [faz("pe", "baixo", 2, null, { bic: "pede" }), faz("pe", null, 6, null, { bic: "come", pote: 1 }), fimB("bcomida", b.id)]) },
  escovarbicho: { ...base, nome: "Dar banho", rotuloB: b => G(b) ? "Escovar" : "Dar banho", frase: "Cuidar do pelo de %", ger: "Cuidando do pelo", ic: "escova", quem: "adulto", passos: (v, p, a) => chega(v, p, a, b => [faz("pe", "baixo", G(b) ? 9 : 15, { higiene: G(b) ? 0 : -6 }, Object.assign({ bic: G(b) ? "mimo" : "banho" }, G(b) ? null : { som: "agua" })), fimB("bbanho", b.id)]) },
  passearbicho: { ...base, nome: "Levar pra passear", frase: "Passear com %", ger: "Passeando", ic: "coleira", nec: { diversao: 22, energia: -5 }, passos: (v, p, a) => chega(v, p, a, b => { const L = v.rua && v.rua.aberto() && [v.rua.entrada(0), v.rua.ponta(-1, 1), v.rua.ponta(1, 1), v.rua.entrada(0)].filter(Boolean), ir = ([x, z]) => ({ k: "irx", x, z }); return L && L.length > 3 ? [faz("pe", "baixo", 1.5, null, { bic: "festa" }), ir(L[0]), ir(L[1]), faz("pe", "espreguica", 3, { diversao: 8 }), ir(L[2]), faz("pe", "espia", 3, { diversao: 14 }), ir(L[3]), fimB("bpasseio", b.id)] : [faz("pe", "duvida", 1), { k: "ev", ev: "bnao" }]; }) },
  encherpote: { nome: "Encher o potinho", ger: "Enchendo o potinho", ic: "potinho", em: ["potinho"], base: .22, nec: {}, onde: (v, p, m) => AP.perto(v, p, m || v.moveisDe(["potinho"])[0], [.3, .45, .6]), hora: (h, v) => bichos(v).length && !(v.e.racao > 1) ? 1 : 0, pode: (v, p) => !bichos(v).length ? "Falta adotar um bichinho" : v.e.racao >= POTE ? "O potinho está cheio" : v.gente.some(q => q !== p && q.acao && q.acao.a === "encherpote") ? "Já tem gente enchendo" : v.e.din && v.saldo < SACO ? "Falta dinheiro pra ração" : true, passos(v, p, a){ const m = a && a.movel && v.mv.get(a.movel) || v.moveisDe(["potinho"])[0], g = m && AP.perto(v, p, m, [.3, .45, .6]); return g && [g, faz("pe", "baixo", 3), { k: "ev", ev: "bpote" }]; } }
};
const impede = (v, p, b, a) => { const A = ACOES[a], q = onde(v, b.id), n = b.nec; if (!q) return "Não está em casa"; if (A.quem === "adulto" && p.idade !== "adulto" && p.idade !== "jovem") return "Só gente grande"; if (q.est === "dorme" && a !== "carinhobicho") return b.nome + " está dormindo"; if (v.gente.some(g => g !== p && g.acao && g.acao.b === b.id)) return b.nome + " já está com alguém"; if (v.mapa.regiao(q.x, q.z) !== v.regiaoDe(p) && !q.y) return "Não dá pra chegar lá"; if (a === "darracao" && n.fome > 82) return "Está de barriga cheia"; if (a === "darracao" && v.e.din && v.saldo < SACO) return "Falta dinheiro pra ração"; if (a === "escovarbicho" && n.banho > 88) return "O pelo já está limpinho"; if (a === "passearbicho") return p.idade === "crianca" ? "Criança só passeia com gente grande" : chove(v) ? "Está chovendo" : v.hora() < 6 || v.hora() > 21 ? "Está tarde pra passear" : !(v.rua && v.rua.aberto()) ? "Tem alguma coisa tapando o portão" : n.energia < 15 ? b.nome + " está com sono" : ""; if (a === "brincarbicho" && n.energia < 10) return b.nome + " está com sono"; return ""; };
export const opcoes = (v, p, id) => { const b = ficha(v, id); if (!b || !p || p.idade === "bebe") return []; return ["carinhobicho", "brincarbicho", "darracao", "escovarbicho", ...(G(b) ? [] : ["passearbicho"])].map(a => { const A = ACOES[a], m = impede(v, p, b, a); return { a, b: id, nome: A.rotuloB ? A.rotuloB(b) : A.nome, ic: A.ic, pode: !m, motivo: m }; }); };
// por conta própria: quem está sem nada pra fazer cuida de quem precisa, e criança brinca mais
export function vontades(v, p, rende, gosta, cansou){
  const L = []; if (!p.nosso || v.e.onde) return L; for (const b of bichos(v)){ const n = b.nec, q = onde(v, b.id); if (!q) continue; const d = 1 + Math.hypot(q.x - p.x, q.z - p.z) / 14, põe = (a, u) => { if (u > .02 && !impede(v, p, b, a) && !(v.e.min - (p.falhou[a] == null ? -999 : p.falhou[a]) < 40)) L.push([(u + rende(ACOES[a].nec) * .6) * gosta(a) * cansou(a) / d * (.78 + .44 * v.sorte()), { a, b: b.id, auto: 1 }]); }, am = .7 + (b.am[p.id] || 0) / 160;
    if (q.est !== "dorme") põe("carinhobicho", (.06 + .16 * clamp((60 - n.carinho) / 60, 0, 1)) * am); põe("brincarbicho", (.05 + .15 * clamp((55 - n.brincar) / 55, 0, 1)) * am * (p.idade === "crianca" ? 1.7 : p.f.fase === "idoso" ? .6 : 1)); if (n.fome < 30 && !(v.e.racao > 0 && v.tem("potinho"))) põe("darracao", .3 + (30 - n.fome) / 30); if (n.banho < 30) põe("escovarbicho", .16); if (!G(b) && v.dia()) põe("passearbicho", .03 + .1 * clamp((60 - n.brincar) / 60, 0, 1)); } return L;
}
const EV = { bmimo: [{ carinho: 46 }, 4, "Carinho em ", 5, 240], bjogo: [{ brincar: 58, carinho: 14, energia: -9, fome: -4 }, 6, "Brincadeira com ", 8, 300], bcomida: [{ fome: 78 }, 3, "", 0, 0], bbanho: [{ banho: 100, carinho: 8 }, 2, "", 0, 0], bpasseio: [{ brincar: 62, carinho: 18, energia: -14 }, 7, "Passeio com ", 9, 360] };
export const meu = ev => !!EV[ev] || ev === "bpote" || ev === "bnao";
export function evento(v, p, s){
  const e = v.e; if (s.ev === "bnao") return v.avisa("coleira", "Não deu pra sair: tem alguma coisa tapando o portão", p); if (s.ev === "bpote"){ if (e.din) e.din = { g: e.din.g - SACO }; e.racao = POTE; return v.sente(p, "Cuidei dos bichinhos", 3, 160); }
  const b = ficha(v, s.b), E = EV[s.ev]; if (!b) return; if (s.ev === "bcomida" && e.din) e.din = { g: e.din.g - SACO }; const antes = b.am[p.id] || 0; da(v, b.id, E[0], p, E[1]); if (E[2]) v.sente(p, E[2] + b.nome, E[3], E[4]); const q = corpo(v, b); solta(v, q); if (s.ev !== "bmimo"){ q.est = "festa"; q.t = 2; } if (antes < 60 && antes + E[1] >= 60){ v.avisa("pata", b.nome + " escolheu " + p.nome + " como gente preferida", p); v.sente(p, b.nome + " me adora", 10, 900); marca(v, p.id, "bichoama", null, null, b.nome); }
}
