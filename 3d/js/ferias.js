// Casinha 3D · viajar: quanto custa, quem pode ir, quanto tempo dura e o que dá pra fazer lá. Só regra, sem desenho (destinos.js = os lugares, viagens.js = as plantas).
//  · e.fer = { casa, quem, de, ate, dias, dd (diária de todo mundo), lem (comprou lembrancinha) } do dia em que saem até voltarem. Lá dentro vale o mesmo e.onde das visitas
//  · fechou o jogo no meio da viagem: ao abrir, todo mundo aparece em casa por um instante e volta pro mesmo destino (tique)
//  · e.foi = os destinos que a família já conheceu: é o que libera as lembranças no modo Construir
import { reais } from "./precos.js?v=20";
import { destinoDe, naViagem } from "./destinos.js?v=20";

const DIA = 1440, diaDe = min => Math.floor(min / DIA), junta = l => l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " e " + l[l.length - 1];
const TANQUE = 30, PRESENTE = 20, COCO = 9, VOLTA = 24; // VOLTA = minutos de uma volta da roda-gigante
export const DIAS = [2, 3, 5];
let X = null; export const liga = o => { X = o; }; // o que vem da ação e das memórias chega depois, pra não dar volta nos imports
export const viajando = (v, id) => !!v.e.fer && v.e.fer.quem.includes(id);

// ---- antes de ir
const pagam = (v, ids) => ids.filter(id => v.ficha(id).idade !== "bebe").length;
export function conta(v, casa, ids, dias){ const D = destinoDe(casa), n = pagam(v, ids), C = X.carroLivre(v) && X.MODELOS[v.e.carro.m].lug >= n; return { dd: D.dia * n, ida: C ? TANQUE : D.ida * n, carro: C, total: D.dia * n * dias + (C ? TANQUE : D.ida * n) }; }
// "" = pode; senão, o porquê
export function pode(v, casa, vai, dias){
  const e = v.e, H = v.hora(), D = destinoDe(casa); if (!D || !DIAS.includes(dias)) return "Escolha pra onde"; if (e.onde) return e.fer ? "Vocês já estão viajando" : "Voltem pra casa antes"; if (e.fogo) return "Agora não: tem fogo em casa"; if (e.roubo) return "Agora não: tem ladrão em casa"; if (e.fes) return "Tem uma festa marcada aqui em casa"; if (e.saiu && e.saiu.fase === "entra") return "Tem gente saindo de carro";
  const { ids, junto } = vai; if (!ids.length) return "Escolha quem vai"; if (!ids.some(id => v.ficha(id).idade === "adulto")) return "Falta um adulto pra ir junto"; const g = ids.find(id => e.grav && e.grav[id] && e.grav[id].ate < e.min + dias * DIA); if (g) return "O bebê de " + v.nome(g) + " está quase nascendo"; if (e.con && e.con.vai && e.con.ini < e.min + dias * DIA) return "Vocês prometeram ir na festa de " + v.nome(e.con.id);
  const z = ids.find(id => v.de.has(id) && v.de.get(id).dormindo && v.de.get(id).idade !== "bebe"); if (z) return v.nome(z) + " está dormindo" + (junto.includes(z) ? " e não pode ficar sem um adulto" : ""); if (H < 6 || H >= 20) return "O ônibus sai entre as 6h e as 20h"; const c = conta(v, casa, ids, dias).total; return e.din && v.saldo < c ? "Faltam " + reais(c - Math.max(0, v.saldo)) : "";
}
export function parte(v, casa, vai, dias){
  const e = v.e; if (pode(v, casa, vai, dias)) return false; const c = conta(v, casa, vai.ids, dias), hoje = diaDe(e.min); if (e.din) e.din = { g: e.din.g - c.total };
  e.fer = { casa, quem: [...vai.ids], de: Math.round(e.min), ate: (hoje + dias - 1) * DIA + 18 * 60, dias, dd: e.din ? c.dd : 0, lem: 0 }; v.pede = { casa, quem: [...vai.ids] }; return true;
}
export const quantoFalta = v => { const F = v.e.fer, n = F ? diaDe(F.ate) - diaDe(v.e.min) : 0; return !F ? "" : n > 1 ? "Vocês voltam em " + n + " dias, às 18h" : n === 1 ? "Vocês voltam amanhã às 18h" : "Vocês voltam hoje às 18h"; };
// as diárias de amanhã em diante voltam pro bolso
export const devolve = v => { const F = v.e.fer; return F && v.e.din ? Math.max(0, diaDe(F.ate) - diaDe(v.e.min)) * F.dd : 0; };

