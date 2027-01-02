// Casinha 3D · o cinema: os filmes em cartaz, a sessão e o que cada um sente. Só regra, sem desenho (a tela fica em moveis.js, "telao").
//  · quem compra paga por todo mundo da família que está ali, e os outros vão atrás · e.onde.filme = gênero que está passando
//  · o susto é leve, de casa mal-assombrada: criança também entra
import * as LU from "./lugares.js?v=33";
import { faz, vai } from "./acoes.js?v=33";
import { usoDe } from "./catalogo.js?v=33";
import { hash } from "./base.js?v=33";

export const ENTRADA = 20, POL = "poltronacine";
const dia = v => Math.floor(v.e.min / 1440);
// t = os filmes (muda a cada 3 dias) · g = os gestos ao longo da sessão ("" = só olha, "come" = pipoca)
export const GENEROS = [
  { id: "amor", k: 0, nome: "romance", ic: "coracao", t: ["Carta pra Aurora", "Dois no cais", "O verão em que a lua ficou"], g: ["", "come", "derrete", "come", "chora", "derrete"], fala: "Que filme lindo" },
  { id: "riso", k: 1, nome: "comédia", ic: "riso", t: ["O pato do síndico", "O pato volta", "O pato na praia"], g: ["ri", "come", "ri", "come", "ri", "palmas"], fala: "Ri até doer a barriga" },
  { id: "susto", k: 2, nome: "susto", ic: "medo", t: ["A casa do fim da rua", "Não bata na porta", "Meia-noite na colina"], g: ["", "come", "espanto", "aperta2", "come", "espanto"], fala: "Que susto bom" },
  { id: "aventura", k: 3, nome: "aventura", ic: "estrela", t: ["O balão perdido", "Capitã Trovoada", "A volta do balão"], g: ["come", "", "surpreso", "come", "", "palmas"], fala: "Que aventura" }
];
const DE = new Map(GENEROS.map(g => [g.id, g]));
export const filme = (v, id) => { const g = DE.get(id); return g.t[(Math.floor(dia(v) / 3) + g.k) % g.t.length]; };
export const passando = v => LU.estou(v, "cinema") ? DE.get(v.e.onde.filme) || GENEROS[hash("cine" + dia(v)) % 4] : null;
const plateia = v => v.nossos().filter(p => p.idade !== "bebe" && !p.dormindo), conta = v => v.e.din ? ENTRADA * plateia(v).length : 0, vendo = p => !!p.acao && /^cine_/.test(p.acao.a);
// perto da família: na mesma poltrona dupla do par, senão na mais perto de quem já tem lugar
function lugarPra(v, p, a){
  const vazia = k => !v.gente.some(q => q !== p && [...(q.res || []), q.usa || ""].some(x => x.startsWith(k + ":")));
  const so = a && a.movel && usoDe(v.mv.get(a.movel)) === POL && vai(v, p, [POL], { so: a.movel }); if (so) return so; if (!p.nosso) return vai(v, p, [POL], { serve: q => vazia(q.m) }) || vai(v, p, [POL], { serve: q => !v.nossos().some(n => (n.usa || "").startsWith(q.m + ":")) }); // vizinho não separa casal
  const par = v.parDe(p.id), T = v.nossos().filter(q => q !== p && vendo(q)).sort((x, y) => (y.id === par) - (x.id === par)); for (const q of T){ const k = [...(q.res || []), q.usa || ""].map(x => x.slice(0, x.lastIndexOf(":"))).find(m => m && v.mv.has(m) && usoDe(v.mv.get(m)) === POL); if (!k) continue; const m = v.mv.get(k); return vai(v, p, [POL], { so: k }) || vai(v, p, [POL], { perto: { x: m.x, z: m.z } }); }
  const c = v.moveis.find(m => m.t === "telao"), o = c ? { perto: { x: c.x, z: c.z + 4.2 } } : {}; return vai(v, p, [POL], Object.assign({ serve: q => vazia(q.m) }, o)) || vai(v, p, [POL], o); // de preferência uma dupla vazia, pra caber o par
}
const sessao = G => ({
  nome: "Ver um filme de " + G.nome, rotulo: v => "Ver “" + filme(v, G.id) + "”, " + G.nome + (conta(v) ? " (R$ " + conta(v) + ")" : ""), ger: "Vendo um filme", ic: G.ic, em: ["caixa", "pipoqueira", POL], nec: { diversao: 60, social: 14 }, pref: 1,
  base: .5, hora: (h, v, p) => p.nosso ? 0 : passando(v) === G ? 1 : 0, some: (v, p) => !LU.estou(v, "cinema") || p.idade === "bebe",
  pode: (v, p) => !p.nosso || p.s.cine ? true : v.nossos().some(q => q !== p && vendo(q) && q.s.sala && v.e.onde.filme !== G.id) ? "Já tem um filme passando" : v.e.din && v.saldo < conta(v) ? "Faltam R$ " + (conta(v) - Math.max(0, v.saldo)) : true,
  passos(v, p, a){
    const c = lugarPra(v, p, a); if (!c) return "As poltronas estão todas ocupadas"; const L = [], T = (v.moveis.find(m => m.t === "telao") || {}).id;
    if (p.nosso){ if (!p.s.cine){ const b = vai(v, p, ["caixa"], { espera: 1 }); if (!b) return null; L.push(b, faz("pe", "pega", 3, null, { soc: 1 }), { k: "ev", ev: "ingresso", g: G.id }); } const q = vai(v, p, ["pipoqueira"], { espera: 1 }); if (q) L.push(q, faz("pe", "pega", 2.5, null, { soc: 1 })); L.push(Object.assign(c, { item: "pipoca" }), { k: "ev", ev: "sentou" }); } else L.push(c);
    G.g.forEach((g, i) => L.push(faz("", g === "aperta2" ? "constrangido" : g === "surpreso" ? "espia" : g || null, 11, { diversao: 9, social: 2.2, fome: g === "come" ? 6 : 0 }, { liga: T, cine: 1, item: p.nosso && i < 5 && !["palmas", "espanto", "constrangido"].includes(g) ? "pipoca" : null }))); L.splice(-1, 0, { k: "ev", ev: "meio" }); L.push({ k: "ev", ev: "fimfilme", g: G.id }); return L;
  }
});
export const ACOES_CI = Object.fromEntries(GENEROS.map(G => ["cine_" + G.id, sessao(G)]));
const EV = new Set(["ingresso", "sentou", "meio", "fimfilme"]); export const meu = ev => EV.has(ev);
export function evento(v, p, s){
  const e = v.e; if (!e.onde) return;
  if (s.ev === "sentou"){ delete p.s.cine; const L = v.nossos().filter(q => q !== p && q.s.sala); p.s.sala = L.length ? 3 : 1; for (const q of L) if (q.s.sala === 1) q.s.sala = 3; return; }
  if (s.ev === "ingresso"){
    const L = plateia(v), x = conta(v); if (x){ if (v.saldo < x){ v.avisa("moeda", "O dinheiro não deu", p); return v.larga(p); } e.din = { g: e.din.g - x }; }
    e.onde = Object.assign({}, e.onde, { filme: s.g }); for (const q of L){ if (q === p || vendo(q)) continue; v.largaTudo(q); q.s.cine = 1; v.poe(q, { a: "cine_" + s.g }); q.s.cmd = e.min; q.folga = 0; } return v.avisa("pipoca", "Hoje tem “" + filme(v, s.g) + "”", p);
  }
  if (!p.nosso) return;
  if (s.ev === "meio"){ // quem está do lado, visto antes de alguém levantar
    const m = v.emUso(p), q = m && v.nossos().find(q => q !== p && q.s.sala && v.emUso(q) === m); if (q && q.id === v.parDe(p.id)) p.s.sala = 2; return;
  }
  const n = p.s.sala, q = n === 2 && v.de.get(v.parDe(p.id)); delete p.s.sala; delete p.s.cine; v.sente(p, DE.get(s.g).fala, 9, 480);
  if (q){ v.sente(p, "Cineminha a dois", 10, 600); if (!q.s.sala) v.sinal(p, q, v.mexe(p, q, 4, s.g === "amor" ? 6 : s.g === "susto" ? 4 : 3)); } else if (n === 3) v.sente(p, "Cinema com a família", 7, 480);
}
