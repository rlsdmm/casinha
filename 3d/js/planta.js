// Casinha 3D · a planta: terreno, cômodos, paredes, portas, janelas e onde cada móvel fica. Só dados, em metros.
// ry é o giro do móvel: 0 olha pro sul (rua), PI/2 pro leste, PI pro norte, -PI/2 pro oeste.
const N = Math.PI, L = Math.PI / 2, S = 0, O = -Math.PI / 2;
export const PE_DIREITO = 2.5, ESPESSURA = .16;
export const LOTE = { x0: -3.6, z0: -2.4, x1: 16.4, z1: 13.4 };
export const CHAO_FORA = -.07; // o quintal fica um degrauzinho abaixo

export const COMODOS = [
  { id: "cozinha", nome: "Cozinha", r: [0, 0, 5.5, 4], piso: ["#f3e3cb", "azulejo"], parede: "#ffe9c9", barra: ["#5fb8ad", "pastilha", 1.0] },
  { id: "sala", nome: "Sala", r: [0, 4, 8, 9], piso: ["#d59a62", "tabua"], parede: "#ffd9bf", barra: null },
  { id: "corredor", nome: "Corredor", r: [5.5, 3, 8, 4], piso: ["#d59a62", "tabua"], parede: "#ffd9bf", barra: null },
  { id: "banheiro", nome: "Banheiro", r: [5.5, 0, 8, 3], piso: ["#bfe3e4", "pastilha"], parede: "#e6f5f1", barra: ["#7ccac6", "pastilha", 1.25] },
  { id: "quarto", nome: "Quarto do casal", r: [8, 0, 13, 4.5], piso: ["#c08455", "tabua"], parede: ["#c9b6e6", "flor"], barra: null },
  { id: "quartinho", nome: "Quarto da criança", r: [8, 4.5, 13, 9], piso: ["#e2b27a", "tabua"], parede: ["#8cc7ec", "estrela"], barra: null }
];
export const comodoEm = (x, z) => COMODOS.find(c => x >= c.r[0] && x < c.r[2] && z >= c.r[1] && z < c.r[3]) || null;

// cada trecho abaixa sozinho. em = começo do vão, medido na coordenada do mundo (x nas deitadas, z nas em pé)
export const PAREDES = [
  { de: [0, 0], ate: [13, 0], vaos: [{ t: "janela", em: 2.62, l: 1.45, y0: 1.12, y1: 2.05 }, { t: "janela", em: 6.35, l: .8, y0: 1.45, y1: 2.05 }] },
  { de: [0, 9], ate: [13, 9], vaos: [{ t: "janela", em: 1.1, l: 1.3 }, { t: "porta", em: 6.0, l: 1.0, frente: true }, { t: "janela", em: 9.5, l: 1.7 }] },
  { de: [0, 0], ate: [0, 9], vaos: [{ t: "janela", em: 2.0, l: 1.4 }, { t: "janela", em: 6.7, l: 1.5 }] },
  { de: [13, 0], ate: [13, 9], vaos: [{ t: "janela", em: 2.2, l: 1.4 }, { t: "janela", em: 6.3, l: 1.4 }] },
  { de: [5.5, 0], ate: [5.5, 3], vaos: [] },
  { de: [5.5, 3], ate: [8, 3], vaos: [{ t: "porta", em: 5.95, l: .86 }] },
  { de: [8, 0], ate: [8, 4.5], vaos: [{ t: "porta", em: 3.32, l: .86 }] },
  { de: [8, 4.5], ate: [8, 9], vaos: [{ t: "porta", em: 4.85, l: .86 }] },
  { de: [8, 4.5], ate: [13, 4.5], vaos: [] }
];

export const PORTAO = { z: 11.6, x0: 5.8, x1: 7.2 }; // a cerca da frente e o vão do caminho
export const CERCAS = [[LOTE.x0 + .3, PORTAO.z - .05, PORTAO.x0, PORTAO.z + .05], [PORTAO.x1, PORTAO.z - .05, LOTE.x1 - .3, PORTAO.z + .05]];

