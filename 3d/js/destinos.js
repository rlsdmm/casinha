// Casinha 3D · pra onde se viaja nas férias: os três destinos e quem está por lá. Só dados (as regras estão em ferias.js, as plantas em viagens.js, o terreno em solos.js).
// Mesmo formato dos lugares da cidade (lugares.js). viagem = 1: é longe, dorme-se lá, e só se entra comprando a viagem · dia = diária por pessoa · ida = passagem de ônibus por pessoa, ida e volta
export const DESTINOS = [
  { id: "praia", nome: "Praia", em: "Na praia", ao: "pra praia", cor: ["#ffe3a8", "#2f9fb3"], viagem: 1, dia: 55, ida: 25, longe: 24, ic: "sol", sobre: "Chalé pé na areia, mar pra pular onda, água de coco e castelo de areia.", foi: "na praia" },
  { id: "serra", nome: "Serra", em: "Na serra", ao: "pra serra", cor: ["#c98f5c", "#4b6b4f"], viagem: 1, dia: 60, ida: 25, longe: 24, ic: "arvore", sobre: "Chalé de madeira com lareira, fogueira, ofurô quentinho e trilha. No inverno neva bastante.", foi: "na serra" },
  { id: "capital", nome: "Cidade grande", em: "Na cidade grande", ao: "pra cidade grande", cor: ["#dfe4ee", "#8268b8"], viagem: 1, dia: 75, ida: 35, longe: 32, ic: "rua", sobre: "Roda-gigante, show ao ar livre, foto no coração e lembrancinhas.", foi: "na cidade grande" }
];
const DE = new Map(DESTINOS.map(d => [d.id, d]));
export const destinoDe = id => DE.get(id) || null, naViagem = v => v.e.onde && DE.get(v.e.onde.casa) || null;
// quem trabalha lá, no formato da EQUIPE dos lugares
export const POSTOS = {
  praia: [["tonho", 8, 18.5, [["quio", "a0"]]], ["marina", 8.5, 18, [["espr1", 0, "toma"], ["quio", 1]]]],
  serra: [["alba", 7, 20, [["cant1", 0, "rega", "regador"], ["banco1", 0]]], ["otto", 8, 19, [["mira", 0, "espia"], ["trilha", 0]]]],
  capital: [["zuleica", 9, 21.5, [["lemb", "a0"]]], ["rubens", 10, 22.5, [["palco", "a0", "violao", "violao"]]]]
};
const B = "#fff6ea";
export const DE_LONGE = [
  ["tonho", "Seu Tonho", "m", "Vende coco na praia", ["brincalhao"], { pele: "#6e4631", cabelo: { t: "curto", c: "#d8d2dc" }, chapeu: { t: "pescador", c: "#f3e3c3", fita: "#6fae5c" }, cima: { t: "camiseta", c: "#6fae5c", listra: B }, baixo: { t: "short", c: "#8c6a4a" }, sapato: "#8c6a4a" }],
  ["marina", "Marina", "f", "Surfista", ["aventureiro"], { pele: "#a86f48", cabelo: { t: "longo", c: "#c98f5c" }, cima: { t: "regata", c: "#ef7f6d" }, baixo: { t: "short", c: "#34558f" }, sapato: "#a86f48" }],
  ["alba", "Dona Alba", "f", "Cuida dos chalés", ["organizado"], { porte: "cheio", alt: .96, pele: "#f4cfb0", cabelo: { t: "coque", c: "#c9c2d2" }, oculos: "#6e4a3a", cima: { t: "camiseta", c: "#a9524a", manga: "longa", gola: B }, baixo: { t: "saia", c: "#4b6b4f" }, sapato: "#6e4a3a" }],
  ["otto", "Otto", "m", "Guia de trilha", ["aventureiro"], { alt: 1.03, pele: "#e0a67c", cabelo: { t: "curto", c: "#8a4a2a" }, barba: "#8a4a2a", cima: { t: "camiseta", c: "#4b6b4f", manga: "longa" }, baixo: { t: "calca", c: "#8c6a4a" }, sapato: "#6e4a3a" }],
  ["zuleica", "Zuleica", "f", "Vende lembrancinhas", ["fofoqueiro"], { pele: "#7b4e36", cabelo: { t: "black", c: "#231a1c" }, brinco: "#f2b441", cima: { t: "vestido", c: "#ef7f9d", c2: B }, sapato: "#8268b8" }],
  ["rubens", "Rubens", "m", "Músico", ["artista"], { porte: "magro", pele: "#9a6241", cabelo: { t: "cacheado", c: "#1d181d" }, bigode: "#1d181d", cima: { t: "camiseta", c: "#3f4258", manga: "longa", gola: "#f2b441" }, baixo: { t: "calca", c: "#2b2440" }, sapato: "#d9733a" }]
];
