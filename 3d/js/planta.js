// Casinha 3D · a planta: o terreno, a casa do começo e a casa de agora (a que muda no modo Construir). Só dados e contas, sem desenho. Em metros.
// O terreno é um papel quadriculado de meio metro: parede mora na linha, piso mora no quadradinho. Cômodo ninguém desenha: é o que ficou cercado de parede.
// ry é o giro do móvel: 0 olha pro sul (rua), PI/2 pro leste, PI pro norte, -PI/2 pro oeste.
import { CAT, VAOS, luzDe, usoDe } from "./catalogo.js?v=29";
import { paraMundo } from "./base.js?v=29";

const N = Math.PI, L = Math.PI / 2, S = 0, O = -Math.PI / 2;
export const PE_DIREITO = 2.5, ESPESSURA = .16, ALT_PORTA = 2.05, JANELA = [.88, 2.05];
export const LOTE = { x0: -3.6, z0: -2.4, x1: 16.4, z1: 14.4 };
export const CHAO_FORA = -.07; // o quintal fica um degrauzinho abaixo do piso
export const PORTAO = { z: 11.6, x0: 5.8, x1: 7.2 }; // a cerca da frente e o vão do caminho
export const CERCAS = [[LOTE.x0 + .3, PORTAO.z - .05, PORTAO.x0, PORTAO.z + .05], [PORTAO.x1, PORTAO.z - .05, LOTE.x1 - .3, PORTAO.z + .05]];

// ---- o papel quadriculado: 38 por 26 quadradinhos
// Os outros andares moram no mesmo papel, cada um numa folha 22 metros adiante: 0 = térreo, 1 = segundo, 2 = terceiro, 3 = porão. O quadradinho (x, z + UP) fica bem em cima do (x, z), e o do porão (x, z + 3 UP) bem embaixo.
// Assim parede, piso, móvel, luz e caminho valem igual em todos. A folha diz onde está guardado; quem diz a altura é NIVEL
export const Q = .5, OX = -3, OZ = -2, NI = 38, NJ1 = 26, J2 = 44, FOLHAS = 4, PORAO = 3, NJ = J2 * PORAO + NJ1, UP = 22, SOBE = 2.6; // NJ1 = linhas de um andar · J2 = linhas de uma folha até a outra · SOBE = altura de um andar
export const NIVEL = [0, 1, 2, -1], ALTURA = NIVEL.map(n => n * SOBE), folhaDo = n => NIVEL.indexOf(n), acima = a => a === 2 ? -1 : folhaDo(NIVEL[a] + 1), embaixo = a => a === PORAO ? -1 : folhaDo(NIVEL[a] - 1); // -1 = não tem
export const LOTES = NIVEL.map((_, a) => ({ x0: LOTE.x0, z0: LOTE.z0 + UP * a, x1: LOTE.x1, z1: LOTE.z1 + UP * a })), VISTA = { a: 0 }; // VISTA.a = a folha que está na tela
export const andarDe = z => z > 61 ? 3 : z > 39 ? 2 : z > 17 ? 1 : 0, folhaDaLinha = j => Math.min(FOLHAS - 1, j / J2 | 0), lote = (a = VISTA.a) => LOTES[a], naVista = z => andarDe(z) === VISTA.a;
// como desenhar quem está no outro andar: quanto somar em z e em y, ou null se não aparece. De cima se vê o quintal lá embaixo; de baixo, só quem está na escada
export function desloca(z, y){ const a = andarDe(z), V = VISTA.a; if (a === V) return [0, 0]; const d = NIVEL[a] - NIVEL[V]; return (d < 0 ? a !== PORAO || d === -1 : d === 1 && y < -.1) ? [(V - a) * UP, d * SOBE] : null; }
// o mesmo, mas sem quem está dentro de casa embaixo quando se olha de cima (o piso esconde)
export function ondeSeVe(p){ const d = desloca(p.z, p.y); return d && d[1] < 0 && p.y < .1 && lugar(p.x, p.z) >= 0 ? null : d; }
export const trechoNaVista = t => andarDe(t.deitada ? t.fixo : t.a) === VISTA.a;
// L = um grupo por folha. O que fica embaixo do andar da tela desce e vai pra debaixo dele; o que fica em cima some. O porão só aparece quando é ele que está na tela
export function poeAndar(L, V){ L.forEach((g, a) => { g.visible = a === V || (a !== PORAO && NIVEL[a] < NIVEL[V]); g.position.set(0, ALTURA[a] - ALTURA[V], (V - a) * UP); }); }
export const longe = (x0, z0, x1, z1) => { const a = andarDe(z0), b = andarDe(z1); return a === b ? Math.hypot(x1 - x0, z1 - z0) : Math.hypot(x1 - x0, z1 - z0 + (a - b) * UP) + 5 * Math.abs(NIVEL[a] - NIVEL[b]); }; // a escada conta uns passos a mais
export const FACHADA = "ripa#ef8a76|tijolo#8c6a78@.3", PAREDE = "liso#fff1dc", PISO = "tabua#d59a62";
// estilo = "estampa#cor", com uma barra embaixo se quiser: "liso#ffe9c9|pastilha#5fb8ad@1"
const lidos = new Map();
export function estilo(s){ let e = lidos.get(s); if (!e){ const [a, b] = s.split("|"), q = t => { const [p, c] = t.split("#"); return { p, c: "#" + c }; }; e = q(a); if (b){ const [t, h] = b.split("@"); e.b = Object.assign(q(t), { h: +h || 1 }); } lidos.set(s, e); } return e; }

