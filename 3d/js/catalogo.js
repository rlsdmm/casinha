// Casinha 3D · o que cada móvel é: nome, tamanho no chão, altura, vagas (onde a pessoa para, senta ou deita), cores que dá pra trocar e
// onde aparece na vitrine. Sem desenho. Medidas no chão do próprio móvel: x pro lado, z pra frente. ry da vaga soma com o giro do móvel (PI = olhando pro móvel).
const N = Math.PI, L = Math.PI / 2;
const frente = (z, x = 0) => ({ x, z, ry: N });
const volta = (r, o) => [[0, r, N], [r, 0, -L], [-r, 0, L], [0, -r, 0]].map(([x, z, ry]) => Object.assign({ x, z, ry }, o));
const senta = (x, z, h, de, o) => Object.assign({ x, z, ry: 0, h, senta: 1, de }, o), dois = (x, z, h) => [{ x: -x, z, ry: 0, h, deita: 1, trav: -.6, de: [[-x * 2.67, .2], [-x * 2.67, .7], [-.5, 1.32]] }, { x, z, ry: 0, h, deita: 1, trav: -.6, de: [[x * 2.67, .2], [x * 2.67, .7], [.5, 1.32]] }];
const MAD = ["Madeira", "mad", "madE", "madC"], TAPETE = [["Fundo", "t0"], ["Borda", "t1"], ["Detalhe", "t2"]];

