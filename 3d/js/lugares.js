// Casinha 3D · os lugares da cidade em que se entra: quando abrem, quem trabalha neles, quem está lá agora e como é passar um tempo ali. Só regra, sem desenho.
//  · ir a um lugar é uma visita como outra qualquer: e.onde.casa = o id do lugar. A planta de cada um está em cidade.js e o que dá pra fazer, em tarefas.js
//  · e.onde.turno = quem veio trabalhar ou estudar: { id: { k, de, ate, h, f: tarefas feitas } }. Indo embora no meio, a pessoa continua no serviço e volta sozinha na hora
//  · a rotina dos vizinhos é conta, não estado: o mesmo dia dá sempre os mesmos passeios (passeios), então os dois jogadores veem a mesma coisa
import { quemSai, turnoDe, horas } from "./empregos.js?v=23";
import * as ES from "./escola.js?v=23";
import { estuda, menor, ehAdulto } from "./fases.js?v=23";
import { P, OX, OZ, NI, Q } from "./planta.js?v=23";
import { CAT } from "./catalogo.js?v=23";
import * as NG from "./negocio.js?v=23";
import * as FR from "./ferias.js?v=23";
import { DESTINOS, DE_LONGE, POSTOS } from "./destinos.js?v=23";
import { hash, girarPara, difAng, paraMundo } from "./base.js?v=23";

const DIA = 1440, CABE = 10, junta = l => l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " e " + l[l.length - 1];
// a cidade, na mesma ordem em que aparece na maquete. cor = [parede, telhado] · h = [abre, fecha] · util = só em dia de semana · em, ao = como se diz
export const LUGARES = [
  { id: "escritorio", nome: "Escritório", em: "No escritório", ao: "ao escritório", cor: ["#e3e9f2", "#34558f"], h: [8.5, 18.5], util: 1, so: 1, ic: "carta", sobre: "Computador, papelada e reunião. Só entra quem trabalha aqui.", trab: ["escritorio", "computador"] },
  { id: "hospital", nome: "Hospital", em: "No hospital", ao: "ao hospital", cor: ["#eef7f5", "#2f8f8a"], h: [7.5, 20], ic: "coracao", sobre: "Dá pra fazer um check-up.", trab: ["hospital"] },
  { id: "padaria", nome: "Padaria", em: "Na padaria", ao: "à padaria", cor: ["#fbd9c4", "#b5609e"], h: [6.5, 19], ic: "bolo", sobre: "Café, pão na chapa e bolo pra levar pra casa.", trab: ["padaria"] },
  { id: "praca", nome: "Praça", em: "Na praça", ao: "à praça", cor: ["#cfe0f2", "#6fae5c"], h: [6, 22.5], ic: "arvore", sobre: "Parquinho, xadrez, piquenique e sorvete. Entrar é de graça.", trab: ["jardim"] },
  { id: "mercado", nome: "Mercadinho", em: "No mercadinho", ao: "ao mercadinho", cor: ["#dfeedd", "#3f8250"], h: [8, 20], ic: "laranja", sobre: "Comida fresca pra semana e flores.", trab: [] },
  { id: "cantina", nome: "Cantina", em: "Na cantina", ao: "à cantina", cor: ["#d99b7a", "#8a2f34"], h: [11, 23], ic: "prato", sobre: "O garçom traz o prato do dia na mesa.", trab: ["restaurante"] },
  { id: "escola", nome: "Escola", em: "Na escola", ao: "à escola", cor: ["#ffe6a3", "#34558f"], h: [7, 17], util: 1, ic: "livro", sobre: "Sala de aula, biblioteca e a sala da diretora.", trab: ["escola"] },
  { id: "estudio", nome: "Ateliê", em: "No ateliê", ao: "ao ateliê", cor: ["#fbe3a8", "#8d74c4"], h: [9, 22.5], ic: "pincel", sobre: "Aula de pintura e de música, e uma sala pra ensaiar.", trab: ["arte", "musica"] },
  { id: "cinema", nome: "Cinema", em: "No cinema", ao: "ao cinema", cor: ["#f7cfc4", "#d9433f"], h: [10, 23.8], ic: "pipoca", sobre: "Pipoca, telão e quatro filmes em cartaz. Quem compra paga pra família toda.", trab: [] },
  NG.LOJA // a loja da família: muda de nome, cor e tamanho (negocio.js)
];
const DE = new Map([...LUGARES, ...DESTINOS].map(l => [l.id, l])), DO_TRABALHO = {}; for (const l of LUGARES) for (const c of l.trab) DO_TRABALHO[c] = l.id; DO_TRABALHO.loja = "loja";
export const lugarDe = id => DE.get(id) || null, eh = id => DE.has(id);
export const aqui = v => v.e.onde && DE.get(v.e.onde.casa) || null, estou = (v, id) => !!v.e.onde && v.e.onde.casa === id;
const diaDe = min => Math.floor(min / DIA), util = min => diaDe(min) % 7 < 5;
export const aberto = (v, l) => { if (l.viagem) return true; if (l.id === "loja") return NG.aberta(v); const H = v.hora(); return !(l.util && !util(v.e.min)) && H >= l.h[0] && H < l.h[1]; };
export const horario = l => l.viagem ? "" : (l.sab ? "De segunda a sábado, das " : l.util ? "De segunda a sexta, das " : "Das ") + horas(l.h[0]) + " às " + horas(l.h[1]);