const iH = (i, j) => j * NI + i, iV = (i, j) => j * (NI + 1) + i, iC = (i, j) => j * NI + i;
const vazio = () => ({ h: new Array(NI * (NJ + 1)).fill(null), v: new Array((NI + 1) * NJ).fill(null), piso: new Array(NI * NJ).fill(null), vaos: [], moveis: [], n: 1, gasto: null, solo: "" }); // solo = chão especial de um destino de férias (solos.js); "" = o terreno de casa
// a casa de agora. h e v = pedacinhos de parede deitados e em pé, cada um com [estilo de um lado, estilo do outro]
export const P = Object.assign(vazio(), { comodo: new Int16Array(NI * NJ), zona: new Int16Array(NI * NJ), comodos: [], trechos: [], portas: [], lampadas: [], versao: 0, tem: [true, false, false, false], cima: false, escadas: [], furo: new Set() });
export const temH = (i, j) => i >= 0 && i < NI && j >= 0 && j <= NJ && !!P.h[iH(i, j)], temV = (i, j) => i >= 0 && i <= NI && j >= 0 && j < NJ && !!P.v[iV(i, j)];
export const lerH = (i, j) => P.h[iH(i, j)], lerV = (i, j) => P.v[iV(i, j)];
export const poeH = (i, j, e) => { if (i >= 0 && i < NI && j >= 0 && j <= NJ) P.h[iH(i, j)] = e; }, poeV = (i, j, e) => { if (i >= 0 && i <= NI && j >= 0 && j < NJ) P.v[iV(i, j)] = e; };
export const colI = x => Math.floor((x - OX) / Q + 1e-6), linJ = z => Math.floor((z - OZ) / Q + 1e-6), dentroDaGrade = (i, j) => i >= 0 && j >= 0 && i < NI && j < NJ;
const cel = (x, z) => { const i = colI(x), j = linJ(z); return dentroDaGrade(i, j) ? iC(i, j) : -1; };
export const pisoDe = (i, j) => dentroDaGrade(i, j) ? P.piso[iC(i, j)] : null, poePiso = (i, j, s) => { if (dentroDaGrade(i, j)) P.piso[iC(i, j)] = s; };
export const comodoDe = (i, j) => dentroDaGrade(i, j) ? P.comodo[iC(i, j)] : -1;
export const comodoEm = (x, z) => { const k = cel(x, z); return k < 0 || P.comodo[k] < 0 ? null : P.comodos[P.comodo[k]]; };
export const lugar = (x, z) => { const k = cel(x, z); return k < 0 ? -1 : P.comodo[k]; }; // número do cômodo; -1 = na rua ou no quintal
export const zonaEm = (x, z) => { const k = cel(x, z); return k < 0 ? -1 : P.zona[k]; }; // qual lâmpada de teto alumia aqui
export const temPiso = (x, z) => { const k = cel(x, z); return k >= 0 && !!P.piso[k]; };
export const nivel = (x, z) => temPiso(x, z) || temPiso(x - .14, z) || temPiso(x + .14, z) || temPiso(x, z - .14) || temPiso(x, z + .14) ? 0 : CHAO_FORA;
export const CALCADA = { z0: 11.86, z1: 12.9, alt: .038 }; // um tiquinho mais alta que a grama
export const chao = (x, z) => nivel(x, z) + (z > CALCADA.z0 && z < CALCADA.z1 && !temPiso(x, z) ? CALCADA.alt : 0); // onde o pé pisa

// a escada fica embaixo e fura o andar de cima. base = onde se pisa pra subir, topo = onde se sai lá em cima, furo = os quadradinhos de cima que viram vão
export const ESC = { l: 1, d: 3, pisa: 1.85 };
// a, b = a folha de baixo e a de cima. A que está no terceiro andar não leva a lugar nenhum
export function vaoDa(m){ const a = andarDe(m.z), b = acima(a), UZ = (b - a) * UP, s = Math.round(Math.sin(m.ry)), c = Math.round(Math.cos(m.ry)), hx = c ? ESC.l / 2 : ESC.d / 2, hz = c ? ESC.d / 2 : ESC.l / 2; return { id: m.id, a, b, uz: UZ, x: m.x, z: m.z, dx: s, dz: c, r: [m.x - hx, m.z - hz + UZ, m.x + hx, m.z + hz + UZ], base: [m.x + s * ESC.pisa, m.z + c * ESC.pisa], topo: [m.x - s * ESC.pisa, m.z - c * ESC.pisa + UZ] }; }
// alguém na escada: t vai de 0 a 1, subindo ou descendo. Na metade de baixo ele está no térreo; na de cima, no outro andar, ainda abaixo do piso
export function naEscada(s, sobe, t){ const l = ESC.pisa * (sobe ? 1 - 2 * t : 2 * t - 1), y = SOBE * Math.min(1, Math.max(0, (1.54 - l) / 2.84)), alto = y > SOBE / 2; return [s.x + s.dx * l, s.z + s.dz * l + (alto ? s.uz : 0), alto ? y - SOBE : y]; }
function escadas(){
  P.escadas = P.moveis.filter(m => m.t === "escada" && acima(andarDe(m.z)) >= 0).map(vaoDa); P.furo = new Set();
  for (const e of P.escadas) for (let j = linJ(e.r[1] + .1); j <= linJ(e.r[3] - .1); j++) for (let i = colI(e.r[0] + .1); i <= colI(e.r[2] - .1); i++) if (dentroDaGrade(i, j)) P.furo.add(iC(i, j));
  const T = P.tem = [true, false, false, false], ve = (L, w) => { for (let k = J2 * w; k < L.length; k++) if (L[k]) T[folhaDaLinha(k / w | 0)] = true; }; ve(P.piso, NI); ve(P.h, NI); ve(P.v, NI + 1); P.cima = T[1]; // tem[folha] = já existe alguma coisa naquele andar
}
// cômodo sem porta nem escada: ninguém entra
export const fechados = () => P.comodos.filter(c => !P.moveis.some(m => m.t === "portaviz" && lugar(m.x - Math.sin(m.ry) * .4, m.z - Math.cos(m.ry) * .4) === c.id) && !P.portas.some(p => p.a === c.id || p.b === c.id) && !P.escadas.some(e => lugar(...e.topo) === c.id || lugar(...e.base) === c.id));