export const MOVEIS = [
  // cozinha
  { id: "geladeira", t: "geladeira", x: .5, z: .47, ry: S },
  { id: "balcao1", t: "balcao", x: 1.27, z: .4, ry: S, o: { em: "torradeira" } },
  { id: "fogao", t: "fogao", x: 1.97, z: .42, ry: S },
  { id: "balcao2", t: "balcao", x: 2.67, z: .4, ry: S, o: { em: "tabua" } },
  { id: "pia", t: "pia", x: 3.42, z: .4, ry: S },
  { id: "balcao3", t: "balcao", x: 4.17, z: .4, ry: S, o: { em: "frutas" } },
  { id: "lixeira", t: "lixeira", x: 4.8, z: .35, ry: S },
  { id: "mesa", t: "mesa", x: 2.65, z: 2.72, ry: S },
  { id: "cadeira1", t: "cadeira", x: 2.2, z: 2.08, ry: S },
  { id: "cadeira2", t: "cadeira", x: 3.1, z: 2.08, ry: S },
  { id: "cadeira3", t: "cadeira", x: 2.2, z: 3.36, ry: N },
  { id: "cadeira4", t: "cadeira", x: 3.1, z: 3.36, ry: N },
  { id: "vaso1", t: "planta", x: .42, z: 3.75, ry: S, o: { tipo: "costela" } },
  // sala
  { id: "tapete1", t: "tapete", x: 3.35, z: 6.95, ry: S, o: { w: 3.3, d: 2.2, c: ["#f7e3c6", "#ef7f6d", "#2f8f8a"] } },
  { id: "sofa", t: "sofa", x: 3.35, z: 5.5, ry: S },
  { id: "poltrona", t: "poltrona", x: 1.1, z: 6.75, ry: L - .25 },
  { id: "mesinha", t: "mesinha", x: 3.35, z: 6.85, ry: S },
  { id: "tv", t: "tv", x: 3.35, z: 8.64, ry: N },
  { id: "estante", t: "estante", x: .3, z: 4.95, ry: L },
  { id: "abajur1", t: "abajurpe", x: 1.85, z: 5.2, ry: S },
  { id: "som", t: "som", x: 7.66, z: 7.15, ry: O },
  { id: "vaso2", t: "planta", x: 7.55, z: 8.5, ry: S, o: { tipo: "ficus" } },
  { id: "vaso3", t: "planta", x: .45, z: 8.5, ry: S, o: { tipo: "espada" } },
  { id: "capacho", t: "capacho", x: 6.5, z: 9.5, ry: S },
  // banheiro
  { id: "vasosanitario", t: "privada", x: 6.42, z: .5, ry: S },
  { id: "piabanheiro", t: "piabanheiro", x: 5.85, z: 1.75, ry: L },
  { id: "chuveiro", t: "chuveiro", x: 7.4, z: .6, ry: S },
  { id: "tapete2", t: "tapete", x: 7.35, z: 1.6, ry: S, o: { w: .9, d: .55, c: ["#fff6ea", "#f59bb0", "#fff6ea"], felpudo: true } },
  { id: "cesto", t: "cesto", x: 7.68, z: 2.6, ry: S },
  // quarto do casal
  { id: "tapete3", t: "tapete", x: 10.5, z: 2.25, ry: S, o: { w: 2.8, d: 1.7, c: ["#fdeedd", "#8d74c4", "#f2b441"] } },
  { id: "camacasal", t: "camacasal", x: 10.5, z: 1.22, ry: S },
  { id: "criado1", t: "criado", x: 9.3, z: .36, ry: S, o: { abajur: true } },
  { id: "criado2", t: "criado", x: 11.7, z: .36, ry: S, o: { abajur: true } },
  { id: "comoda", t: "comoda", x: 10.25, z: 4.17, ry: N },
  { id: "guardaroupa", t: "guardaroupa", x: 8.4, z: 1.5, ry: L },
  { id: "mesapc", t: "mesapc", x: 12.15, z: 4.08, ry: N },
  { id: "cadeirapc", t: "cadeirapc", x: 12.15, z: 3.42, ry: S },
  { id: "vaso4", t: "planta", x: 12.6, z: 1.75, ry: S, o: { tipo: "costela" } },
  // quarto da criança
  { id: "tapete4", t: "tapete", x: 10.3, z: 7.0, ry: S, o: { redondo: 1.2, c: ["#ffe08a", "#ff9d7a", "#fff3dc"] } },
  { id: "camasolteiro", t: "camasolteiro", x: 11.88, z: 5.12, ry: O },
  { id: "criado3", t: "criado", x: 12.66, z: 5.95, ry: O, o: { lua: true } },
  { id: "brinquedos", t: "brinquedos", x: 10.3, z: 7.0, ry: S },
  { id: "bau", t: "bau", x: 8.42, z: 7.9, ry: L },
  { id: "estantinha", t: "estantinha", x: 10.35, z: 8.7, ry: N },
  { id: "cavalete", t: "cavalete", x: 12.4, z: 8.3, ry: -2.3 },
  // quintal
  { id: "arvore1", t: "arvore", x: -2.1, z: 10.9, ry: S, o: { s: 1.15 } },
  { id: "arvore2", t: "arvore", x: 15.0, z: .1, ry: 1, o: { s: .95, flor: true } },
  { id: "arvore3", t: "arvore", x: -2.3, z: -.8, ry: 2, o: { s: .85 } },
  { id: "balanco", t: "balanco", x: -2.0, z: 5.6, ry: L },
  { id: "horta", t: "horta", x: 14.9, z: 6.6, ry: L },
  { id: "banco", t: "banco", x: 10.35, z: 9.62, ry: S },
  { id: "correio", t: "correio", x: 7.75, z: 12.05, ry: S },
  { id: "canteiro1", t: "canteiro", x: 1.75, z: 9.42, ry: S, o: { w: 2.1 } },
  { id: "canteiro2", t: "canteiro", x: 13.42, z: 4.6, ry: L, o: { w: 2.0 } },
  { id: "arbusto1", t: "arbusto", x: 4.6, z: 9.55, ry: S },
  { id: "arbusto2", t: "arbusto", x: 13.7, z: 9.3, ry: 1 },
  { id: "arbusto3", t: "arbusto", x: -.65, z: -.5, ry: 2 },
  { id: "arbusto4", t: "arbusto", x: 13.7, z: -.55, ry: 3 }
];

