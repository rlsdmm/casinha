// Casinha 3D · tudo que uma pessoa pode fazer. Só dados e receitas de passos, sem desenho: quem executa é o vida.js.
// em = tipos de móvel onde a opção aparece · quem = "adulto" ou "crianca" (vazio = todos) · nec = quanto rende (é o que a vontade própria olha)
// passos: ir (até a vaga de um móvel), faz (pose por tantos minutos do jogo), ev (acontece algo na casa)
import { suave } from "./base.js?v=1";

export const NEC = [
  { id: "fome", nome: "Fome", cor: "#ef9f27", hora: -6.4, peso: 1.3 }, { id: "energia", nome: "Energia", cor: "#4a90e2", hora: -5.2, peso: 1.25 }, { id: "banheiro", nome: "Banheiro", cor: "#9b7be0", hora: -9.5, peso: 1.5 },
  { id: "higiene", nome: "Higiene", cor: "#5fb9e6", hora: -4.6, peso: .95 }, { id: "diversao", nome: "Diversão", cor: "#e2588a", hora: -7.6, peso: 1 }, { id: "social", nome: "Social", cor: "#3fb98f", hora: -5.4, peso: 1 }
];
// jeitos de ser: os mesmos nomes do jogo de vocês. queda = quanto a necessidade cai; pref = o que faz mais por conta própria
export const TRACOS = {
  romantico: { nome: "Romântico(a)", pref: { beijar: 1.7, abracar: 1.6, dancarjunto: 1.7 } }, preguicoso: { nome: "Preguiçoso(a)", queda: { energia: 1.1 }, pref: { cochilar: 1.7, tv: 1.5, sentar: 1.6, dancar: .6, cozinhar: .7 } },
  cozinheiro: { nome: "Cozinheiro(a) de mão cheia", pref: { cozinhar: 1.9 } }, organizado: { nome: "Organizado(a)", queda: { higiene: .9 }, pref: { regar: 1.8, regarhorta: 1.7, arrumar: 1.4 } }, bagunceiro: { nome: "Bagunceiro(a)", queda: { higiene: 1.2 } },
  brincalhao: { nome: "Brincalhão(ona)", queda: { diversao: 1.1 }, pref: { jogar: 1.8, piada: 1.9, brincar: 1.5 } }, caseiro: { nome: "Caseiro(a)", queda: { diversao: .85 }, pref: { tv: 1.5, ler: 1.3 } }, aventureiro: { nome: "Aventureiro(a)", queda: { diversao: 1.15 }, pref: { dancar: 1.5, balancar: 1.7, laranja: 1.6 } },
  artista: { nome: "Artista", pref: { pintar: 2.2 } }, nerd: { nome: "Nerd", queda: { social: .9 }, pref: { ler: 1.8, videos: 1.6, jogar: 1.4 } }, dorminhoco: { nome: "Dorminhoco(a)", queda: { energia: 1.2 }, pref: { cochilar: 1.8, dormir: 1.3 } }, comilao: { nome: "Comilão(ona)", queda: { fome: 1.25 }, pref: { lanche: 1.5, laranja: 1.6 } },
  sociavel: { nome: "Sociável", queda: { social: 1.2 }, pref: { conversar: 1.9, elogiar: 1.5 } }, timido: { nome: "Tímido(a)", queda: { social: .75 }, pref: { conversar: .5, ler: 1.3 } }, jardineiro: { nome: "Jardineiro(a)", pref: { regarhorta: 2.4, regar: 2, cheirar: 1.6 } }
};

const faz = (pose, gesto, min, nec, o) => Object.assign({ k: "faz", pose, gesto, min, nec }, o), ir = (m, v = 0) => ({ k: "ir", m, v });
const naVaga = (v, p, tipos, o) => { const a = v.vagaLivre(p, tipos, o); return a && ir(a.m, a.v); };
const noite = (h, a, b) => a < b ? h >= a && h < b : h >= a || h < b;
const lavaPrato = v => v.vagaLivre(null, ["pia"]) ? [ir("pia"), faz("pe", "lava", 3, null, { som: "agua" })] : [];

