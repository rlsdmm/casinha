// Casinha 3D · os carinhos: fazer uma coisa só pra alguém, programas a dois, bilhete escondido, doces, a roupa escolhida e o carrinho de algodão doce. Só regra, sem desenho.
//  · mimo = prepara e entrega (a receita termina num passo "par", que leva na mão o item) · duo = chama, a outra pessoa topa, e cada um segue pro seu lugar e espera o outro
//  · e.conv = convite na tela da outra pessoa { n, c, de, para } · e.bil = bilhetes escondidos · e.achou = achados que ninguém leu · e.bilv = os guardados · e.ban = banho preparado
import { hash, paraMundo } from "./base.js?v=25";
import { CAT, usoDe } from "./catalogo.js?v=25";
import { LOTE, lugar } from "./planta.js?v=25";
import { JUNTOS, ACOES, faz, vai, nele } from "./acoes.js?v=25";
import { reais } from "./precos.js?v=25";
import { genero } from "./lacos.js?v=25";
import * as AP from "./apuros.js?v=25";
import * as MM from "./memorias.js?v=25";
import * as FI from "./fichas.js?v=25";
import * as FE from "./festas.js?v=25";
import { naViagem } from "./destinos.js?v=25";
import * as CL from "./clima.js?v=25";
import * as AS from "./asos.js?v=25";

export const DOCEIRA = "doceira", CARRO = 8, TXT_MAX = 140;
export const gosta = (f, d) => (f.doces || []).includes(d) || (d === "arroz" && (f.doces || []).includes("canela"));
const DIA = 1440, grande = p => p.idade === "adulto" || p.idade === "jovem", noite = v => v.hora() >= 18.8 || v.hora() < 5, emCasa = v => (!v.e.onde || !!naViagem(v)) && !v.e.fogo, dela = f => genero(f) === "a" ? "dela" : "dele";
const comb = (s, o) => Object.assign(s, o);
const mot = (v, p, q) => q.par && q.par.a !== p && q.faz && q.faz.priv ? q.nome + " está ocupad" + genero(q.f) : "";

// ---- da geladeira até a mão de quem vai ganhar
function cozinha(v, p, o){
  const f = o.fogo ? vai(v, p, ["fogao"]) : null; if (o.fogo && !f) return v.tem("fogao") ? "O fogão está ocupado" : "Falta um fogão"; const F = f && v.mv.get(f.m), g = vai(v, p, ["geladeira"], F ? { perto: F, espera: 1 } : { espera: 1 }); if (!f && !g) return "Falta uma geladeira"; const b = o.corta && vai(v, p, ["balcao"], { perto: F || v.mv.get(g.m), raio: 5 });
  return [...(g ? [g, faz("pe", "pega", 2.6)] : []), ...(b ? [b, faz("pe", "corta", o.corta, null, { item: "faca" })] : []), ...(f ? [f, faz("pe", "cozinha", o.fogo, { diversao: 5 }, { item: "colher", som: "panela", fumaca: 1 })] : [])];
}
const naCama = q => !!q.vaga && q.vaga.pose === "deita" && !q.desliza;
const entrega = (tipo, q, item, o) => Object.assign({ k: "par", tipo, com: q.id, item }, o);
const mimo = (tipo, o, item) => (v, p, q) => { const L = cozinha(v, p, o); return typeof L === "string" ? L : [...L, entrega(tipo, q, typeof item === "function" ? item(q) : item)]; };
// ---- achar lugar pros dois
const camaDeDois = (v, p, q) => { const o = q.dormindo && q.vaga, L = o ? [o.mv] : v.moveisDe(["camacasal"]).filter(m => m.t && CAT[m.t].vagas.length > 1).sort((a, b) => (p.cama && p.cama[0] === b.id) + (q.cama && q.cama[0] === b.id) - (p.cama && p.cama[0] === a.id) - (q.cama && q.cama[0] === a.id)); return L.find(m => CAT[m.t].vagas.length > 1 && [0, 1].every(i => { const c = v.posto(m.id, i); return c && c.regs.has(v.regiaoDe(p)) && !v.gente.some(g => g !== p && g !== q && ((g.vaga && g.vaga.k === c.k) || g.usa === c.k)); })) || null; };
function mesaDeDois(v, p, q){ // duas cadeiras livres na mesma mesa, de preferência uma na frente da outra
  const M = {}; for (const m of v.moveisDe(["cadeira"])) CAT[m.t].vagas.forEach((_, i) => { const o = v.posto(m.id, i); if (o && o.mesa && o.regs.has(v.regiaoDe(p)) && !v.gente.some(g => g !== p && g !== q && ((g.vaga && g.vaga.k === o.k) || g.usa === o.k))) (M[o.mesa.id || o.mesa] = M[o.mesa.id || o.mesa] || []).push(o); });
  let r = null, md = -1; for (const id in M) for (const a of M[id]) for (const b of M[id]) if (a !== b){ const d = -Math.cos(a.ry - b.ry) * 2 - Math.abs(Math.hypot(a.x - b.x, a.z - b.z) - 1.4) + 9; if (d > md){ md = d; r = { mesa: id, a, b }; } } return r;
}
function gramado(v, p){ let r = null, md = 1e9; const R = v.regiaoDe(p); for (let z = LOTE.z0 + 1.6; z < 11; z += .5) for (let x = LOTE.x0 + 1.6; x < LOTE.x1 - 1.6; x += .5){ if (lugar(x, z) >= 0 || Math.abs(x - 6.5) < 1.1 && z > 8) continue; const d = Math.hypot(x - p.x, z - p.z); if (d < md && v.limpo(x, z, 1.05) && v.mapa.regiao(x, z) === R){ md = d; r = [x, z]; } } return r; }

