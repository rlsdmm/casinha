// Casinha 3D · festas em casa e as datas do ano. Só regra, sem desenho (os enfeites são de enfeites.js).
//  · e.fes = { t: tipo, ini, fim, conv: [convidados], vem: [quem falta chegar], pago, on: 1 já começou, ok: { meta: quem ou quantos }, clima, n } · e.fesja = { n: quantas, ult: última { t, nota, pts, dia, conv } }
//  · a festa vale pelo que acontece nela: cada tipo tem quatro coisas pra fazer, e o humor dos convidados completa. Não existe festa que dá errado: a pior nota é "calma"
//  · o ano tem 28 dias, com sete datas. Na data a casa se enfeita sozinha e aparece a festa daquele dia
import { festaDeHoje } from "./casal.js?v=32";
import * as PD from "./predio.js?v=32";
import { menor } from "./fases.js?v=32";
import { P, lugar } from "./planta.js?v=32";
import { clamp } from "./base.js?v=32";
import { reais } from "./precos.js?v=32";
import { podeVisitar } from "./visita.js?v=32";
import * as MM from "./memorias.js?v=32";
import * as HI from "./historias.js?v=32";

const DIA = 1440, hoje = v => Math.floor((v.e.min - 300) / DIA), junta = l => l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " e " + l[l.length - 1];
export const CONVIDADOS = 6, DURA = 240, ANO = 28;
// ---- as datas. acao = o que dá pra fazer só nesse dia; fala = o aviso da manhã
export const DATAS = [
  { d: 4, id: "carnaval", nome: "Carnaval", ic: "nota", fala: "É carnaval! A casa amanheceu cheia de fita colorida", acao: "Cair na folia", dia: ["Dia de carnaval", 6] },
  { d: 8, id: "pascoa", nome: "Páscoa", ic: "flor", fala: "É Páscoa! Tem ovo de chocolate escondido no jardim", acao: "Caçar ovos no jardim", dia: ["Dia de Páscoa", 5] },
  { d: 12, id: "namorados", nome: "Dia dos Namorados", ic: "coracao", fala: "É Dia dos Namorados. Hoje um carinho entre o casal vale mais", dia: null },
  { d: 16, id: "junina", nome: "Festa junina", ic: "fogo", fala: "É dia de festa junina! Tem fogueira e bandeirinha no jardim", acao: "Dançar em volta da fogueira", dia: ["Dia de São João", 6] },
  { d: 21, id: "criancas", nome: "Dia das Crianças", ic: "blocos", fala: "É Dia das Crianças! Tem balão com surpresa no jardim", acao: "Estourar um balão", dia: ["Dia das Crianças", 5] },
  { d: 25, id: "natal", nome: "Natal", ic: "presente", fala: "É Natal! Tem presente embaixo da árvore do jardim", acao: "Abrir um presente", dia: ["Dia de Natal", 8] },
  { d: 27, id: "virada", nome: "Noite de ano-novo", ic: "estrela", fala: "Hoje é a última noite do ano. À meia-noite tem fogos", acao: "Fazer um pedido pro ano que vem", dia: ["Hoje o ano vira", 5] }
];
export const dataDe = d => DATAS.find(x => x.d === ((d % ANO) + ANO) % ANO) || null, dataHoje = v => dataDe(hoje(v));
export function proximas(v, n = 3){ const h = hoje(v), L = []; for (let i = 0; i <= ANO && L.length < n; i++){ const x = dataDe(h + i); if (x) L.push(Object.assign({ em: i }, x)); } return L; }
export const anoDe = v => Math.floor(hoje(v) / ANO) + 1;