// ---- quem trabalha nos lugares. Não moram na rua: só existem lá dentro
const B = "#fff6ea", gente = (id, nome, corpo, prof, tracos, ap, o) => Object.assign({ id, nome, lugar: 1, idade: "adulto", tracos, prof, ap: Object.assign({ idade: o && o.idade || "adulto", corpo }, corpo === "f" ? { cilios: 1 } : {}, ap) }, o);
const blusa = (c, o) => Object.assign({ t: "camiseta", c }, o), calca = c => ({ t: "calca", c }), saia = c => ({ t: "saia", c });
export const PESSOAL = [
  // fregueses: gente da cidade que só aparece na loja da família
  gente("anselmo", "Seu Anselmo", "m", "Relojoeiro", ["organizado"], { pele: "#e0a67c", cabelo: { t: "curto", c: "#d8d2dc" }, oculos: "#6e4a3a", cima: blusa("#8fb7d9", { manga: "longa", gola: B }), baixo: calca("#6e4a3a"), sapato: "#3b3450" }),
  gente("lurdes", "Lurdes", "f", "Motorista de ônibus", ["sociavel"], { porte: "cheio", pele: "#7b4e36", cabelo: { t: "black", c: "#231a1c" }, brinco: "#f2b441", cima: blusa("#ef7f6d"), baixo: calca("#34558f"), sapato: B }),
  gente("kenji", "Kenji", "m", "Fotógrafo", ["artista"], { pele: "#f0c8a2", cabelo: { t: "franja", c: "#1d181d" }, cima: blusa("#3f4258", { gola: "#f2b441" }), baixo: calca("#8c6a4a"), sapato: "#d9733a" }),
  gente("celeste", "Celeste", "f", "Florista aposentada", ["romantico"], { alt: .96, pele: "#f4cfb0", cabelo: { t: "chanel", c: "#c9c2d2" }, cima: { t: "vestido", c: "#8d74c4", c2: B }, sapato: "#8c6a78" }),
  gente("tulio", "Túlio", "m", "Entregador", ["aventureiro"], { porte: "magro", pele: "#9a6241", cabelo: { t: "cacheado", c: "#2a1b1a" }, cima: blusa("#6fae5c", { listra: B }), baixo: { t: "short", c: "#4a5270" }, meia: B, sapato: "#ef7f6d" }),
  gente("ivone", "Ivone", "f", "Costureira", ["fofoqueiro"], { pele: "#c68c60", cabelo: { t: "coque", c: "#5b3b2e", laco: "#f2b441" }, oculos: "#8a2f34", cima: blusa("#f59bb0", { manga: "longa" }), baixo: saia("#4a5270"), sapato: "#6e4a3a" }),
  gente("noemi", "Noêmi", "f", "Atendente do mercadinho", ["sociavel"], { pele: "#c68c60", cabelo: { t: "rabo", c: "#3a2420", laco: "#6fae5c" }, cima: blusa("#6fae5c", { gola: B }), baixo: calca("#4a5270"), sapato: B }),
  gente("dito", "Seu Dito", "m", "Padeiro", ["cozinheiro"], { porte: "cheio", pele: "#7b4e36", cabelo: { t: "curto", c: "#bdb6c2" }, bigode: "#bdb6c2", cima: blusa(B), baixo: calca("#c9c2d6"), sapato: "#6e4a3a" }),
  gente("jana", "Jana", "f", "Atendente da padaria", ["brincalhao"], { pele: "#f0c8a2", cabelo: { t: "coque", c: "#b9592f", laco: "#ef7f9d" }, cima: blusa("#f59bb0", { gola: B }), baixo: saia("#8d5a3c"), sapato: "#8c6a78" }),
  gente("pina", "Dona Pina", "f", "Cozinheira da cantina", ["cozinheiro"], { porte: "cheio", alt: .96, pele: "#f4cfb0", cabelo: { t: "coque", c: "#8f8794" }, oculos: "#8a2f34", cima: blusa(B, { manga: "longa" }), baixo: saia("#8a2f34"), sapato: "#3b3450" }),
  gente("beto", "Beto", "m", "Garçom", ["organizado"], { alt: 1.03, pele: "#9a6241", cabelo: { t: "curto", c: "#1d181d" }, cima: blusa(B, { manga: "longa", gola: "#3b3450" }), baixo: calca("#2b2440"), sapato: "#2b2440" }),
  gente("zeca", "Seu Zeca", "m", "Sorveteiro", ["brincalhao"], { pele: "#6e4631", cabelo: { t: "curto", c: "#e4ded8" }, chapeu: { t: "pescador", c: "#fffaf2", fita: "#ef7f9d" }, cima: blusa("#7ccac6", { listra: B }), baixo: calca("#8c6a4a"), sapato: B }),
  gente("helena", "Helena", "f", "Diretora da escola", ["organizado"], { pele: "#e0a67c", cabelo: { t: "chanel", c: "#5b3b2e" }, oculos: "#34558f", brinco: "#f2b441", cima: blusa("#34558f", { manga: "longa", gola: B }), baixo: saia("#3b3450"), sapato: "#2b2440" }),
  gente("iara", "Iara", "f", "Professora", ["sociavel"], { pele: "#c98a5e", cabelo: { t: "longo", c: "#1d181d" }, cima: { t: "vestido", c: "#f2b441", c2: B }, sapato: "#d9733a" }),
  gente("soraia", "Doutora Soraia", "f", "Médica", ["organizado"], { pele: "#8a5a3c", cabelo: { t: "coque", c: "#231a1c" }, oculos: "#2f8f8a", cima: blusa(B, { manga: "longa" }), baixo: calca("#7ccac6"), sapato: B }),
  gente("davi", "Davi", "m", "Enfermeiro", ["sociavel"], { pele: "#efc49c", cabelo: { t: "cacheado", c: "#4a3428" }, cima: blusa("#7ccac6"), baixo: calca("#7ccac6"), sapato: B }),
  gente("gil", "Gil", "m", "Recepcionista", ["fofoqueiro"], { porte: "magro", pele: "#d99c72", cabelo: { t: "franja", c: "#6e4a3a" }, cima: blusa("#5a8fd6", { gola: B }), baixo: calca("#4a5270"), sapato: "#6e4a3a" }),
  gente("marta", "Marta", "f", "Analista", ["nerd"], { pele: "#f4cfb0", cabelo: { t: "chanel", c: "#c98f5c" }, oculos: "#8d74c4", cima: blusa("#cbb9ea", { manga: "longa" }), baixo: calca("#3b3450"), sapato: "#8d74c4" }),
  gente("ravi", "Ravi", "m", "Artista do ateliê", ["artista"], { pele: "#9a6241", cabelo: { t: "longo", c: "#2a1b1a" }, barba: "#2a1b1a", cima: blusa("#ef8a3a"), baixo: calca("#6e4a3a"), sapato: "#3f4258" }),
  gente("nando", "Nando", "m", "Bilheteiro do cinema", ["brincalhao"], { alt: 1.02, pele: "#c98a5e", cabelo: { t: "cacheado", c: "#1d181d" }, oculos: "#d9433f", cima: blusa("#d9433f", { manga: "longa", gola: "#f2b441" }), baixo: calca("#2b2440"), sapato: "#2b2440" }),
  gente("rute", "Rute", "f", "Pipoqueira", ["sociavel"], { porte: "cheio", pele: "#8a5a3c", cabelo: { t: "coque", c: "#231a1c", laco: "#d9433f" }, brinco: "#f2b441", cima: blusa("#f2b441", { listra: B }), baixo: saia("#4a3f6b"), sapato: "#3b3450" }),
  gente("duda", "Duda", "f", "Aluna", ["brincalhao"], { pele: "#e8b48c", cabelo: { t: "trancas", c: "#8a4a2a", laco: "#5a8fd6" }, cima: blusa(B, { listra: "#5a8fd6" }), baixo: { t: "short", c: "#34558f" }, meia: B, sapato: "#ef7f6d" }, { idade: "crianca" }),
  gente("nico", "Nico", "m", "Aluno", ["comilao"], { pele: "#7b4e36", cabelo: { t: "curto", c: "#231a1c" }, cima: blusa(B, { gola: "#34558f" }), baixo: { t: "short", c: "#34558f" }, meia: B, sapato: "#6fae5c" }, { idade: "crianca" }),
  gente("taina", "Tainá", "f", "Aluna", ["nerd"], { pele: "#c68c60", cabelo: { t: "longo", c: "#1d181d" }, oculos: "#ef7f6d", cima: blusa(B, { gola: "#34558f" }), baixo: saia("#34558f"), meia: B, sapato: "#8d74c4" }, { idade: "crianca" })
, ...DE_LONGE.map(x => gente(...x))];
const FREGUESES = ["anselmo", "lurdes", "kenji", "celeste", "tulio", "ivone"], BRUTO = new Map(PESSOAL.map(f => [f.id, f]));