// ---- chegando, ficando e voltando
export function chega(v){
  const e = v.e, F = e.fer, D = naViagem(v); if (!F || !D || F.viu) return; e.fer = Object.assign({}, F, { viu: 1 }); const novo = !(e.foi || []).includes(D.id); if (novo) e.foi = [...(e.foi || []), D.id];
  for (const p of v.nossos()) v.sente(p, novo ? "Primeira vez " + D.foi : "Férias!", novo ? 12 : 9, F.ate - e.min); v.avisa(D.ic, D.em + "! " + quantoFalta(v), null);
}
// uma vez por minuto, lá e em casa
export function tique(v){
  const e = v.e, F = e.fer; if (!F || v.pede) return; if (!e.onde){ if (e.min >= F.ate || !F.quem.some(id => e.fam.includes(id))) e.fer = null; else if (!e.fogo && v.rua) v.pede = { casa: F.casa, quem: F.quem.filter(id => e.fam.includes(id) && e.p[id] && !e.p[id].fora) }; return; }
  if (!naViagem(v)) return; if (e.min >= F.ate){ v.pede = { casa: null, por: "ferias" }; return; } if (F.ate - e.min < 120 && !F.av){ e.fer = Object.assign({}, F, { av: 1 }); v.avisa("relogio", "Últimas duas horas de viagem: às 18h vocês voltam pra casa", null); }
}
// chamado quando saem de lá, antes de trocar a planta
export function fim(v){
  const e = v.e, F = e.fer; if (!F) return; const g = devolve(v), D = destinoDe(F.casa); e.fer = null; if (g){ e.din = { g: e.din.g + g }; v.avisa("moeda", "Voltaram antes: " + reais(g) + " de diárias devolvidos", null); }
  const fora = diaDe(e.min) - diaDe(F.de); if (fora && e.conta) e.conta = Object.assign({}, e.conta, { L: e.conta.L.map(c => Object.assign({}, c, { de: c.de + fora })) }); // conta não vence enquanto estão longe
  if (e.min - F.de < 300) return; for (const id of F.quem) if (v.ficha(id) && v.ficha(id).idade !== "bebe"){ X.marca(v, id, "ferias", null, null, D.foi); const p = v.de.get(id); if (p) v.sente(p, "Voltei de férias", 7, 900); if (e.p[id]) e.p[id].foiDia = diaDe(e.min); }
  if (F.lem) e.pres = 1; // quem ficou ganha a lembrancinha quando a casa aparecer
}
export function emCasa(v){ const e = v.e; if (!e.pres) return; e.pres = null; const L = v.nossos().filter(p => p.idade !== "bebe"); for (const p of L) v.sente(p, "Lembrancinha da viagem", 5, 500); }