// ---- o que se deduz do desenho: cômodos, trechos de parede, portas e lâmpadas. Chamar depois de qualquer mudança
export function deduz(){
  const C = P.comodo; C.fill(-2); const pilha = []; let k = -1;
  const enche = () => { while (pilha.length){ const c = pilha.pop(), i = c % NI, j = c / NI | 0, vai = (a, b) => { if (!dentroDaGrade(a, b)) return; const d = iC(a, b); if (C[d] === -2){ C[d] = k; pilha.push(d); } }; if (!P.h[iH(i, j)]) vai(i, j - 1); if (!P.h[iH(i, j + 1)]) vai(i, j + 1); if (!P.v[iV(i, j)]) vai(i - 1, j); if (!P.v[iV(i + 1, j)]) vai(i + 1, j); } };
  const rua = (i, j, fecha) => { const c = iC(i, j); if (!fecha && C[c] === -2){ C[c] = -1; pilha.push(c); } }; for (let i = 0; i < NI; i++){ rua(i, 0, P.h[iH(i, 0)]); rua(i, NJ - 1, P.h[iH(i, NJ)]); } for (let j = 0; j < NJ; j++){ rua(0, j, P.v[iV(0, j)]); rua(NI - 1, j, P.v[iV(NI, j)]); } enche();
  P.comodos = []; for (let c = 0; c < C.length; c++) if (C[c] === -2){ k = P.comodos.length; C[c] = k; pilha.push(c); enche(); P.comodos.push({ id: k, cel: [], r: [1e9, 1e9, -1e9, -1e9], tipo: "sala", luzes: [] }); }
  for (let c = 0; c < C.length; c++) if (C[c] >= 0){ const q = P.comodos[C[c]], i = c % NI, j = c / NI | 0, x = OX + i * Q, z = OZ + j * Q; q.cel.push(c); q.r = [Math.min(q.r[0], x), Math.min(q.r[1], z), Math.max(q.r[2], x + Q), Math.max(q.r[3], z + Q)]; if (!P.piso[c]) P.piso[c] = PISO; }
  for (const q of P.comodos) q.area = q.cel.length * Q * Q;
  trechos(); for (const m of P.moveis){ const c = comodoEm(m.x, m.z), t = CAT[m.t]; if (!c || t.parede) continue; (c.tem || (c.tem = new Set())).add(usoDe(m)); }
  for (const q of P.comodos){ const t = q.tem || new Set(), tem = (...a) => a.some(x => t.has(x)); q.tipo = tem("privada", "chuveiro", "banheira") && !tem("fogao", "geladeira", "sofa", "camacasal", "camasolteiro") ? "banheiro" : tem("fogao", "geladeira") ? "cozinha" : tem("camacasal", "camasolteiro") ? "quarto" : "sala"; }
  escadas(); lampadas(); P.versao++;
}
// trecho = parede reta com o mesmo tipo de vizinho dos dois lados. Só existem 8 grupos (deitada ou em pé × rua ou cômodo de cada lado), e cada grupo abaixa junto
function trechos(){
  P.trechos = []; const E = ESPESSURA / 2, usados = new Set();
  const faz = (deitada, linha, n, tem, viz) => { let r = null; for (let k = 0; k <= n; k++){ const e = k < n && tem(k), a = e && viz(k, 0) < 0, b = e && viz(k, 1) < 0; if (r && (!e || a !== r.fA || b !== r.fB)){ r.k1 = k; P.trechos.push(r); r = null; } if (e && !r) r = { deitada, linha, k0: k, k1: k, fA: a, fB: b, g: (deitada ? 0 : 4) + (a ? 1 : 0) + (b ? 2 : 0) }; } };
  for (let j = 0; j <= NJ; j++) faz(true, j, NI, i => temH(i, j), (i, l) => comodoDe(i, j - 1 + l)); for (let i = 0; i <= NI; i++) faz(false, i, NJ, j => temV(i, j), (j, l) => comodoDe(i - 1 + l, j));
  for (const t of P.trechos){
    const o = t.deitada ? OX : OZ; t.fixo = (t.deitada ? OZ : OX) + t.linha * Q; t.s0 = o + t.k0 * Q; t.s1 = o + t.k1 * Q; t.vaos = P.vaos.filter(v => !!v.d === t.deitada && Math.abs(v.f - t.fixo) < .01 && v.em >= t.s0 - .01 && v.em + v.l <= t.s1 + .01).sort((a, b) => a.em - b.em); for (const v of t.vaos) usados.add(v);
    // como cada ponta encaixa na vizinha: quem é deitada fica com a quina
    for (const [q, lado] of [["p0", -1], ["p1", 1]]){ const k = lado < 0 ? t.k0 : t.k1, L0 = t.linha, segue = t.deitada ? temH(lado < 0 ? k - 1 : k, L0) : temV(L0, lado < 0 ? k - 1 : k), a = t.deitada ? temV(k, L0 - 1) : temH(L0 - 1, k), b = t.deitada ? temV(k, L0) : temH(L0, k), quina = !segue && a !== b; t[q] = { e: segue || (!a && !b) ? 0 : quina && t.deitada ? E : -E, livre: !segue && !a && !b, quina: quina ? a ? -1 : 1 : 0, vira: quina && t.deitada ? (a ? lerV(k, L0 - 1) : lerV(k, L0)) : null }; }
    t.a = t.s0 - t.p0.e; t.b = t.s1 + t.p1.e;
  }
  P.vaos = P.vaos.filter(v => usados.has(v));
  P.portas = []; for (const t of P.trechos) for (const v of t.vaos){ if (!VAOS[v.t].porta) continue; const m = v.em + v.l / 2, x = t.deitada ? m : t.fixo, z = t.deitada ? t.fixo : m, nx = t.deitada ? 0 : 1, nz = t.deitada ? 1 : 0; P.portas.push({ v, t, x, z, nx, nz, a: lugar(x - nx * .3, z - nz * .3), b: lugar(x + nx * .3, z + nz * .3) }); }
}
// estilo da parede no ponto s, lado 0 (norte ou oeste) ou 1 (sul ou leste)
export function faceDe(t, s, lado){ const k = Math.min(Math.max(Math.floor((s - (t.deitada ? OX : OZ)) / Q + 1e-6), t.k0), t.k1 - 1), e = t.deitada ? lerH(k, t.linha) : lerV(t.linha, k); return e[lado]; }

// a parede em que uma peça pendurada está: (x, z) é um ponto da face, ry é pra onde a peça olha
export function paredeDe(x, z, ry){
  const nx = Math.round(Math.sin(ry)), nz = Math.round(Math.cos(ry)), deitada = !!nz, f = deitada ? z - nz * ESPESSURA / 2 : x - nx * ESPESSURA / 2, s = deitada ? x : z, t = P.trechos.find(t => t.deitada === deitada && Math.abs(t.fixo - f) < .05 && s >= t.s0 - .01 && s <= t.s1 + .01);
  return t ? { t, s, lado: (deitada ? nz : nx) > 0 ? 1 : 0 } : null;
}