const CASAL = { cat: "amor", amor: 1, aba: "mimo", base: 0, some: (v, p, q, R) => !R.casal || !emCasa(v) || !(p.nosso || p.mora) || !(q.nosso || q.mora) };
const LAR = { cat: "bem", lar: 1, aba: "mimo", base: 0, some: (v, p) => !grande(p) || !emCasa(v) || !(p.nosso || p.mora) };
const MIMO = { mimo: 1, sentado: 1, perto: .72, min: 11, nec: { social: 14, diversao: 6 } };
const nunca = () => 0, tranquilo = (v, p, q) => !v.magoa(p, q) && !q.dormindo && !q.tranca;

export const JUNTOS_CA = {
  jantarpra: { ...CASAL, ...MIMO, nome: "Cozinhar só pra essa pessoa", rotulo: (v, p, q) => "Cozinhar só pra " + q.nome, frase: "Cozinhar só pra %", ic: "panela", am: 6, ro: 7, trava: v => v.tem("fogao") ? "" : "Falta um fogão", quer: nunca, passos: mimo("jantarpra", { corta: 6, fogo: 13 }, "prato"), fome: 62, sente: null, senteA: ["Cozinhei com carinho", 6, 300], b: ["cozinhou só pra mim", 12, 600] },
  lanchinho: { ...CASAL, ...MIMO, base: .32, nome: "Fazer um lanchinho", rotulo: (v, p, q) => "Fazer um lanchinho pra " + q.nome, frase: "Fazer um lanchinho pra %", ic: "sanduba", am: 4, ro: 4, trava: v => v.tem("geladeira") ? "" : "Falta uma geladeira", quer: (v, p, q, R) => v.tem("geladeira") && R.casal && tranquilo(v, p, q) && q.nec.fome < 62 && R.ro > 30 && v.sorte() < .12 ? 1 : 0, passos: mimo("lanchinho", { corta: 4 }, "sanduba"), fome: 40, senteA: ["Fiz um lanchinho pra quem eu amo", 4, 200], b: ["me trouxe um lanchinho", 8, 360] },
  arrozpra: { ...LAR, ...MIMO, doce: "arroz", nome: "Fazer arroz doce", rotulo: (v, p, q) => "Fazer arroz doce pra " + q.nome, frase: "Fazer arroz doce pra %", ic: "arrozdoce", am: 5, ro: 4, trava: v => v.tem("fogao") ? "" : "Falta um fogão", quer: nunca, passos: mimo("arrozpra", { fogo: 18 }, q => (q.f.doces || []).includes("canela") ? "arrozcanela" : "arrozdoce"), fome: 30, senteA: ["Fiz arroz doce", 4, 240], b: ["fez arroz doce pra mim", 9, 420] },
  brigadeiropra: { ...LAR, ...MIMO, doce: "brigadeiro", nome: "Fazer brigadeiro", rotulo: (v, p, q) => "Fazer brigadeiro pra " + q.nome, frase: "Fazer brigadeiro pra %", ic: "brigadeiro", am: 5, ro: 4, trava: v => v.tem("fogao") ? "" : "Falta um fogão", quer: nunca, passos: mimo("brigadeiropra", { fogo: 11 }, "brigadeiro"), fome: 20, senteA: ["Fiz brigadeiro", 4, 240], b: ["fez brigadeiro pra mim", 9, 420] },
  algodaopra: { ...LAR, ...MIMO, doce: "algodao", nome: "Fazer algodão doce", rotulo: (v, p, q) => "Fazer algodão doce pra " + q.nome, frase: "Levar algodão doce pra %", ic: "algodao", am: 5, ro: 4, some: (v, p, q, R) => LAR.some(v, p) || !v.tem("maqalgodao"), quer: nunca, fome: 12, senteA: ["Fiz algodão doce", 5, 240], b: ["me trouxe algodão doce", 9, 420],
    passos(v, p, q){ const g = vai(v, p, ["maqalgodao"], { espera: 1 }); return g ? [g, faz("pe", "enrola", 9, { diversao: 8 }, { item: "palito", liga: g.m }), entrega("algodaopra", q, "algodao")] : "A máquina está ocupada"; } },
  docedarua: { ...LAR, ...MIMO, doce: "algodao", nome: "Levar algodão doce do carrinho", rotulo: (v, p, q) => "Levar algodão doce do carrinho pra " + q.nome + preco(v), frase: "Levar algodão doce pra %", ic: "algodao", am: 5, ro: 4, some: (v, p, q) => !emCasa(v) || !carro(v) || p.idade === "bebe", trava: (v, p) => podeComprar(v), quer: nunca, fome: 12, senteA: ["Levei um agrado", 5, 240], b: ["me trouxe algodão doce da rua", 10, 420],
    passos(v, p, q){ const g = ateCarro(v, p); return typeof g === "string" ? g : [g, faz("pe", "da", 2.4), { k: "ev", ev: "doce" }, entrega("docedarua", q, "algodao")]; } },
  cafecama: { ...CASAL, dorme: 1, nome: "Levar café na cama", rotulo: (v, p, q) => "Levar café na cama pra " + q.nome, frase: "Levar café na cama pra %", ic: "caneca", nec: {}, am: 0, ro: 0, min: 8, perto: .8, quer: nunca, some: (v, p, q, R) => CASAL.some(v, p, q, R) || v.hora() < 4.5 || v.hora() > 11.5 || !(naCama(q) || v.camaPara(q)), trava: (v, p, q) => q.dormindo && q.nec.energia < 45 ? q.nome + " ainda está com muito sono" : v.tem("geladeira") ? "" : "Falta uma geladeira",
    passos(v, p, q){ const w = !naCama(q) && v.camaPara(q), o = w ? v.posto(w[0], w[1]) : q.vaga; if (!o) return q.nome + " não tem cama livre"; if (w){ v.largaTudo(q); q.s.cmd = v.e.min; v.poe(q, { a: "cafenacama", com: p.id, vaga: w }); q.folga = 0; } const L = cozinha(v, p, { corta: 5 }), c = AP.perto(v, p, o.mv, [.35, .5, .75]); if (typeof L === "string") return L; if (!c) return "Não dá pra chegar perto da cama"; return [...L, comb(c, { item: "bandeja", olha: [o.x, o.z] }), faz("pe", "da", 2, null, { item: "bandeja" }), { k: "ev", ev: "cafecama", com: q.id }, faz("pe", "derrete", 7, { social: 14, diversao: 6 }, { olhaPar: q.id })]; } },
  banhopra: { ...CASAL, mimo: 1, sentado: 1, nome: "Preparar um banho", rotulo: (v, p, q) => "Preparar um banho pra " + q.nome, frase: "Preparar um banho pra %", ic: "banheira", nec: { social: 10 }, am: 4, ro: 5, min: 6, perto: .8, quer: nunca, some: (v, p, q, R) => CASAL.some(v, p, q, R) || !v.tem("banheira"), trava: v => v.vagaLivre(v.nossos()[0] || v.gente[0], ["banheira"]) ? "" : "A banheira está ocupada", senteA: ["Preparei um banho com carinho", 5, 240],
    passos(v, p, q){ const o = v.vagaLivre(p, ["banheira"]), M = o && v.mv.get(o.m), c = M && AP.perto(v, p, M, [.3, .45, .7]); return c ? [c, faz("pe", "baixo", 7, null, { liga: M.id, vapor: 1, som: "agua" }), { k: "ev", ev: "banho", m: M.id, com: q.id }, entrega("banhopra", q, null, { m: M.id })] : "Não dá pra chegar na banheira"; } },
  estrelaspra: { ...CASAL, duo: "verestrelas", nome: "Ver as estrelas juntinhos", rotulo: () => "Ver as estrelas juntinhos", frase: "Ver as estrelas com %", ic: "estrela", nec: { social: 6 }, am: 2, ro: 3, min: 3, perto: .75, base: .4, quer: (v, p, q, R) => R.casal && v.hora() > 19 && v.hora() < 21.7 && R.ro > 35 && tranquilo(v, p, q) && !q.par && v.sorte() < .035 ? 1 : 0, trava: v => !noite(v) ? "Só depois que escurecer" : CL.agora(v).n > .5 ? "O céu está fechado hoje" : "" },
  encontro: { ...CASAL, duo: "jantarvela", nome: "Encontro em casa", rotulo: (v, p, q) => "Encontro em casa: jantar, velas e dança", frase: "Encontro em casa com %", ic: "vela", nec: { social: 6 }, am: 3, ro: 4, min: 3.4, perto: .75, quer: nunca, trava: (v, p, q) => !v.tem("fogao") ? "Falta um fogão" : v.hora() < 16.5 && v.hora() > 1 ? "Combina mais com o fim do dia" : mesaDeDois(v, p, q) ? "" : "Falta uma mesa com duas cadeiras livres" },
  conchinha: { ...CASAL, duo: "deconchinha", dorme: 1, nome: "Dormir de conchinha", rotulo: () => "Dormir de conchinha", frase: "Dormir de conchinha com %", ic: "cama", nec: { social: 5 }, am: 2, ro: 3, min: 2.6, perto: .5, quer: nunca, trava: (v, p, q) => !camaDeDois(v, p, q) ? "Falta uma cama de casal livre" : !(v.hora() >= 20 || v.hora() < 5) && p.nec.energia > 60 ? "Ainda está cedo pra dormir" : "",
    passos(v, p, q){ if (!q.dormindo) return [{ k: "par", tipo: "conchinha", com: q.id }]; const m = camaDeDois(v, p, q); return m ? deitar(m, q.vaga && q.vaga.v === 0 ? 1 : 0, q, 1) : "Falta uma cama de casal livre"; } }, // já dormiu: deita do lado sem acordar
  bilhetinho: { ...LAR, dorme: 1, janela: 1, nome: "Esconder um bilhetinho", rotulo: (v, p, q) => "Esconder um bilhetinho pra " + q.nome, frase: "Fazer uma surpresa", ic: "carta", nec: {}, am: 0, min: 1, perto: 1, quer: nunca, some: (v, p, q) => LAR.some(v, p) || !q.nosso || q.idade === "bebe" }
};
const SO_CASA = { em: [], fora: 1, nec: {} };
const junto = (com, lim) => faz("", null, 1, null, { ate: "par", com, lim, soc: 1 });
const deitar = (m, vaga, q, maior) => [{ k: "ir", m: m.id, v: vaga, sono: 1 }, faz("", "dorme", 540, { energia: 96, diversao: 6, social: 14 }, { priv: 1, sono: 1, ate: "descansado", conch: q.id, maior: maior ? 1 : 0 }), faz("pe", "espreguica", 2.4)];
export const ACOES_CA = {
  verestrelas: { ...SO_CASA, nome: "Ver as estrelas", ger: "Vendo as estrelas", ic: "estrela", passos(v, p, a, q){ const [x, z] = a.acao.pos, s = a.acao.lado; return [{ k: "irx", x: x + s * .33, z, olha: [x + s * .33, z + 1] }, comb(junto(q.id, 25), { pose: "pe", gesto: "ouve" }), faz("deita", "toma", 34, { diversao: 34, social: 26, energia: 5 }, { h: .05, trav: -.8, soc: 1, canga: [x, z], ceu: 1, com: q.id }), faz("pe", "espreguica", 2)]; }, sente: ["Vimos as estrelas juntinhos", 11, 600] },
  jantarvela: { ...SO_CASA, nome: "Encontro em casa", ger: "Num encontro em casa", ic: "vela", passos(v, p, a, q){
    const A = a.acao, c = { k: "ir", m: A.pos[0], v: A.pos[1], item: A.lado < 0 ? "prato" : null }, come = [c, junto(q.id, A.lado < 0 ? 30 : 75), faz("", "come", 20, { fome: 60, diversao: 18, social: 24 }, { item: "prato", soc: 1, vela: A.mesa, musica: A.lado < 0 ? "eu" : undefined, tom: "lenta", com: q.id })];
    if (A.lado > 0){ const g = vai(v, p, ["guardaroupa"]); return [...(g ? [g, faz("pe", "pega", 2.5), { k: "ev", ev: "roupa" }, faz("pe", "arruma", 2.5)] : []), ...come]; }
    const L = cozinha(v, p, { corta: 5, fogo: 11 }); return typeof L === "string" ? L : [...L, ...come, { k: "par", tipo: "dancarjunto", com: q.id }]; }, sente: ["Que encontro gostoso", 14, 900] },
  deconchinha: { ...SO_CASA, nome: "Dormir de conchinha", ger: "Dormindo de conchinha", ic: "cama", passos(v, p, a, q){ const A = a.acao; return deitar({ id: A.pos[0] }, A.pos[1], q, A.lado < 0); } },
  cafenacama: { ...SO_CASA, nome: "Tomar café na cama", ger: "Tomando café na cama", ic: "caneca", passos: (v, p, a) => p.vaga && p.vaga.pose === "deita" || a.acao.vaga ? [...(a.acao.vaga ? [{ k: "ir", m: a.acao.vaga[0], v: a.acao.vaga[1] }, faz("nacama", "ouve", 1, { energia: 3 }, { ate: "par", cafe: 1, com: a.acao.com }), { k: "ev", ev: "temcafe" }] : []), faz("nacama", "surpresa", 3, null, { item: "bandeja" }), faz("nacama", "come", 16, { fome: 52, diversao: 14, energia: 8, social: 8 }, { item: "bandeja", soc: 1 })] : null },
  banhopronto: { nome: "Entrar no banho preparado", ger: "No banho preparado com carinho", ic: "banheira", em: ["banheira"], base: .9, nec: { higiene: 90, diversao: 26 }, some: (v, p) => !v.e.ban || v.e.ban.para !== p.id || v.e.ban.ate < v.e.min, serve: (v, m) => !!v.e.ban && v.e.ban.m === m.id, passos(v, p, a){ const c = v.e.ban && vai(v, p, ["banheira"], { so: v.e.ban.m, espera: 1 }); return c && [c, faz("", "relaxa", 28, { higiene: 95, diversao: 34, energia: 10 }, { fecha: 1, priv: 1, vapor: 1, petala: 1, liga: c.m }), { k: "ev", ev: "banhou" }]; } },
  esconder: { ...SO_CASA, nome: "Fazer uma surpresa", ger: "Fazendo uma surpresa", ic: "coracao", passos(v, p, a){ const m = v.mv.get(a.acao.m), c = m && AP.perto(v, p, m); return c ? [faz("pe", "le2", 4, null, { item: "bilhete" }), comb(c, { item: "bilhete" }), faz("pe", "baixo", 2.4, null, { item: "bilhete" }), { k: "ev", ev: "escondeu" }] : "Não achou onde esconder"; } },
  vestir: { ...SO_CASA, nome: "Trocar de roupa", ger: "Trocando de roupa", ic: "camiseta", passos(v, p, a){ const c = nele(v, p, { movel: a.acao.m }, ["guardaroupa"], { espera: 1 }); return c && [c, faz("pe", "pega", 2.5), { k: "ev", ev: "vestiu" }, faz("pe", "arruma", 2.5)]; } },
  algodaodoce: { nome: "Fazer algodão doce", ger: "Fazendo algodão doce", ic: "algodao", em: ["maqalgodao"], base: .04, nec: { diversao: 22, fome: 8 }, pref: .8, hora: h => h > 13 && h < 20 ? 1 : .15, some: (v, p) => !grande(p), passos(v, p, a){ const g = nele(v, p, a, ["maqalgodao"], { espera: 1 }); return g && [g, faz("pe", "enrola", 9, { diversao: 8 }, { item: "palito", liga: g.m }), faz("pe", "lambe", 12, { diversao: 14, fome: 10 }, { item: "algodao", soc: 1 }), { k: "ev", ev: "comeudoce", d: "algodao" }]; } },
  arrozdoce: { nome: "Fazer arroz doce", ger: "Fazendo arroz doce", ic: "arrozdoce", em: ["fogao"], base: .02, nec: { diversao: 12, fome: 20 }, pref: .5, hora: h => h > 14 && h < 17.5 ? 1 : .1, some: (v, p) => !grande(p), pode: (v, p) => v.vagaLivre(p, ["fogao"]) ? true : "O fogão está ocupado", passos(v, p){ const L = cozinha(v, p, { fogo: 18 }); return typeof L === "string" ? L : [...L, faz("pe", "come", 12, { fome: 30, diversao: 8 }, { item: (p.f.doces || []).includes("canela") ? "arrozcanela" : "arrozdoce", soc: 1 }), { k: "ev", ev: "comeudoce", d: "arroz" }]; } },
  comprardoce: { ...SO_CASA, nome: "Comprar algodão doce", ger: "Comprando algodão doce", ic: "algodao", passos(v, p){ const g = ateCarro(v, p); return typeof g === "string" ? g : [g, faz("pe", "da", 2.4), { k: "ev", ev: "doce" }, faz("pe", "lambe", 13, { diversao: 24, fome: 12 }, { item: "algodao", soc: 1 }), { k: "ev", ev: "comeudoce", d: "algodao" }]; } }
};