// ---- os tipos. h = que horas pode começar; pede = um destes móveis; metas = [chave, texto, quantos, ações que contam]
const M = {
  come: ["come", "Servir comida", 3, ["comer", "bolo"]], papo: ["papo", "Conversar com cada convidado", 0, null], ri: ["ri", "Fazer gente rir", 3, ["piada"]], danca: ["danca", "Pôr gente pra dançar", 4, ["dancar", "dancarjunto", "festadata"]], brinde: ["brinde", "Fazer um brinde", 1, ["brinde"]], elogio: ["elogio", "Elogiar os convidados", 3, ["elogiar"]],
  brinca: ["brinca", "Brincar bastante", 4, ["brincar", "brincarjunto", "pegapega", "pulacama", "balancar", "correr", "piscina", "brincagua", "nadar", "desenhar"]], parabens: ["parabens", "Cantar parabéns", 1, ["festejar", "festinha"]], assa: ["assa", "Assar o churrasco", 1, ["churrasco"]], cozinha: ["cozinha", "Cozinhar o jantar", 1, ["cozinhar"]], fofoca: ["fofoca", "Pôr a fofoca em dia", 2, ["fofocar"]]
};
const data = (texto, n) => ["data", texto, n, ["festadata"]];
export const TIPOS = {
  bolo: { nome: "Tarde de bolo", ic: "bolo", sobre: "Simples e barata, com bolo e conversa.", custo: 30, por: 5, h: [9, 18], bolo: 1, metas: [M.come, M.papo, M.ri, M.fofoca] },
  churras: { nome: "Churrasco", ic: "espeto", sobre: "Quintal, fumaça e gente em pé.", custo: 70, por: 15, h: [10, 19], pede: ["churrasqueira"], falta: "Falta uma churrasqueira", metas: [M.assa, M.come, M.papo, M.brinde] },
  jantar: { nome: "Jantar especial", ic: "prato", sobre: "Pouca gente, mesa posta e um brinde.", custo: 60, por: 20, h: [17, 20], pede: ["fogao"], falta: "Falta um fogão", metas: [M.cozinha, M.come, M.elogio, M.brinde] },
  danca: { nome: "Festa com música", ic: "nota", sobre: "Vitrola ligada até tarde.", custo: 60, por: 10, h: [16, 20], pede: ["som"], falta: "Falta uma vitrola", bolo: 1, metas: [M.danca, M.papo, M.ri, M.brinde] },
  crianca: { nome: "Festa de criança", ic: "blocos", sobre: "Bolo, correria e balão.", custo: 50, por: 8, h: [9, 17], cr: 1, falta: "Falta criança em casa", bolo: 1, metas: [M.brinca, M.come, M.papo, M.ri] },
  niver: { nome: "Festa de aniversário", ic: "bolo", sobre: "Com bolo, vela e parabéns.", custo: 40, por: 10, h: [9, 20], niver: 1, metas: [M.parabens, M.come, M.papo, M.ri] },
  carnaval: { nome: "Carnaval em casa", ic: "nota", sobre: "Confete, folia e muita gente.", custo: 40, por: 8, h: [9, 20], data: "carnaval", bolo: 1, metas: [data("Cair na folia", 4), M.ri, M.papo, M.come] },
  pascoa: { nome: "Almoço de Páscoa", ic: "flor", sobre: "Comida na mesa e ovo no jardim.", custo: 40, por: 10, h: [9, 17], data: "pascoa", bolo: 1, metas: [data("Caçar ovos no jardim", 3), M.come, M.papo, M.elogio] },
  junina: { nome: "Arraial em casa", ic: "fogo", sobre: "Fogueira, bandeirinha e quentão.", custo: 40, por: 8, h: [14, 20], data: "junina", bolo: 1, metas: [data("Dançar em volta da fogueira", 4), M.come, M.papo, M.ri] },
  criancas: { nome: "Festa do Dia das Crianças", ic: "blocos", sobre: "Balão com surpresa pra todo mundo.", custo: 35, por: 6, h: [9, 17], data: "criancas", bolo: 1, metas: [data("Estourar balões", 3), M.brinca, M.come, M.papo] },
  natal: { nome: "Ceia de Natal", ic: "presente", sobre: "Presente, abraço e mesa cheia.", custo: 60, por: 15, h: [16, 20], data: "natal", bolo: 1, metas: [data("Abrir presentes", 4), M.come, M.brinde, M.papo] },
  virada: { nome: "Virada do ano", ic: "estrela", sobre: "Começa à noite e vai até depois dos fogos.", custo: 60, por: 12, h: [20, 21], ate: 24.7, data: "virada", bolo: 1, metas: [data("Fazer um pedido", 4), M.brinde, M.papo, M.ri] }
};
const T = v => TIPOS[v.e.fes.t], NOTAS = [[88, "Inesquecível", 3], [66, "Animada", 2], [36, "Gostosa", 1], [-1, "Calma", 0]];

