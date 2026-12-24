// Casinha 3D · o que cada móvel é: nome, tamanho no chão, altura e as vagas (onde a pessoa para, senta ou deita). Sem desenho.
// Medidas no chão do próprio móvel: x pro lado, z pra frente. ry da vaga soma com o giro do móvel (PI = olhando pro móvel).
const N = Math.PI, L = Math.PI / 2;
const frente = (z, x = 0) => ({ x, z, ry: N });

export const CAT = {
  geladeira: { nome: "Geladeira", tam: [.76, .7], h: 1.8, vagas: [frente(.72)] },
  balcao: { nome: "Balcão", tam: [.7, .64], h: .95, vagas: [frente(.66)] },
  fogao: { nome: "Fogão", tam: [.7, .64], h: .95, vagas: [frente(.68)] },
  pia: { nome: "Pia", tam: [.85, .64], h: .95, vagas: [frente(.66)] },
  lixeira: { nome: "Lixeira", tam: [.34, .34], h: .55, vagas: [] },
  mesa: { nome: "Mesa de jantar", tam: [1.6, .9], h: .76, vagas: [] },
  cadeira: { nome: "Cadeira", tam: [.44, .44], h: .9, vagas: [{ x: 0, z: .02, ry: 0, h: .47, senta: 1, de: [[-.5, 0], [.5, 0], [0, -.5]] }] },
  planta: { nome: "Plantinha", tam: [.42, .42], h: 1.1, vagas: [{ x: 0, z: .62, ry: N }, { x: .62, z: 0, ry: -L }, { x: -.62, z: 0, ry: L }, { x: 0, z: -.62, ry: 0 }], umaVaga: 1 },
  tapete: { nome: "Tapete", tam: [0, 0], h: .02, chao: 1, vagas: [] },
  capacho: { nome: "Capacho", tam: [0, 0], h: .02, chao: 1, vagas: [] },
  sofa: { nome: "Sofá", tam: [2.1, .94], h: .82, vagas: [-.58, 0, .58].map(x => ({ x, z: .08, ry: 0, h: .45, senta: 1, fofo: 1, de: [[x, .74]] })) },
  poltrona: { nome: "Poltrona", tam: [.86, .84], h: .85, vagas: [{ x: 0, z: .08, ry: 0, h: .44, senta: 1, fofo: 1, de: [[0, .72], [.3, .72], [-.3, .72]] }] },
  mesinha: { nome: "Mesa de centro", tam: [1.05, .5], h: .4, vagas: [] },
  tv: { nome: "Televisão", tam: [1.75, .44], h: 1.25, vagas: [] },
  estante: { nome: "Estante de livros", tam: [1.2, .36], h: 1.9, vagas: [frente(.55, -.25), frente(.55, .25)] },
  abajurpe: { nome: "Abajur", tam: [.34, .34], h: 1.6, vagas: [] },
  som: { nome: "Vitrola", tam: [1.1, .42], h: 1.0, vagas: [frente(.6)] },
  privada: { nome: "Vaso sanitário", tam: [.42, .68], h: .8, vagas: [{ x: 0, z: .12, ry: 0, h: .42, senta: 1, de: [[0, .68], [-.42, .5], [.42, .5]] }] },
  piabanheiro: { nome: "Pia do banheiro", tam: [.72, .5], h: .86, vagas: [frente(.56)] },
  chuveiro: { nome: "Chuveiro", tam: [.98, .98], h: 2.0, vagas: [{ x: 0, z: .02, ry: 0, de: [[0, .82], [-.82, 0], [-.7, .7]] }] },
  cesto: { nome: "Cesto de roupa", tam: [.42, .42], h: .6, vagas: [] },
  camacasal: { nome: "Cama do casal", tam: [1.75, 2.16], h: .6, vagas: [{ x: -.42, z: -.1, ry: 0, h: .53, deita: 1, trav: -.6, de: [[-1.12, .2], [-1.12, .7], [-.5, 1.32]] }, { x: .42, z: -.1, ry: 0, h: .53, deita: 1, trav: -.6, de: [[1.12, .2], [1.12, .7], [.5, 1.32]] }] },
  camasolteiro: { nome: "Cama da criança", tam: [1.0, 1.98], h: .55, vagas: [{ x: 0, z: -.02, ry: 0, h: .49, deita: 1, trav: -.62, de: [[-.76, .25], [-.76, .6], [0, 1.25], [.76, .25]] }] },
  criado: { nome: "Criado-mudo", tam: [.46, .42], h: .9, vagas: [] },
  comoda: { nome: "Cômoda com espelho", tam: [1.1, .5], h: 1.7, vagas: [frente(.58)] },
  guardaroupa: { nome: "Guarda-roupa", tam: [1.7, .6], h: 2.05, vagas: [frente(.66)] },
  mesapc: { nome: "Computador", tam: [1.3, .62], h: 1.2, vagas: [], cadeira: "cadeirapc" },
  cadeirapc: { nome: "Cadeira de rodinha", tam: [.5, .5], h: .95, vagas: [{ x: 0, z: .03, ry: 0, h: .48, senta: 1, de: [[-.55, .05], [.55, .05], [0, -.55]] }] },
  brinquedos: { nome: "Brinquedos", tam: [.62, .56], h: .5, vagas: [{ x: 0, z: .72, ry: N, chao: 1 }, { x: -.74, z: -.05, ry: L, chao: 1 }, { x: .74, z: -.05, ry: -L, chao: 1 }] },
  bau: { nome: "Baú", tam: [.85, .48], h: .55, vagas: [] },
  estantinha: { nome: "Livros infantis", tam: [1.3, .34], h: .8, vagas: [frente(.55)] },
  cavalete: { nome: "Cavalete", tam: [.6, .5], h: 1.5, vagas: [frente(.66)] },
  arvore: { nome: "Árvore", tam: [.6, .6], h: 3.6, vagas: [] },
  balanco: { nome: "Balanço", tam: [2.0, .5], h: 2.1, vagas: [{ x: 0, z: 0, ry: 0, h: .5, senta: 1, de: [[0, .85], [0, -.85]] }] },
  horta: { nome: "Horta", tam: [2.4, 1.0], h: .7, vagas: [frente(.85, -.6), frente(.85, .6)] },
  banco: { nome: "Banco do jardim", tam: [1.4, .52], h: .85, vagas: [-.34, .34].map(x => ({ x, z: .04, ry: 0, h: .45, senta: 1, de: [[x, .66]] })) },
  correio: { nome: "Caixa de correio", tam: [.3, .4], h: 1.2, vagas: [frente(.6)] },
  canteiro: { nome: "Canteiro", tam: [2.1, .42], h: .45, vagas: [frente(.55, -.4), frente(.55, .4)] },
  arbusto: { nome: "Arbusto", tam: [.75, .7], h: .8, vagas: [] }
};
export const tamanho = mv => { const t = CAT[mv.t].tam; return mv.o && mv.o.w && !CAT[mv.t].chao ? [mv.o.w, t[1]] : t; };