// ---- quem precisa dizer sim na própria tela. Conversa, carinho de surpresa e provocação não perguntam
const PERGUNTA = new Set(["abracar", "brincarjunto", "pegapega", "dancarjunto", "beijar", "namorar", "pedircasamento", "casar", "tentarbebe", "adotar", "adotarbebe", "estrelaspra", "encontro", "conchinha", "asos"]);
export const pergunta = (v, c) => { const q = v.de.get(c.com); return c.t === "fazer" && !c.ok && PERGUNTA.has(c.a) && !!q && !q.dormindo; };
export function convida(v, c, de, para){ v.e.conv = { n: v.e.n++, c: Object.assign({ t: "fazer", p: c.p, a: c.a, com: c.com }, AS.CANTOS[c.ond] ? { ond: c.ond, cam: c.cam ? 1 : 0 } : null), de, para }; v.pensa(v.de.get(c.p), "carta", 3); }
export function cansou(v){ const C = v.e.conv; if (!C) return; v.e.conv = null; v.avisa("relogio", "O convite de " + v.nome(C.c.p) + " ficou sem resposta", v.de.get(C.c.p) || null); }
export const dizConvite = (v, C) => { if (C.c.a === "asos") return AS.diz(v, C); const T = JUNTOS[C.c.a], a = v.nome(C.c.p), b = v.nome(C.c.com); return a + ({ abracar: " quer um abraço de " + b, beijar: " quer beijar " + b, dancarjunto: " chamou " + b + " pra dançar juntinho", brincarjunto: " chamou " + b + " pra brincar", pegapega: " chamou " + b + " pra brincar de pega-pega", namorar: " quer pedir " + b + " em namoro", pedircasamento: " quer pedir a mão de " + b, casar: " quer casar agora com " + b, dancarchuva: " chamou " + b + " pra dançar na chuva", boladeneve: " quer fazer guerra de bola de neve com " + b, estrelaspra: " chamou " + b + " pra ver as estrelas", encontro: " chamou " + b + " pra um encontro em casa", conchinha: " quer dormir de conchinha com " + b }[C.c.a] || " chamou " + b + ": " + T.nome.toLowerCase()); };