// luz de teto: cada cômodo ganha quantas precisar, cada uma cuidando de um pedaço. Abajur, poste e tevê vêm dos móveis
function lampadas(){
  P.lampadas = []; P.zona.fill(-1); const X = c => OX + (c % NI + .5) * Q, Z = c => OZ + ((c / NI | 0) + .5) * Q, R = 3.3; let nz = 0;
  const abaj = new Set(); for (const m of P.moveis){ const l = luzDe(m); if (l && !l.tv && !CAT[m.t].parede) abaj.add(lugar(m.x, m.z)); }
  for (const q of P.comodos){
    const falta = new Set(q.cel), pes = q.cel.length > 160 ? 2 : 1; q.luzes = []; const px = [], total = q.cel.length;
    while (falta.size && px.length < 7){ let m = -1, mv = -1; q.cel.forEach((c, n) => { if (n % pes) return; let s = 0; const x = X(c), z = Z(c); for (const f of falta){ const d = Math.hypot(X(f) - x, Z(f) - z); if (d < R) s += 1 - d / R * .72; } if (s > mv){ mv = s; m = c; } }); px.push(m); for (const f of [...falta]) if (Math.hypot(X(f) - X(m), Z(f) - Z(m)) < R) falta.delete(f); if (falta.size < Math.max(5, total * .06)) break; }
    px.forEach((c, n) => { const f = q.tipo === "banheiro" ? .85 : abaj.has(q.id) ? .56 : .76; P.lampadas.push({ id: "t" + q.id + "." + n, x: X(c), z: Z(c), raio: q.area < 7 ? 3 : 4.3, cor: q.tipo === "banheiro" ? "#ffe9c8" : "#ffc98a", f, comodo: q.id, zona: nz + n }); q.luzes.push(nz + n); });
    for (const c of q.cel){ let md = 1e9; px.forEach((m, n) => { const d = Math.hypot(X(c) - X(m), Z(c) - Z(m)); if (d < md){ md = d; P.zona[c] = nz + n; } }); } nz += px.length;
  }
  for (const m of P.moveis){ const l = luzDe(m); if (!l) continue; const [x, z] = paraMundo(m, l.dx || 0, l.dz || 0), par = CAT[m.t].parede, q = lugar(x, z); P.lampadas.push(Object.assign({ id: "m" + m.id, movel: m.id }, l, { x, z, y: l.y == null ? null : l.y + (par || m.alt ? m.alt || 0 : 0), comodo: q, fora: q < 0, parede: !!par })); }
}

// ---- guardar e ler. Parede e piso vão em tirinhas, com os estilos numa lista só
export function serializa(){ // a mesma casa sai sempre com o mesmo texto: é assim que o desfazer sabe se mudou alguma coisa
  const est = [], num = s => { let k = est.indexOf(s); if (k < 0) k = est.push(s) - 1; return k; }, par = [], piso = [];
  const linha = (n, le, sai) => { let r = null; for (let k = 0; k <= n; k++){ const e = k < n ? le(k) : null, c = e ? Array.isArray(e) ? e[0] + "\n" + e[1] : e : null; if (r && r.c !== c){ sai(r.k, k, r.e); r = null; } if (e && !r) r = { k, c, e }; } };
  for (let j = 0; j <= NJ; j++) linha(NI, i => P.h[iH(i, j)], (a, b, e) => par.push([1, j, a, b, num(e[0]), num(e[1])])); for (let i = 0; i <= NI; i++) linha(NJ, j => P.v[iV(i, j)], (a, b, e) => par.push([0, i, a, b, num(e[0]), num(e[1])]));
  for (let j = 0; j < NJ; j++) linha(NI, i => P.piso[iC(i, j)], (a, b, e) => piso.push([j, a, b, num(e)]));
  const r2 = v => Math.round(v * 1000) / 1000; return JSON.stringify({ v: 1, est, par, piso, vaos: P.vaos.map(v => Object.assign({}, v, { em: r2(v.em) })).sort((a, b) => a.d - b.d || a.f - b.f || a.em - b.em), moveis: P.moveis.map(m => { const q = { id: m.id, t: m.t, x: r2(m.x), z: r2(m.z), ry: r2(m.ry) }; if (m.alt) q.alt = r2(m.alt); if (m.sobre) q.sobre = m.sobre; if (m.o) q.o = m.o; return q; }), n: P.n, gasto: P.gasto || undefined });
}
export function carrega(txt){
  const d = typeof txt === "string" ? JSON.parse(txt) : txt; if (!d || d.v !== 1 || !Array.isArray(d.par) || !Array.isArray(d.moveis)) throw new Error("casa desconhecida"); const n = vazio(), E = d.est, bom = s => typeof s === "string" && /^[a-z]+#[0-9a-f]{6}(\|[a-z]+#[0-9a-f]{6}@[\d.]+)?$/i.test(s) ? s : PAREDE;
  for (const [dt, l, a, b, s, t] of d.par) for (let k = a; k < b; k++){ const e = [bom(E[s]), bom(E[t])]; if (dt){ if (k >= 0 && k < NI && l >= 0 && l <= NJ) n.h[iH(k, l)] = e; } else if (k >= 0 && k < NJ && l >= 0 && l <= NI) n.v[iV(l, k)] = e; } for (const [j, a, b, s] of d.piso || []) for (let i = a; i < b; i++) if (dentroDaGrade(i, j)) n.piso[iC(i, j)] = bom(E[s]);
  n.vaos = (d.vaos || []).filter(v => VAOS[v.t] && Number.isFinite(v.em + v.f + v.l)); const vistos = new Set(); n.moveis = d.moveis.filter(m => CAT[m.t] && Number.isFinite(m.x + m.z + m.ry) && !vistos.has(m.id) && vistos.add(m.id)).map(m => Object.assign({}, m, { o: m.o ? Object.assign({}, m.o) : undefined })); n.n = d.n || 1; n.gasto = +d.gasto || 0; Object.assign(P, n); deduz(); return P;
}
export const idNovo = () => "m" + (P.n++).toString(36);

