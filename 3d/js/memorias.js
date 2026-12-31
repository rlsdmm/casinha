// Casinha 3D · o que cada um pensa e o que cada um não esquece. Só regra, sem desenho.
//  · e.mem = { l: { id: [lembranças] }, o: { id: [assuntos já conhecidos] }, seg: [traições que ainda ninguém descobriu], dia }
//  · lembrança = { k: tipo, q: com quem, y: a terceira pessoa, m: quando, p: 1 perdoou } · só entra o que importa, e cada pessoa guarda no máximo CABE
//  · as lembranças seguram ou empurram a amizade: rivalidade dura anos, quem ajudou é lembrado, e o que ninguém cuida esfria
import { hash, clamp } from "./base.js?v=32";
import { genero } from "./lacos.js?v=32";

const DIA = 1440, CABE = 9, hoje = v => Math.floor((v.e.min - 300) / DIA), g = (f, o, a) => genero(f) === "a" ? a : o;
// peso = o quanto marca: 8 ou mais nunca some; o resto dura peso × 3 dias · am = pra onde puxa a amizade (de -1 a 1)
export const TIPOS = {
  ajudou: { peso: 3, am: .5, ic: "consolo", t: n => n + " ficou do meu lado num dia ruim" }, pazes: { peso: 2, am: .3, ic: "coracao", t: n => "Fiz as pazes com " + n },
  beijo: { peso: 6, am: .4, ic: "beijo", t: n => "O primeiro beijo com " + n }, namoro: { peso: 6, am: .4, ic: "flores", t: n => "Comecei a namorar " + n }, noivos: { peso: 7, am: .5, ic: "alianca", t: n => "Noivado com " + n }, casados: { peso: 10, am: .6, ic: "alianca", t: n => "O casamento com " + n },
  terminei: { peso: 7, am: -.2, ic: "partido", t: n => "Terminei com " + n }, terminou: { peso: 8, am: -.5, ic: "partido", t: n => n + " terminou comigo" }, traiu: { peso: 10, am: -1, ic: "partido", t: (n, y) => n + " me traiu com " + y }, roubou: { peso: 8, am: -.9, ic: "partido", t: (n, y) => n + " se meteu entre mim e " + y },
  fora: { peso: 3, am: -.25, ic: "duvida", t: n => "Levei um fora de " + n }, humilhou: { peso: 5, am: -.6, ic: "raio", t: (n, y, u) => n + " falou coisas horríveis pra mim" + (u ? " na frente dos outros" : "") }, briga: { peso: 6, am: -.7, ic: "briga", t: n => "A briga feia com " + n },
  mimo: { peso: 4, am: .3, ic: "coracao", t: (n, y, u) => "Um carinho de " + n + ": " + (u || "uma surpresa") },
  carro: { peso: 6, am: 0, ic: "carro", t: (n, y, u) => "O dia em que compramos nosso " + (u || "carro") }, roubo: { peso: 6, am: 0, ic: "mascara", t: (n, y, u) => "A noite em que levaram " + (u || "um móvel") + " daqui de casa" }, salvos: { peso: 6, am: 0, ic: "distintivo", t: () => "A polícia pegou o ladrão na nossa casa" },
  bicho: { peso: 7, am: 0, ic: "pata", t: (n, y, u) => "O dia em que " + (u || "nosso bichinho") + " chegou em casa" }, bichoama: { peso: 6, am: 0, ic: "pata", t: (n, y, u) => (u || "Nosso bichinho") + " me escolheu como gente preferida" },
  ferias: { peso: 7, am: 0, ic: "sol", t: (n, y, u) => "Aquelas férias " + (u || "longe de casa") },
  festa: { peso: 5, am: .2, ic: "bolo", t: (n, y, u) => "Uma festa nossa que deu o que falar: " + (u || "a festa") },
  adotou: { peso: 10, am: .8, ic: "blocos", t: n => "O dia em que " + n + " chegou na família" }, nasceu: { peso: 10, am: .8, ic: "bebe", t: n => "O dia em que " + n + " nasceu" }, gravidez: { peso: 7, am: .4, ic: "bebe", t: n => "Descobrir que vinha um bebê, com " + n }, andou: { peso: 7, am: .4, ic: "pes", t: n => "Os primeiros passos de " + n }, falou: { peso: 7, am: .4, ic: "balao", t: n => "A primeira palavra de " + n }, namorico: { peso: 6, am: .3, ic: "carta", t: n => "O primeiro bilhete de " + n }, conto: { peso: 5, am: .3, ic: "arvoregen", t: (n, y, u) => n + " me contou: " + u }, ganhei: { peso: 10, am: .6, ic: "presente", t: (n, y, u) => "Ganhei " + u + " de " + n }, saudade: { peso: 10, am: .3, ic: "saudade", t: n => "A despedida de " + n }, chegou: { peso: 6, am: 0, ic: "casinha", t: () => "O dia em que vim morar nesta casa" }, sonho: { peso: 10, am: 0, ic: "estrela", t: (n, y, u) => "Realizei meu sonho" + (u ? ": " + u : "") }, fogo: { peso: 5, am: 0, ic: "fogo", t: () => "O dia em que a casa pegou fogo" }, cresci: { peso: 8, am: 0, ic: "bolo", t: () => "A festa de quando eu cresci" }
};
const MAU = k => TIPOS[k].am < -.4;