const limpaTexto = t => String(t == null ? "" : t).replace(/[<>\u0000-\u0009\u000b-\u001f\u200b-\u200f\u2028-\u202e]/g, "").replace(/[ ]+/g, " ").replace(/\n{2,}/g, "\n").trim().slice(0, TXT_MAX);
const LUGARES = ["geladeira", "guardaroupa", "cafeteira", "pia", "piabanheiro", "sofa", "poltrona", "mesapc", "comoda", "arara", "camacasal", "camasolteiro", "fogao", "estante"];
export function aplicar(v, c){
  const e = v.e;
  if (c.t === "topa"){ const C = e.conv; if (!C || C.n !== c.n) return false; e.conv = null; const p = v.de.get(C.c.p), q = v.de.get(C.c.com); if (!p || !q) return false; if (c.sim < 0){ v.avisa("carta", v.nome(C.c.p) + " deixou o convite pra lá", null); return true; } if (!c.sim){ v.avisa("balao", v.nome(C.c.com) + ": “Agora não, mais tarde!”", q); v.pensa(q, "relogio", 3); return true; } if (q.acao && q.acao.auto && !q.par) v.largaTudo(q); q.s.cmd = e.min; v.pensa(q, "coracao", 3); return v.aplicar(Object.assign({}, C.c, { ok: 1 })); }
  if (c.t === "li"){ const x = (e.achou || []).find(b => b.id === c.id); if (!x) return false; e.achou = e.achou.filter(b => b !== x); e.bilv = [...(e.bilv || []), Object.assign({}, x, { lido: Math.round(e.min) })].slice(-40); return true; }
  const p = v.de.get(c.p); if (!p || !p.nosso) return false;
  if (c.t === "bilhetinho"){ const txt = limpaTexto(c.txt), f = v.ficha(c.com); if (!txt || !f || !e.fam.includes(c.com) || c.com === p.id || !grande(p) || e.onde) return false; const L = v.moveis.filter(m => LUGARES.includes(usoDe(m)) && AP.perto(v, p, m) && !(e.bil || []).some(b => b.m === m.id && b.para === c.com)); if (!L.length){ v.avisa("carta", "Não tem onde esconder um bilhete", p); return false; } const bons = L.filter(m => usoDe(m) !== "camasolteiro" && LUGARES.indexOf(usoDe(m)) < 8), m = (bons.length ? bons : L)[Math.floor(v.sorte() * (bons.length || L.length))]; return manda(v, p, { a: "esconder", m: m.id, com: c.com, txt, ap: c.ap ? String(c.ap).slice(0, 24) : null }); }
  if (c.t === "roupa"){ const n = c.n | 0; if (n < 0 || n > 2 || !c.f) return false; return manda(v, p, { a: "vestir", m: c.m, look: n, f: { ap: soRoupa(c.f.ap || {}), roupas: (c.f.roupas || []).slice(0, 3) } }); }
  return false;
}
const soRoupa = a => { const r = {}; for (const k of ["cima", "baixo", "sapato", "sola", "meia", "chapeu"]) if (a[k] !== undefined) r[k] = a[k]; return r; };
function manda(v, p, a){ if (p.s.pl && p.s.pl.k === "trab") return false; p.s.cmd = v.e.min; if (p.acao && p.acao.auto) v.larga(p); p.s.fila = p.s.fila.filter(x => !x.auto || x === p.acao); if (p.s.fila.length >= 8){ v.avisa("relogio", "A fila de " + p.nome + " já está cheia", p); return false; } v.poe(p, a); p.folga = 0; return true; }
export const minha = t => t === "topa" || t === "li" || t === "bilhetinho" || t === "roupa";

