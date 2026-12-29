// Casinha 3D · os cursos da faculdade e quem tem diploma de quê. Sem importar nada: empregos.js lê daqui, e a regra (faculdade.js) também.
export const COMECA = 2; // com diploma da área, o emprego já começa neste cargo (0 é o primeiro)
// n = quantas aulas · em = empregos que o diploma ajuda · gosta = jeitos que combinam
export const CURSOS = [
  { id: "medicina", nome: "Medicina", ic: "coracao", n: 16, em: ["hospital"], gosta: ["organizado", "nerd"], sab: "raciocinio" },
  { id: "computacao", nome: "Computação", ic: "controle", n: 12, em: ["computador"], gosta: ["nerd", "timido"], sab: "raciocinio" },
  { id: "administracao", nome: "Administração", ic: "carta", n: 12, em: ["escritorio"], gosta: ["organizado", "sociavel"], sab: "raciocinio" },
  { id: "pedagogia", nome: "Pedagogia", ic: "livro", n: 12, em: ["escola"], gosta: ["sociavel", "brincalhao"], sab: "conversa" },
  { id: "gastronomia", nome: "Gastronomia", ic: "panela", n: 12, em: ["restaurante", "padaria"], gosta: ["cozinheiro", "comilao"], sab: "cozinha" },
  { id: "artes", nome: "Artes", ic: "pincel", n: 12, em: ["arte"], gosta: ["artista", "romantico"], sab: "pintura" },
  { id: "musicas", nome: "Música", ic: "violao", n: 12, em: ["musica"], gosta: ["artista", "paquerador"], sab: "musica" },
  { id: "paisagismo", nome: "Paisagismo", ic: "flor", n: 12, em: ["jardim"], gosta: ["jardineiro", "aventureiro"], sab: "jardim" }
];
const DE = new Map(CURSOS.map(c => [c.id, c])); export const curso = id => DE.get(id) || null;
export const diplomas = (v, id) => ((v.e.p[id] || {}).dip || []).filter(c => DE.has(c));
export const formado = (v, id, emprego) => diplomas(v, id).some(c => DE.get(c).em.includes(emprego));