// uso = serve pras mesmas coisas que este outro · enc = encosta na parede · topo = [altura, largura, fundo] onde cabe enfeite · em = cabe em cima de outro móvel
// parede = mora na parede (alt = altura de começo) · chao = tapete, dá pra pisar · fora = só no quintal · cores = [rótulo, cor da paleta, as que acompanham...]
// luz = { y, raio, cor, f, halo } · ops = [rótulo, opção, [[nome, valor], ...]] · med(o) = medida que depende da opção
export const CAT = {
  // ---- cozinha
  geladeira: { nome: "Geladeira", tam: [.76, .7], h: 1.8, enc: 1, vagas: [frente(.72)], cores: [["Cor", "menta"], ["Caixa de cima", "coral"]] },
  geladeira2: { uso: "geladeira", nome: "Geladeira de inox", tam: [.9, .72], h: 1.86, enc: 1, vagas: [frente(.74)], cores: [["Cor", "aco"]] },
  balcao: { nome: "Balcão", tam: [.7, .64], h: .95, enc: 1, topo: [.91, .66, .56], vagas: [frente(.66)], cores: [["Portas", "teal", "tealC"], ["Tampo", "madC"], ["Puxador", "most"]], ops: [["Em cima", "em", [["Nada", ""], ["Torradeira", "torradeira"], ["Tábua", "tabua"], ["Frutas", "frutas"]]]] },
  ilha: { uso: "balcao", nome: "Ilha da cozinha", tam: [1.4, .8], h: .95, topo: [.91, 1.3, .7], vagas: [frente(.74, -.3), frente(.74, .3), { x: 0, z: -.74, ry: 0 }], cores: [["Portas", "teal", "tealC"], ["Tampo", "madC"], ["Puxador", "most"]] },
  fogao: { nome: "Fogão", tam: [.7, .64], h: .95, enc: 1, vagas: [frente(.68)], cores: [["Cor", "branco", "creme"], ["Panela", "coral"]] },
  fogaolenha: { uso: "fogao", nome: "Fogão a lenha", tam: [1.1, .66], h: 1.0, enc: 1, vagas: [frente(.7)], cores: [["Barro", "barro"], ["Panela", "graf"]] },
  pia: { nome: "Pia", tam: [.85, .64], h: .95, enc: 1, vagas: [frente(.66)], cores: [["Portas", "teal", "tealC"], ["Tampo", "madC"]] },
  armarioalto: { nome: "Armário de mantimentos", tam: [.7, .62], h: 2.12, enc: 1, vagas: [], cores: [["Portas", "teal", "tealC"], ["Puxador", "most"]] },
  caminha: { nome: "Caminha de bicho", tam: [.74, .62], h: .2, vagas: [], cores: [["Beirada", "vio"], ["Almofada", "creme"]] },
  potinho: { nome: "Potinho de ração", tam: [.4, .22], h: .1, vagas: [], cores: [["Pote", "coral"]] },
  lixeira: { nome: "Lixeira", tam: [.34, .34], h: .55, vagas: [], cores: [["Cor", "coral"]] },
  mesa: { nome: "Mesa de jantar", tam: [1.6, .9], h: .76, topo: [.757, 1.5, .8], meio: 1, vagas: [], cores: [MAD, ["Caminho de mesa", "coral"], ["Vasinho", "teal"]] },
  mesaredonda: { uso: "mesa", nome: "Mesa redonda", tam: [1.1, 1.1], h: .76, topo: [.757, .8, .8], redonda: 1, vagas: [], cores: [MAD, ["Toalhinha", "rosa"]] },
  mesapequena: { uso: "mesa", nome: "Mesa pra dois", tam: [.8, .8], h: .76, topo: [.757, .72, .72], vagas: [], cores: [MAD] },
  cadeira: { nome: "Cadeira", tam: [.44, .44], h: .9, vagas: [senta(0, .02, .47, [[-.5, 0], [.5, 0], [0, -.5]])], cores: [MAD, ["Assento", "teal"]] },
  cadeira2: { uso: "cadeira", nome: "Cadeira estofada", tam: [.48, .48], h: .92, vagas: [senta(0, .02, .48, [[-.52, 0], [.52, 0], [0, -.52]])], cores: [["Tecido", "rosa"], ["Pés", "madE"]] },
  microondas: { nome: "Micro-ondas", tam: [.48, .34], h: .29, em: 1, vagas: [{ naFrente: 1 }], cores: [["Cor", "branco"]] },
  maqalgodao: { nome: "Máquina de algodão doce", tam: [.46, .46], h: .42, em: 1, vagas: [{ naFrente: 1 }], cores: [["Cor", "rosa"]] },
  cafeteira: { nome: "Cafeteira", tam: [.24, .26], h: .34, em: 1, vagas: [{ naFrente: 1 }], cores: [["Cor", "coral"]] },
  // ---- sala
  sofa: { nome: "Sofá de três lugares", tam: [2.1, .94], h: .82, enc: 1, vagas: [-.58, 0, .58].map(x => senta(x, .08, .45, [[x, .74]], { fofo: 1 })), cores: [["Tecido", "teal"], ["Almofadas", "most"], ["Outras almofadas", "coral"], ["Pés", "madE"]] },
  sofa2: { uso: "sofa", nome: "Sofá de dois lugares", tam: [1.56, .86], h: .84, enc: 1, vagas: [-.34, .34].map(x => senta(x, .06, .45, [[x, .72]], { fofo: 1 })), cores: [["Tecido", "rosa"], ["Almofada", "creme"], ["Pés", "mad"]] },
  poltrona: { nome: "Poltrona", tam: [.86, .84], h: .85, enc: 1, vagas: [senta(0, .08, .44, [[0, .72], [.3, .72], [-.3, .72]], { fofo: 1 })], cores: [["Tecido", "most"], ["Almofada", "vio"], ["Manta", "creme"]] },
  poltrona2: { uso: "poltrona", nome: "Cadeira de balanço", tam: [.64, .86], h: 1.05, vagas: [senta(0, .06, .45, [[0, .74], [.3, .74], [-.3, .74]])], cores: [MAD, ["Almofada", "coral"]] },
  pufe: { nome: "Pufe", tam: [.6, .6], h: .4, vagas: [senta(0, 0, .37, [[0, .56], [.56, 0], [-.56, 0], [0, -.56]], { fofo: 1 })], cores: [["Tecido", "vio"]] },
  mesinha: { nome: "Mesa de centro", tam: [1.05, .5], h: .4, topo: [.4, .7, .34], vagas: [], cores: [MAD] },
  mesinha2: { nome: "Mesinha quadrada", tam: [.8, .8], h: .38, topo: [.38, .7, .7], vagas: [], cores: [["Tampo", "madC"], ["Pés", "graf"]] },
  tv: { nome: "Televisão", tam: [1.75, .44], h: 1.25, enc: 1, vagas: [], tela: [0, .9, .031, 1.17, .65], luz: { tv: 1, raio: 2.8, cor: "#7fb4ff", f: .55, dz: .89 }, cores: [MAD, ["Portas", "creme"], ["Vasinho", "coral"]] },
  tv2: { uso: "tv", nome: "Televisão antiga", tam: [.86, .5], h: 1.2, enc: 1, vagas: [], tela: [-.07, .795, .243, .5, .4], luz: { tv: 1, raio: 2.4, cor: "#7fb4ff", f: .45, dz: .8 }, cores: [["Cor", "coral"], MAD] },
  estante: { nome: "Estante de livros", tam: [1.2, .36], h: 1.9, enc: 1, vagas: [frente(.55, -.25), frente(.55, .25)], cores: [MAD] },
  estante2: { uso: "estante", nome: "Estante baixa", tam: [1.1, .36], h: .84, enc: 1, topo: [.84, 1.0, .3], vagas: [frente(.55, -.25), frente(.55, .25)], cores: [MAD] },
  aparador: { nome: "Aparador", tam: [1.2, .38], h: .8, enc: 1, topo: [.8, 1.12, .3], vagas: [], cores: [MAD, ["Gavetas", "menta"]] },
  som: { nome: "Vitrola", tam: [1.1, .42], h: 1.0, enc: 1, vagas: [frente(.6)], cores: [MAD, ["Vitrola", "coral"]] },
  piano: { nome: "Piano", tam: [1.46, 1.06], h: 1.2, enc: 1, topo: null, vagas: [{ x: 0, z: .27, ry: N, h: .47, senta: 1, de: [[0, .84], [-.62, .4], [.62, .4]] }], cores: [["Piano", "graf"], ["Banquinho", "coral"]] },
  violao: { nome: "Violão", tam: [.42, .42], h: 1.05, vagas: [frente(.55)], cores: [["Violão", "mad"], ["Suporte", "graf"]] },
  lareira: { nome: "Lareira", tam: [1.4, .46], h: 1.25, enc: 1, topo: [1.25, 1.3, .3], vagas: [frente(1.0, -.32), frente(1.0, .32)], luz: { fogo: 1, y: .45, raio: 3.4, cor: "#ff9a4a", f: .9, dz: .5, halo: [0, .42, .26] }, cores: [["Pedra", "creme"], ["Prateleira", "madE"]] },
  aquario: { nome: "Aquário", tam: [.96, .4], h: 1.2, enc: 1, vagas: [frente(.58)], luz: { sempre: 1, y: .92, raio: 1.7, cor: "#7fd8ff", f: .5, dz: .3, halo: [0, .92, 0] }, cores: [["Móvel", "graf"], ["Pedrinhas", "most"]] },
  fliperama: { nome: "Fliperama", tam: [.72, .8], h: 1.75, enc: 1, vagas: [frente(.64)], tela: null, luz: { sempre: 1, y: 1.25, raio: 1.6, cor: "#c69aff", f: .45, dz: .55, halo: [0, 1.25, .1] }, cores: [["Cor", "vio"], ["Detalhe", "most"]] },
  relogiope: { nome: "Relógio de pé", tam: [.44, .32], h: 1.9, enc: 1, vagas: [], cores: [MAD] },
  biombo: { nome: "Biombo", tam: [1.5, .3], h: 1.7, vagas: [], cores: [["Pano", "rosa"], ["Moldura", "madE"]] },
  tapete: { nome: "Tapete", tam: [3.3, 2.2], h: .02, chao: 1, vagas: [], med: o => o.redondo ? [o.redondo * 2, o.redondo * 2, .02] : [o.w, o.d, .02], cores: TAPETE, ops: [["Tamanho", "tam", [["Pequeno", "p"], ["Médio", "m"], ["Grande", "g"], ["Passadeira", "c"], ["Redondo pequeno", "rp"], ["Redondo", "r"]]], ["Pelo", "felpudo", [["Baixinho", ""], ["Fofinho", true]]]] },
  capacho: { nome: "Capacho", tam: [.86, .46], h: .02, chao: 1, vagas: [], cores: [["Cor", "barro"], ["Coração", "coral"]] },
  // ---- cidade: o que tem nos lugares. O que dá pra comprar aparece na vitrine
  gondola: { nome: "Gôndola", tam: [1.6, .6], h: 1.5, vagas: [frente(.64, -.4), frente(.64, .4), { x: -.4, z: -.64, ry: 0 }, { x: .4, z: -.64, ry: 0 }], cores: [["Prateleiras", "madC"], ["Topo", "verde"]] },
  hortifruti: { uso: "gondola", nome: "Banca de frutas", tam: [1.5, .8], h: 1.45, vagas: [frente(.74, -.4), frente(.74, .4)], cores: [["Madeira", "mad", "madE", "madC"], ["Toldo", "coral"]] },
  freezer: { uso: "gondola", nome: "Freezer", tam: [1.55, .75], h: .9, vagas: [frente(.72, -.36), frente(.72, .36)], cores: [["Cor", "branco"], ["Faixa", "azul"]] },
  caixa: { nome: "Balcão do caixa", tam: [1.6, .7], h: 1.15, vagas: [frente(.72, 0), frente(.72, -.6)], atras: [{ x: .2, z: -.68, ry: 0 }, { x: -.5, z: -.68, ry: 0 }], cores: [["Balcão", "teal", "tealC"], ["Tampo", "madC"]], ops: [["Em cima", "simples", [["Registradora", ""], ["Recepção", true]]]] },
  bancaloja: { nome: "Banca de loja", tam: [1.3, .62], h: 1.05, vagas: [frente(.64, -.3), frente(.64, .3)], atras: [{ x: 0, z: -.62, ry: 0 }], cores: [["Banca", "madC"], ["Pano", "coral"]] },
  manequim: { nome: "Manequim", tam: [.5, .42], h: 1.6, vagas: [], cores: [["Vestido", "vio"], ["Corpo", "creme"]] },
  baldesflor: { nome: "Banca de flores", tam: [1.04, .46], h: 1, vagas: [frente(.58)], cores: [["Madeira", "mad", "madE"]] },
  vitrinepao: { nome: "Vitrine de pães", tam: [1.64, .68], h: 1.25, vagas: [frente(.7, -.4), frente(.7, .4)], atras: [{ x: 0, z: -.68, ry: 0 }], cores: [["Balcão", "rosa"], ["Madeira", "madC", "madE"]] },
  fornopao: { nome: "Forno de padaria", tam: [1.2, .82], h: 1.95, enc: 1, vagas: [frente(.76)], cores: [["Cor", "aco"]] },
  mesacafe: { uso: "mesa", nome: "Mesinha de café", tam: [.74, .74], h: .76, redonda: 1, vagas: [], cores: [["Tampo", "madC"], ["Vasinho", "coral"]] },
  escorregador: { nome: "Escorregador", tam: [.66, 2.56], h: 1.64, fora: 1, umaVaga: 1, vagas: [{ x: 0, z: -.3, ry: 0, h: 1.16, senta: 1, de: [[0, -1.58]], sai: [[0, 1.58], [.2, 1.7]] }], cores: [["Rampa", "coral"], ["Escada", "azul"], ["Corrimão", "most"]] },
  gangorra: { nome: "Gangorra", tam: [2.5, .44], h: .7, fora: 1, vagas: [{ x: -.98, z: 0, ry: L, h: .56, senta: 1, de: [[-.98, .6], [-.98, -.6]] }, { x: .98, z: 0, ry: -L, h: .56, senta: 1, de: [[.98, .6], [.98, -.6]] }], cores: [["Pés", "azul"], ["Tábua", "coral"], ["Alças", "most"]] },
  telao: { nome: "Telão de cinema", tam: [5.4, .34], h: 2.5, enc: 1, vagas: [], tela: [0, 1.36, .07, 4.1, 1.95], luz: { tv: 1, raio: 5.2, cor: "#a9c4ff", f: .8, dz: 1.9 }, cores: [["Cortina", "coral"], ["Moldura", "madE"]] },
  poltronacine: { nome: "Poltronas de cinema", tam: [1.46, .8], h: .95, vagas: [-.34, .34].map(x => senta(x, .04, .45, [[x, .72]], { fofo: 1 })), cores: [["Tecido", "coral"], ["Braços", "madE"]] },
  pipoqueira: { nome: "Carrinho de pipoca", tam: [1, .66], h: 1.75, vagas: [frente(.72, 0), frente(.72, .5)], atras: [{ x: 0, z: -.68, ry: 0 }], cores: [["Carrinho", "coral"], ["Rodas", "most"]] },
  sorveteiro: { nome: "Carrinho de sorvete", tam: [1.16, .72], h: 1.7, fora: 1, vagas: [frente(.76, 0), frente(.76, .5)], atras: [{ x: 0, z: -.72, ry: 0 }], cores: [["Carrinho", "menta"], ["Toldo", "rosa"]] },
  mesaxadrez: { nome: "Mesa de xadrez", tam: [1.84, .8], h: .84, vagas: [senta(-.72, 0, .46, [[-1.2, 0], [-.8, .62], [-.8, -.62]], { ry: L }), senta(.72, 0, .46, [[1.2, 0], [.8, .62], [.8, -.62]], { ry: -L })], cores: [["Pedra", "pedra"], ["Bancos", "coral"]] },
  piquenique: { nome: "Toalha de piquenique", tam: [1.8, 1.44], h: .02, chao: 1, vagas: [{ x: -.62, z: .26, ry: 1.9, chao: 1 }, { x: .62, z: .26, ry: -1.9, chao: 1 }, { x: 0, z: .52, ry: N, chao: 1 }, { x: .62, z: -.42, ry: -1.2, chao: 1 }], cores: [["Xadrez", "coral"]] },
  gol: { nome: "Golzinho", tam: [2.5, .8], h: 1.45, fora: 1, vagas: [{ x: -.5, z: 1.5, ry: N }, { x: .5, z: 1.7, ry: N }], cores: [] },
  carteira: { nome: "Carteira de escola", tam: [.62, 1.0], h: .88, vagas: [senta(0, .28, .46, [[.55, .28], [-.55, .28], [0, .78]], { ry: N })], cores: [["Madeira", "madC", "mad"], ["Gaveta", "azul"]] },
  lousa: { nome: "Lousa", tam: [2.1, .44], h: 1.95, enc: 1, vagas: [frente(.56, -.45), frente(.56, .45)], cores: [["Moldura", "mad", "madE"], ["Lousa", "verdeE"]] },
  mesaprof: { nome: "Mesa do professor", tam: [1.4, 1.1], h: .86, vagas: [senta(0, -.38, .49, [[-.62, -.42], [.62, -.42], [0, -.92]])], cores: [["Madeira", "madC", "mad"], ["Gavetas", "coral"], ["Cadeira", "teal"]] },
  armarios: { nome: "Armários da escola", tam: [1.42, .44], h: 1.95, enc: 1, vagas: [frente(.56, -.35), frente(.56, .35)], cores: [["Portas", "azul"], ["Outras portas", "menta"]] },
  maca: { nome: "Maca", tam: [.8, 1.9], h: .9, vagas: [{ x: .74, z: -.2, ry: -L }, { x: -.74, z: -.2, ry: L }], cores: [["Lençol", "menta"]] },
  armariomedico: { nome: "Armário de remédios", tam: [.9, .42], h: 1.95, enc: 1, vagas: [frente(.55)], cores: [["Portas", "menta"]] },
  copiadora: { nome: "Copiadora", tam: [.8, .64], h: 1, enc: 1, vagas: [frente(.7)], cores: [["Cor", "branco"]] },
  arquivo: { nome: "Arquivo", tam: [.52, .6], h: 1.35, enc: 1, vagas: [frente(.62)], cores: [["Cor", "verde"]] },
  letreiro: { nome: "Placa", tam: [2, .1], h: .42, parede: 1, alt: 2.1, vagas: [], med: o => [Math.max(1.1, (o.t || "CASA").length * .308 + .3), .1, .42], cores: [["Fundo", "teal"], ["Letras", "creme"]] },
  // ---- banheiro
  privada: { nome: "Vaso sanitário", tam: [.42, .68], h: .8, enc: 1, vagas: [senta(0, .12, .42, [[0, .68], [-.42, .5], [.42, .5]])], cores: [["Louça", "branco"], ["Tampa", "creme"]] },
  piabanheiro: { nome: "Pia do banheiro", tam: [.72, .5], h: .86, enc: 1, vagas: [frente(.56)], cores: [["Armário", "tealC"], ["Portas", "menta"]] },
  chuveiro: { nome: "Chuveiro", tam: [.98, .98], h: 2.0, enc: 1, vagas: [{ x: 0, z: .02, ry: 0, de: [[0, .82], [-.82, 0], [-.7, .7]] }], cores: [["Cortina", "menta"], ["Metal", "most"]] },
  banheira: { nome: "Banheira", tam: [1.72, .84], h: .62, enc: 1, vagas: [{ x: -.3, z: 0, ry: L, h: .16, banheira: 1, de: [[0, .74], [-.4, .74], [.4, .74]] }], cores: [["Por fora", "rosa"], ["Pés", "most"]] },
  cesto: { nome: "Cesto de roupa", tam: [.42, .42], h: .6, vagas: [], cores: [["Cesto", "madC", "mad"], ["Roupa", "azul"]] },
  armariobanheiro: { nome: "Armarinho", tam: [.46, .34], h: 1.6, enc: 1, vagas: [], cores: [["Cor", "menta"], ["Toalhas", "coral"]] },
  // ---- quarto
  camacasal: { nome: "Cama do casal", tam: [1.75, 2.16], h: .6, enc: 1, vagas: dois(.42, -.1, .53), coberta: ["vio", "creme"], cores: [["Colcha", "vio"], ["Lençol", "creme"], ["Cabeceira", "lilas"], MAD, ["Almofada", "most"]] },
  camacasal2: { uso: "camacasal", nome: "Cama baixinha", tam: [1.8, 2.12], h: .55, enc: 1, vagas: dois(.42, -.1, .49), coberta: ["azulE", "creme"], cores: [["Colcha", "azulE"], ["Lençol", "creme"], MAD, ["Almofadas", "coral"]] },
  berco: { nome: "Berço", tam: [.78, 1.2], h: .98, enc: 1, vagas: [{ x: 0, z: 0, ry: 0, h: .5, deita: 1, trav: -.16, de: [[-.68, 0], [.68, 0], [0, .9]] }, { x: .66, z: .05, ry: -Math.PI / 2, lados: 1 }], cores: [["Madeira", "madC"], ["Lençol", "most"], ["Móbile", "coral"]] },
  trocador: { nome: "Trocador de fraldas", tam: [.95, .52], h: .95, enc: 1, vagas: [{ x: 0, z: .56, ry: Math.PI }], cores: [["Móvel", "branco"], ["Colchãozinho", "verde"], ["Gavetas", "rosa"]] },
  camasolteiro: { nome: "Cama de criança", tam: [1.0, 1.98], h: .55, enc: 1, vagas: [{ x: 0, z: -.02, ry: 0, h: .49, deita: 1, trav: -.66, de: [[-.76, .25], [-.76, .6], [0, 1.25], [.76, .25]] }], coberta: ["jeans", "most"], cores: [["Colcha", "jeans"], ["Lençol", "most"], ["Madeira", "madC"], ["Bolinhas", "coral"]] },
  camasolteiro2: { uso: "camasolteiro", nome: "Cama de solteiro", tam: [1.02, 2.06], h: .55, enc: 1, vagas: [{ x: 0, z: -.02, ry: 0, h: .49, deita: 1, trav: -.66, de: [[-.78, .25], [-.78, .6], [0, 1.28], [.78, .25]] }], coberta: ["verde", "creme"], cores: [["Colcha", "verde"], ["Lençol", "creme"], MAD] },
  criado: { nome: "Criado-mudo", tam: [.46, .42], h: .5, enc: 1, topo: [.48, .4, .34], vagas: [], med: o => [.46, .42, o.abajur || o.lua ? .9 : .5], luz: o => o.abajur ? { y: .86, raio: 2.5, cor: "#ffb765", f: .8, dz: .19, halo: [0, .86, 0] } : o.lua ? { sempre: 1, y: .84, raio: 2.2, cor: "#ffd98a", f: .5, dz: .16, halo: [0, .62, 0] } : null,
    cores: o => o.lua ? [["Madeira", "madC"], ["Gavetas", "menta"]] : [MAD, ["Gavetas", "lilas"], ...(o.abajur ? [["Abajur", "teal"]] : [])], ops: [["Em cima", "sob", [["Nada", ""], ["Abajur", "abajur"], ["Luz de lua", "lua"]]]] },
  comoda: { nome: "Cômoda com espelho", tam: [1.1, .5], h: 1.7, enc: 1, vagas: [frente(.58)], cores: [["Madeira", "madC", "mad", "madE"], ["Gavetas", "creme"], ["Puxador", "coral"]] },
  penteadeira: { uso: "comoda", nome: "Penteadeira", tam: [1.0, .46], h: 1.45, enc: 1, vagas: [frente(.58)], cores: [["Cor", "branco"], ["Gavetas", "rosa"], ["Pés", "madE"]] },
  espelhope: { uso: "comoda", nome: "Espelho de corpo inteiro", tam: [.6, .42], h: 1.75, enc: 1, vagas: [frente(.72)], cores: [MAD] },
  escada: { nome: "Escada", tam: [.84, 2.84], h: 2.6, reta: 1, vagas: [], cores: [["Degraus", "madC"], ["Lateral", "creme"], ["Corrimão", "madE"]] }, // reta = só gira de quarto em quarto de volta, e gruda no papel quadriculado
  portaviz: { nome: "Porta do vizinho", tam: [.96, .14], h: 2.05, enc: 1, fixo: 1, vagas: [frente(.6)], cores: [["Porta", "teal"], ["Batente", "creme"], ["Capacho", "madE"]] }, // a casa de outra família: ver predio.js
  guardaroupa: { nome: "Guarda-roupa", tam: [1.7, .6], h: 2.05, enc: 1, vagas: [frente(.66)], cores: [["Madeira", "madC", "mad", "madE"], ["Portas", "creme"], ["Porta do meio", "lilas"]] },
  provador: { nome: "Provador", tam: [1.1, 1.1], h: 2.05, enc: 1, vagas: [{ x: 0, z: .02, ry: 0, de: [[0, .95], [-.35, .95], [.35, .95]] }], cores: [["Cortina", "vio"], ["Madeira", "madC"]] },
  arara: { uso: "guardaroupa", nome: "Arara de roupas", tam: [1.3, .46], h: 1.62, enc: 1, vagas: [frente(.62)], cores: [["Ferro", "graf"], ["Base", "madC"]] },
  mesapc: { nome: "Computador", tam: [1.3, .62], h: 1.2, enc: 1, vagas: [], cadeira: 1, cores: [["Madeira", "madC"], ["Gaveteiro", "coral"], ["Pés", "graf"]] },
  mesapc2: { uso: "mesapc", nome: "Escrivaninha com notebook", tam: [1.1, .56], h: .98, enc: 1, vagas: [], cadeira: 1, cores: [MAD, ["Gavetas", "menta"], ["Notebook", "aco"]] },
  cadeirapc: { nome: "Cadeira de rodinha", tam: [.5, .5], h: .95, vagas: [senta(0, .03, .48, [[-.55, .05], [.55, .05], [0, -.55]])], cores: [["Tecido", "coral"], ["Pés", "graf"]] },
  // ---- criança
  brinquedos: { nome: "Brinquedos", tam: [.62, .56], h: .5, vagas: [{ x: 0, z: .72, ry: N, chao: 1 }, { x: -.74, z: -.05, ry: L, chao: 1 }, { x: .74, z: -.05, ry: -L, chao: 1 }], cores: [["Blocos", "coral"], ["Outros blocos", "azul"]] },
  casaboneca: { uso: "brinquedos", nome: "Casinha de boneca", tam: [.86, .44], h: 1.12, enc: 1, vagas: [{ x: -.24, z: .74, ry: N, chao: 1 }, { x: .3, z: .74, ry: N, chao: 1 }], cores: [["Parede", "rosa"], ["Telhado", "vio"]] },
  cabana: { uso: "brinquedos", nome: "Cabaninha", tam: [1.2, 1.2], h: 1.7, vagas: [{ x: 0, z: .1, ry: 0, chao: 1, de: [[0, .92], [.3, .92], [-.3, .92]] }], cores: [["Pano", "creme"], ["Listras", "coral"]] },
  trem: { uso: "brinquedos", nome: "Trenzinho", tam: [1.1, .8], h: .16, vagas: [{ x: 0, z: .78, ry: N, chao: 1 }, { x: -.86, z: 0, ry: L, chao: 1 }, { x: .86, z: 0, ry: -L, chao: 1 }], cores: [["Trem", "coral"], ["Vagões", "azul"]] },
  bau: { uso: "brinquedos", nome: "Baú", tam: [.85, .48], h: .55, enc: 1, vagas: [{ x: -.36, z: .76, ry: N, chao: 1 }, { x: .36, z: .76, ry: N, chao: 1 }], cores: [["Madeira", "madC"], ["Faixas", "coral"]] },
  estantinha: { nome: "Livros infantis", tam: [1.3, .34], h: .8, enc: 1, vagas: [frente(.55)], cores: [["Madeira", "madC"], ["Caixas", "menta"]] },
  cavalete: { nome: "Cavalete", tam: [.6, .5], h: 1.5, vagas: [frente(.66)], cores: [MAD] },
  ursao: { nome: "Ursão", tam: [.7, .7], h: 1.0, vagas: [frente(.62)], cores: [["Pelo", "madC", "madE"], ["Laço", "coral"]] },
  // ---- quintal
  arvore: { nome: "Árvore", tam: [.6, .6], h: 3.6, fora: 1, vagas: volta(.83), umaVaga: 1, med: o => [.6, .6, 3.6 * (o.s || 1)], cores: [["Tronco", "madE"]], ops: [["Tamanho", "s", [["Pequena", .7], ["Média", .95], ["Grande", 1.2]]]] },
  pinheiro: { nome: "Pinheiro", tam: [.6, .6], h: 3.2, fora: 1, vagas: [], med: o => [.6, .6, 3.2 * (o.s || 1)], cores: [["Tronco", "madE"]], ops: [["Tamanho", "s", [["Pequeno", .7], ["Médio", .95], ["Grande", 1.2]]]] },
  arbusto: { nome: "Arbusto", tam: [.75, .7], h: .8, vagas: [], cores: [["Flores", "rosa"]] },
  buxinho: { nome: "Bolinha de jardim", tam: [.6, .6], h: 1.0, vagas: [], cores: [["Vaso", "barro"]] },
  canteiro: { nome: "Canteiro", tam: [2.1, .42], h: .45, vagas: [frente(.55, -.4), frente(.55, .4)], med: o => [o.w || 2.1, .42, .45], cores: [["Flores", "coral"], ["Outras flores", "vio"]], ops: [["Comprimento", "w", [["Curto", 1.2], ["Médio", 2.1], ["Comprido", 3]]]] },
  horta: { nome: "Horta", tam: [2.4, 1.0], h: .7, fora: 1, vagas: [frente(.85, -.6), frente(.85, .6)], cores: [MAD] },
  balanco: { nome: "Balanço", tam: [2.0, .5], h: 2.1, vagas: [{ x: 0, z: 0, ry: 0, h: .5, senta: 1, de: [[0, .85], [0, -.85]] }], cores: [MAD, ["Assento", "coral"]] },
  trampolim: { nome: "Cama elástica", tam: [2.1, 2.1], h: .8, redonda: 1, vagas: [{ x: 0, z: 0, ry: 0, h: .62, pula: 1, de: [[0, 1.32], [1.32, 0], [-1.32, 0], [0, -1.32]] }], cores: [["Borda", "azul"], ["Pés", "aco"]] },
  banco: { nome: "Banco de jardim", tam: [1.4, .52], h: .85, vagas: [-.34, .34].map(x => senta(x, .04, .45, [[x, .66]])), cores: [MAD, ["Ferro", "graf"], ["Almofada", "rosa"]] },
  mesajardim: { uso: "mesa", nome: "Mesa com guarda-sol", tam: [1.1, 1.1], h: .74, topo: [.74, .7, .7], meio: 1, redonda: 1, vagas: [], cores: [["Guarda-sol", "coral"], ["Listras", "creme"], ["Mesa", "branco"]] },
  cadeirajardim: { uso: "cadeira", nome: "Cadeira de jardim", tam: [.5, .5], h: .86, vagas: [senta(0, .02, .45, [[-.54, 0], [.54, 0], [0, -.54]])], cores: [["Cor", "branco"], ["Almofada", "menta"]] },
  espreguicadeira: { nome: "Espreguiçadeira", tam: [.72, 1.86], h: .5, vagas: [{ x: 0, z: 0, ry: 0, h: .36, deita: 1, trav: -.6, de: [[-.64, .3], [.64, .3], [0, 1.2]] }], cores: [["Tecido", "azul"], ["Listras", "creme"], ["Madeira", "madC"]] },
  churrasqueira: { nome: "Churrasqueira", tam: [1.0, .6], h: 1.1, vagas: [frente(.68)], cores: [["Cor", "coral"], ["Bandeja", "madC"]] },
  fonte: { nome: "Fonte", tam: [1.5, 1.5], h: 1.3, redonda: 1, fora: 1, vagas: volta(1.02), cores: [["Pedra", "pedra"]] },
  piscinao: { nome: "Piscina", tam: [4, 2.3], h: .5, fora: 1, vagas: [[0, -.6, 1], [0, .02, 1], [1.2, .62, 0], [-1.2, .62, 0]].map(([x, z, n]) => Object.assign({ x, z, ry: n ? L : N, h: .4, agua: 1, de: [[0, 1.52], [1.2, 1.52], [-1.2, 1.52], [2.38, 0], [-2.38, 0], [0, -1.52], [1.2, -1.52], [-1.2, -1.52]] }, n ? { nada: 1 } : { pe: 1 })), cores: [["Borda", "madC"], ["Lados", "teal"]] },
  lago: { nome: "Laguinho", tam: [2.7, 2.7], h: .16, redonda: 1, fora: 1, vagas: [-.42, .42, Math.PI - .42, Math.PI + .42].map(a => ({ x: Math.sin(a) * 1.72, z: Math.cos(a) * 1.72, ry: a + Math.PI })), cores: [["Pedras", "pedra"], ["Flores", "rosa"]] },
  piscininha: { nome: "Piscininha", tam: [1.9, 1.9], h: .36, redonda: 1, fora: 1, vagas: [{ x: -.36, z: 0, ry: L, h: .08, chao: 1, agua: 1, de: [[-1.2, 0], [0, 1.2], [0, -1.2]] }, { x: .36, z: .1, ry: -L, h: .08, chao: 1, agua: 1, de: [[1.2, 0], [0, 1.2], [0, -1.2]] }], cores: [["Boia de cima", "rosa"], ["Boia de baixo", "most"]] },
  poste: { nome: "Poste de jardim", tam: [.26, .26], h: 2.05, vagas: [], luz: { fora: 1, y: 2.0, raio: 3.4, cor: "#ffd9a0", f: .7, halo: [0, 1.87, 0] }, cores: [["Poste", "ferro"]] },
  varal: { nome: "Varal de luzinhas", tam: [3.0, .2], h: 2.2, vagas: [], luz: { fora: 1, y: 1.95, raio: 3.2, cor: "#ffcf8a", f: .7, halo: [[-.95, 1.82, 0], [0, 1.72, 0], [.95, 1.82, 0]] }, cores: [["Postes", "madE"]] },
  lanterna: { nome: "Luzinha de chão", tam: [.2, .2], h: .5, vagas: [], luz: { fora: 1, y: .42, raio: 1.7, cor: "#ffdf9a", f: .6, halo: [0, .4, 0] }, cores: [["Cor", "graf"]] },
  cerquinha: { nome: "Cerquinha", tam: [1.5, .08], h: .62, vagas: [], med: o => [o.w || 1.5, .08, .62], cores: [["Cor", "branco"]], ops: [["Comprimento", "w", [["Curta", .75], ["Média", 1.5], ["Comprida", 3]]]] },
  pisantes: { nome: "Caminho de pedras", tam: [.7, 2.1], h: .03, chao: 1, vagas: [], med: o => o.r ? [.5, (o.n || 5) * .62, .03] : [.75, (o.n || 5) * .235, .03], cores: [["Pedra", "pedra"]], ops: [["Comprimento", "n", [["Curto", 4], ["Médio", 7], ["Comprido", 11]]]] },
  flamingo: { nome: "Flamingo", tam: [.4, .24], h: .95, vagas: [], cores: [["Cor", "rosa"]] },
  anao: { nome: "Anãozinho de jardim", tam: [.32, .32], h: .72, vagas: [], cores: [["Gorro", "coral"], ["Roupa", "azul"]] },
  correio: { nome: "Caixa de correio", tam: [.3, .4], h: 1.2, vagas: [frente(.6)], cores: [["Cor", "coral"], ["Bandeirinha", "most"]] },
  // ---- plantas e enfeites
  planta: { nome: "Plantinha", tam: [.42, .42], h: 1.1, vagas: volta(.62), umaVaga: 1, cores: o => ({ costela: [["Vaso", "creme"], ["Faixa", "most"]], espada: [["Vaso", "coral"]], cacto: [["Vaso", "barro"]], bananeira: [["Vaso", "vio"]] }[o.tipo] || [["Vaso", "teal"]]) },
  vasoflor: { nome: "Vaso de flores", tam: [.2, .2], h: .42, em: 1, vagas: [], cores: [["Vaso", "teal"], ["Flores", "rosa"]] },
  suculenta: { nome: "Suculenta", tam: [.18, .18], h: .2, em: 1, vagas: [], cores: [["Vaso", "creme"]] },
  portaretrato: { nome: "Porta-retrato", tam: [.2, .12], h: .24, em: 1, vagas: [], cores: [["Moldura", "most"]] },
  pilhalivros: { nome: "Pilha de livros", tam: [.26, .2], h: .14, em: 1, vagas: [], cores: [["Livro de cima", "coral"], ["Do meio", "azul"], ["De baixo", "most"]] },
  globo: { nome: "Globo", tam: [.24, .24], h: .34, em: 1, vagas: [], cores: [["Mar", "azul"], ["Pé", "most"]] },
  vela: { nome: "Velas", tam: [.24, .2], h: .24, em: 1, vagas: [], luz: { y: .2, raio: 1.5, cor: "#ffb35a", f: .5, halo: [0, .2, 0] }, cores: [["Cera", "creme"], ["Pratinho", "most"]] },
  gatinho: { nome: "Gatinho de louça", tam: [.16, .14], h: .24, em: 1, vagas: [], cores: [["Cor", "branco"], ["Coleira", "coral"]] },
  fruteira: { nome: "Fruteira", tam: [.34, .34], h: .24, em: 1, vagas: [{ naFrente: 1 }], cores: [["Tigela", "creme"]] },
  bolo: { nome: "Bolo", tam: [.32, .32], h: .26, em: 1, vagas: [{ naFrente: 1 }], cores: [["Cobertura", "rosa"], ["Prato", "branco"]] },
  // ---- luzes
  abajurpe: { nome: "Abajur de pé", tam: [.34, .34], h: 1.6, vagas: [], luz: { y: 1.5, raio: 3.4, cor: "#ffb765", f: .85, dz: .05, halo: [0, 1.5, 0] }, cores: [["Cúpula", "creme"], ["Fitinha", "coral"], ["Haste", "most"]] },
  abajurarco: { nome: "Luminária em arco", tam: [.4, .4], h: 1.95, enc: 1, vagas: [], luz: { y: 1.55, raio: 3.4, cor: "#ffc684", f: .85, dz: .75, halo: [0, 1.55, .85] }, cores: [["Cúpula", "coral"], ["Haste", "aco"]] },
  abajurmesa: { nome: "Abajur de mesa", tam: [.3, .3], h: .4, em: 1, vagas: [], luz: { y: .36, raio: 2.5, cor: "#ffb765", f: .8, halo: [0, .3, 0] }, cores: [["Base", "teal"], ["Cúpula", "cupula"]] },
  foguete: { nome: "Luz de foguete", tam: [.26, .26], h: .46, em: 1, vagas: [], luz: { sempre: 1, y: .3, raio: 2, cor: "#ffd98a", f: .5, halo: [0, .22, 0] }, cores: [["Foguete", "creme"], ["Bico", "coral"]] },
  // ---- de parede
  armarioparede: { nome: "Armário de cima", tam: [1.4, .33], h: .72, parede: 1, alt: 1.42, vagas: [], cores: [["Portas", "teal", "tealC"], ["Puxador", "most"]] },
  prateleira: { nome: "Prateleira com potinhos", tam: [.62, .2], h: .5, parede: 1, alt: 1.4, vagas: [], cores: [MAD] },
  prateleira2: { nome: "Prateleira de plantas", tam: [.9, .22], h: .42, parede: 1, alt: 1.5, vagas: [], cores: [MAD] },
  relogio: { nome: "Relógio de parede", tam: [.34, .06], h: .34, parede: 1, alt: 1.93, vagas: [], cores: [["Borda", "coral"], ["Fundo", "creme"]] },
  quadro: { nome: "Quadro", tam: [.5, .04], h: .62, parede: 1, alt: 1.38, vagas: [], med: o => { const t = [[.38, .48], [.5, .62], [.62, .78]][o.g == null ? 1 : o.g]; return o.f === "p" ? [t[1] * 1.12, .04, t[0] * 1.12] : o.f === "q" ? [t[0] * 1.15, .04, t[0] * 1.15] : [t[0], .04, t[1]]; }, cores: [["Moldura", "mold"]], ops: [["Desenho", "a", null], ["Tamanho", "g", [["Pequeno", 0], ["Médio", 1], ["Grande", 2]]], ["Formato", "f", [["Em pé", ""], ["Deitado", "p"], ["Quadrado", "q"]]]] },
  fotos: { nome: "Fotos da família", tam: [.56, .04], h: .64, parede: 1, alt: 1.36, vagas: [], cores: [["Molduras", "madE"]] },
  espelhooval: { nome: "Espelho oval", tam: [.56, .05], h: .78, parede: 1, alt: 1.2, vagas: [], cores: [["Moldura", "mad"]] },
  espelhosol: { nome: "Espelho de sol", tam: [.7, .05], h: .7, parede: 1, alt: 1.35, vagas: [], cores: [["Raios", "most"]] },
  toalheiro: { nome: "Toalha pendurada", tam: [.54, .09], h: .56, parede: 1, alt: .88, vagas: [], cores: [["Toalha", "coral"], ["Barra", "most"]] },
  bandeirinhas: { nome: "Bandeirinhas", tam: [4.32, .05], h: .32, parede: 1, alt: 1.92, vagas: [], med: o => [(o.n || 12) * .36, .05, .32], cores: [["Bandeira", "coral"], ["Outra bandeira", "most"]], ops: [["Comprimento", "n", [["Curtas", 4], ["Médias", 8], ["Compridas", 12]]]] },
  arandela: { nome: "Luminária de parede", tam: [.22, .22], h: .26, parede: 1, alt: 1.68, vagas: [], luz: { y: .3, raio: 3.2, cor: "#ffc684", f: .75, dz: .67, halo: [0, .1, .14] }, cores: [["Metal", "graf"]] },
  alarme: { nome: "Alarme", tam: [.2, .1], h: .24, parede: 1, alt: 1.95, vagas: [], cores: [["Luz", "coral"], ["Caixa", "creme"]] },
  numero: { nome: "Plaquinha", tam: [.24, .03], h: .16, parede: 1, alt: 1.3, vagas: [], cores: [["Fundo", "creme"], ["Coração", "coral"]] },
  trepadeira: { nome: "Planta pendurada", tam: [.36, .3], h: .9, parede: 1, alt: 1.15, vagas: [], cores: [["Vaso", "barro"]] },
  // ---- férias (destinos.js). Guarda-sol, coqueiro, fogueira e ofurô também se compram pra casa; o resto só existe por lá
  guardasol: { nome: "Guarda-sol", tam: [.3, .3], h: 2.2, fora: 1, vagas: [], cores: [["Listras", "coral"]] },
  coqueiro: { nome: "Coqueiro", tam: [.5, .5], h: 3.6, fora: 1, vagas: [], med: o => [.5, .5, 3.6 * (o.s || 1)], cores: [], ops: [["Tamanho", "s", [["Pequeno", .75], ["Grande", 1]]]] },
  fogueira: { nome: "Fogueira com troncos", tam: [2.5, 2.5], h: .5, redonda: 1, fora: 1, vagas: [0, 1, 2, 3].flatMap(i => [-.26, .26].map(d => { const a = i * Math.PI / 2, s = Math.round(Math.sin(a)), c = Math.round(Math.cos(a)), p = (x, z) => [x * c + z * s, z * c - x * s]; const [x, z] = p(d, 1.22); return senta(x, z, .3, [p(d, 1.72), p(d * 3.4, 1.5)], { ry: a + N }); })), luz: { fogo: 1, y: .5, raio: 4.2, cor: "#ff9a4a", f: 1, halo: [0, .4, 0] }, cores: [["Troncos", "madE"]] },
  ofuro: { nome: "Ofurô", tam: [2.1, 2.1], h: .68, redonda: 1, fora: 1, vagas: [[-.42, -.3], [.42, -.3], [-.42, .32], [.42, .32]].map(([x, z]) => ({ x, z, ry: Math.atan2(-x, -z), h: .16, chao: 1, agua: 1, de: [[0, 1.75], [-.4, 1.75], [.4, 1.75], [-1.4, 0]] })), cores: [["Madeira", "madC", "madE"], ["Aros", "aco"], ["Toalha", "coral"]] },
  quiosque: { nome: "Quiosque de coco", tam: [2.1, 1.1], h: 2.8, fora: 1, vagas: [frente(.82, -.5), frente(.82, .1), frente(.82, .6)], atras: [{ x: 0, z: -.85, ry: 0 }], cores: [["Madeira", "madC", "madE"]] },
  castelo: { nome: "Castelo de areia", tam: [1.1, 1.0], h: .7, fora: 1, vagas: [{ x: 0, z: .82, ry: N, chao: 1 }, { x: -.9, z: 0, ry: L, chao: 1 }, { x: 0, z: -.82, ry: 0, chao: 1 }], cores: [["Balde", "coral"]] },
  ondas: { nome: "Mar", tam: [.3, .3], h: .5, fora: 1, vagas: [-3, -1.6, 0, 1.4].map((x, i) => ({ x, z: -.45 + (i % 2) * .3, ry: N, h: -.34, pula: 1, agua: 1, de: [[x, -1.6], [x + .4, -1.6], [x - .4, -1.65]] })), cores: [] },
  boia: { nome: "Boia", tam: [1.1, 1.1], h: .2, fora: 1, vagas: [{ x: 0, z: 0, ry: N, h: .02, banheira: 1, agua: 1, de: [[0, -1.95], [.4, -1.95], [-.4, -1.95]] }], cores: [["Boia", "coral"]] },
  prancha: { nome: "Prancha de surfe", tam: [.5, .4], h: 2, fora: 1, vagas: [], cores: [["Prancha", "coral"]] },
  mirante: { nome: "Mirante", tam: [1.5, 1.3], h: 1.2, fora: 1, vagas: [{ x: 0, z: -.2, ry: 0, h: .09, de: [[0, -.95], [.4, -.95], [-.4, -.95]] }], cores: [["Madeira", "madC", "madE"], ["Luneta", "coral"]] },
  placatrilha: { nome: "Placa da trilha", tam: [.3, .3], h: 1.45, fora: 1, vagas: [frente(.6), frente(.62, .5)], cores: [["Madeira", "madC", "madE"]] },
  lenha: { nome: "Pilha de lenha", tam: [1.1, .5], h: .62, fora: 1, vagas: [], cores: [["Suporte", "madE"]] },
  rodagigante: { nome: "Roda-gigante", tam: [3, 1.6], h: 5, fora: 1, vagas: [-.36, -.2, -.04, .04, .2, .36].map(x => senta(x, 0, .3, [[0, 1.15], [.45, 1.15], [-.45, 1.15], [-.9, 1.15]])), luz: { fora: 1, y: 2.7, raio: 4, cor: "#ffd9e4", f: .6, halo: [0, 2.72, .5] }, cores: [["Roda", "vio"], ["Bilheteria", "coral"]] },
  palco: { nome: "Palco", tam: [3, 1.7], h: 2.3, fora: 1, vagas: [[-1.1, 1.4], [-.4, 1.35], [.4, 1.35], [1.1, 1.4], [-.75, 1.95], [.75, 1.95]].map(([x, z]) => frente(z, x)), atras: [{ x: 0, z: 1.12, ry: 0 }], luz: { fora: 1, y: 2.2, raio: 3.8, cor: "#ffcf8a", f: .8, halo: [0, 2.1, -.5] }, cores: [["Cortina", "vio"], ["Piso", "madE"]] },
  coracaofoto: { nome: "Coração das fotos", tam: [1.5, .7], h: 2, fora: 1, vagas: [{ x: -.3, z: .72, ry: 0 }, { x: .3, z: .72, ry: 0 }, { x: -.9, z: .7, ry: 0 }, { x: .9, z: .7, ry: 0 }], cores: [["Coração", "coral"]] },
  lembranca: { nome: "Lembrança", tam: [.22, .22], h: .26, em: 1, vagas: [], cores: [["Base", "madE"]] },
};
for (const t in CAT) CAT[t].t = t;
export const usoDe = mv => CAT[mv.t].uso || mv.t;
export const medida = mv => { const c = CAT[mv.t]; return c.med ? c.med(mv.o || {}) : [c.tam[0], c.tam[1], c.h]; };
export const tamanho = mv => medida(mv).slice(0, 2);
export const luzDe = mv => { const l = CAT[mv.t].luz; return typeof l === "function" ? l(mv.o || {}) : l || null; };
export const coresDe = mv => { const c = CAT[mv.t].cores || []; return typeof c === "function" ? c(mv.o || {}) : c; };
// o que dá pra escolher num móvel além da cor. Quem pergunta não precisa saber como cada um guarda
const TAPETES = { p: { w: 1.4, d: .9 }, m: { w: 2, d: 1.4 }, g: { w: 3.3, d: 2.2 }, c: { w: 2.4, d: .7 }, rp: { redondo: .8 }, r: { redondo: 1.2 } }, NORMAL = { coqueiro: { s: 1 }, canteiro: { w: 2.1 }, cerquinha: { w: 1.5 }, pisantes: { n: 5 }, bandeirinhas: { n: 12 }, arvore: { s: 1 }, pinheiro: { s: 1 }, quadro: { g: 1 } };
export function lerOp(mv, k){ const o = mv.o || {}; if (k === "sob") return o.abajur ? "abajur" : o.lua ? "lua" : ""; if (k === "tam") return o.redondo ? o.redondo < 1 ? "rp" : "r" : o.d < .8 ? "c" : ["p", "m", "g"].reduce((a, b) => Math.abs(TAPETES[b].w - o.w) < Math.abs(TAPETES[a].w - o.w) ? b : a); return o[k] != null ? o[k] : (NORMAL[mv.t] || {})[k] != null ? NORMAL[mv.t][k] : ""; }
export function comOp(mv, k, v){ const o = Object.assign({}, mv.o); if (k === "sob"){ delete o.abajur; delete o.lua; if (v) o[v] = true; } else if (k === "tam"){ delete o.w; delete o.d; delete o.redondo; Object.assign(o, TAPETES[v]); } else if (v === "" || v == null) delete o[k]; else o[k] = v; return Object.keys(o).length ? o : undefined; }
export const temFruta = mv => mv.t === "arvore" && !(mv.o && (mv.o.flor || mv.o.liso));