export function inicia(v){ const e = v.e; if (!e.mem) e.mem = { l: {}, o: {}, seg: [], dia: hoje(v) }; return e.mem; }
export const de = (v, id) => (v.e.mem && v.e.mem.l[id]) || [];
export function marca(v, id, k, q, y, u){
  if (v.longe || !TIPOS[k] || !v.ficha(id)) return; const M = inicia(v), L = M.l[id] || (M.l[id] = []), i = L.findIndex(x => x.k === k && x.q === (q || null)); if (i >= 0) L.splice(i, 1); const n = { k, q: q || null, m: Math.round(v.e.min) }; if (y) n.y = y; if (u) n.u = u; L.push(n);
  if (L.length > CABE){ let f = 0; L.forEach((x, i) => { if (vale(v, x) < vale(v, L[f])) f = i; }); L.splice(f, 1); }
}
const idade = (v, x) => (v.e.min - x.m) / DIA, vale = (v, x) => TIPOS[x.k].peso * (x.p ? .5 : 1) - (TIPOS[x.k].peso >= 8 ? 0 : idade(v, x) * .3);
// de -1 a 1: o que as lembranças de p dizem sobre q
export function balanco(v, p, q){ let s = 0; for (const x of de(v, p)) if (x.q === q) s += TIPOS[x.k].am * (x.p && TIPOS[x.k].am < 0 ? .3 : 1) * (TIPOS[x.k].peso >= 8 ? 1 : clamp(1 - idade(v, x) / (TIPOS[x.k].peso * 3), 0, 1)); return clamp(s, -1, 1); }
// quem foi muito machucado se abre menos: o que é bom rende menos até a pessoa perdoar
export function freio(v, p, q){ const b = Math.min(balanco(v, p, q), balanco(v, q, p)); return b < -.35 ? .45 : b < -.15 ? .75 : 1; }
export function perdoa(v, p, q){ let n = 0; for (const x of de(v, p)) if (x.q === q && MAU(x.k) && !x.p){ x.p = 1; n++; } if (n) v.e.mem.l = Object.assign({}, v.e.mem.l); return n; }
export const guarda = (v, p, q) => de(v, p).some(x => x.q === q && MAU(x.k) && !x.p);
const quando = (v, x) => { const d = hoje(v) - Math.floor((x.m - 300) / DIA); return d <= 0 ? "Hoje" : d === 1 ? "Ontem" : d < 14 ? `Há ${d} dias` : d < 60 ? `Há ${Math.round(d / 7)} semanas` : `Há ${Math.round(d / 30)} meses`; };
export const frase = (v, x) => TIPOS[x.k].t(x.q ? v.nome(x.q) : "", x.y ? v.nome(x.y) : "", x.u);
export const lista = (v, id) => de(v, id).slice().sort((a, b) => b.m - a.m).map(x => ({ ic: TIPOS[x.k].ic, texto: frase(v, x), quando: quando(v, x), mau: TIPOS[x.k].am < 0, p: !!x.p }));
export function sobre(v, id, q){ const L = de(v, id).filter(x => x.q === q).sort((a, b) => vale(v, b) - vale(v, a)); return L.length ? frase(v, L[0]) + (L[0].p ? ", mas já perdoei" : "") : ""; }