// o que cada um faz: [quem, de que horas, até que horas, onde fica]. Lugar = [móvel, "a" + número (atrás do balcão) ou número da vaga, gesto, o que segura]
const AULA = i => [[(i < 4 ? "carta" : "cart") + i % 4, 0, "desenha", "lapis"], [(i < 4 ? "carta" : "cart") + i % 4, 0, "le", "livro"]];
const EQUIPE = {
  mercado: [["hideo", 8, 18, [["caixa1", "a0"], ["fruta1", 0, "pega"], ["gond3", 0, "pega"]]], ["noemi", 8, 20, [["caixa1", "a1"], ["gond1", 1, "pega"], ["fruta2", 1, "pega"]]]],
  padaria: [["jana", 6.5, 19, [["caixa1", "a0"], ["vitrine2", "a0", "pega"]]], ["dito", 6.5, 15, [["forno1", 0, "cozinha"], ["ilha1", 2, "corta", "faca"], ["vitrine1", "a0", "pega"]]]],
  cantina: [["beto", 11, 23, [["caixa1", "a0"], ["ilha1", 1, "pega"]]], ["pina", 11, 23, [["fogao1", 0, "cozinha", "colher"], ["ilha1", 2, "corta", "faca"], ["fogao2", 0, "cozinha", "colher"]]]],
  praca: [["zeca", 9, 19.5, [["sorv", "a0"]]]],
  escola: [["iara", 7, 12.5, [["lousa1", 0, "pinta", "lapis"], ["lousa1", 1], ["prof", 0, "le", "livro"]]], ["teo", 7.6, 12, AULA(0)], ["caio", 7.6, 12, AULA(1)], ["duda", 7.4, 12.2, AULA(2)], ["helena", 7, 17, [["dirmesa", 0, "desenha", "lapis"], ["arq1", 0, "pega"]]], ["nico", 7.4, 12.2, AULA(3)], ["taina", 7.4, 12.2, AULA(4)]],
  hospital: [["davi", 7.5, 20, [["caixa1", "a0"], ["maca2", 0, "espia"]]], ["soraia", 7.5, 18, [["maca1", 0, "espia"], ["doc", 0, "desenha", "lapis"], ["rem1", 0, "pega"]]]],
  escritorio: [["gil", 8.5, 18.5, [["caixa1", "a0"], ["cop1", 0, "pega"]]], ["marta", 8.5, 18, [["cad3", 0, "digita"], ["arq1", 0, "pega"]]]],
  estudio: [["ravi", 9, 22.5, [["caixa1", "a0"], ["cav1", 0, "pinta", "pincel"]]], ["marcos", 13.5, 18, [["piano", 0, "piano"], ["som1", 0]]]],
  cinema: [["nando", 10, 23.8, [["caixa1", "a0"]]], ["rute", 10, 23.8, [["pipoca1", "a0", "pega"]]]],
  ...POSTOS
};
const vale = (R, id) => { if (BRUTO.has(id)) return true; const f = R.v.ficha(id); return !!f && R.moradores().includes(id) && (id === "teo" || id === "caio" ? estuda(f) : f.fase !== "idoso"); };
// quem só aparece pra fazer compras na loja da família, além dos vizinhos e de quem está de folga dos outros lugares
const DE_FOLGA = { dito: 15, jana: 0, pina: 0, beto: 0, helena: 17, iara: 12.6, soraia: 0, davi: 0, marta: 0, gil: 0, noemi: 0 }, passeia = v => { const H = v.hora(), fds = !util(v.e.min); return [...FREGUESES, ...Object.keys(DE_FOLGA).filter(id => fds && ["helena", "iara", "marta", "gil"].includes(id) || DE_FOLGA[id] && H > DE_FOLGA[id])]; };
// quem devia estar trabalhando aqui agora. O mercadinho tem um só de cada vez no caixa: quando Hideo está, Noêmi repõe as prateleiras
export function equipe(R, l){ if (l.id === "loja") return NG.postos(R.v); const H = R.v.hora(), u = util(R.v.e.min); return (EQUIPE[l.id] || []).filter(([id, a, b]) => H >= a && H < b && vale(R, id) && (BRUTO.has(id) || u) && (l.id !== "escola" || u)); }