// ---- a casa do começo
const COMODOS = [
  { r: [0, 0, 5.5, 4], piso: "azulejo#f3e3cb", parede: "liso#ffe9c9|pastilha#5fb8ad@1" }, { r: [0, 4, 8, 9], piso: "tabua#d59a62", parede: "liso#ffd9bf" }, { r: [5.5, 3, 8, 4], piso: "tabua#d59a62", parede: "liso#ffd9bf" },
  { r: [5.5, 0, 8, 3], piso: "pastilha#bfe3e4", parede: "liso#e6f5f1|pastilha#7ccac6@1.25" }, { r: [8, 0, 13, 4.5], piso: "tabua#c08455", parede: "flor#c9b6e6" }, { r: [8, 4.5, 13, 9], piso: "tabua#e2b27a", parede: "estrela#8cc7ec" }
];
const PAREDES = [[0, 0, 13, 0], [0, 9, 13, 9], [0, 0, 0, 9], [13, 0, 13, 9], [5.5, 0, 5.5, 3], [5.5, 3, 8, 3], [8, 0, 8, 9], [8, 4.5, 13, 4.5]];
const VAOS0 = [ // d = 1 parede deitada, 0 em pé · f = a linha dela · em = onde começa · l = largura
  { t: "janela", d: 1, f: 0, em: 2.62, l: 1.45, y0: 1.12 }, { t: "janelinha", d: 1, f: 0, em: 6.35, l: .8, y0: 1.45 },
  { t: "janela", d: 1, f: 9, em: 1.1, l: 1.3, c: "#ef7f6d" }, { t: "portafrente", d: 1, f: 9, em: 6, l: 1 }, { t: "janela", d: 1, f: 9, em: 9.5, l: 1.7, c: "#ffcf5c" },
  { t: "janela", d: 0, f: 0, em: 2, l: 1.4 }, { t: "janela", d: 0, f: 0, em: 6.7, l: 1.5, c: "#ef7f6d" }, { t: "janela", d: 0, f: 13, em: 2.2, l: 1.4, c: "#8d74c4" }, { t: "janela", d: 0, f: 13, em: 6.3, l: 1.4, c: "#ffcf5c" },
  { t: "porta", d: 1, f: 3, em: 5.95, l: .86 }, { t: "porta", d: 0, f: 8, em: 3.32, l: .86 }, { t: "porta", d: 0, f: 8, em: 4.85, l: .86 }
];
const E = ESPESSURA / 2;
const MOVEIS = [
  // cozinha
  ["geladeira", "geladeira", .5, .47, S], ["balcao1", "balcao", 1.27, .4, S, { em: "torradeira" }], ["fogao", "fogao", 1.97, .42, S], ["balcao2", "balcao", 2.67, .4, S, { em: "tabua" }], ["pia", "pia", 3.445, .4, S], ["balcao3", "balcao", 4.22, .4, S, { em: "frutas" }], ["lixeira", "lixeira", 4.8, .35, S],
  ["mesa", "mesa", 2.65, 2.72, S], ["cadeira1", "cadeira", 2.2, 2.08, S], ["cadeira2", "cadeira", 3.1, 2.08, S], ["cadeira3", "cadeira", 2.2, 3.36, N], ["cadeira4", "cadeira", 3.1, 3.36, N], ["vaso1", "planta", .42, 3.75, S, { tipo: "costela" }],
  ["armario1", "armarioparede", 1.27, E, S, null, 1.42], ["prat1", "prateleira", 4.55, E, S, null, 1.4], ["relogio1", "relogio", 5, E, S, null, 1.93],
  // sala
  ["tapete1", "tapete", 3.35, 6.95, S, { w: 3.3, d: 2.2, k: { t0: "#f7e3c6", t1: "#ef7f6d", t2: "#2f8f8a" } }], ["sofa", "sofa", 3.35, 5.5, S], ["poltrona", "poltrona", 1.1, 6.75, L - .25], ["mesinha", "mesinha", 3.35, 6.85, S], ["tv", "tv", 3.35, 8.64, N], ["estante", "estante", .3, 4.95, L], ["abajur1", "abajurpe", 1.85, 5.2, S],
  ["som", "som", 7.66, 7.15, O], ["vaso2", "planta", 7.55, 8.5, S, { tipo: "ficus" }], ["vaso3", "planta", .45, 8.5, S, { tipo: "espada" }], ["capacho", "capacho", 6.5, 9.5, S],
  ["quadro1", "quadro", E, 5.95, L, { a: "sol", g: 2, k: { mold: "#8f5f41" } }, 1.35], ["quadro2", "quadro", 8 - E, 7.15, O, { a: "disco", g: 1, f: "q" }, 1.3], ["fotos1", "fotos", 8 - E, 6.3, O, null, 1.36],
  // banheiro
  ["vasosanitario", "privada", 6.42, .5, S], ["piabanheiro", "piabanheiro", 5.85, 1.75, L], ["chuveiro", "chuveiro", 7.4, .6, S], ["tapete2", "tapete", 7.35, 1.6, S, { w: .9, d: .55, felpudo: true, k: { t0: "#fff6ea", t1: "#f59bb0", t2: "#fff6ea" } }], ["cesto", "cesto", 7.68, 2.6, S],
  ["espelho1", "espelhooval", 5.5 + E, 1.75, L, null, 1.2], ["toalha1", "toalheiro", 8 - E, 2.05, O, null, .88],
  // quarto do casal
  ["tapete3", "tapete", 10.5, 2.25, S, { w: 2.8, d: 1.7, k: { t0: "#fdeedd", t1: "#8d74c4", t2: "#f2b441" } }], ["camacasal", "camacasal", 10.5, 1.22, S], ["criado1", "criado", 9.3, .36, S, { abajur: true }], ["criado2", "criado", 11.7, .36, S, { abajur: true }], ["comoda", "comoda", 10.25, 4.17, N], ["guardaroupa", "guardaroupa", 8.4, 1.5, L],
  ["mesapc", "mesapc", 12.15, 4.08, N], ["cadeirapc", "cadeirapc", 12.15, 3.42, S], ["vaso4", "planta", 12.6, 1.75, S, { tipo: "costela" }], ["quadro3", "quadro", 9.98, E, S, { a: "lua", g: 0 }, 1.5], ["quadro4", "quadro", 10.5, E, S, { a: "coracao", g: 1, k: { mold: "#8f5f41" } }, 1.42], ["quadro5", "quadro", 11.02, E, S, { a: "ramo", g: 0 }, 1.5],
  // quarto da criança
  ["tapete4", "tapete", 10.3, 7, S, { redondo: 1.2, k: { t0: "#ffe08a", t1: "#ff9d7a", t2: "#fff3dc" } }], ["camasolteiro", "camasolteiro", 11.88, 5.12, O], ["criado3", "criado", 12.66, 5.95, O, { lua: true }], ["brinquedos", "brinquedos", 10.3, 7, S], ["bau", "bau", 8.42, 7.9, L], ["estantinha", "estantinha", 10.35, 8.7, N], ["cavalete", "cavalete", 12.4, 8.3, -2.3],
  ["bandeiras1", "bandeirinhas", 10.46, 4.5 + E, S, null, 1.92], ["quadro6", "quadro", 8 + E, 6.9, L, { a: "desenho", g: 0, f: "p", k: { mold: "#f2b441" } }, 1.2],
  // quintal
  ["arvore1", "arvore", -2.1, 10.9, S, { s: 1.15 }], ["arvore2", "arvore", 15, .1, 1, { s: .95, flor: true }], ["arvore3", "arvore", -2.3, -.8, 2, { s: .85, liso: true }], ["balanco", "balanco", -2, 5.6, L], ["horta", "horta", 14.9, 6.6, L], ["banco", "banco", 10.35, 9.62, S], ["correio", "correio", 7.75, 12.05, S],
  ["canteiro1", "canteiro", 1.75, 9.42, S, { w: 2.1 }], ["canteiro2", "canteiro", 13.42, 4.6, L, { w: 2 }], ["arbusto1", "arbusto", 4.6, 9.55, S], ["arbusto2", "arbusto", 13.7, 9.3, 1], ["arbusto3", "arbusto", -.65, -.5, 2], ["arbusto4", "arbusto", 13.7, -.55, 3],
  ["poste1", "poste", 5.35, 11.32, S], ["pedras1", "pisantes", 6.5, 10.8, S, { n: 9 }], ["pedras2", "pisantes", 13.92, 7.84, S, { n: 7, r: 1 }], ["arandela1", "arandela", 7.42, 9 + E, S, null, 1.68], ["numero1", "numero", 7.42, 9 + E, S, null, 1.3]
];
// levanta uma casa a partir de uma lista dessas. A parede pega a pintura do cômodo de cada lado
export function ergue(comodos, paredes, vaos, moveis, fachada = FACHADA){ // cômodo sem parede é só piso do lado de fora: um deque
  Object.assign(P, vazio()); const em = (x, z) => comodos.find(c => x > c.r[0] && x < c.r[2] && z > c.r[1] && z < c.r[3]), est = (x, z) => { const c = em(x, z); return c && c.parede || fachada; };
  for (const [x0, z0, x1, z1] of paredes) if (z0 === z1) for (let x = x0; x < x1 - .01; x += Q) poeH(colI(x), linJ(z0), [est(x + .25, z0 - .2), est(x + .25, z0 + .2)]); else for (let z = z0; z < z1 - .01; z += Q) poeV(colI(x0), linJ(z), [est(x0 - .2, z + .25), est(x0 + .2, z + .25)]);
  for (const c of comodos) for (let x = c.r[0]; x < c.r[2] - .01; x += Q) for (let z = c.r[1]; z < c.r[3] - .01; z += Q) poePiso(colI(x), linJ(z), c.piso);
  P.vaos = vaos.map(v => Object.assign({}, v)); P.moveis = moveis.map(([id, t, x, z, ry, o, alt, sobre]) => { const m = { id, t, x, z, ry }; if (o) m.o = Object.assign({}, o); if (alt) m.alt = alt; if (sobre) m.sobre = sobre; return m; }); P.n = 1; deduz(); return P;
}
export const casaDoComeco = () => ergue(COMODOS, PAREDES, VAOS0, MOVEIS);
export const deFora = (...ids) => MOVEIS.filter(m => ids.includes(m[0])), RUA = ["correio", "poste1", "arvore1", "arvore2", "arvore3", "pedras1"];
export const terrenoVazio = () => ergue([], [], [], deFora(...RUA));
// a casa do começo só com as paredes, pra quem quer decorar do zero
const casaSemMoveis = () => ergue(COMODOS, PAREDES, VAOS0, deFora(...RUA, "capacho", "arandela1", "numero1", "banco", "canteiro1", "arbusto1"));
// três cômodos: sala com cozinha, quarto e banheiro
const casaPequena = () => ergue(
  [{ r: [2, 2.5, 7.5, 9], piso: "espinha#c98f5c", parede: "liso#ffe9c9" }, { r: [7.5, 2.5, 11.5, 5], piso: "ladrilho#bfe3e4", parede: "liso#e6f5f1|pastilha#7ccac6@1.25" }, { r: [7.5, 5, 11.5, 9], piso: "tabua#e2b27a", parede: "florzinha#a9cfe8" }],
  [[2, 2.5, 11.5, 2.5], [2, 9, 11.5, 9], [2, 2.5, 2, 9], [11.5, 2.5, 11.5, 9], [7.5, 2.5, 7.5, 9], [7.5, 5, 11.5, 5]],
  [{ t: "portafrente", d: 1, f: 9, em: 6, l: 1 }, { t: "janelao", d: 1, f: 9, em: 2.9, l: 1.6, c: "#ef7f6d" }, { t: "janela", d: 1, f: 2.5, em: 3.95, l: 1.4, y0: 1.12 }, { t: "janelinha", d: 1, f: 2.5, em: 7.9, l: .8 }, { t: "janela", d: 0, f: 2, em: 5.4, l: 1.4 }, { t: "janela", d: 1, f: 9, em: 8.6, l: 1.4, c: "#ffcf5c" }, { t: "porta", d: 0, f: 7.5, em: 3.6, l: .86 }, { t: "porta", d: 0, f: 7.5, em: 5.7, l: .86 }],
  [["geladeira", "geladeira", 2.52, 2.96, S], ["balcao1", "balcao", 3.3, 2.9, S, { em: "torradeira" }], ["fogao", "fogao", 4, 2.9, S], ["pia", "pia", 4.8, 2.9, S], ["balcao2", "balcao", 5.6, 2.9, S, { em: "frutas" }], ["mesa", "mesaredonda", 4.1, 4.85, S], ["cadeira1", "cadeira", 4.1, 4.1, S], ["cadeira2", "cadeira", 3.35, 4.85, L], ["cadeira3", "cadeira", 4.85, 4.85, O],
    ["tapete1", "tapete", 4.3, 7.4, S, { w: 2.4, d: 1.6, k: { t0: "#fdeedd", t1: "#2f8f8a", t2: "#ef7f6d" } }], ["sofa", "sofa2", 2.52, 7.4, L, { k: { rosa: "#ef7f6d" } }], ["tv", "tv2", 5.5, 8.66, N], ["estante", "estante", 7.24, 7.6, O], ["vaso1", "planta", 2.42, 8.6, S, { tipo: "costela" }], ["capacho", "capacho", 6.5, 9.5, S],
    ["privada", "privada", 8.3, 2.93, S], ["pia2", "piabanheiro", 9.5, 2.84, S], ["chuveiro", "chuveiro", 10.93, 3.08, S], ["cesto", "cesto", 11.16, 4.6, S], ["espelho1", "espelhooval", 9.5, 2.5 + E, S, null, 1.2],
    ["camacasal", "camacasal", 9.9, 7.84, N], ["criado1", "criado", 8.76, 8.71, N, { abajur: true }], ["camasolteiro", "camasolteiro", 10.43, 5.58, O], ["guardaroupa", "guardaroupa", 7.88, 7.55, L], ["brinquedos", "brinquedos", 8.8, 5.5, S], ["quadro1", "quadro", 7.5 - E, 6.95, O, { a: "sol", g: 0, k: { mold: "#8f5f41" } }, 1.5],
    ["canteiro1", "canteiro", 3.7, 9.42, S, { w: 2.1 }], ["arbusto1", "arbusto", 9.3, 9.6, S], ...deFora(...RUA)]);