// ---- o que cada um acha das coisas. Vem do jeito da pessoa e de um sorteio que é sempre o mesmo pra ela. Uma opinião pode contrariar o próprio jeito
export const ASSUNTOS = [
  ["cedo", "acordar cedo", "sol", { organizado: 1, aventureiro: 1, jardineiro: 1, dorminhoco: -1, preguicoso: -1 }], ["casamento", "casamento", "alianca", { romantico: 1, caseiro: 1, paquerador: -1 }], ["dinheiro", "guardar dinheiro", "moeda", { organizado: 1, ciumento: 1, bagunceiro: -1, aventureiro: -1 }],
  ["fofoca", "fofoca", "fofoca", { fofoqueiro: 1, sociavel: 1, timido: -1, rabugento: -1 }], ["festa", "casa cheia", "nota", { sociavel: 1, brincalhao: 1, timido: -1, caseiro: -1, rabugento: -1 }], ["arrumacao", "casa arrumada", "casinha", { organizado: 1, bagunceiro: -1, preguicoso: -1 }], ["tecno", "tecnologia", "celular", { nerd: 1, jardineiro: -1 }],
  ["mato", "vida no mato", "flor", { jardineiro: 1, aventureiro: 1, nerd: -1, preguicoso: -1 }], ["arte", "arte moderna", "pincel", { artista: 1, romantico: 1, rabugento: -1 }], ["comida", "comida diferente", "prato", { comilao: 1, cozinheiro: 1, aventureiro: 1, caseiro: -1 }], ["regra", "seguir regras", "certo", { organizado: 1, nerd: 1, bagunceiro: -1, brincalhao: -1, aventureiro: -1 }], ["crianca", "criança correndo pela casa", "blocos", { brincalhao: 1, caseiro: 1, rabugento: -1, dorminhoco: -1 }]
].map(([id, nome, ic, J]) => ({ id, nome, ic, J }));
const cache = new Map();
// { assunto: 1 gosta, -1 não suporta }, com 5 ou 6 opiniões, e qual delas é a contradição
export function opinioes(f){
  const ch = f.id + "|" + f.tracos.join(); let r = cache.get(ch); if (r) return r; const h = (s, n) => hash(f.id + s) % n, T = ASSUNTOS.map(a => { let s = 0; for (const t of f.tracos) s += a.J[t] || 0; return { a, s, q: Math.abs(s) * 100 + h(a.id, 90) }; }).sort((x, y) => y.q - x.q).slice(0, 5 + h("n", 2)); r = { d: {}, contra: null };
  for (const { a, s } of T) r.d[a.id] = s ? Math.sign(s) : h(a.id + "?", 2) ? 1 : -1; const fortes = T.filter(x => x.s); if (fortes.length > 1 && h("contra", 100) < 45){ const x = fortes[h("qual", fortes.length)]; r.d[x.a.id] *= -1; r.contra = x.a.id; } cache.set(ch, r); return r;
}
export const conhecidas = (v, id) => v.e.fam.includes(id) ? Object.keys(opinioes(v.ficha(id)).d) : (v.e.mem && v.e.mem.o[id]) || [];
export function dizOpinioes(v, id){ const o = opinioes(v.ficha(id)), S = conhecidas(v, id); return ASSUNTOS.filter(a => S.includes(a.id) && o.d[a.id]).map(a => ({ ic: a.ic, nome: a.nome, v: o.d[a.id], contra: o.contra === a.id })); }
// uma conversa às vezes cai num assunto sério. Devolve o quanto isso mexe na amizade
export function assunto(v, a, b){
  const A = opinioes(a.f).d, B = opinioes(b.f).d, juntos = ASSUNTOS.filter(x => A[x.id] && B[x.id]), M = inicia(v), s = juntos.length ? juntos[Math.floor(v.sorte() * juntos.length)] : ASSUNTOS[Math.floor(v.sorte() * ASSUNTOS.length)]; let novo = false;
  for (const p of [a, b]) if (!p.nosso && opinioes(p.f).d[s.id] && !(M.o[p.id] || []).includes(s.id)){ M.o[p.id] = [...(M.o[p.id] || []), s.id]; novo = true; } if (novo) v.e.mem = Object.assign({}, M); if (!A[s.id] || !B[s.id]) return { ic: s.ic, am: 0 };
  const igual = A[s.id] === B[s.id]; if (igual) v.sente(a, "Alguém pensa como eu", 4, 150), v.sente(b, "Alguém pensa como eu", 4, 150); else v.sente(a, "Discordamos sobre " + s.nome, -3, 120), v.sente(b, "Discordamos sobre " + s.nome, -3, 120); return { ic: s.ic, am: igual ? 3 : a.idade === "crianca" || b.idade === "crianca" ? -1 : -4, nome: s.nome, igual };
}