// ---- o que acontece no meio das receitas
const EV = new Set(["cafecama", "temcafe", "banho", "banhou", "escondeu", "vestiu", "doce", "comeudoce"]);
export const meu = ev => EV.has(ev);
export function evento(v, p, s){
  const e = v.e;
  if (s.ev === "cafecama"){ const q = v.de.get(s.com); if (!q || !naCama(q)){ v.falha(p, (q ? q.nome : "Quem ia ganhar") + " já levantou"); return; } if (q.acao && q.acao.a === "cafenacama") q.acao.veio = 1; else { v.largaTudo(q); q.s.cmd = e.min; v.poe(q, { a: "cafenacama", com: p.id }); q.folga = 0; } ganha(v, p, q, "Café na cama", 12, 9); v.sente(p, "Levei café na cama", 6, 300); }
  else if (s.ev === "temcafe"){ if (!p.acao.veio) v.falha(p, "O café não veio"); }
  else if (s.ev === "banho") e.ban = { m: s.m, para: s.com, de: p.id, ate: Math.round(e.min + 100) };
  else if (s.ev === "banhou"){ const b = e.ban; e.ban = null; const de = b && v.de.get(b.de); if (b) v.sente(p, "Um banho preparado só pra mim", 13, 600); if (de) v.sinal(de, p, v.mexe(de, p, 4, 5)); }
  else if (s.ev === "escondeu"){ const a = p.acao; e.bil = [...(e.bil || []), { id: "b" + e.n++, de: p.id, para: a.com, m: a.m, txt: a.txt, ap: a.ap, em: Math.round(e.min) }].slice(-12); v.pensa(p, "coracao", 3); v.sente(p, "Deixei uma surpresa escondida", 5, 240); }
  else if (s.ev === "vestiu"){ const a = p.acao, f = p.f; FI.aplicar(v, { t: "ficha", p: p.id, f: Object.assign({}, f, { ap: Object.assign({}, f.ap, a.f.ap), roupas: a.f.roupas }) }); p.s.roupa = a.look; v.sente(p, "Roupa escolhida a dedo", 4, 240); }
  else if (s.ev === "doce"){ if (!carro(v)) return v.falha(p, "O carrinho já foi embora"); if (podeComprar(v)) return v.falha(p, podeComprar(v)); if (e.din) e.din = { g: e.din.g - CARRO }; const d = v.de.get(DOCEIRA); d.s.pl.t = Math.min(d.s.pl.t, 40); v.pensa(d, "algodao", 2.5); }
  else if (s.ev === "comeudoce") gosta(p.f, s.d) ? v.sente(p, "Comi meu doce preferido", 10, 420) : v.sente(p, "Docinho gostoso", 5, 200);
}
// p fez uma coisa pra q
function ganha(v, p, q, oque, bom, ro){ v.sinal(p, q, v.mexe(p, q, 6, v.podeAmar(p, q) && v.rel(p, q).casal ? ro : 0)); v.sente(q, oque + ", de " + p.nome, bom, 600); if (v.rel(p, q).casal) MM.marca(v, q.id, "mimo", p.id, null, oque.toLowerCase()); }
export function depois(v, o){
  const { a, b, tipo } = o, T = JUNTOS[tipo], e = v.e;
  if (T.mimo && T.b){ b.nec.fome = Math.min(100, b.nec.fome + (T.fome || 0)); const ama = T.doce && gosta(b.f, T.doce); v.sente(b, ama ? a.nome + " trouxe meu doce preferido" : a.nome + " " + T.b[0], ama ? 17 : T.b[1], ama ? 900 : T.b[2]); if (ama){ v.sinal(a, b, v.mexe(a, b, 6, v.rel(a, b).casal ? 6 : 0)); v.pensa(b, "coracao", 4); if (a.nosso && !a.acao.auto) v.avisa(T.ic, b.nome + " amou: é o doce preferido " + dela(b.f) + "!", b); } if (v.rel(a, b).casal && !(a.acao && a.acao.auto)) MM.marca(v, b.id, "mimo", a.id, null, T.nome.toLowerCase().replace("fazer ", "").replace("cozinhar só pra essa pessoa", "um jantar só pra mim").replace("levar ", "")); }
  if (tipo === "banhopra" && e.ban && e.ban.para === b.id){ v.sente(b, a.nome + " preparou um banho pra mim", 6, 300); (v.duos || (v.duos = [])).push({ so: b.id, m: e.ban.m }); }
  if (tipo === "passeiocarro") CR.sai(v, a.id, [b.id]);
  if (T.duo) (v.duos || (v.duos = [])).push({ a: a.id, b: b.id, duo: T.duo, auto: a.acao && a.acao.auto, ond: a.acao && a.acao.ond, cam: a.acao && a.acao.cam });
}
function combina(v, d){ // os dois toparam: cada um vai pro seu canto
  if (d.so){ const q = v.de.get(d.so); if (!q || q.s.fila.some(a => a.a === "banhopronto")) return; if (q.acao && q.acao.auto) v.largaTudo(q); q.s.cmd = v.e.min; v.poe(q, { a: "banhopronto", m: d.m }); q.folga = 0; return; }
  const a = v.de.get(d.a), b = v.de.get(d.b); if (!a || !b) return; let A = null, B = null, o = {}; const nao = t => v.avisa(ACOES[d.duo].ic, t, a);
  if (d.duo === "ficarasos"){ const c = AS.canto(v, a, b, d.ond || "quarto"); if (typeof c === "string") return nao(c); A = c.a; B = c.b; o = { ond: d.ond || "quarto", cam: d.cam ? 1 : 0, m: c.m, l: c.l, olha: [c.x, c.z] }; }
  else if (CL.meuDuo(d.duo)){ const g = CL.ondeDuo(v, a, d.duo); if (!g) return nao("Falta espaço no quintal"); A = B = g; }
  else if (d.duo === "verestrelas"){ const g = gramado(v, a); if (!g) return nao("Falta um pedaço de grama livre pra deitar"); A = B = g; }
  else if (d.duo === "jantarvela"){ const m = mesaDeDois(v, a, b); if (!m) return nao("Falta uma mesa com duas cadeiras livres"); A = [m.a.m, m.a.v]; B = [m.b.m, m.b.v]; o = { mesa: m.mesa }; }
  else { const m = camaDeDois(v, a, b); if (!m) return nao("Falta uma cama de casal livre"); const i = a.cama && a.cama[0] === m.id ? a.cama[1] : b.cama && b.cama[0] === m.id ? 1 - b.cama[1] : 0; A = [m.id, i]; B = [m.id, 1 - i]; }
  for (const p of [a, b]){ v.largaTudo(p); p.s.cmd = d.auto ? p.s.cmd : v.e.min; } const x = d.auto ? { auto: 1 } : {}; v.poe(a, Object.assign({ a: d.duo, com: b.id, pos: A, lado: -1, ok: 1 }, o, x)); v.poe(b, Object.assign({ a: d.duo, com: a.id, pos: B, lado: 1, ok: 1 }, o, x)); a.folga = b.folga = 0;
}
// esperar o outro chegar: vale também se ele desistiu ou se já passou da hora
export function chegou(v, p, s){ const q = v.de.get(s.com); if (s.cafe) return !!p.acao.veio || s.t > 3 && !(q && q.s.fila.some(a => a.a === "cafecama")); if (!q || !q.acao || !p.acao || q.acao.a !== p.acao.a || s.t > (s.lim || 30)) return true; return q.passos.slice(0, q.k + 1).some(x => x.ate === "par"); }