// o começo de quem joga com dinheiro: um cômodo só, um banheiro e o básico
const casaSimples = () => ergue(
  [{ r: [3.5, 4, 8.5, 9], piso: "tabua#d59a62", parede: "liso#fff1dc" }, { r: [8.5, 6.5, 10.5, 9], piso: "azulejo#e9e2d6", parede: "liso#e6f5f1" }],
  [[3.5, 4, 8.5, 4], [3.5, 9, 10.5, 9], [3.5, 4, 3.5, 9], [8.5, 4, 8.5, 9], [8.5, 6.5, 10.5, 6.5], [10.5, 6.5, 10.5, 9]],
  [{ t: "portafrente", d: 1, f: 9, em: 6, l: 1 }, { t: "porta", d: 0, f: 8.5, em: 7.3, l: .86 }, { t: "janela", d: 1, f: 4, em: 4.6, l: 1.4, y0: 1.12 }, { t: "janela", d: 0, f: 3.5, em: 6, l: 1.4 }, { t: "janelinha", d: 1, f: 9, em: 9.1, l: .8 }],
  [["geladeira", "geladeira", 4.02, 4.46, S], ["fogao", "fogao", 4.78, 4.4, S], ["pia", "pia", 5.6, 4.4, S], ["camacasal", "camacasal2", 7.42, 5.2, S], ["camasolteiro", "camasolteiro2", 4.68, 8.42, L], ["mesa", "mesapequena", 5.3, 6.5, S], ["cadeira1", "cadeira", 4.62, 6.5, L], ["cadeira2", "cadeira", 5.98, 6.5, O],
    ["privada", "privada", 9.05, 7, S], ["chuveiro", "chuveiro", 9.92, 7.1, S], ["pia2", "piabanheiro", 9.9, 8.65, N], ...deFora(...RUA)]);