export const marcada = v => v.e.fes || null, rolando = v => !!(v.e.fes && v.e.fes.on && !v.e.onde);
export const quase = v => !!v.e.fes && !v.e.onde && v.e.min > v.e.fes.ini - 70; // perto da hora, ninguém mais toca a campainha à toa
export const convidado = (v, id) => rolando(v) && v.e.fes.conv.includes(id);
export const enfeite = v => { const x = dataHoje(v), f = v.e.fes; return v.e.onde ? "" : festaDeHoje(v) || (x ? x.id : f && v.e.min > f.ini - 90 ? "festa" : ""); }; // o que enfeita o jardim agora

// ---- planejar
export function tipos(v){ // as que dá pra fazer hoje, e o que falta nas outras
  const x = dataHoje(v), nv = v.e.fam.some(id => v.e.ida && v.e.ida.hoje[id] != null), cr = v.e.fam.some(id => v.ficha(id).idade === "crianca");
  return Object.keys(TIPOS).filter(t => { const X = TIPOS[t]; return X.data ? x && x.id === X.data : X.niver ? nv : true; }).map(t => { const X = TIPOS[t]; const semLugar = X.data && !foco(v); return { t, nome: X.nome, ic: X.ic, sobre: X.sobre, custo: X.custo, por: X.por, data: !!X.data || !!X.niver, nao: X.pede && !v.tem(X.pede[0]) || X.cr && !cr ? X.falta : semLugar ? "Falta espaço livre no jardim" : "" }; }).sort((a, b) => b.data - a.data || !!a.nao - !!b.nao);
}
// quando dá pra começar: hoje daqui a uma hora ou mais, e amanhã (data do ano e aniversário, só hoje)
export function horarios(v, t){
  const X = TIPOS[t], d0 = Math.floor(v.e.min / DIA) * DIA, L = []; for (const n of X.data || X.niver ? [0] : [0, 1]) for (let h = X.h[0]; h <= X.h[1]; h++){ const m = d0 + n * DIA + h * 60; if (m >= v.e.min + 55) L.push({ m, h, amanha: n }); } return L;
}
const custo = (v, t, n) => v.e.din ? TIPOS[t].custo + TIPOS[t].por * n : 0; export { custo };
// quem pode ser chamado, com o motivo de quem não pode. Quem está no trabalho ou dormindo na hora chega depois, se der
export function convidaveis(v){
  const R = v.rua; return R.moradores().filter(id => v.ficha(id).idade !== "bebe").map(id => { const m = R.melhor(id); return { id, am: m.am, nao: !m.con ? "Ainda não se conhecem" : m.am < -15 ? "Não quer papo com vocês" : "" }; }).sort((a, b) => !!a.nao - !!b.nao || b.am - a.am);
}
export function podeMarcar(v, t, conv, ini){
  const X = TIPOS[t]; if (!X || !v.rua) return "Escolha uma festa"; if (v.e.fes) return "Já tem uma festa marcada"; if (v.e.onde) return "Voltem pra casa primeiro"; const q = tipos(v).find(x => x.t === t); if (!q) return "Hoje não dá pra fazer essa festa"; if (q.nao) return q.nao;
  if (!conv.length) return "Convide pelo menos uma pessoa"; if (conv.length > CONVIDADOS) return "Cabem " + CONVIDADOS + " convidados"; const C = convidaveis(v); if (conv.some(id => !C.some(c => c.id === id && !c.nao))) return "Alguém da lista não pode vir"; if (!horarios(v, t).some(h => h.m === ini)) return "Escolha a hora"; if (v.e.din && v.saldo < custo(v, t, conv.length)) return "Falta dinheiro pra essa festa"; return "";
}
export function aplicar(v, c){ // { t: "festa", f: "marca", v: tipo, conv, ini } | { f: "cancela" } | { f: "acaba" }
  const e = v.e; if (c.f === "marca"){
    const conv = [...new Set(c.conv || [])]; if (podeMarcar(v, c.v, conv, c.ini)) return false; const pago = custo(v, c.v, conv.length); if (e.din) e.din = { g: e.din.g - pago };
    const X = TIPOS[c.v]; e.fes = { t: c.v, ini: c.ini, fim: X.ate ? Math.floor(c.ini / DIA) * DIA + X.ate * 60 : c.ini + DURA, conv, vem: [...conv], pago, on: 0, ok: {}, clima: 0, n: 0 }; v.avisa(X.ic, X.nome + " marcad" + (/^(Churrasco|Jantar|Carnaval|Almoço|Arraial)/.test(X.nome) ? "o" : "a") + " pra" + (c.ini >= (Math.floor(e.min / DIA) + 1) * DIA ? " amanhã" : " hoje") + ", às " + c.ini / 60 % 24 + "h", null); return true;
  }
  if (c.f === "convite") return responde(v, c); if (!e.fes) return false; if (c.f === "cancela" && !e.fes.on){ if (e.din) e.din = { g: e.din.g + e.fes.pago }; v.avisa("balao", "Festa cancelada" + (e.fes.pago ? ". Voltaram " + reais(e.fes.pago) : ""), null); e.fes = null; return true; } if (c.f === "acaba" && e.fes.on){ acaba(v); return true; } return false;
}