// ---- bilhete: acha quem usa o móvel onde ele está. Depois de um dia, acha de qualquer jeito
export function usou(v, p){
  const L = v.e.bil; if (!L || !L.length || !p.nosso || p.par || (p.faz && p.faz.sono)) return; const m = v.emUso(p), x = L.find(b => b.para === p.id && v.e.min - b.em > 30 && (m && m.id === b.m || !v.mv.has(b.m) || v.e.min - b.em > 780)); if (!x) return;
  v.e.bil = L.filter(b => b !== x); v.e.achou = [...(v.e.achou || []), x]; v.sente(p, "Achei um bilhete de " + v.nome(x.de), 13, 720); v.pensa(p, "carta", 5); const q = v.ficha(x.de) && v.e.fam.includes(x.de); if (q){ v.mexe(x.de, p, 5, 0); const R = v.rel(x.de, p); if (R.casal) R.ro = Math.min(100, R.ro + 5); }
}

// ---- conchinha: os dois dormindo na mesma cama, um abraçado no outro
export function concha(v, p){ const o = p.vaga; if (!o || !p.dormindo || p.desliza || CAT[o.mv.t].vagas.length < 2) return null; const q = v.gente.find(g => g !== p && g.vaga && g.vaga.m === o.m && g.dormindo && !g.desliza); if (!q) return null; const x = p.faz && p.faz.conch === q.id ? p.faz.maior : q.faz && q.faz.conch === p.id ? 1 - q.faz.maior : null; if (x == null) return null; return { maior: x, rumo: (o.g.x < 0 ? 1 : -1) * (x ? 1 : -1), q }; }