// ---- a rotina de quem mora na rua: um ou dois passeios por dia, do jeito de cada um
export function passeios(R, id, d = diaDe(R.v.e.min)){
  const m = R._pas || (R._pas = new Map()), k = id + d; if (m.has(k)) return m.get(k); if (m.size > 80) m.clear();
  const f = R.v.ficha(id), L = []; if (!f || f.idade === "bebe") return L; const t = R.turno(f, d), folga = !t, tem = x => f.tracos.includes(x), q = n => hash(R.r.sem + id + d + ":" + n) % 1000 / 1000, poe = (h, dura, l) => { const D = DE.get(l); if (D.util && d % 7 > 4) return; if (h < D.h[0] || h + dura > D.h[1] || (t && h < t[1] + .4 && h + dura > t[0] - .4) || L.some(x => h < x[1] + 1 && h + dura > x[0] - 1)) return; L.push([h, h + dura, l]); };
  if (menor(f) && f.idade !== "jovem"){ if (q(1) < .55) poe(folga ? 10 + q(2) * 5 : 14.6 + q(2) * 1.6, 1.4, "praca"); return m.set(k, L), L; }
  if (f.idade === "jovem"){ if (q(1) < .45) poe(15 + q(2) * 2, 1.4, q(3) < .6 ? "praca" : "padaria"); return m.set(k, L), L; }
  if (q(1) < (tem("caseiro") ? .15 : .34)) poe(f.fase === "idoso" ? 8 + q(2) : folga ? 8.6 + q(2) * 1.4 : Math.max(6.6, t[0] - 1.5), .7, "padaria"); if (q(4) < (tem("cozinheiro") ? .5 : .3)) poe(folga ? 10 + q(5) * 6 : Math.min(18.6, Math.max(9, t[1] + .7)), .9, "mercado");
  if (L.length < 2 && q(6) < (tem("aventureiro") || f.fase === "idoso" ? .5 : tem("caseiro") ? .12 : .28)) poe(f.fase === "idoso" ? 15.5 + q(7) : folga ? 15 + q(7) * 3 : Math.max(17, (t && t[1] || 0) + .8), 1.3, tem("artista") && q(8) < .6 ? "estudio" : "praca"); if (L.length < 2 && q(9) < (d % 7 > 3 ? .34 : .14) * (tem("comilao") || tem("romantico") ? 1.6 : 1)) poe(18.9 + q(10) * .5, 1.5, "cantina"); return m.set(k, L), L;
}
const passeio = (R, id) => { const H = R.v.hora(), x = passeios(R, id).find(([a, b]) => H >= a && H < b); return x ? x[2] : null; };
// criança não fica sozinha: se os adultos da casa saíram, ela vai junto com quem foi passear
export function destino(R, id){
  const f = R.v.ficha(id); if (!f || !menor(f)) return passeio(R, id); const H = R.v.hora(), t = R.turno(f), casa = Object.keys(R.r.mora).find(c => R.r.mora[c].includes(id)); if (t && H >= t[0] && H < t[1]) return null;
  const A = casa ? R.r.mora[casa].filter(q => R.v.ficha(q) && ehAdulto(R.v.ficha(q))) : [], trab = q => { const t = R.turno(R.v.ficha(q)); return t && H >= t[0] && H < t[1]; }, com = A.length && A.every(q => trab(q) || passeio(R, q)) && A.map(q => !trab(q) && passeio(R, q)).find(x => x); return com || passeio(R, id);
}
// onde anda quem não está em casa: "No mercadinho", "Na escola"... ou nada
export function ondeAnda(R, id){
  const v = R.v, f = v.ficha(id), l = destino(R, id); if (l) return DE.get(l).em; const t = R.turno(f), H = v.hora(); if (!t || H < t[0] || H >= t[1]) return ""; if (estuda(f)) return "Na escola"; if (NG.func(v, id)) return "Na loja de vocês"; for (const k in EQUIPE) if (EQUIPE[k].some(e => e[0] === id && vale(R, id))) return DE.get(k).em; return "No trabalho";
}
export const lugarDoTrabalho = (v, id) => { const T = v.e.trab && v.e.trab[id]; return estuda(v.ficha(id)) ? "escola" : T ? DO_TRABALHO[T.c] || null : null; };