// ---- a festa acontecendo
const muda = (v, o) => { v.e.fes = Object.assign({}, v.e.fes, o); };
function comeca(v){
  const e = v.e, X = T(v); muda(v, { on: 1 }); v.avisa(X.ic, X.nome + ": está começando!", null); for (const p of v.nossos()) if (!p.dormindo) v.sente(p, "Dia de festa", p.tracos.includes("timido") ? 2 : 6, DURA); e.p[e.fam[0]] && MM.inicia(v);
  if (X.bolo && !e.comida){ const m = v.ondeServe(null); if (m) e.comida = { n: Math.min(14, e.fam.length + e.fes.conv.length + 4), ate: e.fes.fim, m, bolo: 1, fes: 1 }; }
  for (const p of v.gente) if (convidado(v, p.id) && p.s.pl && p.s.pl.k === "visita") p.s.pl.ate = e.fes.fim + 5;
}
function chegam(v){ // em duplas, uma a cada poucos minutos
  const e = v.e, R = v.rua, F = e.fes, falta = F.vem.filter(id => R.casaDe(id)); if (falta.length !== F.vem.length) muda(v, { vem: falta }); if (!falta.length || e.min < (F.prox || 0) || e.min > F.fim - 40) return; const jaE = falta.filter(id => v.de.has(id) && v.de.get(id).s.pl && v.de.get(id).s.pl.k === "visita"); if (jaE.length) return muda(v, { vem: falta.filter(id => !jaE.includes(id)), n: F.n + jaE.length }); // quem já estava aqui também veio
  if (R.fora().some(p => p.s.pl && ["vem", "toca"].includes(p.s.pl.k)) || !R.aberto()) return; const vai = falta.filter(id => R.onde(id) === "casa"); if (!vai.length || R.livres() < 1) return; const a = vai[0], b = R.livres() > 1 && (vai.find(id => id !== a && R.casaDe(id) === R.casaDe(a)) || vai[1]), ids = b ? [a, b] : [a];
  R.vem(ids, "festa", { conv: 1 }); for (const id of ids) R.r.nao[id] = Math.round(e.min + 1700); muda(v, { vem: falta.filter(id => !ids.includes(id)), prox: Math.round(e.min + 7), n: F.n + ids.length });
}
export const metas = v => { const F = v.e.fes; if (!F) return []; return TIPOS[F.t].metas.map(([k, t, n]) => { const o = F.ok[k], q = Array.isArray(o) ? o.length : o || 0, N = n || Math.max(1, F.on ? F.n || 1 : F.conv.length); return { k, t, q: Math.min(q, N), n: N, ok: q >= N }; }); };
export function pontos(v){ const L = metas(v); return Math.round(L.reduce((s, m) => s + clamp(m.q / m.n, 0, 1), 0) / L.length * 76 + clamp(v.e.fes.clima || 0, 0, 1) * 24); }
export const nota = pts => NOTAS.find(n => pts > n[0]);
function acaba(v){
  const e = v.e, R = v.rua, F = e.fes, X = T(v), pts = F.n ? pontos(v) : 0, [, nome, k] = nota(pts), aqui = v.gente.filter(p => !p.nosso && F.conv.includes(p.id) && R.deVisita(p)), ids = F.conv.filter(id => !F.vem.includes(id)); e.fes = null;
  if (F.n){
    for (const id of ids) for (const f of e.fam){ const r = v.rel(id, f); if (r.con) r.am = clamp(r.am + [1, 4, 8, 13][k], -100, 100); } for (const p of v.nossos()) v.sente(p, k > 1 ? "Que festa boa a nossa" : "Recebemos gente em casa", [3, 6, 10, 14][k], [300, 600, 1200, 2 * DIA][k]); if (k > 1) for (const id of e.fam) if (v.ficha(id).idade !== "bebe") MM.marca(v, id, "festa", null, null, X.nome.toLowerCase());
    const g = e.din && k > 1 ? Math.round(F.pago * .2 * k / 5) * 5 : 0; if (g) e.din = { g: e.din.g + g }; e.fesja = { n: ((e.fesja || {}).n || 0) + 1, ult: { t: F.t, nota: nome, k, pts, dia: hoje(v), conv: ids, g } }; v.avisa(X.ic, X.nome + ": festa " + nome.toLowerCase() + "!" + (g ? " Os convidados deixaram " + reais(g) + " em presentes" : ""), null);
    R.noticia(X.ic, ["Teve uma festinha calma na casa de vocês", "Teve festa gostosa na casa de vocês", "A festa na casa de vocês deu o que falar", "A rua ainda comenta a festa na casa de vocês"][k], ids); HI.festejou(v, ids);
  } else v.avisa(X.ic, "Ninguém conseguiu chegar a tempo dessa vez", null);
  if (!F.n && e.din) e.din = { g: e.din.g + F.pago }; const foi = new Set(); for (const p of aqui) if (!foi.has(p.id)){ for (const q of R.grupo(p)) foi.add(q.id); R.despede(p); }
}
// alguém acabou de fazer alguma coisa durante a festa (família ou convidado)
export function fez(v, p, a, com){
  if (!rolando(v) || !(p.nosso || convidado(v, p.id))) return; const F = v.e.fes, X = T(v), ok = Object.assign({}, F.ok); let mudou = 0;
  for (const [k, , , A] of X.metas){ if (k === "papo"){ const q = com && (p.nosso ? com : p.id); if (com && F.conv.includes(q) && (p.nosso || v.e.fam.includes(com)) && !(ok.papo || []).includes(q)){ ok.papo = [...(ok.papo || []), q]; mudou = 1; } } else if (A && A.includes(a) && !((k === "ri" || k === "elogio") && !p.nosso)){ const x = p.id + (k === "ri" || k === "elogio" || k === "fofoca" ? "+" + (com || "") + (ok[k] || []).length : ""); if (!(ok[k] || []).includes(x)){ ok[k] = [...(ok[k] || []), x]; mudou = 1; } } }
  if (!mudou) return; const antes = metas(v).filter(m => m.ok).map(m => m.k); muda(v, { ok }); for (const m of metas(v)) if (m.ok && !antes.includes(m.k)) v.avisa("certo", m.t + ": feito!", null);
}
// o que dá mais vontade no meio de uma festa
const VONTADE = { dancar: 3.4, dancarjunto: 1.6, conversar: 1.5, piada: 1.8, elogiar: 1.4, comer: 1.6, bolo: 1.4, festadata: 3, brincar: 1.6, brincarjunto: 1.7, pegapega: 1.6, tv: .25, ler: .1, jogar: .2, videos: .1, celular: .15, pensar: .2, licao: .1, chuveiro: .5, dormir: .15, cochilar: .1, ginastica: .1, pintar: .15, varrer: .2, lavarlouca: .3 };
export const puxa = (v, p, a) => { const k = VONTADE[a] || 1; if (naDeles(v)) return k; if (!rolando(v)) return 1; const X = T(v); return a === "cozinhar" && X === TIPOS.jantar || a === "churrasco" && X === TIPOS.churras ? 4 : k; };
export const animado = v => rolando(v) || naDeles(v); // em festa ninguém enjoa da mesma coisa tão rápido

