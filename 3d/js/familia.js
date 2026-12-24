// Casinha 3D · a família que mora na casa. Personagens inventados: dá pra trocar nome, cara e roupa sem mexer em mais nada.
// comeca = onde cada um está quando a casa abre pela primeira vez · roupas = o que tem no guarda-roupa (troca só o que está escrito)
export const FAMILIA = [
  { id: "lia", nome: "Lia", idade: "adulto", tracos: ["cozinheiro", "romantico", "organizado"], cama: ["camacasal", 0], comeca: { x: 3.9, z: 1.5, ry: -2.4, nec: { fome: 56, energia: 92, banheiro: 72, higiene: 66, diversao: 62, social: 58 } },
    ap: { idade: "adulto", corpo: "f", pele: "#c08055", cabelo: { t: "ondulado", c: "#3a2228" }, cilios: 1, brinco: "#f2b441", cima: { t: "camiseta", c: "#f0647c", dentro: 1 }, baixo: { t: "saia", c: "#3f62b0" }, sapato: "#fff6ea", sola: "#f2b441" },
    roupas: [{}, { cima: { t: "vestido", c: "#2f8f8a", c2: "#f2b441" }, sapato: "#f2b441", sola: "#fff6ea" }, { cima: { t: "camiseta", c: "#fff2dc", listra: "#ef7f6d" }, baixo: { t: "calca", c: "#4a5f9e" }, sapato: "#ef7f6d", sola: "#fff6ea" }] },
  { id: "bento", nome: "Bento", idade: "adulto", tracos: ["brincalhao", "dorminhoco", "sociavel"], cama: ["camacasal", 1], comeca: { x: 5.2, z: 7.5, ry: -1.2, nec: { fome: 62, energia: 84, banheiro: 44, higiene: 64, diversao: 58, social: 66 } },
    ap: { idade: "adulto", corpo: "m", pele: "#8a5536", cabelo: { t: "cacheado", c: "#1f1620" }, barba: "#2a1b22", oculos: "#2b2440", cima: { t: "moletom", c: "#6a5acd" }, baixo: { t: "calca", c: "#e9d8bd" }, sapato: "#ef7f6d", relogio: "#f2b441" },
    roupas: [{}, { cima: { t: "camiseta", c: "#f2b441", gola: "#fff6ea" }, baixo: { t: "short", c: "#3b4a7a" }, meia: "#fff6ea", sapato: "#2f8f8a" }, { cima: { t: "camiseta", c: "#5fc4b5", listra: "#fff6ea" }, baixo: { t: "calca", c: "#4b3f63" }, sapato: "#f2b441" }] },
  { id: "caca", nome: "Cacá", idade: "crianca", pais: ["lia", "bento"], tracos: ["artista", "comilao", "aventureiro"], cama: ["camasolteiro", 0], comeca: { x: 9.5, z: 6.1, ry: .6, nec: { fome: 54, energia: 94, banheiro: 66, higiene: 70, diversao: 60, social: 64 } },
    ap: { idade: "crianca", corpo: "f", pele: "#a66b44", cabelo: { t: "puffs", c: "#2c1c22", laco: "#5fc4b5" }, cima: { t: "macacao", c: "#ffc233", c2: "#fff6ea", listra: "#5fc4b5" }, sapato: "#ef5f6a" },
    roupas: [{}, { cima: { t: "vestido", c: "#ef7f9d", c2: "#fff6ea" }, meia: "#fff6ea", sapato: "#6a5acd" }, { cima: { t: "camiseta", c: "#8fd0f0", estampa: "#ef5f6a" }, baixo: { t: "short", c: "#6a5acd" }, meia: "#ffc233", sapato: "#fff6ea" }] }
];
export const CASAIS = [["lia", "bento"]];