export const ACOES = {
  // ---- comida
  lanche: { nome: "Fazer um lanche", ic: "sanduba", em: ["geladeira"], nec: { fome: 48 }, passos(v, p){ const c = naVaga(v, p, ["cadeira", "sofa", "poltrona", "banco"]); return c && [ir("geladeira"), faz("pe", "pega", 2.5), ...(p.idade === "adulto" && v.vagaLivre(p, ["balcao2"]) ? [ir("balcao2"), faz("pe", "corta", 4, null, { item: "faca" })] : []), Object.assign(c, { item: "sanduba" }), faz("", "come", 15, { fome: 48, diversao: 3 }, { item: "sanduba", soc: 1 }), ...lavaPrato(v)]; } },
  cozinhar: { nome: "Cozinhar pra família", ic: "panela", em: ["fogao", "geladeira"], quem: "adulto", nec: { fome: 62, diversao: 8, social: 10 }, hora: (h, v) => v.e.comida ? 0 : noite(h, 11, 13.2) || noite(h, 17.4, 20.3) ? 2.1 : noite(h, 6.5, 9) ? 1.1 : .25, pode: (v, p) => v.e.comida ? "Já tem comida na mesa" : v.vagaLivre(p, ["fogao"]) ? true : "O fogão está ocupado",
    passos: v => [ir("geladeira"), faz("pe", "pega", 3), ir("balcao2"), faz("pe", "corta", 7, null, { item: "faca" }), ir("fogao"), faz("pe", "cozinha", 16, { diversao: 6 }, { item: "colher", som: "panela", fumaca: 1 }), { k: "ev", ev: "comida" }], depois: "comer" },
  comer: { nome: "Comer com a família", ic: "prato", em: ["mesa", "cadeira"], nec: { fome: 66, social: 12 }, pref: 1.7, some: v => !v.e.comida, passos(v, p){ const c = v.e.comida && naVaga(v, p, ["cadeira"]); return c && [c, { k: "ev", ev: "serve" }, faz("", "come", 20, { fome: 66, diversao: 6 }, { item: "prato+garfo", soc: 1 }), ...lavaPrato(v)]; } },
  suco: { base: .05, nome: "Tomar um suco", ic: "copo", em: ["geladeira"], nec: { fome: 9, diversao: 4 }, pref: .5, passos: () => [ir("geladeira"), faz("pe", "pega", 2), faz("pe", "bebe", 5, { fome: 9, diversao: 4, banheiro: -7 }, { item: "copo" })] },
  laranja: { base: .04, nome: "Pegar uma laranja no pé", ic: "laranja", em: ["arvore"], so: ["arvore1"], nec: { fome: 14, diversao: 6 }, pref: .6, passos: () => [{ k: "irx", x: -1.35, z: 10.55, olha: [-2.1, 10.9] }, faz("pe", "pega", 3), faz("pe", "come", 6, { fome: 14, diversao: 6 })] },
  // ---- corpo
  xixi: { nome: "Usar o banheiro", ic: "papel", em: ["privada"], nec: { banheiro: 100 }, pref: 1.35, passos: () => [ir("vasosanitario"), faz("", "", 5, { banheiro: 100 }, { fecha: 1, priv: 1 }), ir("piabanheiro"), faz("pe", "lava", 1.6, { higiene: 5 }, { som: "agua" })] },
  banho: { nome: "Tomar banho", ic: "chuveiro", em: ["chuveiro"], nec: { higiene: 95, diversao: 4 }, hora: h => noite(h, 6.5, 9.5) || noite(h, 18, 22) ? 1.25 : .8, passos: () => [ir("chuveiro"), faz("pe", "banho", 15, { higiene: 95, diversao: 4 }, { fecha: 1, priv: 1, banho: 1 })], sente: ["Banho quentinho", 8, 180] },
  dentes: { base: .05, nome: "Escovar os dentes", ic: "escova", em: ["piabanheiro"], nec: { higiene: 14 }, pref: .8, hora: h => noite(h, 6.5, 9) || noite(h, 20, 23) ? 1.4 : .4, passos: () => [ir("piabanheiro"), faz("pe", "escova", 4, { higiene: 14 }, { item: "escova" }), faz("pe", "lava", 1)] },
  arrumar: { base: .05, nome: "Se arrumar no espelho", ic: "espelho", em: ["comoda"], nec: { diversao: 9, higiene: 6 }, pref: .55, passos: () => [ir("comoda"), faz("pe", "arruma", 7, { diversao: 9, higiene: 6 })], sente: ["Me achando", 6, 150] },
  roupa: { base: .03, nome: "Trocar de roupa", ic: "camiseta", em: ["guardaroupa"], nec: { diversao: 5 }, pref: .2, passos: () => [ir("guardaroupa"), faz("pe", "pega", 2.5), { k: "ev", ev: "roupa" }, faz("pe", "arruma", 2.5, { diversao: 5 })] },
  dormir: { nome: "Dormir", ic: "lua", em: ["camacasal", "camasolteiro"], nec: { energia: 100 }, hora: (h, v, p) => p.idade === "crianca" ? noite(h, 20.3, 6.5) ? 2.6 : .12 : noite(h, 22.3, 6.3) ? 2.4 : .1, pode: (v, p) => p.nec.energia < 92 || "Sem sono nenhum",
    passos(v, p, a){ let [m, k] = p.cama; if (a && a.movel && a.movel !== m) m = a.movel, k = 0; if (!v.vagaServe(p, m, k)){ const o = v.vagaLivre(p, [m]); if (!o) return null; k = o.v; } return [Object.assign(ir(m, k), { sono: 1 }), faz("", "dorme", 540, { energia: 96, diversao: 4 }, { priv: 1, sono: 1, ate: "descansado" }), faz("pe", "espreguica", 2.4)]; } },
  cochilar: { nome: "Tirar um cochilo", ic: "zzz", em: ["sofa", "poltrona", "camacasal", "camasolteiro"], nec: { energia: 26 }, pref: .8, hora: (h, v, p) => (p.nec.energia < 46 ? 1 : .22) * (noite(h, 13, 17) ? 1.2 : .7), pode: (v, p) => p.nec.energia < 88 || "Sem sono agora", passos(v, p, a){ const c = naVaga(v, p, a && a.movel ? [a.movel] : ["sofa", "poltrona"]); return c && [c, faz("", c.m.startsWith("cama") ? "dorme" : "cochila", 50, { energia: 26 }, { sono: 1, priv: 1 }), faz("pe", "espreguica", 2)]; } },
  // ---- diversão
  tv: { base: .1, nome: "Ver televisão", ic: "tv", em: ["tv", "sofa", "poltrona"], nec: { diversao: 40, energia: 3 }, passos(v, p, a){ const c = naVaga(v, p, a && a.movel && a.movel !== "tv" ? [a.movel] : ["sofa", "poltrona"]) || naVaga(v, p, ["sofa", "poltrona"]); return c && [c, faz("", "tv", 45, { diversao: 40, energia: 3 }, { soc: 1, tv: 1, item: "controle" })]; } },
  ler: { base: .09, nome: "Ler um livro", ic: "livro", em: ["estante", "estantinha"], nec: { diversao: 30, energia: 3 }, pref: .9, passos(v, p){ const c = naVaga(v, p, ["poltrona", "sofa", "banco", "cadeira"]); const de = p.idade === "crianca" && v.vagaLivre(p, ["estantinha"]) ? "estantinha" : "estante"; return c && [ir(de), faz("pe", "pega", 2), Object.assign(c, { item: "livro" }), faz("", "le", 40, { diversao: 30, energia: 3 }, { item: "livro", soc: 1 })]; } },
  jogar: { base: .08, nome: "Jogar no computador", ic: "controle", em: ["mesapc", "cadeirapc"], nec: { diversao: 48 }, passos: () => [ir("cadeirapc"), faz("", "digita", 45, { diversao: 48, energia: -3 })] },
  videos: { base: .05, nome: "Ver vídeos engraçados", ic: "play", em: ["mesapc", "cadeirapc"], nec: { diversao: 30 }, pref: .8, passos: () => [ir("cadeirapc"), faz("", "tv", 25, { diversao: 30 })] },
  brincar: { base: .12, nome: "Brincar", ic: "blocos", em: ["brinquedos", "bau"], quem: "crianca", nec: { diversao: 52 }, pref: 1.15, passos(v, p){ const c = naVaga(v, p, ["brinquedos"]); return c && [c, faz("", "brinca", 40, { diversao: 52 }, { soc: 1 })]; } },
  pintar: { base: .08, nome: "Pintar um quadro", ic: "pincel", em: ["cavalete"], nec: { diversao: 38 }, pref: .9, passos: () => [ir("cavalete"), faz("pe", "pinta", 35, { diversao: 38 }, { item: "pincel" })], sente: ["Orgulho da pintura", 7, 240] },
  dancar: { base: .08, nome: "Dançar", ic: "nota", em: ["som"], nec: { diversao: 34, social: 6 }, pref: .9, passos: (v, p) => [ir("som"), faz("pe", "pega", 1), { k: "irx", ...v.pista(p) }, faz("pe", "danca", 18, { diversao: 34, energia: -5, higiene: -4 }, { musica: 1, soc: 1 })] },
  ouvir: { base: .06, nome: "Ouvir um disco", ic: "disco", em: ["som"], nec: { diversao: 20 }, pref: .5, passos: () => [ir("som"), faz("pe", "ouvemusica", 16, { diversao: 20 }, { musica: 1 })] },
  balancar: { base: .09, nome: "Balançar", ic: "balanco", em: ["balanco"], nec: { diversao: 40 }, hora: (h, v) => v.dia() ? 1.1 : .12, passos: () => [ir("balanco"), faz("", "", 20, { diversao: 40 }, { balanca: 1 })] },
  sentar: { base: .05, ger: "Descansando", nome: "Sentar um pouco", ic: "sofa", em: ["sofa", "poltrona", "cadeira", "banco"], nec: { energia: 5, diversao: 5 }, pref: .5, passos(v, p, a){ const c = naVaga(v, p, a && a.movel ? [a.movel] : ["banco", "sofa"]); return c && [c, faz("", "", 20, { energia: 5, diversao: 5 }, { soc: 1 })]; } },
  // ---- casa e quintal
  regar: { base: .07, nome: "Regar", ic: "regador", em: ["planta", "canteiro"], nec: { diversao: 9 }, pref: .5, passos(v, p, a){ const c = naVaga(v, p, a && a.movel ? [a.movel] : ["canteiro", "planta"]); return c && [Object.assign(c, { item: "regador" }), faz("pe", "rega", 5, { diversao: 9 }, { item: "regador", agua: 1 })]; } },
  regarhorta: { base: .07, nome: "Cuidar da horta", ic: "broto", em: ["horta"], nec: { diversao: 20 }, pref: .7, hora: (h, v) => v.dia() ? 1.1 : .05, passos(v, p){ const c = naVaga(v, p, ["horta"]); return c && [Object.assign(c, { item: "regador" }), faz("pe", "rega", 7, { diversao: 9 }, { item: "regador", agua: 1 }), faz("pe", "baixo", 8, { diversao: 11, higiene: -4 })]; } },
  cheirar: { base: .05, nome: "Cheirar as flores", ic: "flor", em: ["canteiro"], nec: { diversao: 8 }, pref: .5, hora: (h, v) => v.dia() ? 1 : .1, passos(v, p, a){ const c = naVaga(v, p, a && a.movel ? [a.movel] : ["canteiro"]); return c && [c, faz("pe", "cheira", 4, { diversao: 8 })]; } },
  correio: { base: .05, nome: "Ver se chegou carta", ic: "carta", em: ["correio"], nec: { diversao: 4 }, pref: .15, hora: (h, v) => v.dia() ? 1 : 0, passos: () => [ir("correio"), faz("pe", "pega", 2.5), { k: "ev", ev: "carta" }] },
  // ---- sozinho
  celular: { base: .05, nome: "Mexer no celular", ic: "celular", em: ["eu"], quem: "adulto", nec: { diversao: 12, social: 6 }, pref: .5, passos: () => [faz("pe", "celular", 9, { diversao: 12, social: 6 }, { item: "celular" })] },
  espreguicar: { nome: "Se espreguiçar", ic: "sol", em: ["eu"], nec: { energia: 2 }, pref: .2, passos: () => [faz("pe", "espreguica", 2.4, { energia: 2 })] },
  pensar: { base: .02, nome: "Pensar na vida", ic: "nuvem", em: ["eu"], nec: { diversao: 3 }, pref: .3, passos: () => [faz("pe", "pensa", 5, { diversao: 3 })] },
  apagar: { nome: "Dormindo no chão", ic: "zzz", em: [], fora: 1, nec: {}, passos: () => [faz("deita", "dorme", 100, { energia: 24 }, { sono: 1, priv: 1, h: .02 })], sente: ["Dormi no chão duro", -9, 300] },
  vergonha: { nome: "Que vergonha", ic: "papel", em: [], fora: 1, nec: {}, passos: () => [faz("pe", "triste", 6)], sente: ["Que vergonha", -10, 240] },
  pular: { nome: "Comemorar", ic: "estrela", em: ["eu"], nec: { diversao: 5 }, pref: .15, passos: () => [faz("pe", "viva", 2.4, { diversao: 5 })] }
};