// a fogueira, a árvore e o resto ocupam lugar: ninguém atravessa
const COM_MEIO = { carnaval: 1, pascoa: 1, junina: 1, criancas: 1, natal: 1, virada: 1 };
function tampa(v){ const c = COM_MEIO[enfeite(v)] ? foco(v) : null; if (!!c === !!v._tampa) return; if (c) v._tampa = v.mapa.tampa(c[0], c[1], .55); else { v.mapa.destampa(v._tampa); v._tampa = null; } }
// ---- o dia da data
function amanhece(v, d){
  const e = v.e, X = dataDe(d); e.dat = { d, fez: [] }; if (!X || e.onde) return; v.avisa(X.ic, X.fala, null); for (const p of v.nossos()) if (X.dia) v.sente(p, ...X.dia, 900); if (X.id === "namorados") for (const p of v.nossos()){ const q = v.parDe(p.id); if (q) v.sente(p, "Dia dos Namorados com " + v.nome(q), 6, 900); }
  if (X.id === "natal" && v.rua){ const L = v.rua.moradores().filter(id => v.rua.melhor(id).am > 30 && v.ficha(id).idade === "adulto").slice(0, 5); if (L.length && e.din){ e.din = { g: e.din.g + 20 * L.length }; v.avisa("presente", junta(L.map(id => v.nome(id))) + (L.length > 1 ? " deixaram" : " deixou") + " presente no portão: " + reais(20 * L.length), null); } }
}
export const acaoData = v => { const x = !v.e.onde && dataHoje(v); return x && x.acao ? x : null; }, jaFez = (v, id) => !!(v.e.dat && v.e.dat.fez.includes(id));
const EVS = new Set(["brinde", "data"]); export const meu = ev => EVS.has(ev);
export function evento(v, p, s){
  if (s.ev === "brinde"){ if (v.e.fes) muda(v, { br: 1 }); return chama(v, p); } const x = acaoData(v), e = v.e; if (!x) return; const nova = !jaFez(v, p.id); e.dat = { d: e.dat ? e.dat.d : hoje(v), fez: nova ? [...(e.dat ? e.dat.fez : []), p.id] : e.dat.fez }; if (!nova) return;
  const diz = { carnaval: ["Pulei carnaval", 7], pascoa: ["Achei um ovo de chocolate", 8], junina: ["Dancei na fogueira", 8], criancas: ["Balão com surpresa", 8], natal: ["Ganhei presente de Natal", 10], virada: ["Fiz meu pedido pro ano", 7] }[x.id]; v.sente(p, ...diz, 720); if (x.id === "pascoa") p.nec.fome = Math.min(100, p.nec.fome + 14); if (x.id === "natal" && p.nosso) v.avisa("presente", p.nome + " ganhou " + PRESENTES[Math.floor(v.sorte() * PRESENTES.length)], p);
}
const PRESENTES = ["um par de meias de bolinha", "um livro com dedicatória", "uma caneca com o nome errado", "um quebra-cabeça de mil peças", "um cachecol de tricô", "uma plantinha", "um relógio que toca música", "um pijama de estrela", "uma caixa de bombom pela metade"];
function chama(v, p){ for (const q of v.gente) if (q !== p && q.idade !== "bebe" && !q.dormindo && !q.par && !q.tranca && !(q.faz && q.faz.priv) && !(q.s.pl && q.s.pl.k !== "visita") && (!q.acao || q.acao.auto) && !q.s.fila.some(a => !a.auto) && v.regiaoDe(q) === v.regiaoDe(p)){ v.largaTudo(q); v.poe(q, { a: "brindar", com: p.id, auto: 1 }); q.folga = 0; } }