// ---- antes de ir
const cria = f => !ehAdulto(f);
// dá pra acompanhar o turno de agora? "" = dá; senão, o porquê
export function podeTurno(v, id){
  const s = v.e.p[id], f = v.ficha(id), H = v.hora(), l = lugarDoTrabalho(v, id); if (!s || !l) return "Não tem trabalho"; if (v.e.onde) return "Voltem pra casa antes"; if (v.e.fogo) return "Agora não: tem fogo em casa"; if (!s.fora && !cria(f)){ const K = v.e.fam.filter(q => v.ficha(q).idade === "crianca" && !v.e.p[q].fora); if (K.length && !v.e.fam.some(q => q !== id && ehAdulto(v.ficha(q)) && !v.e.p[q].fora)) return "Não ficaria ninguém com " + junta(K.map(q => v.nome(q))); } if (s.fora) return s.fora.k !== "trab" && s.fora.k !== "escola" ? f.nome + " não está no trabalho" : s.fora.espera || s.fora.ate - v.e.min < 25 ? "Já está quase na hora de voltar" : "";
  const t = turnoDe(v, id), cr = estuda(f); if (!t || s.foiDia === diaDe(v.e.min)) return cr ? "Hoje não tem mais aula" : "Hoje não tem mais trabalho"; if (H < t[0] - 1.1) return (cr ? "A aula começa às " : "O trabalho começa às ") + horas(t[0]); if (H > t[1] - 1) return "Já está quase no fim"; const p = v.de.get(id); return p && p.dormindo ? f.nome + " está dormindo" : "";
}
export function podeIr(R, casa, quem, vai, turno){
  const v = R.v, l = DE.get(casa); if (turno) return podeTurno(v, turno); if (estou(v, casa)) return "Vocês já estão aí"; if (l.viagem) return "Precisa comprar a viagem"; if (v.e.fer) return "Vocês estão viajando"; if (v.e.fogo) return "Agora não: tem fogo em casa"; if (v.e.roubo) return "Agora não: tem ladrão em casa"; if (l.so) return "Só entra quem trabalha aqui"; if (l.id === "loja" && !NG.temLoja(v)) return "Está vazio"; if (!aberto(v, l)) return l.util && !util(v.e.min) || l.sab && diaDe(v.e.min) % 7 > 5 ? "Hoje não abre" : v.hora() < l.h[0] ? "Abre às " + horas(l.h[0]) : "Já fechou. Abre às " + horas(l.h[0]); if (v.hora() > l.h[1] - .5) return "Está quase fechando";
  const { ids, junto } = vai; if (!ids.length) return "Escolha quem vai"; const tr = ids.find(id => quemSai(v, 60, id)); if (tr) return "Daqui a pouco " + v.nome(tr) + (estuda(v.ficha(tr)) ? " vai pra escola" : " sai pro trabalho"); const z = ids.find(id => v.de.has(id) && v.de.get(id).dormindo && v.de.get(id).idade !== "bebe"); return z ? v.nome(z) + " está dormindo" + (junto.includes(z) ? " e não pode ficar sem um adulto" : "") : "";
}
// começa o turno: chamado na saída, antes de trocar a planta
export function bate(v, on, id){
  const e = v.e, s = e.p[id], d = diaDe(e.min), t = turnoDe(v, id, d), cr = estuda(v.ficha(id)), p = v.de.get(id); on.turno = Object.assign({}, on.turno, { [id]: s.fora ? { k: s.fora.k, de: s.fora.de, ate: s.fora.ate, h: s.fora.h, viu: Math.round(e.min), f: s.fora.f || 0, jog: s.fora.jog || 0 } : { k: cr ? "escola" : "trab", de: Math.round(e.min), ate: d * DIA + t[1] * 60, h: p ? Math.round(v.humor(p)) : 55, viu: Math.round(e.min), f: 0, jog: 0 } });
  if (!s.fora){ s.foiDia = d; if (cr) ES.foi(v, id); else if (e.trab[id]) e.trab[id].foi = d; if (!cr){ s.fora = { k: "trab", ate: on.turno[id].ate }; v.creche(on.turno[id].ate); } } s.fora = null; delete s.pl;
}
// vai embora do lugar: quem estava trabalhando continua lá, e a rotina de sempre traz a pessoa de volta na hora certa
export function larga(e, on){ const T = on.turno; if (!T) return; for (const id in T){ const s = e.p[id], t = T[id]; if (!s) continue; s.fora = { k: t.k, de: t.de, ate: t.ate, h: t.h, f: t.f, jog: t.jog + Math.round(e.min - t.viu) }; s.vaga = null; s.fila = []; } }
// quanto do turno foi bem aproveitado, de 0 a 1. Só conta pra quem foi junto
export const capricho = fo => fo && fo.f ? Math.min(1, fo.f / Math.max(2, (fo.ate - fo.de) / 60 * .9)) : 0;