// ---- a roda-gigante gira sempre, no relógio do jogo: os dois aparelhos veem igual. Quem entra fica na gondolazinha que está embaixo na hora e desce uma volta depois
const TAU = Math.PI * 2, N = 8, RAIO = 1.85, EIXO = 2.72; export const fase = v => v.e.min / VOLTA % 1 * TAU;
export function roda(v, p, o){
  let r = p._rg; if (!r || r.m !== o.k + p.s.cmd){ const outros = v.gente.filter(q => q !== p && q._rg && q.vaga && q.vaga.m === o.m).map(q => q._rg), i0 = Math.round(-fase(v) / TAU * N), cabe = [0, 1, -1, 2].map(d => ((i0 + d) % N + N) % N), i = cabe.find(i => outros.filter(q => q.i === i).length === 1) ?? cabe.find(i => !outros.some(q => q.i === i)) ?? cabe[0], q = outros.find(q => q.i === i); r = p._rg = { m: o.k + p.s.cmd, i, l: q ? -q.l : 1, k: 0 }; }
  r.k = p.desliza ? 0 : Math.min(1, r.k + .05); const a = r.i / N * TAU + Math.PI + fase(v), k = r.k; return { x: (Math.sin(a) * RAIO + r.l * .21) * k + o.g.x * (1 - k), y: ((EIXO + Math.cos(a) * RAIO) - .47 - o.h) * k };
}

