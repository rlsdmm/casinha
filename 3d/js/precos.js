// Casinha 3D · o dinheiro: quanto custa cada coisa, quanto se recebe de volta e o que a peça cara tem de melhor. Só contas, sem desenho.
//  · o saldo sai de duas contas que nunca brigam: e.din.g (tudo que a família já ganhou, guardado com a família) menos P.gasto (tudo que já foi gasto na casa, guardado com a casa)
//  · sem e.din o jogo é livre: nada tem preço, ninguém trabalha e o gasto da casa não muda
//  · construindo, a conta é sempre a diferença entre a casa de quando a obra começou e a de agora: desfazer, ou tirar o que acabou de pôr, devolve tudo
import { CAT, lerOp } from "./catalogo.js?v=30";

export const COMECO = { terreno: 8500, casinha: 2000, predio: 1400, ligar: 2000 }; // com quanto se começa: terreno vazio, casinha simples, ou ligando o dinheiro numa família que já existia
const VOLTA = .6, MURO = 30, TINTA = 4, VAOS = { porta: 180, portafrente: 260, portavidro: 520, passagem: 60, janela: 130, janelao: 340, janelinha: 80 };
const CHAO = { tabua: 5, espinha: 9, azulejo: 6, ladrilho: 9, pastilha: 8, marmore: 16, caquinho: 4, xadrez: 6, tecido: 6, pedra: 9, tijolo: 6, cimento: 3 };
const PRECO = {
  escada: 680, guardasol: 130, coqueiro: 190, fogueira: 340, ofuro: 2900, quiosque: 1800, castelo: 20, ondas: 10, boia: 40, prancha: 220, mirante: 700, placatrilha: 60, lenha: 60, rodagigante: 9000, palco: 5000, coracaofoto: 900, lembranca: 25,
  geladeira: 620, geladeira2: 2100, balcao: 180, ilha: 780, fogao: 480, fogaolenha: 1250, pia: 260, armarioalto: 420, lixeira: 40, mesa: 320, mesaredonda: 280, mesapequena: 150, cadeira: 60, cadeira2: 160, microondas: 290, maqalgodao: 240, cafeteira: 210,
  sofa: 1450, sofa2: 620, poltrona: 580, poltrona2: 340, pufe: 110, mesinha: 180, mesinha2: 90, tv: 1650, tv2: 390, estante: 640, estante2: 290, aparador: 360, som: 720, piano: 4200, violao: 380, lareira: 1900, aquario: 850, fliperama: 2600, relogiope: 780, biombo: 220,
  capacho: 30, privada: 230, piabanheiro: 190, chuveiro: 380, banheira: 1600, cesto: 45, armariobanheiro: 160, camacasal: 1450, camacasal2: 560, berco: 380, trocador: 290, camasolteiro: 620, camasolteiro2: 290, criado: 90, comoda: 430, penteadeira: 690, espelhope: 210, guardaroupa: 760, arara: 170, provador: 420,
  mesapc: 1950, mesapc2: 1200, cadeirapc: 240, brinquedos: 120, casaboneca: 260, cabana: 230, trem: 190, bau: 140, estantinha: 160, cavalete: 260, ursao: 180,
  arvore: 160, pinheiro: 150, arbusto: 50, buxinho: 60, canteiro: 60, horta: 210, balanco: 640, escorregador: 590, gangorra: 310, mesaxadrez: 460, piquenique: 70, telao: 3800, poltronacine: 760, pipoqueira: 640, piscinao: 4200, lago: 1600, gol: 180, lousa: 240, carteira: 150, gondola: 380, hortifruti: 340, freezer: 890, caixa: 720, bancaloja: 260, manequim: 180, baldesflor: 120, vitrinepao: 980, fornopao: 2900, mesacafe: 220, sorveteiro: 1350, mesaprof: 460, armarios: 390, maca: 740, armariomedico: 520, copiadora: 1450, arquivo: 270, letreiro: 160, trampolim: 980, banco: 190, mesajardim: 420, cadeirajardim: 90, espreguicadeira: 280, churrasqueira: 690, fonte: 1700, piscininha: 540, poste: 240, varal: 130, lanterna: 45, cerquinha: 25, pisantes: 60, flamingo: 55, anao: 70, correio: 80,
  planta: 65, vasoflor: 45, suculenta: 20, portaretrato: 30, pilhalivros: 35, globo: 85, vela: 20, gatinho: 40, fruteira: 50, bolo: 45, abajurpe: 160, abajurarco: 340, abajurmesa: 85, foguete: 70,
  armarioparede: 190, prateleira: 80, prateleira2: 95, relogio: 60, quadro: 75, fotos: 60, espelhooval: 110, espelhosol: 190, toalheiro: 35, bandeirinhas: 30, arandela: 95, numero: 25, caminha: 90, potinho: 35, alarme: 340, trepadeira: 55
};
// o que a peça melhor faz a mais: quanto rende cada necessidade, e a frase que explica
const BOA = {
  camacasal: [{ energia: 1.3 }, "Descansa bem mais rápido"], camasolteiro: [{ energia: 1.25 }, "Descansa mais rápido"], geladeira2: [{ fome: 1.35 }, "A comida mata mais a fome"], fogaolenha: [{ diversao: 1.8 }, "Cozinhar fica gostoso"], sofa: [{ diversao: 1.3, energia: 1.35 }, "Diverte e descansa mais"], poltrona: [{ diversao: 1.2, energia: 1.3 }, "Descansa mais"],
  tv: [{ diversao: 1.45 }, "Diverte bem mais"], mesapc: [{ diversao: 1.35 }, "Diverte bem mais"], cadeira2: [{ diversao: 1.6, fome: 1.15 }, "Comer nela é mais gostoso"], banheira: [{ higiene: 1.2, diversao: 1.4 }, "Relaxa de verdade"], piano: [{ diversao: 1.4 }, "Diverte bem mais"], fliperama: [{ diversao: 1.4 }, "Diverte bem mais"], estante: [{ diversao: 1.25 }, "Mais livros, mais diversão"], cadeirapc: [{ diversao: 1.2 }, "Mais confortável pra jogar"], trampolim: [{ diversao: 1.3 }, "Diverte bem mais"]
};
export const melhora = mv => { const b = mv && BOA[mv.t]; return b ? b[0] : null; }, porqueBoa = mv => { const b = mv && BOA[mv.t]; return b ? b[1] : ""; };