// ---- entre duas pessoas. perto = distância; min = duração; am/ro = quanto muda a amizade e o amor
export const JUNTOS = {
  conversar: { base: .1, nome: "Conversar", ic: "balao", nec: { social: 30, diversao: 6 }, am: 4, min: 14, perto: .85, sentado: 1 },
  piada: { base: .07, nome: "Contar uma piada", ic: "riso", nec: { social: 18, diversao: 16 }, am: 5, min: 6, perto: .85, sentado: 1, pref: .8 },
  elogiar: { base: .05, nome: "Elogiar", ic: "estrela", nec: { social: 16 }, am: 6, min: 5, perto: .8, sentado: 1, pref: .7 },
  abracar: { base: .07, nome: "Abraçar", ic: "abraco", nec: { social: 24 }, am: 6, ro: 2, min: 4, perto: .36, pref: .75, minAm: 25 },
  beijar: { base: .07, nome: "Beijar", ic: "beijo", nec: { social: 22, diversao: 8 }, am: 3, ro: 6, min: 3.6, perto: .37, casal: 1, pref: .75, minAm: 20 },
  dancarjunto: { base: .05, nome: "Dançar juntinho", ic: "nota", nec: { social: 26, diversao: 24 }, am: 5, ro: 7, min: 13, perto: .4, casal: 1, pref: .5, minAm: 30, musica: 1 },
  cafune: { base: .06, nome: "Fazer carinho", ic: "mao", nec: { social: 24 }, am: 6, min: 5, perto: .56, de: "adulto", para: "crianca", pref: .9 },
  brincarjunto: { base: .06, nome: "Brincar junto", ic: "blocos", nec: { social: 24, diversao: 26 }, am: 6, min: 0, crianca: 1, pref: .8, perto: .9 },
  desculpa: { nome: "Pedir desculpa", ic: "coracao", nec: { social: 10 }, am: 12, min: 6, perto: .8, sentado: 1, some: (v, p, q) => !v.magoa(p, q) },
  reclamar: { nome: "Reclamar", ic: "raio", nec: { social: 6 }, am: -9, ro: -4, min: 7, perto: .85, sentado: 1, pref: 0 }
};