// ---- ganchos: o que aconteceu vira lembrança
export function depois(v, o){ // depois de qualquer coisa entre duas pessoas
  const { a, b, tipo } = o, R = v.rel(a, b), vendo = v.gente.some(q => q !== a && q !== b && !q.dormindo && Math.hypot(q.x - b.x, q.z - b.z) < 6);
  if (tipo === "consolar") marca(v, b.id, "ajudou", a.id); if (tipo === "desculpa"){ perdoa(v, b.id, a.id); perdoa(v, a.id, b.id); marca(v, b.id, "pazes", a.id); marca(v, a.id, "pazes", b.id); } if (tipo === "verdades") marca(v, b.id, "humilhou", a.id, null, vendo ? 1 : 0); if (tipo === "brigar"){ marca(v, a.id, "briga", b.id); marca(v, b.id, "briga", a.id); }
  if (["namorar", "pedircasamento", "casar"].includes(tipo)){ const k = { namorar: "namoro", pedircasamento: "noivos", casar: "casados" }[tipo]; marca(v, a.id, k, b.id); marca(v, b.id, k, a.id); } if (tipo === "terminar"){ marca(v, a.id, "terminei", b.id); marca(v, b.id, "terminou", a.id); }
  if (R.casal && (o.cat === "amor" || ["abracar", "conversar"].includes(tipo)) && tipo !== "terminar") R.ua = Math.round(v.e.min);
  if (o.cat === "amor" && tipo !== "terminar") for (const [x, y] of [[a, b], [b, a]]){ const w = v.parDe(x.id); if (w && w !== y.id && (v.e.fam.includes(w) || v.e.fam.includes(x.id)) && !de(v, w).some(m => m.k === "traiu" && m.q === x.id && m.y === y.id && idade(v, m) < 3)){ const M = inicia(v); if (!M.seg.some(s => s.w === w && s.x === x.id && s.y === y.id)) M.seg = [...M.seg.slice(-7), { w, x: x.id, y: y.id, m: Math.round(v.e.min), n: 1 }]; else M.seg = M.seg.map(s => s.w === w && s.x === x.id && s.y === y.id ? Object.assign({}, s, { n: s.n + 1 }) : s); } }
}
// w ficou sabendo (viu, ou alguém contou)
export function descobriu(v, w, x, y){ const M = inicia(v); M.seg = M.seg.filter(s => !(s.w === w && s.x === x)); marca(v, w, "traiu", x, y); marca(v, w, "roubou", y, x); }