export const reais = n => (n < 0 ? "−" : "") + "R$\u00a0" + String(Math.abs(Math.round(n))).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
export function precoDe(m){ // m = { t, o }
  const c = CAT[m.t]; if (!c) return 0; const o = m.o || {}, w = lerOp(m, "w"), d = lerOp(m, "d"); if (m.t === "tapete"){ const a = o.redondo ? 3.14 * o.redondo * o.redondo : (w || 2) * (d || 1.4); return Math.round((40 + a * 55) / 5) * 5; }
  let p = m.t === "portaviz" ? 0 : PRECO[m.t] || 100; if (m.t === "canteiro") p = Math.round((w || 1) * 45 / 5) * 5; if (m.t === "cerquinha" && w) p = Math.round(w * 25 / 5) * 5; if (m.t === "pisantes" && o.n) p = o.n * 12; if (m.t === "balcao" && o.em) p += 50; if (m.t === "criado" && o.abajur) p += 60; if (m.t === "quadro" && o.g) p += o.g * 35; if (m.t === "arvore" && o.flor) p += 60; return p;
}
export const precoItem = it => it.v ? VAOS[it.v] || 100 : precoDe({ t: it.t, o: it.o || undefined });
export const revenda = p => Math.round(p * VOLTA), precoVao = t => VAOS[t] || 100;
export const precoMuro = n => n * MURO, precoTinta = n => n * TINTA, precoChao = (p, n = 1) => (CHAO[p] || 6) * n;

// ---- a lista do que tem na casa, tirada do texto em que ela é guardada
const partes = new Map();
export function lista(txt){
  if (partes.has(txt)) return partes.get(txt); const d = JSON.parse(txt), r = { par: new Map(), piso: new Map(), vaos: {}, moveis: new Map() };
  for (const [dt, l, a, b, s, t] of d.par) for (let k = a; k < b; k++) r.par.set((dt ? "h" : "v") + l + "," + k, [d.est[s], d.est[t]]); for (const [j, a, b, s] of d.piso || []) for (let i = a; i < b; i++) r.piso.set(j + "," + i, d.est[s]); for (const v of d.vaos || []) r.vaos[v.t] = (r.vaos[v.t] || 0) + 1; for (const m of d.moveis) r.moveis.set(m.id, [m.t, precoDe(m)]);
  if (partes.size > 6) partes.delete(partes.keys().next().value); partes.set(txt, r); return r;
}
const nome = s => s.slice(0, s.indexOf("#"));
// quanto custa sair da casa a e chegar na casa b. Negativo = sobrou dinheiro
export function custo(a, b){
  const A = lista(a), B = lista(b); let s = 0, volta = 0; for (const [k, f] of B.par){ const q = A.par.get(k); if (!q) s += MURO; else for (const i of [0, 1]) if (q[i] !== f[i]) s += TINTA; } for (const k of A.par.keys()) if (!B.par.has(k)) volta += MURO;
  for (const [k, e] of B.piso){ const q = A.piso.get(k); if (q !== e) s += precoChao(nome(e)); }
  for (const t of new Set([...Object.keys(A.vaos), ...Object.keys(B.vaos)])){ const n = (B.vaos[t] || 0) - (A.vaos[t] || 0); if (n > 0) s += n * precoVao(t); else volta -= n * precoVao(t); }
  for (const [id, [t, p]] of B.moveis){ const q = A.moveis.get(id); if (!q || q[0] !== t) s += p; else if (p > q[1]) s += p - q[1]; else volta += q[1] - p; } for (const [id, [t, p]] of A.moveis){ const q = B.moveis.get(id); if (!q || q[0] !== t) volta += p; } return Math.round(s - volta * VOLTA);
}
const NADA = '{"v":1,"est":[],"par":[],"piso":[],"vaos":[],"moveis":[]}'; export const valorDe = txt => custo(NADA, txt);