// ---- portas e janelas. l = largura, y0/y1 = de onde até onde vai o vão; porta = dá pra passar; folha = tem porta que abre
export const VAOS = {
  porta: { nome: "Porta", porta: 1, folha: 1, l: .86, cores: [["Porta", "p", "#f6e8d2"], ["Batente", "b", "#fff8ec"]] },
  portafrente: { nome: "Porta de entrada", porta: 1, folha: 1, frente: 1, l: 1, cores: [["Porta", "p", "#2f8f8a"], ["Batente", "b", "#fff8ec"]] },
  portavidro: { nome: "Porta de vidro", porta: 1, vidro: 1, l: 1.7, cores: [["Batente", "b", "#fff8ec"], ["Cortina", "c", ""]] },
  passagem: { nome: "Passagem aberta", porta: 1, l: 1.3, cores: [["Batente", "b", "#fff8ec"]], ops: [["Largura", "l", [["Estreita", .9], ["Média", 1.3], ["Larga", 2]]]] },
  janela: { nome: "Janela", l: 1.4, y0: .88, y1: 2.05, cores: [["Moldura", "b", "#fff8ec"], ["Cortina", "c", ""]], ops: [["Largura", "l", [["Estreita", .9], ["Média", 1.4], ["Larga", 1.9]]]] },
  janelao: { nome: "Janelão", l: 1.6, y0: .22, y1: 2.15, cores: [["Moldura", "b", "#fff8ec"], ["Cortina", "c", ""]], ops: [["Largura", "l", [["Estreito", 1], ["Médio", 1.6], ["Largo", 2.3]]]] },
  janelinha: { nome: "Janelinha alta", l: .8, y0: 1.45, y1: 2.05, cores: [["Moldura", "b", "#fff8ec"]] }
};