// ---- um dia passou
export function tique(v){
  const M = inicia(v), d = hoje(v); if (d <= M.dia || v.longe) return; M.dia = d; const e = v.e, fam = e.fam, r = v.sorte;
  for (const id in M.l){ if (!v.ficha(id)){ delete M.l[id]; continue; } M.l[id] = M.l[id].filter(x => TIPOS[x.k].peso >= 8 || idade(v, x) < TIPOS[x.k].peso * 3); if (!M.l[id].length) delete M.l[id]; } for (const id in M.o) if (!v.ficha(id)) delete M.o[id];
  for (const k in e.rel){
    const [a, b] = k.split("|"), R = e.rel[k], fa = v.ficha(a), fb = v.ficha(b); if (!fa || !fb || (!fam.includes(a) && !fam.includes(b))) continue; const s = Math.min(balanco(v, a, b), balanco(v, b, a)), bom = Math.max(balanco(v, a, b), balanco(v, b, a)), casa = fam.includes(a) && fam.includes(b);
    if (s < -.2 && R.am > s * 70) R.am = Math.max(s * 70, R.am + s * 5); else if (s >= -.2 && bom > .3 && R.am < bom * 45) R.am += bom * 3; // o que ficou marcado puxa um pouquinho por dia
    if (casa && !R.casal && !v.parente(a, b) && R.am > 25 && e.min - (R.um || 0) > 2 * DIA) R.am *= .96; // quem mora junto e nunca conversa
    if (R.casal && R.ua == null) R.ua = Math.round(e.min); const frio = R.casal ? (e.min - R.ua) / DIA : 0; if (frio > 2){ R.ro = Math.max(0, R.ro - 5); if (R.ro < 32 && !R.frio){ R.frio = 1; v.avisa("nuvem", v.nome(a) + " e " + v.nome(b) + " andam distantes. Faz tempo que não têm um momento só deles", null); } } else if (R.frio && R.ro > 45) delete R.frio;
  }
  // o que se faz volta: quem foi ajudado retribui, quem foi humilhado dá o troco
  if (v.rua) for (const q of v.rua.moradores()){ if (r() > .09) continue; const x = de(v, q).filter(x => fam.includes(x.q) && !x.v && e.min - x.m > DIA * 1.5).sort((a, b) => vale(v, b) - vale(v, a))[0]; if (!x) continue; const am = TIPOS[x.k].am, n = v.nome(q), f = v.nome(x.q);
    if (am >= .5 && x.k === "ajudou"){ x.v = 1; const $ = 60 + Math.floor(r() * 8) * 10; if (e.din){ e.din = Object.assign({}, e.din, { g: e.din.g + $ }); v.avisa("carta", `${n} não esqueceu que ${f} ajudou e deixou R$\u00a0${$} na caixa de correio`, null); } else v.avisa("carta", `${n} não esqueceu que ${f} ajudou e deixou um bilhete de obrigad${genero(v.ficha(q))}`, null); const R = v.rel(q, x.q); R.am = clamp(R.am + 8, -100, 100); }
    else if (am <= -.6 && !x.p && ["humilhou", "briga", "traiu", "roubou"].includes(x.k)){ x.v = 1; for (const o of v.rua.moradores()) if (o !== q && v.ficha(o).idade === "adulto" && r() < .5){ const R = v.rel(o, x.q); if (!R.casal && !v.parente(o, x.q)) R.am = clamp(R.am - 7, -100, 100); } v.avisa("fofoca", `${n} ainda não engoliu o que ${f} fez e anda falando mal ${g(v.ficha(x.q), "dele", "dela")} pela rua`, null); } }
  // segredo tem perna curta: quanto mais vezes, e quanto mais fofoqueiro por perto, mais rápido chega em casa
  const boca = (v.rua ? v.rua.moradores() : []).concat(fam).filter(id => v.ficha(id).tracos.includes("fofoqueiro")).length;
  for (const s of M.seg.slice()){
    if (e.min - s.m < DIA * .5 || r() > .16 + boca * .05 + Math.min(s.n, 6) * .06) continue; if (!v.ficha(s.w) || !v.ficha(s.x) || !v.ficha(s.y) || v.parDe(s.w) !== s.x){ M.seg = M.seg.filter(q => q !== s); continue; }
    descobriu(v, s.w, s.x, s.y); const R = v.rel(s.w, s.x), Y = v.rel(s.w, s.y), k = v.ficha(s.w).tracos.includes("ciumento") ? 1.4 : 1; R.am = clamp(R.am - 26 * k, -100, 100); R.ro = clamp(R.ro - 30 * k, 0, 100); R.mag = e.min + DIA; Y.am = clamp(Y.am - 34 * k, -100, 100); Y.con = 1; v.avisa("partido", "Contaram pra " + v.nome(s.w) + " de " + v.nome(s.x) + " com " + v.nome(s.y), v.de.get(s.w) || null);
    const w = v.de.get(s.w), x = v.de.get(s.x); if (w) v.sente(w, "Descobri que " + v.nome(s.x) + " me traiu", -16, 2 * DIA); if (R.ro < 14 && w && x) v.separa(w, x, ": a confiança acabou"); else if (w && x && !w.dormindo && !v.fora(w) && !v.fora(x) && !w.par && (!w.acao || w.acao.auto)){ v.largaTudo(w); v.poe(w, { a: "verdades", com: x.id, auto: 1 }); }
  }
}