// sala com cozinha no meio, quarto do casal que abre pro deque, quarto de criança e banheiro com banheira
const casaVaranda = () => ergue(
  [{ r: [3.5, 1, 9, 4.5], piso: "xadrez#f7c2d0", parede: "liso#fffaf2|azulejo#f7c2d0@1.1" }, { r: [3.5, 4.5, 9, 9], piso: "espinha#c08455", parede: "liso#dfeac4|ripa#fffaf2@.9" }, { r: [.5, 1, 3.5, 4.5], piso: "caquinho#5fa3b5", parede: "liso#fffaf2|ladrilho#8cc7ec@1.25" },
    { r: [9, 1, 13.5, 5], piso: "tabua#e2b27a", parede: "florzinha#f7c2d0" }, { r: [-1, 4.5, 3.5, 9], piso: "tabua#e2b27a", parede: "bolinha#ffe6a3|ripa#fffaf2@.8" }, { r: [9, 5, 13.5, 9], piso: "tabua#c08455" }],
  [[.5, 1, 13.5, 1], [-1, 9, 9, 9], [.5, 1, .5, 4.5], [-1, 4.5, 3.5, 4.5], [-1, 4.5, -1, 9], [3.5, 1, 3.5, 9], [9, 1, 9, 9], [9, 5, 13.5, 5], [13.5, 1, 13.5, 5]],
  [{ t: "portafrente", d: 1, f: 9, em: 6, l: 1, p: "#d94f70" }, { t: "janelao", d: 1, f: 9, em: 4.05, l: 1.6 }, { t: "janela", d: 1, f: 1, em: 6.35, l: 1.4, y0: 1.12 }, { t: "janelinha", d: 1, f: 1, em: 1.1, l: .8 }, { t: "janela", d: 1, f: 1, em: 12.05, l: .9, c: "#ef7f6d" }, { t: "janela", d: 0, f: 13.5, em: 1.35, l: 1.4, c: "#ef7f6d" }, { t: "janela", d: 0, f: -1, em: 5.95, l: 1.4, c: "#7ccac6" }, { t: "janela", d: 1, f: 9, em: .55, l: 1.4, c: "#7ccac6" },
    { t: "portavidro", d: 0, f: 9, em: 5.75, l: 1.7 }, { t: "portavidro", d: 1, f: 5, em: 9.75, l: 1.7 }, { t: "porta", d: 0, f: 9, em: 3.75, l: .86 }, { t: "porta", d: 0, f: 3.5, em: 4.9, l: .86 }, { t: "porta", d: 0, f: 3.5, em: 3.25, l: .86 }],
  [["geladeira", "geladeira2", 4.06, 1.47, S], ["balcao1", "balcao", 4.88, 1.4, S, { k: { teal: "#fffaf2" } }], ["fogao", "fogao", 5.59, 1.4, S], ["balcao2", "balcao", 6.3, 1.4, S, { em: "tabua", k: { teal: "#fffaf2" } }], ["pia", "pia", 7.09, 1.4, S, { k: { teal: "#fffaf2" } }], ["balcao3", "balcao", 7.88, 1.4, S, { em: "frutas", k: { teal: "#fffaf2" } }], ["vaso1", "planta", 8.6, 1.42, S, { tipo: "bananeira" }], ["armario1", "armarioparede", 4.9, 1 + E, S, { k: { teal: "#fffaf2" } }, 1.42], ["mesa", "mesaredonda", 6.3, 3.35, S], ["cadeira1", "cadeira2", 5.45, 3.35, L], ["cadeira2", "cadeira2", 7.15, 3.35, O], ["cadeira3", "cadeira2", 6.3, 4.2, N],
    ["tapete1", "tapete", 5.65, 6.9, S, { w: 2.4, d: 1.9, k: { t0: "#fff6ea", t1: "#d94f70", t2: "#7ccac6" } }], ["sofa", "sofa2", 7.35, 6.9, O], ["mesinha", "mesinha2", 5.75, 6.9, S], ["tv", "tv", 3.86, 7.1, L], ["poltrona", "poltrona2", 5.55, 5.3, S], ["piano", "piano", 8.05, 8.4, N], ["relogio1", "relogio", 5.95, 1 + E, S, null, 1.93], ["abajur1", "abajurpe", 8.66, 5.15, S], ["vaso2", "planta", 3.92, 8.6, S, { tipo: "costela" }], ["capacho", "capacho", 6.5, 9.5, S], ["quadro1", "quadro", 3.5 + E, 7.1, L, { a: "gato", g: 1, k: { mold: "#3b3450" } }, 1.5],
    ["banheira", "banheira", 1.5, 1.56, S], ["chuveiro", "chuveiro", 2.92, 1.6, S], ["privada", "privada", .96, 2.6, L], ["pia2", "piabanheiro", .85, 3.6, L], ["espelho1", "espelhooval", .5 + E, 3.6, L, null, 1.2], ["tapete2", "tapete", 1.75, 2.45, S, { w: .9, d: .55, felpudo: true, k: { t0: "#fff6ea", t1: "#f59bb0", t2: "#fff6ea" } }], ["cesto", "cesto", 3.12, 2.65, S],
    ["camacasal", "camacasal2", 11, 2.2, S, { k: { azulE: "flor#ef7f6d", coral: "#fff3dc" } }], ["criado1", "criado", 9.8, 1.36, S, { abajur: true, k: { lilas: "#f59bb0" } }], ["criado2", "criado", 12.2, 1.36, S, { abajur: true, k: { lilas: "#f59bb0" } }], ["guardaroupa", "guardaroupa", 13.06, 3.75, O, { k: { lilas: "#f59bb0" } }], ["penteadeira", "penteadeira", 9.36, 2.7, L], ["tapete3", "tapete", 11, 3.2, S, { w: 2.6, d: 1.5, k: { t0: "#fdeedd", t1: "#ef7f6d", t2: "#f59bb0" } }], ["quadro2", "quadro", 11, 1 + E, S, { a: "coracao", g: 1, k: { mold: "#c98f5c" } }, 1.5],
    ["camasolteiro", "camasolteiro", -.36, 5.66, S], ["criado3", "criado", .5, 4.86, S, { lua: true }], ["casaboneca", "casaboneca", 1.5, 4.9, S], ["estantinha", "estantinha", -.7, 7.75, L], ["cabana", "cabana", 2.65, 8.15, O], ["tapete4", "tapete", 1.05, 7.15, S, { redondo: 1.1, k: { t0: "#bfe3e4", t1: "#ff9d7a", t2: "#fff3dc" } }], ["brinquedos", "brinquedos", 1.05, 7.15, S], ["ursao", "ursao", .15, 8.45, N],
    ["piscina", "piscininha", 12.2, 7.75, S], ["espreguicadeira", "espreguicadeira", 9.95, 7.75, S], ["mesajardim", "mesajardim", 12.35, 6, S], ["cadeirajardim1", "cadeirajardim", 11.52, 6, L], ["cadeirajardim2", "cadeirajardim", 13.2, 6, O], ["varal", "varal", 11.25, 8.85, S], ["churrasqueira", "churrasqueira", 14.6, 6.5, O], ["flamingo", "flamingo", 14.4, 9.6, -.6], ["canteiro1", "canteiro", 2.5, 9.42, S, { w: 2.1 }], ["arbusto1", "arbusto", 8.1, 9.6, S], ["arbusto2", "arbusto", -1.6, 9.2, 1], ["arandela1", "arandela", 7.42, 9 + E, S, null, 1.68], ["numero1", "numero", 7.42, 9 + E, S, null, 1.3], ...deFora(...RUA)], "ripa#ffe6a3|tijolo#d1734f@.3");
// olha outra planta sem estragar a de agora: faz() monta, le() tira o que precisa e a casa volta como estava
const DELA = ["solo", "h", "v", "piso", "vaos", "moveis", "n", "gasto", "comodo", "zona", "comodos", "trechos", "portas", "lampadas", "versao", "tem", "cima", "escadas", "furo"];
export function deLado(faz, le){ const antes = {}; for (const k of DELA) antes[k] = P[k]; P.comodo = new Int16Array(NI * NJ); P.zona = new Int16Array(NI * NJ); try { faz(); return le ? le(P) : null; } finally { Object.assign(P, antes); } }
export const CASAS = [["comeco", "Casa do começo", casaDoComeco], ["semmoveis", "Só as paredes", casaSemMoveis], ["simples", "Casinha simples", casaSimples], ["pequena", "Casa pequena", casaPequena], ["varanda", "Casa com varanda", casaVaranda], ["terreno", "Terreno vazio", terrenoVazio]].map(([id, nome, faz]) => ({ id, nome, faz }));