// ---- a vitrine: o que aparece em cada aba. [tipo, opções, nome se for diferente]
const T = (w, d, t0, t1, t2, nome, o) => ["tapete", Object.assign({ w, d, k: { t0, t1, t2 } }, o), nome], Q = (a, f, nome, mold) => ["quadro", Object.assign({ a, g: 1, k: { mold } }, f ? { f } : null), nome];
export const ABAS = [
  { id: "sala", nome: "Sala", ic: "sofa", p: ["sofa", "sofa2", "poltrona", "poltrona2", "pufe", "tv", "tv2", "mesinha", "mesinha2", "estante", "estante2", "aparador", "som", "piano", "violao", "lareira", "aquario", "fliperama", "relogiope", "biombo", "caminha", "potinho"] },
  { id: "cozinha", nome: "Cozinha", ic: "panela", p: ["geladeira", "geladeira2", ["balcao", {}], ["balcao", { em: "tabua" }, "Balcão com gavetas"], ["balcao", { em: "torradeira" }, "Balcão com torradeira"], "ilha", "fogao", "fogaolenha", "pia", "potinho", "armarioalto", "armarioparede", "mesa", "mesaredonda", "mesapequena", "cadeira", "cadeira2", "microondas", "cafeteira", "maqalgodao", "fruteira", "lixeira"] },
  { id: "quarto", nome: "Quarto", ic: "cama", p: ["camacasal", "camacasal2", "camasolteiro2", ["criado", {}], ["criado", { abajur: true }, "Criado com abajur"], "guardaroupa", "arara", "provador", "comoda", "penteadeira", "espelhope", "mesapc", "mesapc2", "cadeirapc"] },
  { id: "banheiro", nome: "Banheiro", ic: "banheira", p: ["privada", "piabanheiro", "chuveiro", "banheira", "armariobanheiro", "cesto", "espelhooval", "toalheiro", T(.9, .55, "#fff6ea", "#f59bb0", "#fff6ea", "Tapete fofinho", { felpudo: true })] },
  { id: "crianca", nome: "Criança", ic: "blocos", p: ["berco", "trocador", "camasolteiro", "brinquedos", "casaboneca", "cabana", "trem", "ursao", "bau", "estantinha", "cavalete", "lousa", "carteira", ["criado", { lua: true }, "Criado com luz de lua"], "foguete", ["bandeirinhas", { n: 8 }], Q("desenho", "p", "Desenho de criança", "#f2b441")] },
  { id: "quintal", nome: "Quintal", ic: "arvore", p: [["arvore", { s: 1.15 }, "Laranjeira"], ["arvore", { s: .95, flor: true }, "Cerejeira"], ["arvore", { s: 1, flor: true, amarela: true }, "Ipê-amarelo"], ["arvore", { s: .95, liso: true }, "Árvore"], ["pinheiro", { s: .95 }], "arbusto", "buxinho", ["canteiro", { w: 2.1 }], "horta", "balanco", "trampolim", "piscinao", "piscininha", "lago", "escorregador", "gangorra", "mesaxadrez", "piquenique", "gol", "churrasqueira", "mesajardim", "cadeirajardim", "espreguicadeira", "guardasol", ["coqueiro", { s: 1 }], "fogueira", "ofuro", "banco", "fonte", ["pisantes", { n: 7 }], ["pisantes", { n: 7, r: 1 }, "Pedras redondas"], ["cerquinha", { w: 1.5 }], "flamingo", "anao", "correio"] },
  { id: "luzes", nome: "Luzes", ic: "lampada", p: ["abajurpe", "abajurarco", "abajurmesa", "vela", "foguete", "arandela", "varal", "poste", "lanterna"] },
  { id: "enfeites", nome: "Enfeites", ic: "quadro", p: [["planta", { tipo: "costela" }, "Costela-de-adão"], ["planta", { tipo: "ficus" }, "Fícus"], ["planta", { tipo: "espada" }, "Espada-de-são-jorge"], ["planta", { tipo: "cacto" }, "Cacto"], ["planta", { tipo: "bananeira" }, "Bananeira de vaso"], "vasoflor", "suculenta", "trepadeira", T(3.3, 2.2, "#f7e3c6", "#ef7f6d", "#2f8f8a", "Tapete grande"), T(2, 1.4, "#fdeedd", "#8d74c4", "#f2b441", "Tapete médio"), ["tapete", { redondo: 1.2, k: { t0: "#ffe08a", t1: "#ff9d7a", t2: "#fff3dc" } }, "Tapete redondo"], T(2.4, .7, "#fdeedd", "#2f8f8a", "#ef7f6d", "Passadeira"), "capacho",
    Q("sol", "", "Quadro do sol", "#8f5f41"), Q("lua", "", "Quadro da lua", "#c98f5c"), Q("coracao", "", "Quadro de coração", "#8f5f41"), Q("ramo", "", "Quadro de ramo", "#c98f5c"), Q("disco", "q", "Quadro de disco", "#c98f5c"), Q("mar", "p", "Quadro do mar", "#fff3e0"), Q("gato", "", "Quadro do gato", "#3b3450"), Q("frutas", "q", "Quadro de frutas", "#8f5f41"), Q("formas", "", "Quadro de formas", "#3b3450"), Q("montanha", "p", "Quadro da serra", "#c98f5c"), "fotos", "espelhooval", "espelhosol", "relogio", "prateleira", "prateleira2", "alarme", "numero", "portaretrato", "pilhalivros", "globo", "gatinho", "bolo", ["lembranca", { v: "praia" }, "Lembrança da praia"], ["lembranca", { v: "serra" }, "Lembrança da serra"], ["lembranca", { v: "capital" }, "Lembrança da cidade grande"]] }
].map(a => Object.assign(a, { p: a.p.map(x => typeof x === "string" ? [x, null] : x).map(([t, o, nome]) => ({ t, o: o && Object.keys(o).length ? o : null, nome: nome || CAT[t].nome })) }));
export const DESENHOS = [["Sol", "sol"], ["Lua", "lua"], ["Coração", "coracao"], ["Ramo", "ramo"], ["Disco", "disco"], ["Mar", "mar"], ["Gato", "gato"], ["Frutas", "frutas"], ["Formas", "formas"], ["Serra", "montanha"], ["De criança", "desenho"]]; CAT.quadro.ops[0][2] = DESENHOS;
// o nome de um móvel que já está na casa é o mesmo que ele tinha na vitrine: cacto é cacto, não "plantinha"
const QUEM = { lembranca: ["v"], arvore: ["flor", "amarela", "liso"], planta: ["tipo"], quadro: ["a"], balcao: ["em"], criado: ["abajur", "lua"], pisantes: ["r"] };
export function nomeDe(mv){ const q = QUEM[mv.t], o = mv.o || {}; if (q) for (const a of ABAS) for (const e of a.p) if (e.t === mv.t && q.every(k => ((e.o || {})[k] || "") === (o[k] || ""))) return e.nome; return CAT[mv.t].nome; }