// ---- o que dá pra fazer por lá. fogueira, ofurô e guarda-sol também dá pra ter em casa
const vai = (v, p, tipos, o) => { const a = v.vagaLivre(p, tipos, o); return a && { k: "ir", m: a.m, v: a.v }; }, nele = (v, p, a, tipos, o) => (a && a.movel && v.serveDe(a.movel, tipos) && vai(v, p, tipos, Object.assign({}, o, { so: a.movel }))) || vai(v, p, tipos, o);
const R$ = (v, x) => v.e.din ? " (" + reais(x) + ")" : "", tem = (v, p, x) => !p.nosso || !v.e.din || v.saldo >= x || "Faltam " + reais(x - Math.max(0, v.saldo)), sol = v => v.dia() ? 1.1 : .02, de = (v, id) => v.gente.some(q => q.id === id && q.s.pl && q.s.pl.k === "posto");
const compra = (nome, ger, ic, em, x, quem, hora, o) => Object.assign({ nome, rotulo: v => nome + R$(v, x), ger, ic, em, hora: () => 0, pode: (v, p) => de(v, quem) ? tem(v, p, x) : hora }, o);
export function acoes(faz){ return {
  pularonda: { base: .13, nome: "Pular onda", ger: "Pulando onda", ic: "pula", em: ["ondas"], nec: { diversao: 46, higiene: 6 }, pref: 1.2, hora: (h, v) => sol(v), pode: (v, p) => p.f.fase !== "idoso" || "Melhor só molhar os pés na boia", passos(v, p, a){ const c = nele(v, p, a, ["ondas"]); return c && [c, faz("", "", 18, { diversao: 46, energia: -6, higiene: 6 }, { soc: 1, respinga: 1 })]; }, sente: ["Pulei sete ondas", 8, 300] },
  boiar: { base: .1, nome: "Boiar no mar", ger: "Boiando", ic: "piscina", em: ["boia"], nec: { diversao: 34, energia: 8 }, pref: 1, hora: (h, v) => sol(v), passos(v, p, a){ const c = nele(v, p, a, ["boia"]); return c && [c, faz("", "", 26, { diversao: 34, energia: 8 }, { soc: 1 })]; }, sente: ["Boiei olhando o céu", 7, 300] },
  castelo: { base: .1, nome: "Fazer um castelo de areia", ger: "Fazendo um castelo de areia", ic: "casinha", em: ["castelo"], nec: { diversao: 40 }, pref: 1.1, hora: (h, v, p) => sol(v) * (p.idade === "crianca" ? 1.5 : .8), passos(v, p, a){ const c = nele(v, p, a, ["castelo"]); return c && [c, faz("", "pega", 10, { diversao: 14, higiene: -4 }, { liga: c.m, soc: 1 }), faz("", "desenha", 12, { diversao: 20, higiene: -4 }, { liga: c.m, soc: 1 }), faz("", "palmas", 3, { diversao: 6 }, { liga: c.m, soc: 1 })]; }, sente: ["Meu castelo tem quatro torres", 7, 300] },
  aguadecoco: compra("Tomar uma água de coco", "Tomando água de coco", "copo", ["quiosque"], COCO, "tonho", "Seu Tonho fica aqui das 8h às 18h30", { nec: { fome: 14, diversao: 16, energia: 6 }, passos(v, p, a){ const c = nele(v, p, a, ["quiosque"], { espera: 1 }); return c && [c, faz("pe", "pega", 2.5, null, { soc: 1 }), { k: "ev", ev: "fer", o: COCO }, faz("pe", "bebe", 14, { fome: 14, diversao: 16, energia: 6, banheiro: -8 }, { item: "coco", soc: 1 })]; }, sente: ["Água de coco geladinha", 6, 240] }),
  marshmallow: { base: .1, nome: "Assar marshmallow na fogueira", ger: "Assando marshmallow", ic: "fogo", em: ["fogueira"], nec: { fome: 14, diversao: 34, social: 10 }, pref: 1.1, hora: h => h >= 17 || h < 1 ? 1.6 : .12, passos(v, p, a){ const c = nele(v, p, a, ["fogueira"]); return c && [c, faz("", "cozinha", 12, { diversao: 12, social: 4 }, { item: "palito", liga: c.m, soc: 1 }), faz("", "come", 7, { fome: 14, diversao: 10, social: 3 }, { item: "palito", liga: c.m, soc: 1 }), faz("", "aquece", 10, { diversao: 12, social: 3 }, { liga: c.m, soc: 1 })]; }, sente: ["Noite de fogueira", 8, 420] },
  ofuro: { base: .09, nome: "Entrar no ofurô", ger: "No ofurô", ic: "banheira", em: ["ofuro"], nec: { higiene: 40, diversao: 26, energia: 10 }, pref: 1, hora: h => h > 9 && h < 23 ? .8 : .05, passos(v, p, a){ const c = nele(v, p, a, ["ofuro"]); return c && [c, faz("", "toma", 26, { higiene: 40, diversao: 26, energia: 10 }, { soc: 1, fumaca: 1 })]; }, sente: ["Água quentinha, ar gelado", 9, 420] },
  mirante: { base: .07, nome: "Olhar pela luneta", ger: "Olhando pela luneta", ic: "lupa", em: ["mirante"], nec: { diversao: 28 }, pref: .9, passos(v, p, a){ const c = nele(v, p, a, ["mirante"]); return c && [c, faz("pe", "espia", 14, { diversao: 24 }, { soc: 1 }), faz("pe", "espanto", 2, { diversao: 4 })]; }, sente: ["Que vista!", 7, 300] },
  trilha: { base: .08, nome: "Fazer a trilha", ger: "Na trilha", ic: "pes", em: ["placatrilha"], nec: { diversao: 38, energia: -10 }, pref: 1, hora: (h, v) => sol(v), pode: (v, p) => p.nec.energia > 25 || "Sem fôlego pra trilha agora", passos(v, p, a){ const c = nele(v, p, a, ["placatrilha"]), L = [[1.2, 12.6], [6.4, 12.8], [10.6, 12.6], [15.2, 12.7], [13.2, 11.4]].map(([x, z]) => v.mapa.perto(x, z, 5, v.regiaoDe(p))).filter(k => k >= 0).map(k => [v.mapa.cx(k % v.mapa.w), v.mapa.cz(k / v.mapa.w | 0)]); return c && L.length > 2 && [c, faz("pe", "le", 3), ...L.flatMap(([x, z], i) => [{ k: "irx", x, z }, faz("pe", ["cheira", "espia", "espanto", "aceno", "espreguica"][i % 5], 3, { diversao: 38 / L.length, energia: -10 / L.length, higiene: -2 })])]; }, sente: ["Achei um esquilo na trilha", 8, 420] },
  rodagigante: { base: .12, nome: "Andar na roda-gigante", ger: "Na roda-gigante", ic: "estrela", em: ["rodagigante"], nec: { diversao: 50 }, pref: 1.2, hora: h => h > 9 && h < 23.5 ? 1 : .02, passos(v, p, a){ const c = nele(v, p, a, ["rodagigante"]); return c && [c, faz("", "aceno", 3, { diversao: 6 }, { soc: 1 }), faz("", "", VOLTA - 3.6, { diversao: 44 }, { soc: 1 })]; }, sente: ["Vi a cidade inteira lá de cima", 9, 420] },
  fotocoracao: { base: .07, nome: "Tirar uma foto no coração", ger: "Fazendo pose", ic: "foto", em: ["coracaofoto"], nec: { diversao: 18, social: 6 }, pref: .9, passos(v, p, a){ const c = nele(v, p, a, ["coracaofoto"]); return c && [c, faz("pe", "arruma", 2), faz("pe", "aceno", 3, { diversao: 8 }, { soc: 1 }), faz("pe", "palmas", 2, { diversao: 10, social: 6 }, { soc: 1 }), { k: "ev", ev: "foto" }]; } },
  show: { base: .1, nome: "Curtir o show", ger: "Curtindo o show", ic: "nota", em: ["palco"], nec: { diversao: 40, social: 12 }, pref: 1.1, hora: h => h > 10 && h < 22 ? 1.2 : 0, pode: v => de(v, "rubens") || "O show é das 10h às 22h30", passos(v, p, a){ const c = nele(v, p, a, ["palco"]); return c && [c, faz("pe", "danca", 14, { diversao: 22, social: 6, energia: -3 }, { soc: 1, musica: c.m }), faz("pe", "palmas", 3, { diversao: 6, social: 2 }, { soc: 1, musica: c.m }), faz("pe", "danca", 8, { diversao: 12, social: 4 }, { soc: 1, musica: c.m })]; }, sente: ["Cantei junto no show", 8, 360] },
  lembrancinha: compra("Comprar uma lembrancinha", "Escolhendo uma lembrancinha", "presente", ["bancaloja"], PRESENTE, "zuleica", "Zuleica fica aqui das 9h às 21h30", { nec: { diversao: 14 }, some: v => !v.e.onde || v.e.onde.casa !== "capital", passos(v, p, a){ const c = nele(v, p, a, ["bancaloja"]); return c && [c, faz("pe", "espia", 5, { diversao: 8 }, { soc: 1 }), faz("pe", "pega", 2, null, { soc: 1 }), { k: "ev", ev: "fer", o: PRESENTE, lem: 1 }, faz("pe", "cheira", 2, { diversao: 6 }, { item: "presente" })]; } })
}; }
const EVS = new Set(["fer", "foto"]); export const meu = ev => EVS.has(ev);
export function evento(v, p, s){
  if (s.ev === "fer"){ if (!p.nosso || !v.e.din) { if (s.lem && v.e.fer) v.e.fer = Object.assign({}, v.e.fer, { lem: 1 }); return; } if (v.saldo < s.o){ v.avisa("moeda", "O dinheiro não deu", p); return v.larga(p); } v.e.din = { g: v.e.din.g - s.o }; if (s.lem && v.e.fer) v.e.fer = Object.assign({}, v.e.fer, { lem: 1 }); return; }
  if (s.ev === "foto"){ const L = v.gente.filter(q => q !== p && q.usa && q.usa.split(":")[0] === (p.usa || "").split(":")[0] && !q.f.lugar), q = L[0]; if (q){ v.sente(p, "Foto linda com " + q.nome, 9, 600); v.sinal(p, q, v.mexe(p, q, 4, v.parDe(p.id) === q.id ? 5 : 0)); } else v.sente(p, "Foto pra guardar", 6, 360); v.pensa(p, "coracao", 2.5); }
}