// ---- lá dentro
const onde = (v, [m, q]) => { const M = v.mv.get(m); if (!M) return null; if (typeof q === "string"){ const a = (CAT[M.t].atras || [])[+q.slice(1)]; if (!a) return null; const [x, z] = paraMundo(M, a.x, a.z); return { x, z, ry: M.ry + a.ry }; } return v.posto(m, q); };
const dura = v => 18 + v.sorte() * 26;
function poeEquipe(R, L, ja){
  const v = R.v, e = v.e; for (const [id, , , P2] of L){
    if (v.de.has(id) || e.fam.includes(id) || v.gente.length >= CABE) continue; const lado = hash(id) % 2 ? 1 : -1; if (!ja){ R.chega([id], lado, () => ({ k: "posto", i: 0, t: dura(v) })); continue; }
    const i = v.gente.length % P2.length, o = onde(v, P2[i]) || onde(v, P2[0]); if (!o) continue; e.p[id] = R.corpo(id, o.x, o.z, o.ry); e.p[id].pl = { k: "posto", i, t: dura(v) }; const p = v.poeGente(id); if (o.dentro && !v.ocupada(o, p)){ p.vaga = o; p.pose = o.pose; p.y = o.y; } p.mudou = 1;
  }
}
const lista = (v, id) => { const l = aqui(v), q = l && (l.id === "loja" ? NG.postos(v) : EQUIPE[l.id]).find(x => x[0] === id); return q ? q[3] : null; };
// quem trabalha: vai de um lugar pro outro, para pra atender e, na cantina, leva os pratos
export function vive(R, p, h){
  const v = R.v, e = v.e, pl = p.s.pl, L = lista(v, p.id); if (!L){ if (p.vaga) return v.levanta(p, p.x, p.z + 1); return R.despede(p, false); }
  const q = v.gente.find(q => q.par && q.par.a === q && q.par.b === p && q.par.fase === "chega"); if (q && Math.hypot(p.x - q.x, p.z - q.z) < 9 && (pl.esp = (pl.esp || 0) + h) < 45){ p.cam = null; p.olha = q.id; p.gesto = null; if (!p.vaga) v.vira(p, Math.atan2(q.x - p.x, q.z - p.z), h); return; } p.olha = null; pl.esp = 0;
  if (p.id === "beto" && serve(R, p, h)) return; p.item = null; pl.t -= h; if (v.gente.some(g => g !== p && g.usa && g.usa.startsWith("caixa") && !(g.s.pl && g.s.pl.k === "posto")) && L[0][0].startsWith("caixa") && pl.i){ pl.i = 0; pl.t = dura(v); p.cam = null; }
  if (pl.t <= 0){ pl.t = dura(v); pl.i = (pl.i + 1) % L.length; p.cam = null; } const c = L[pl.i], o = onde(v, c); if (!o){ pl.t = 0; return; } if (o.k && !(p.vaga && p.vaga.k === o.k) && v.ocupada(o, p)){ p.gesto = null; if (p.vaga && L.length < 2) return; pl.t = Math.min(pl.t, 2); if (p.vaga) v.levanta(p, o.x, o.z); return; }
  if (p.vaga){ if (p.vaga.k === o.k){ p.pose = p.vaga.pose; p.gesto = c[2] || null; p.item = c[3] || null; return; } return v.levanta(p, o.x, o.z); }
  p.pose = "pe"; const a = o.dentro ? o.de.find(d => v.mapa.livre(d[0], d[1])) || [o.x, o.z] : [o.x, o.z]; if (Math.hypot(p.x - a[0], p.z - a[1]) > .16){ p.gesto = null; if (!R.segue(p, a[0], a[1], h)) return; if (Math.hypot(p.x - a[0], p.z - a[1]) > .5){ pl.t = 0; return; } } if (o.dentro){ v.entra(p, o, a); return; }
  p.ry = girarPara(p.ry, o.ry, 9, h); if (Math.abs(difAng(p.ry, o.ry)) < .3){ p.gesto = c[2] || null; p.item = c[3] || null; }
}
// o garçom: pega o prato na cozinha e leva pra quem pediu primeiro
function serve(R, p, h){
  const v = R.v, on = v.e.onde, pl = p.s.pl, L = (on.ped || []).filter(id => { const q = v.de.get(id); return q && q.faz && q.faz.ate === "prato"; }); if (!L.length){ pl.leva = 0; return false; } const q = v.de.get(L[0]);
  if (!pl.leva){ const o = onde(v, ["ilha1", 1]); if (!o || Math.hypot(p.x - o.x, p.z - o.z) > .2){ p.gesto = null; if (o && !R.segue(p, o.x, o.z, h)) return true; } p.ry = girarPara(p.ry, o ? o.ry : p.ry, 9, h); p.gesto = "pega"; if ((pl.q = (pl.q || 0) + h) > 2.6){ pl.q = 0; pl.leva = 1; p.cam = null; p.gesto = null; } return true; }
  p.item = "prato"; p.gesto = null; if (Math.hypot(p.x - q.x, p.z - q.z) > 1.05){ if (!p.cam || pl.pra !== q.id){ pl.pra = q.id; p.cam = null; let r = null, md = 1e9; for (let i = 0; i < 16; i++){ const a = i * Math.PI / 8, x = q.x + Math.sin(a) * .8, z = q.z + Math.cos(a) * .8; if (!v.mapa.livre(x, z) || v.mapa.regiao(x, z) !== v.bom()) continue; const d = Math.hypot(x - p.x, z - p.z); if (d < md){ md = d; r = [x, z]; } } pl.ate = r; } if (!pl.ate || R.segue(p, pl.ate[0], pl.ate[1], h) && Math.hypot(p.x - q.x, p.z - q.z) > 1.3) entrega(v, q, on); return true; }
  p.cam = null; p.ry = girarPara(p.ry, Math.atan2(q.x - p.x, q.z - p.z), 9, h); p.gesto = "pega"; if ((pl.q = (pl.q || 0) + h) > 1.4){ pl.q = 0; pl.leva = 0; p.item = null; entrega(v, q, on); } return true;
}
const entrega = (v, q, on) => { if (q.faz) q.faz.pronto = 1; on.ped = (on.ped || []).filter(id => id !== q.id); };
export const chegouPrato = (v, p, s) => !!s.pronto || s.t > 32;