export function tique(v){ // uma vez por minuto do jogo
  if (!v.rua || v.longe) return; const e = v.e, d = hoje(v); if (!e.dat || e.dat.d !== d) amanhece(v, d); tampa(v); convites(v); const F = e.fes; if (!F) return;
  if (!F.on){ if (e.min > F.fim - 60) return cancela(v); if (e.min >= F.ini && !e.onde && !e.fogo && !v.vazia()) comeca(v); return; } if (e.onde || e.fogo){ if (e.min > F.fim) acaba(v); return; }
  chegam(v); const C = v.gente.filter(p => convidado(v, p.id) && v.rua.deVisita(p)); if (C.length){ const h = C.reduce((s, p) => s + v.humor(p), 0) / C.length / 100; muda(v, { clima: F.clima ? F.clima * .97 + h * .03 : h }); } if (e.min >= F.fim) acaba(v);
}
// ---- festa na casa dos outros: um vizinho que gosta de vocês convida de manhã, e à noite dá pra ir
//  · e.con = { id, casa, ini, fim, vai: 1 sim | 0 sem resposta, foi } · e.conp = quando pode vir o próximo convite
export const naDeles = v => { const c = v.e.con, on = v.e.onde; return !!(c && on && on.casa === c.casa && v.e.min >= c.ini - 5 && v.e.min < c.fim); };
export const convite = v => { const c = v.e.con; if (!c || v.e.onde || !v.rua.casaDe(c.id)) return null; const n = v.nome(c.id); return !c.vai && v.e.min < c.ini - 20 ? { k: "convida", id: c.id, t: n + " vai dar uma festa hoje, às " + c.ini / 60 % 24 + "h, e chamou vocês" } : c.vai && v.e.min >= c.ini ? { k: "agora", id: c.id, casa: c.casa, t: "A festa de " + n + " já começou" } : null; };
function convites(v){
  const e = v.e, c = e.con, H = v.hora(), R = v.rua; if (e.conp == null) e.conp = Math.round(e.min + 3 * DIA); if (c){ if (e.min > c.fim || !R.casaDe(c.id) || !c.vai && e.min >= c.ini - 20){ if (c.vai && !c.foi && R.casaDe(c.id)) v.avisa("nota", "A festa de " + v.nome(c.id) + " acabou. Fica pra próxima", null); e.con = null; e.conp = Math.round(e.min + (5 + v.sorte() * 4) * DIA); } else if (naDeles(v) && !c.foi){ e.con = Object.assign({}, c, { foi: 1 }); for (const p of v.nossos()) v.sente(p, "Festa na casa dos vizinhos", 9, 720); } else if (c.vai && e.min > c.ini - 75) for (const p of [...v.gente]) if (R.casaDe(p.id) === c.casa && R.deVisita(p) && !R.grupo(p).some(q => q.s.pl.k === "sai")) R.despede(p); return; } // quem vai dar a festa não fica de visita na casa de vocês
  if (e.min < e.conp || H < 10 || H > 15 || e.onde || e.fogo || dataHoje(v) || e.fes) return; const L = R.moradores().filter(id => { const f = v.ficha(id); return f.idade === "adulto" && !PD.eh(R.casaDe(id)) && R.melhor(id).am > 14 && !(R.turno(f) && R.turno(f)[1] > 18.5) && !v.gente.some(p => p.id === id); }); if (!L.length){ e.conp = Math.round(e.min + DIA * .5); return; }
  const id = L[Math.floor(v.sorte() * L.length)], d0 = Math.floor(e.min / DIA) * DIA; e.con = { id, casa: R.casaDe(id), ini: d0 + 19 * 60, fim: d0 + 22.4 * 60, vai: 0 }; for (const q of R.r.mora[e.con.casa] || []) R.r.nao[q] = Math.max(R.r.nao[q] || 0, e.con.fim); v.avisa("nota", v.nome(id) + " chamou vocês pra uma festa", null);
}
export const recebe = (v, id) => { const c = v.e.con; return !!(c && c.vai && c.casa === v.rua.casaDe(id) && v.e.min >= c.ini - 75 && v.e.min < c.fim); }; // quem dá a festa fica em casa esperando
export const quemIria = v => v.nossos().filter(p => !p.dormindo).map(p => p.id), naoDa = v => podeVisitar(v.rua, v.e.con.casa, quemIria(v)); // "" = dá pra ir agora
export function responde(v, c){ const k = v.e.con; if (!k) return false; if (c.v){ if (k.vai) return false; v.e.con = Object.assign({}, k, { vai: 1 }); v.avisa("nota", "Combinado: às " + k.ini / 60 % 24 + "h tem festa na casa de " + v.nome(k.id), null); } else { v.e.con = null; v.e.conp = Math.round(v.e.min + (4 + v.sorte() * 4) * DIA); } return true; }
export function turma(v){ const c = v.e.con, R = v.rua; return !naDeles(v) ? [] : R.moradores().filter(id => R.casaDe(id) !== c.casa && !v.de.has(id) && !menor(v.ficha(id)) && R.agenda(id) === "casa").sort(() => v.sorte() - .5).slice(0, 4); } // quem mais foi chamado
// ---- o lugar da festa no jardim: a fogueira, a árvore, os balões. Longe do caminho do portão e com espaço em volta
export function foco(v){
  if (v._foco !== undefined) return v._foco; const bom = v.bom(), A = P.moveis.filter(q => q.t === "arvore"); let r = null, m = -1e9; if (!v.e.onde) for (const k of [1.25, .9, .6]){ for (let z = 7.5; z <= 10.6; z += .25) for (let x = -2.6; x <= 15.4; x += .25){ if (lugar(x, z) >= 0 || !v.limpo(x, z, k) || v.mapa.regiao(x, z) !== bom) continue; let ok = 1; for (let a = 0; a < 8 && ok; a++) if (lugar(x + Math.sin(a * .785) * k, z + Math.cos(a * .785) * k) >= 0) ok = 0; if (!ok) continue; const s = Math.min(3, Math.abs(x - 6.5)) * 2 - Math.abs(x - 6.5) * .5 + z * .3 + k * 2.4 - A.reduce((t, q) => t + Math.max(0, 2.3 - Math.hypot(q.x - x, q.z - z)) * 3, 0); if (s > m){ m = s; r = [x, z]; } } } return v._foco = r;
}
export function roda(v, p){ const c = foco(v); if (!c) return null; let r = null, m = 1e9; for (const R of [1.15, 1.5, 1.9]) for (let i = 0; i < 12; i++){ const a = i * Math.PI / 6, x = c[0] + Math.sin(a) * R, z = c[1] + Math.cos(a) * R; if (!v.mapa.livre(x, z) || lugar(x, z) >= 0 || v.mapa.regiao(x, z) !== v.regiaoDe(p) || v.gente.some(g => g !== p && (Math.hypot(g.x - x, g.z - z) < .6 || g.passos && g.passos.some(s => s.k === "irx" && Math.hypot(s.x - x, s.z - z) < .6)))) continue; const s = R * 2 + Math.hypot(x - p.x, z - p.z) * .3; if (s < m){ m = s; r = { k: "irx", x, z, olha: c }; } } return r; }
export function moita(v, p){ const L = []; for (let n = 0; n < 60 && L.length < 3; n++){ const x = -2.8 + v.sorte() * 18, z = 7.6 + v.sorte() * 3.6; if (lugar(x, z) < 0 && v.mapa.livre(x, z) && v.mapa.regiao(x, z) === v.regiaoDe(p) && L.every(q => Math.hypot(q[0] - x, q[1] - z) > 1.5)) L.push([x, z]); } return L; }
// aniversário com festa marcada: o bolo espera os convidados
export const seguraBolo = v => { const F = v.e.fes; return !!F && F.t === "niver" && (!F.on ? F.ini - v.e.min < DIA : v.e.min < F.ini + 55); }, horaDoBolo = v => { const F = v.e.fes; return !!F && F.t === "niver" && !!F.on && v.e.min >= F.ini + 55; };

function cancela(v){ const e = v.e; if (e.din) e.din = { g: e.din.g + e.fes.pago }; v.avisa("balao", "Ninguém estava em casa na hora da festa. Ela ficou pra outro dia" + (e.fes.pago ? " e o dinheiro voltou" : ""), null); e.fes = null; }
export const fogos = v => { const m = v.e.min % DIA, x = dataDe(Math.floor((v.e.min - 300) / DIA)); return !!x && x.id === "virada" && m < 40 && !v.e.onde; }; // os primeiros minutos do ano