// luz de cada cômodo (acende quando escurece e tem alguém acordado ali) e os abajures
export const LAMPADAS = [
  { id: "l-cozinha", x: 2.7, z: 1.7, raio: 4.2, cor: "#ffcf8f", f: .8, comodo: "cozinha" },
  { id: "l-sala", x: 4.9, z: 6.9, raio: 4.8, cor: "#ffc684", f: .62, comodo: "sala" },
  { id: "l-abajur1", x: 1.85, z: 5.25, raio: 3.4, cor: "#ffb765", f: .85, movel: "abajur1", y: 1.5, comodo: "sala" },
  { id: "l-corredor", x: 6.8, z: 3.55, raio: 2.6, cor: "#ffcf8f", f: .55, comodo: "corredor" },
  { id: "l-banheiro", x: 6.7, z: 1.5, raio: 3, cor: "#ffe9c8", f: .85, comodo: "banheiro" },
  { id: "l-quarto", x: 10.5, z: 2.9, raio: 4, cor: "#ffc684", f: .5, comodo: "quarto" },
  { id: "l-criado1", x: 9.3, z: .55, raio: 2.5, cor: "#ffb765", f: .8, movel: "criado1", y: .86, comodo: "quarto" },
  { id: "l-criado2", x: 11.7, z: .55, raio: 2.5, cor: "#ffb765", f: .8, movel: "criado2", y: .86, comodo: "quarto" },
  { id: "l-quartinho", x: 10.4, z: 6.8, raio: 4, cor: "#ffd28f", f: .66, comodo: "quartinho" },
  { id: "l-lua", x: 12.5, z: 5.95, raio: 2.2, cor: "#ffd98a", f: .5, movel: "criado3", y: .84, comodo: "quartinho", sempre: true },
  { id: "l-porta", x: 6.5, z: 9.75, raio: 3.2, cor: "#ffc684", f: .75, fora: true, y: 2.1 },
  { id: "l-poste", x: 5.35, z: 11.35, raio: 3.4, cor: "#ffd9a0", f: .7, fora: true, y: 2.0 },
  { id: "l-tv", x: 3.35, z: 7.75, raio: 2.8, cor: "#7fb4ff", f: .55, movel: "tv", tv: true }
];