const vagas = v => CABE - v.gente.length;
const quer = (R, l) => l.viagem ? [] : l.id === "loja" ? Object.keys(R.v.e.onde.vem || {}).filter(id => R.v.e.onde.vem[id] > R.v.e.min && R.v.ficha(id) && !R.v.e.fam.includes(id)) : R.moradores().filter(id => !(EQUIPE[l.id] || []).some(x => x[0] === id) && (destino(R, id) === l.id || (R.v.e.onde.vem || {})[id] > R.v.e.min));
// lugar aberto nunca fica vazio: se a rotina não trouxe ninguém, um ou dois vizinhos resolveram passar aqui
function chama(R, l){ const v = R.v, on = v.e.onde; if (l.viagem) return; if (l.id === "loja") return NG.fregues(R, passeia(v)); if (l.so || l.id === "escola") return; const L = quer(R, l), falta = 2 - L.length; if (falta <= 0) return; const C = R.moradores().filter(id => !L.includes(id) && !v.de.has(id) && R.agenda(id) === "casa" && v.ficha(id).idade === "adulto" && !(EQUIPE[l.id] || []).some(x => x[0] === id)).sort((a, b) => hash(a + diaDe(v.e.min) + l.id) - hash(b + diaDe(v.e.min) + l.id)).slice(0, falta); if (!C.length) return; on.vem = Object.assign({}, on.vem); for (const id of C) on.vem[id] = Math.round(v.e.min + 60 + v.sorte() * 70); }
function solto(R){ // um canto livre: dentro, se tem salão; na praça, em qualquer lugar do terreno
  const v = R.v, bom = v.bom(), C = P.comodos.filter(c => c.tipo !== "banheiro"); for (let n = 0; n < 80; n++){ let x, z; if (C.length){ const c = C[Math.floor(v.sorte() * C.length)], k = c.cel[Math.floor(v.sorte() * c.cel.length)]; x = OX + (k % NI + .5) * Q; z = OZ + ((k / NI | 0) + .5) * Q; } else { x = -2 + v.sorte() * 17; z = -1 + v.sorte() * 11; } if (v.limpo(x, z, .25) && v.mapa.regiao(x, z) === bom && v.gente.every(q => Math.hypot(q.x - x, q.z - z) > .8)) return [x, z]; } return null;
}
// acabaram de entrar: quem trabalha já está no lugar, e quem veio passear também
export function pousa(R){
  const v = R.v, e = v.e, l = aqui(v); poeEquipe(R, equipe(R, l), true); chama(R, l); if (l.id === "loja" && v.sorte() < .6){ e.onde.prox = 0; chama(R, l); } for (const id of quer(R, l)){ if (v.de.has(id) || vagas(v) < 1) continue; const c = solto(R); if (!c) break; e.p[id] = R.corpo(id, c[0], c[1], v.sorte() * 6.28); const p = v.poeGente(id); p.mora = true; p.folga = v.sorte() * 3; p.mudou = 1; } v.arrumaCamas(); if (l.viagem) return FR.chega(v);
  const T = e.onde.turno, n = T && Object.keys(T).map(id => v.nome(id)); if (T) v.avisa("relogio", junta(n) + (Object.values(T)[0].k === "escola" ? " chegou pra aula. Toque nas carteiras, na lousa e nos livros pra escolher o que fazer" : " começou o turno. Quem capricha nas tarefas ganha mais"), null); else for (const q of v.nossos()) v.sente(q, l.id === "praca" ? "Passeio na praça" : l.id === "loja" ? "Olha só a nossa loja" : "Dia de sair", 5, 240);
}
// uma vez por minuto do jogo
export function tique(R){
  const v = R.v, e = v.e, r = R.r, on = e.onde, l = aqui(v), H = v.hora(), E = equipe(R, l); if (v.pede) return;
  for (const p of v.gente) if (p.f.lugar) for (const n in p.nec) p.nec[n] = Math.max(48, p.nec[n]); for (const p of [...v.gente]) if (p.s.pl && p.s.pl.k === "posto" && !p.par && !p.desliza && !E.some(x => x[0] === p.id)){ if (p.vaga) v.levanta(p, p.x, p.z + 1); else R.despede(p); } poeEquipe(R, E, false); if (l.viagem) return FR.tique(v);
  const L = quer(R, l); for (const id of L) if (!v.de.has(id) && vagas(v) > 0){ delete r.saiu[id]; R.chega([id], hash(id) % 2 ? 1 : -1, () => { const c = R.entrada(0) || [6.5, 10.7, Math.PI]; return { k: "vem", x: c[0], z: c[1], ry: c[2], por: "casa" }; }); }
  for (const p of [...v.gente]) if (p.mora && !p.nosso && !p.s.pl && !L.includes(p.id) && !p.par && !p.tranca && !p.desliza){ p.mora = false; p.s.pl = { k: "visita", g: ++r.veio, n: 0 }; R.despede(p); } if (e.min % 30 < 1 || l.id === "loja") chama(R, l);
  if (on.ate != null){ if (e.min >= on.ate) v.pede = { casa: null, por: on.por }; return; } const T = on.turno, fim = T && Object.keys(T).filter(id => e.min >= T[id].ate), sai = on.quem.find(id => !(T && T[id]) && quemSai(v, 40, id));
  const m = fim && fim.length ? "turno" : !aberto(v, l) && !(T && Object.values(T).some(t => t.ate > e.min)) || H > l.h[1] - .2 && !T ? "fechou" : sai && !T ? "trabalho" : ""; if (!m) return; on.por = m; on.ate = Math.round(e.min + (m === "turno" ? 5 : 14));
  v.avisa(m === "turno" ? "estrela" : m === "fechou" ? "lua" : "relogio", m === "turno" ? (T[fim[0]].k === "escola" ? "Bateu o sinal: a aula de " : "Acabou o turno de ") + v.nome(fim[0]) : m === "fechou" ? l.nome + " está fechando" + ": daqui a pouco vocês voltam" : "Está quase na hora de " + v.nome(sai) + (estuda(v.ficha(sai)) ? " ir pra escola" : " ir trabalhar") + ": daqui a pouco vocês voltam", null);
}
export const cargoAqui = (v, id) => { const T = v.e.onde && v.e.onde.turno && v.e.onde.turno[id]; return T ? T.k === "escola" ? "aula" : (v.e.trab[id] || {}).c || null : NG.dentro(v) && v.e.fam.includes(id) && !menor(v.ficha(id)) ? "loja" : null; };