// alguém está trazendo café: dá pra dormir mais um pouquinho
export const vemCafe = (v, p) => v.gente.some(q => q.acao && q.acao.a === "cafecama" && q.acao.com === p.id);

// ---- o carrinho de algodão doce
export const carro = v => { const d = v.de.get(DOCEIRA); return d && !d.some && d.s.pl && d.s.pl.k === "doceira" && d.s.pl.x == null ? d : null; };
const preco = v => v.e.din ? " (" + reais(CARRO) + ")" : "", podeComprar = v => !v.e.din || v.saldo >= CARRO ? "" : "Falta dinheiro";
function ateCarro(v, p){ const d = carro(v); if (!d) return "O carrinho já foi embora"; return AP.perto(v, p, { x: d.x, z: d.z, ry: 0 }, [.55, .7, .9]) || "Não dá pra chegar no carrinho"; }
export function opcoesCarro(v, p, q){ if (q.id !== DOCEIRA || p.idade === "bebe") return []; const m = carro(v) ? podeComprar(v) : "Espere o carrinho parar"; return [{ a: "comprardoce", cat: "bem", nome: "Comprar algodão doce" + preco(v), ic: "algodao", com: q.id, pode: !m, motivo: m }]; }
export const temCarro = d => { const f = FE.DATAS.find(x => x.d === ((d % 28) + 28) % 28); return !!(f && ["junina", "criancas"].includes(f.id)) || hash("algodao" + d) % 5 < 2; };
export function vende(R, p, h){ // passa devagar, para no portão um tempo e segue
  const v = R.v, pl = p.s.pl; if (pl.x != null){ if (R.segue(p, pl.x, pl.z, h * .6)){ pl.x = null; pl.t = 0; p.cam = null; v.avisa("algodao", "O carrinho de algodão doce parou aqui na frente!", p); } return; }
  v.vira(p, -.75, h); pl.t += h; p.gesto = pl.t % 14 < 3 ? "aceno" : null; if (pl.t > 55 && !v.gente.some(q => q.acao && (q.acao.a === "comprardoce" || q.acao.a === "docedarua"))){ const c = R.ponta(-1, 0) || [-3, 12.1]; p.s.pl = { k: "sai", g: pl.g, n: 0, x: c[0], z: c[1] }; p.cam = null; p.gesto = null; }
}
export function tique(v){
  const e = v.e; if (v.duos) for (const d of v.duos.splice(0)){ const L = d.so ? [d.so] : [d.a, d.b]; if (L.some(id => { const p = v.de.get(id); return p && p.par; })) v.duos.push(d); else combina(v, d); }
  if (e.ban && (e.ban.ate < e.min || !v.mv.has(e.ban.m)) && !v.gente.some(p => p.acao && p.acao.a === "banhopronto")) e.ban = null; if (e.conv && (!v.convida || !v.de.has(e.conv.c.p) || !v.de.has(e.conv.c.com))) e.conv = null;
  for (const p of v.gente) if (!p.dormindo) p.concha = 0; else if (p.nosso && p.faz && p.vaga){ const c = concha(v, p); if (c){ if ((p.concha = (p.concha || 0) + 1) === 90){ v.sente(p, "Dormi de conchinha", 13, 960); if (c.maior) v.sinal(p, c.q, v.mexe(p, c.q, 5, 6)); } } else if (!p.faz.viu && CAT[p.vaga.mv.t].vagas.length > 1 && p.faz.t > 12){ const q = v.gente.find(g => g !== p && g.nosso && g.vaga && g.vaga.m === p.vaga.m && g.dormindo && !g.desliza); if (q){ p.faz.viu = 1; const R = v.rel(p, q); if (R.casal && R.ro > 40 && !v.magoa(p, q) && !q.faz.conch && v.sorte() < .45){ p.faz.conch = q.id; p.faz.maior = 1; } } } } // casal que está bem às vezes se ajeita sozinho
  if (!v.rua || e.onde) return; const H = v.hora(), d = Math.floor((e.min - 300) / DIA); if (e.car !== d && H > 14.3 && H < 18){ if (!temCarro(d) || e.fogo){ e.car = d; return; } if (v.de.has(DOCEIRA) || !v.rua.aberto() || H < 14.3 + (hash("hora" + d) % 20) / 10) return; const k = v.mapa.perto(8.6, 12.5, 9), M = v.mapa; e.car = d; if (k < 0) return; const x = M.cx(k % M.w), z = M.cz(k / M.w | 0); v.rua.chega([DOCEIRA], 1, () => ({ k: "doceira", x, z, t: 0 })); }
}

// o que os dois fazem com as mãos: [gesto de a, gesto de b, item de a, item de b]
const NA_MAO = { jantarpra: "prato", lanchinho: "sanduba", brigadeiropra: "brigadeiro", algodaopra: "algodao", docedarua: "algodao" };
export function cena(tipo, k, v, F, H, o){
  if (tipo === "banhopra"){ if (k < .5) F("fala"); return [null, k < .35 ? "ouve" : "surpresa"]; } if (tipo === "estrelaspra" || tipo === "encontro" || tipo === "conchinha" || tipo === "asos"){ if (k < .6) F(); return k < .6 ? null : ["viva", "derrete"]; }
  const T = JUNTOS[tipo]; if (!T || !T.mimo) return null; const it = tipo === "arrozpra" ? (o.b.f.doces || []).includes("canela") ? "arrozcanela" : "arrozdoce" : NA_MAO[tipo], lambe = it === "algodao"; if (k < .2) return ["da", "surpresa", it]; if (k < .86) return ["derrete", lambe ? "lambe" : "come", null, it]; return [o.a.vaga || o.b.vaga || !v ? "ri" : "viva", "derrete"];
}
