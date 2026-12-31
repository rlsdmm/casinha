// Casinha 3D · as regras de construir: o que cabe onde, o ímã de parede e de mesa, cômodo, parede, porta, piso e tinta. Só contas, sem desenho,
// então a mesma regra vale com o dedo na tela e num teste sem tela. Quem muda parede aqui já sai com deduz() feito e com os móveis arrumados.
import { P, Q, OX, OZ, NI, NJ, LOTE, PORTAO, CERCAS, ESPESSURA, PE_DIREITO, ALT_PORTA, JANELA, FACHADA, PAREDE, PISO, temH, temV, lerH, lerV, poeH, poeV, pisoDe, poePiso, comodoDe, dentroDaGrade, colI, linJ, lugar, temPiso, deduz, paredeDe, NJ1, J2, UP, VISTA, PORAO, acima, embaixo, andarDe, lote, vaoDa } from "./planta.js?v=31";
import { CAT, VAOS, medida, usoDe, nomeDe } from "./catalogo.js?v=31";
import { clamp, difAng, paraMundo, paraLocal } from "./base.js?v=31";

const E = ESPESSURA / 2, G5 = v => Math.round(v * 20) / 20, L = Math.PI / 2, A_MESA = { cadeira: .19, cadeirapc: .33, pufe: .3, poltrona: .42, banco: .27 };
export { nomeDe };
export const filhosDe = id => P.moveis.filter(m => m.sobre === id);

// ---- encosta em quê? Tudo vira retângulo virado ou círculo no chão
const forma = (mv, folga = 0) => { const [w, d] = medida(mv); return CAT[mv.t].redonda ? { x: mv.x, z: mv.z, r: w / 2 - folga } : { x: mv.x, z: mv.z, ry: mv.ry, w: w - folga * 2, d: d - folga * 2 }; };
const reta = (x0, z0, x1, z1) => ({ x: (x0 + x1) / 2, z: (z0 + z1) / 2, ry: 0, w: x1 - x0, d: z1 - z0 });
export function bate(a, b, f = .015){
  if (a.r != null && b.r != null) return Math.hypot(a.x - b.x, a.z - b.z) < a.r + b.r - f;
  if (a.r != null || b.r != null){ const [c, q] = a.r != null ? [a, b] : [b, a], [x, z] = paraLocal(q, c.x, c.z); return Math.hypot(Math.max(Math.abs(x) - q.w / 2, 0), Math.max(Math.abs(z) - q.d / 2, 0)) < c.r - f; }
  const dx = b.x - a.x, dz = b.z - a.z; for (const [p, q] of [[a, b], [b, a]]){ const c = Math.cos(p.ry), s = Math.sin(p.ry), k = Math.cos(q.ry), n = Math.sin(q.ry); for (const [ux, uz, h] of [[c, -s, p.w / 2], [s, c, p.d / 2]]) if (Math.abs(dx * ux + dz * uz) > h + Math.abs(k * ux - n * uz) * q.w / 2 + Math.abs(n * ux + k * uz) * q.d / 2 - f) return false; } return true;
}
const retaDaParede = t => t.deitada ? reta(t.s0 - E, t.fixo - E, t.s1 + E, t.fixo + E) : reta(t.fixo - E, t.s0 - E, t.fixo + E, t.s1 + E);
const pontas = mv => { const [w, d] = medida(mv); return [[0, 0], [-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]].map(([a, b]) => paraMundo(mv, a, b)); };

// escada: dentro de um cômodo, com o andar de cima livre no lugar do vão e dos dois lados por onde se pisa
function escadaCabe(mv, pt){
  const e = vaoDa(mv); if (e.b < 0) return "Aqui já é o último andar"; const D = (e.b - e.a) * J2, l = lugar(mv.x, mv.z), i0 = colI(e.r[0] + .1), i1 = colI(e.r[2] - .1), j0 = linJ(e.r[1] + .1), j1 = linJ(e.r[3] - .1); if (l < 0 || pt.some(([x, z]) => lugar(x, z) !== l)) return "A escada vai dentro de casa"; if (muroNoVao(i0, j0, i1, j1)) return "Tem parede do andar de cima bem aí";
  const a2 = [i0 + Math.min(0, -2 * e.dx), j0 + Math.min(0, -2 * e.dz), i1 + Math.max(0, -2 * e.dx), j1 + Math.max(0, -2 * e.dz)], b2 = [i0 + Math.min(0, 2 * e.dx), j0 + Math.min(0, 2 * e.dz) - D, i1 + Math.max(0, 2 * e.dx), j1 + Math.max(0, 2 * e.dz) - D]; if (muroNoVao(...a2)) return "Lá em cima falta espaço pra sair da escada"; if (muroNoVao(...b2)) return "Falta espaço pra subir na escada";
  if (P.tem[e.b] && !e.b && [[e.r[0] + .1, e.r[1] + .1], [e.r[2] - .1, e.r[3] - .1], e.topo].some(q => lugar(...q) < 0)) return "Lá em cima ela sairia pra fora da casa"; const f = reta(...e.r), q = P.moveis.find(m => andarDe(m.z) === e.b && m.id !== mv.id && !m.sobre && !CAT[m.t].parede && bate(f, forma(m))); if (q) return "Lá em cima tem " + um(nomeDe(q)) + " nesse lugar"; return null;
}
const noVao = f => P.escadas.some(e => bate(f, reta(...e.r)));
// o terreno e as paredes deixam? (sem olhar os outros móveis)
function casaDeixa(mv){
  const c = CAT[mv.t], pt = pontas(mv), chao = !!c.chao; if (andarDe(mv.z)) return casaDeixaEmCima(mv, c, pt, chao); if (mv.t === "escada"){ const r = escadaCabe(mv, pt); if (r) return r; }
  const z1 = mv.t === "correio" ? 12.5 : chao && Math.abs(mv.x - (PORTAO.x0 + PORTAO.x1) / 2) < .5 ? 11.95 : PORTAO.z - .06, m = c.redonda ? medida(mv)[0] / 2 : 0;
  if (c.redonda ? mv.x - m < LOTE.x0 + .2 || mv.x + m > LOTE.x1 - .2 || mv.z - m < LOTE.z0 + .2 || mv.z + m > z1 : pt.some(([x, z]) => x < LOTE.x0 + .2 || x > LOTE.x1 - .2 || z < LOTE.z0 + .2 || z > z1)) return "Fora do terreno";
  if (!chao && CERCAS.some(r => bate(forma(mv), reta(...r)))) return "A cerca está no caminho";
  if (c.fora && pt.some(([x, z]) => lugar(x, z) >= 0)) return "Só vai no quintal"; const f = forma(mv);
  if (mv.t === "arvore" || mv.t === "pinheiro"){ const r = { x: mv.x, z: mv.z, r: (mv.t === "arvore" ? .95 : .7) * ((mv.o && mv.o.s) || 1) }; if (P.trechos.some(t => (t.fA || t.fB) && bate(r, retaDaParede(t)))) return "Muito perto da parede: a copa entra na casa"; if (mv.t === "pinheiro" && CERCAS.some(q => bate({ x: mv.x, z: mv.z, r: .9 * ((mv.o && mv.o.s) || 1) }, reta(...q)))) return "Muito perto da cerca"; }
  if (noVao(f)) return "Aí é o vão da escada"; if (P.trechos.some(t => bate(f, retaDaParede(t)))) return "Tem parede no caminho"; return null;
}
const SO_TERRA = new Set(["lago", "arvore", "pinheiro", "horta", "canteiro", "correio", "coqueiro", "pedras", "pisantes", "cerquinha", "gol", "trampolim", "escorregador", "gangorra", "rodagigante", "letreiro", "ondas"]);
function casaDeixaEmCima(mv, c, pt, chao){
  const pf = andarDe(mv.z) === PORAO; if (mv.t === "escada"){ if (acima(andarDe(mv.z)) < 0) return "A escada fica no andar de baixo"; const r = escadaCabe(mv, pt); if (r) return r; } if (pf && c.fora) return "Só vai do lado de fora"; if (SO_TERRA.has(mv.t)) return "Só vai no chão do quintal"; if (pt.some(([x, z]) => !temPiso(x, z))) return "Precisa de piso embaixo"; if (c.fora && pt.some(([x, z]) => lugar(x, z) >= 0)) return "Só vai no terraço, sem parede em volta";
  const f = forma(mv); if (noVao(f)) return "Aí é o vão da escada"; if (P.trechos.some(t => bate(f, retaDaParede(t)))) return "Tem parede no caminho"; return null;
}
// parede de cima passando pelo meio do vão da escada?
function muroNoVao(i0, j0, i1, j1){ for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) if ((i < i1 && temV(i + 1, j)) || (j < j1 && temH(i, j + 1))) return true; return false; }
// cada andar de cima precisa ter cômodo embaixo, e o porão precisa ter a casa em cima. Devolve o motivo se alguma coisa ficou no ar
export function noAr(){
  for (const a of [1, 2, PORAO]){ if (!P.tem[a]) continue; const j0 = a * J2, D = ((a === PORAO ? 0 : embaixo(a)) - a) * J2, em = (i, j) => j >= j0 && comodoDe(i, j + D) >= 0; let ruim = false, solto = false;
    for (let j = j0 - 1; j < j0 + NJ1 && !ruim; j++) for (let i = 0; i < NI && !ruim; i++) if (j >= j0 && (comodoDe(i, j) >= 0 || pisoDe(i, j))){ ruim = !em(i, j); if (a === PORAO && comodoDe(i, j) < 0) solto = true; }
    for (let j = j0; j <= j0 + NJ1 && !ruim; j++) for (let i = 0; i <= NI && !ruim; i++) ruim = (temH(i, j) && !em(i, j) && !em(i, j - 1)) || (temV(i, j) && !em(i, j) && !em(i - 1, j));
    if (ruim) return a === PORAO ? VISTA.a === a ? "O porão só dá pra fazer embaixo da casa" : "Isso deixaria o porão pra fora da casa" : VISTA.a === a ? "Em cima só dá pra construir onde tem cômodo embaixo" : "Isso deixaria o andar de cima sem apoio"; if (solto) return "No porão só dá pra fazer cômodo com parede em volta"; }
  for (const e of P.escadas) if (muroNoVao(colI(e.r[0] + .1), linJ(e.r[1] + .1), colI(e.r[2] - .1), linJ(e.r[3] - .1))) return "A escada passa por aí"; return null;
}
// null = cabe; senão, o motivo em uma frase. fora = Set de peças que não contam (as que estão na mão)
export function cabe(mv, fora){
  const c = CAT[mv.t]; if (c.parede) return cabeNaParede(mv, fora); if (mv.sobre) return cabeEmCima(mv, fora); const r = casaDeixa(mv); if (r) return r;
  const u = usoDe(mv), f = forma(mv), chao = !!c.chao;
  for (const m of P.moveis){
    if (m === mv || m.id === mv.id || (fora && fora.has(m.id)) || m.sobre) continue; const k = CAT[m.t]; if (k.parede || !!k.chao !== chao) continue; const v = usoDe(m);
    const entra = (A_MESA[u] && (v === "mesa" || v === "mesapc")) ? [f, forma(m, .29)] : (A_MESA[v] && (u === "mesa" || u === "mesapc")) ? [forma(mv, .29), forma(m)] : [f, forma(m)]; // a cadeira entra um pouco embaixo da mesa
    if (bate(...entra)) return "Não cabe: tem " + um(nomeDe(m)) + " aí";
  } return null;
}
const FEM = /^(Geladeira|Ilha|Pia(?!no)|Lixeira|Mesa|Cadeira|Cafeteira|Poltrona|Televisão|Estante|Vitrola|Lareira|Banheira|Cama|Cômoda|Penteadeira|Arara|Escrivaninha|Casinha|Cabaninha|Árvore|Bolinha|Horta|Espreguiçadeira|Churrasqueira|Fonte|Piscina|Piscininha|Luzinha|Cerquinha|Caixa|Plantinha|Suculenta|Pilha|Fruteira|Luminária|Luz|Prateleira|Plaquinha|Planta|Mesinha|Laranjeira|Cerejeira|Costela|Espada|Bananeira|Toalha|Janela|Janelinha|Porta(?!-retrato)|Passagem|Passadeira)/, PLU = /^(Brinquedos|Livros|Velas|Fotos|Bandeirinhas|Pedras)/;
export const um = nome => PLU.test(nome) ? nome.toLowerCase() : (FEM.test(nome) ? "uma " : "um ") + nome[0].toLowerCase() + nome.slice(1);
export const oa = nome => (PLU.test(nome) ? /^(Velas|Fotos|Bandeirinhas|Pedras)/.test(nome) ? "as " : "os " : FEM.test(nome) ? "a " : "o ") + nome[0].toLowerCase() + nome.slice(1); // "o sofá", "a pia"

// ---- em cima de mesa, balcão, criado-mudo
function cabeEmCima(mv, fora){
  const b = P.moveis.find(m => m.id === mv.sobre), T = b && CAT[b.t].topo; if (!T || (fora && fora.has(b.id))) return "Precisa de um móvel embaixo"; const [w, d] = medida(mv), [x, z] = paraLocal(b, mv.x, mv.z), k = Math.abs(Math.sin(mv.ry - b.ry)), q = Math.abs(Math.cos(mv.ry - b.ry)), hx = (w * q + d * k) / 2, hz = (w * k + d * q) / 2;
  if (Math.abs(x) > Math.max(T[1] / 2 - hx, 0) + .012 || Math.abs(z) > Math.max(T[2] / 2 - hz, 0) + .012) return "Passou da beirada"; const f = forma(mv);
  for (const m of P.moveis) if (m.id !== mv.id && m.sobre === mv.sobre && !(fora && fora.has(m.id)) && bate(f, forma(m))) return "Não cabe: tem " + um(nomeDe(m)) + " aí"; return null;
}

// ---- na parede
export const normal = (t, lado) => t.deitada ? lado ? 0 : Math.PI : lado ? L : -L;
const ponto = (t, lado, s) => { const f = t.fixo + (lado ? E : -E); return t.deitada ? [s, f] : [f, s]; };
// pedaço de parede sem quina nesse lado, em volta de s
export function livreEm(t, lado, s, dosDois){
  let a = t.s0, b = t.s1; const o = t.deitada ? OX : OZ, corta = k => (t.deitada ? (lado || dosDois ? temV(k, t.linha) : 0) || (!lado || dosDois ? temV(k, t.linha - 1) : 0) : (lado || dosDois ? temH(t.linha, k) : 0) || (!lado || dosDois ? temH(t.linha - 1, k) : 0));
  for (let k = t.k0; k <= t.k1; k++) if (corta(k)){ const x = o + k * Q; if (x <= s) a = Math.max(a, x + E); else b = Math.min(b, x - E); } return [a, b];
}
export const alturasDoVao = v => { const c = VAOS[v.t]; return c.porta ? [0, ALT_PORTA] : [v.y0 || c.y0 || JANELA[0], v.y1 || c.y1 || JANELA[1]]; };
function cabeNaParede(mv, fora){
  const par = paredeDe(mv.x, mv.z, mv.ry); if (!par) return "Precisa de uma parede"; const [w, , h] = medida(mv), { t, s, lado } = par, [a, b] = livreEm(t, lado, s), y0 = mv.alt || 0, y1 = y0 + h; if (s - w / 2 < a - .02 || s + w / 2 > b + .02) return "Não cabe nesse pedaço de parede"; if (y0 < .05 || y1 > PE_DIREITO + .01) return "Alto demais";
  for (const v of t.vaos){ const [v0, v1] = alturasDoVao(v), m = .07; if (s + w / 2 > v.em - m && s - w / 2 < v.em + v.l + m && y1 > v0 - m && y0 < v1 + m) return "Tem " + um(VAOS[v.t].nome) + " aí"; }
  for (const m of P.moveis){ if (m.id === mv.id || !CAT[m.t].parede || (fora && fora.has(m.id))) continue; const q = paredeDe(m.x, m.z, m.ry); if (!q || q.t !== t || q.lado !== lado) continue; const [mw, , mh] = medida(m), ma = m.alt || 0; if (Math.abs(q.s - s) < (mw + w) / 2 - .012 && y0 < ma + mh - .012 && y1 > ma + .012) return "Não cabe: tem " + um(nomeDe(m)) + " aí"; } return null;
}

// ---- o ímã: do dedo pro lugar certo. onde = { x, z, parede: { t, lado, s, y }, cima: { m, x, z } }
// o.livre = a pessoa girou na mão, então o giro fica · o.semi = estava solta no meio do cômodo: só vira de costas se encostar mesmo na parede · o.fora = Set do que não conta · o.vale(t, lado) = quais paredes valem (as que dá pra ver)
export function ima(mv, onde, o = {}){
  const c = CAT[mv.t], [w, d, h] = medida(mv); delete mv.sobre; if (c.parede) return naParede(mv, onde, w, h, o); delete mv.alt; if (c.reta){ mv.ry = difAng(0, Math.round(mv.ry / L) * L); mv.x = OX + Math.round((onde.x - OX) / Q) * Q; mv.z = OZ + Math.round((onde.z - OZ) / Q) * Q; return mv; }
  if (c.em && onde.cima){ const b = onde.cima.m, T = CAT[b.t].topo; if (!o.livre) mv.ry = b.ry + (o.giro || 0); const k = Math.abs(Math.sin(mv.ry - b.ry)), q = Math.abs(Math.cos(mv.ry - b.ry)), mx = Math.max(T[1] / 2 - (w * q + d * k) / 2, 0), mz = Math.max(T[2] / 2 - (w * k + d * q) / 2, 0), [x, z] = paraLocal(b, onde.cima.x, onde.cima.z); [mv.x, mv.z] = paraMundo(b, clamp(G5(x), -mx, mx), clamp(G5(z), -mz, mz)); mv.sobre = b.id; mv.alt = T[0]; return mv; }
  mv.x = onde.x; mv.z = onde.z; const u = usoDe(mv); if (A_MESA[u] && !o.livre && naMesa(mv, u, d, o)) return mv; mv.x = G5(mv.x); mv.z = G5(mv.z); if (c.redonda) return mv;
  // de costas pra parede mais perto
  if (c.enc){ const f = facePerto(onde.x, onde.z, d / 2 + (o.semi ? .12 : .5), o); if (f){ if (!o.livre) mv.ry = normal(f.t, f.lado); if (Math.abs(difAng(mv.ry, normal(f.t, f.lado))) < .05){ const [x, z] = ponto(f.t, f.lado, G5(f.s)), n = f.lado ? 1 : -1; if (f.t.deitada){ mv.x = x; mv.z = z + n * d / 2; } else { mv.x = x + n * d / 2; mv.z = z; } } } }
  if (Math.abs(Math.sin(mv.ry * 2)) > .05) return mv; const virado = Math.abs(Math.sin(mv.ry)) > .5, hx = (virado ? d : w) / 2, hz = (virado ? w : d) / 2; // torto não gruda
  const g = encosta(mv, hx, hz, onde, c.enc ? .17 : .1); if (!c.chao) emFila(mv, virado, hx, hz, o, onde, g); return mv;
}
// parede bem do lado: gruda. Devolve em quais lados grudou
function encosta(mv, hx, hz, onde, lim){
  const g = {};
  for (const dt of [true, false]){ let md = lim, alvo = null; const c = dt ? mv.z : mv.x, s = dt ? mv.x : mv.z, h = dt ? hz : hx, hs = dt ? hx : hz; for (const t of P.trechos){ if (t.deitada !== dt || s + hs < t.s0 || s - hs > t.s1) continue; const n = (dt ? onde.z : onde.x) > t.fixo ? 1 : -1, a = t.fixo + n * (E + h), k = Math.abs(a - c); if (k < md){ md = k; alvo = a; } } if (alvo != null){ const k = dt ? "z" : "x"; mv[k] = alvo; g[k] = 1; } } return g;
}
// vizinho do mesmo giro: um do lado do outro, sem fresta. Entre a quina e o vizinho, ganha o que está mais perto do dedo
function emFila(mv, virado, hx, hz, o, onde, grudou){
  const hs = virado ? hz : hx, k = virado ? "z" : "x", q = virado ? "x" : "z"; let md = grudou[k] ? Math.min(.13, Math.abs(mv[k] - onde[k])) : .13, alvo = null; for (const m of P.moveis){ const c = CAT[m.t]; if (m.id === mv.id || c.parede || c.chao || c.redonda || m.sobre || (o.fora && o.fora.has(m.id)) || Math.abs(difAng(m.ry, mv.ry)) > .02) continue; const [w, d] = medida(m); if (Math.abs(m[q] - mv[q]) > (d + (virado ? hx : hz) * 2) / 2 - .1) continue; for (const n of [1, -1]){ const a = m[k] + n * (w / 2 + hs), e = Math.abs(a - onde[k]); if (e < md){ md = e; alvo = a; } } } if (alvo != null) mv[k] = alvo;
}
// cadeira perto de mesa ou computador: vira pra ela e chega junto
function naMesa(mv, u, prof, o){
  let r = null, md = .62; for (const m of P.moveis){ const v = usoDe(m); if ((v !== "mesa" && v !== "mesapc") || (v === "mesapc" && u === "banco") || (o.fora && o.fora.has(m.id))) continue; const [w, d] = medida(m), [x, z] = paraLocal(m, mv.x, mv.z), k = A_MESA[u];
    if (CAT[m.t].redonda){ const e = Math.abs(Math.hypot(x, z) - w / 2 - k); if (e < md){ md = e; const a = Math.round(Math.atan2(x, z) / (Math.PI / 12)) * Math.PI / 12, p = paraMundo(m, Math.sin(a) * (w / 2 + k), Math.cos(a) * (w / 2 + k)); r = [...p, m.ry + a + Math.PI]; } continue; }
    for (const [a, b, l, n, ry] of v === "mesapc" ? [[0, 1, w, d, Math.PI]] : [[0, 1, w, d, Math.PI], [0, -1, w, d, 0], [1, 0, d, w, -L], [-1, 0, d, w, L]]){ // lado da mesa
      const pr = a ? x * a : z * b, s = a ? z : x, e = Math.hypot(Math.max(Math.abs(s) - l / 2, 0) * 1.6, pr - n / 2 - k); if (pr < 0 || e > md) continue; md = e; const lim = Math.max(l / 2 - .3, 0), q = clamp(ajeita(s, l), -lim, lim), p = paraMundo(m, a ? a * (n / 2 + k) : q, a ? q : b * (n / 2 + k)); r = [...p, m.ry + ry]; } }
  if (!r) return false; [mv.x, mv.z, mv.ry] = r; mv.ry = difAng(0, mv.ry); return true;
}
const ajeita = (s, l) => { for (const q of [0, l * .28, -l * .28]) if (Math.abs(s - q) < .09) return q; return G5(s); };
// a face de parede mais perto de um ponto do chão
export function facePerto(x, z, max, o = {}){
  let r = null, md = 1e9; for (const t of P.trechos){ const c = (t.deitada ? z : x) - t.fixo, s = t.deitada ? x : z; if (s < t.s0 - .3 || s > t.s1 + .3) continue; const lado = c > 0 ? 1 : 0; for (const l of o.osDois ? [lado, 1 - lado] : [lado]){ const k = (l ? c : -c) - E; if (Math.abs(k) > max || (o.vale && !o.vale(t, l))) continue; const e = Math.abs(k) + (l === lado ? 0 : .3) + Math.max(t.s0 - s, s - t.s1, 0); if (e < md){ md = e; r = { t, lado: l, s: clamp(s, t.s0, t.s1), d: k }; } } } return r;
}
function naParede(mv, onde, w, h, o){
  const f = onde.parede || facePerto(onde.x, onde.z, o.longe || 2.2, Object.assign({ osDois: 1 }, o)), c = CAT[mv.t]; if (!f){ mv.x = onde.x; mv.z = onde.z; mv.alt = mv.alt || c.alt; return mv; }
  const [a, b] = livreEm(f.t, f.lado, clamp(f.s, f.t.s0 + .1, f.t.s1 - .1)), y = onde.parede ? f.y - (o.dy == null ? h / 2 : o.dy) : mv.alt || c.alt; let s = b - a > w ? clamp(G5(f.s), a + w / 2 + .02, b - w / 2 - .02) : (a + b) / 2, alt = Math.abs(y - c.alt) < .16 ? c.alt : clamp(G5(y), .3, PE_DIREITO - h - .05);
  // no meio de outra coisa da mesma parede, ou na mesma altura dela
  for (const m of P.moveis){ if (m.id === mv.id || !CAT[m.t].parede || (o.fora && o.fora.has(m.id))) continue; const q = paredeDe(m.x, m.z, m.ry); if (!q || q.t !== f.t || q.lado !== f.lado) continue; const mh = medida(m)[2], k = (m.alt || 0) + mh / 2 - h / 2; if (Math.abs(k - alt) < .07 && k + h < PE_DIREITO - .03){ alt = k; break; } }
  for (const v of f.t.vaos) if (Math.abs(v.em + v.l / 2 - s) < .08) s = v.em + v.l / 2; [mv.x, mv.z] = ponto(f.t, f.lado, s); mv.ry = normal(f.t, f.lado); mv.alt = Math.round(alt * 1000) / 1000; return mv;
}

// ---- levar junto o que está em cima
export function leva(filho, de, para){ const [x, z] = paraLocal(de, filho.x, filho.z); [filho.x, filho.z] = paraMundo(para, x, z); filho.ry += para.ry - de.ry; }
// procura o lugar livre mais perto. Devolve true se achou (e já deixa a peça lá, com o que tem em cima)
export function empurra(mv, raio = 1.4, fora, vale){
  const de = { x: mv.x, z: mv.z, ry: mv.ry }, c = CAT[mv.t], teste = Object.assign({}, mv), n = Math.ceil(raio / .1), L2 = []; for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++){ const d = Math.hypot(i, j) * .1; if (d <= raio) L2.push([d, i * .1, j * .1]); } L2.sort((a, b) => a[0] - b[0]);
  for (const [, a, b] of L2){ Object.assign(teste, de, { x: de.x + a, z: de.z + b }); if (c.enc || c.reta || A_MESA[usoDe(mv)]) ima(teste, { x: teste.x, z: teste.z }, { fora }); if (cabe(teste, fora) || (vale && !vale(teste))) continue; for (const f of filhosDe(mv.id)) leva(f, de, teste); mv.x = teste.x; mv.z = teste.z; mv.ry = teste.ry; return true; } return false;
}
export function tira(ids){ const s = new Set(ids); for (const m of P.moveis) if (m.sobre && s.has(m.sobre)) s.add(m.id); const r = P.moveis.filter(m => s.has(m.id)); P.moveis = P.moveis.filter(m => !s.has(m.id)); return r; }

// ---- paredes. Um pedacinho = [deitada, coluna, linha]
const le = ([d, i, j]) => d ? lerH(i, j) : lerV(i, j), poe = ([d, i, j], e) => d ? poeH(i, j, e) : poeV(i, j, e), existe = ([d, i, j]) => d ? temH(i, j) : temV(i, j);
const vizinhos = ([d, i, j]) => d ? [[i, j - 1], [i, j]] : [[i - 1, j], [i, j]]; // o quadradinho de cada lado
function todas(){ const r = []; for (let j = 0; j <= NJ; j++) for (let i = 0; i < NI; i++) if (temH(i, j)) r.push([1, i, j]); for (let j = 0; j < NJ; j++) for (let i = 0; i <= NI; i++) if (temV(i, j)) r.push([0, i, j]); return r; }
const maisUsado = l => { const n = new Map(); let r = null, m = 0; for (const s of l){ const k = (n.get(s) || 0) + 1; n.set(s, k); if (k > m){ m = k; r = s; } } return r; };
const naGrama = ([i, j]) => comodoDe(i, j) < 0 && !pisoDe(i, j);
export const estiloFora = () => maisUsado(todas().flatMap(w => vizinhos(w).map((c, l) => naGrama(c) ? le(w)[l] : null)).filter(Boolean)) || FACHADA;
export const estiloDentro = (l, menos) => maisUsado(todas().flatMap(w => vizinhos(w).map((c, k) => comodoDe(...c) === l && !(menos && menos.has(le(w)[k])) ? le(w)[k] : null)).filter(Boolean));
const NOVAS = ["liso#ffe9c9", "liso#dff0e6", "liso#ffe0d3", "liso#e6e4f7", "liso#fbe3ea", "liso#dcecf5"];

// levanta esses pedacinhos (os que ainda não existem) e acerta a pintura dos dois lados. Devolve o que precisou sair do lugar
export const temMuro = w => existe(w);
export function levanta(lista){
  const novas = lista.filter(w => !existe(w)), fora = estiloFora(), deFora = new Set([fora, FACHADA]), antes = Int16Array.from(P.comodo), piso = P.piso.slice(), vaos = P.vaos.length; for (const w of todas()) vizinhos(w).forEach((c, l) => { if (naGrama(c)) deFora.add(le(w)[l]); }); if (!novas.length) return null;
  const n0 = P.comodos.length; for (const w of novas) poe(w, [fora, fora]); deduz(); const ehNova = new Set(novas.map(String)), tinta = P.comodos.map((c, k) => estiloDentro(k, deFora) || NOVAS[(n0 + k) % NOVAS.length]);
  for (const w of todas()){ const e = le(w), r = e.slice(); vizinhos(w).forEach(([i, j], l) => { const k = comodoDe(i, j); if (ehNova.has(String(w))) r[l] = k >= 0 ? tinta[k] : fora; else if (k >= 0 && antes[j * NI + i] < 0 && (!piso[j * NI + i] || deFora.has(e[l]))) r[l] = tinta[k]; }); if (r[0] !== e[0] || r[1] !== e[1]) poe(w, r); }
  P.vaos = P.vaos.filter(v => !cruza(v)); return Object.assign(arruma(), { vaos: vaos - P.vaos.length, comodos: P.comodos.length - n0 });
}
// a quina de outra parede cai no meio dessa porta ou janela?
function cruza(v){ const o = v.d ? OX : OZ, l = Math.round((v.f - (v.d ? OZ : OX)) / Q); for (let k = Math.ceil((v.em - .1 - o) / Q); o + k * Q < v.em + v.l + .1; k++) if (v.d ? temV(k, l) || temV(k, l - 1) : temH(l, k) || temH(l - 1, k)) return true; return false; }
export const retangulo = (i0, j0, i1, j1) => { if (i0 > i1) [i0, i1] = [i1, i0]; if (j0 > j1) [j0, j1] = [j1, j0]; const r = []; for (let i = i0; i < i1; i++) r.push([1, i, j0], [1, i, j1]); for (let j = j0; j < j1; j++) r.push([0, i0, j], [0, i1, j]); return r; };
export const risco = (i0, j0, i1, j1) => { const r = []; if (Math.abs(i1 - i0) >= Math.abs(j1 - j0)) for (let i = Math.min(i0, i1); i < Math.max(i0, i1); i++) r.push([1, i, j0]); else for (let j = Math.min(j0, j1); j < Math.max(j0, j1); j++) r.push([0, i0, j]); return r; };
export function derruba(lista){ const v = P.vaos.length, l = lista.filter(existe); if (!l.length) return null; for (const w of l) poe(w, null); deduz(); return Object.assign(arruma(), { vaos: v - P.vaos.length, comodos: 0 }); }
// a parede de quina a quina que passa por esse pedacinho
export function entreQuinas(w){
  const [d, i, j] = w; if (!existe(w)) return []; const quina = (a, b) => d ? temV(a, b) || temV(a, b - 1) : temH(a, b) || temH(a - 1, b), anda = s => { const r = []; for (let k = 1; ; k++){ const q = d ? [1, i + s * k, j] : [0, i, j + s * k], no = d ? [s > 0 ? i + k : i - k + 1, j] : [i, s > 0 ? j + k : j - k + 1]; if (quina(...no) || !existe(q)) return r; r.push(q); } }; return [w, ...anda(1), ...anda(-1)];
}
// depois de mexer em parede: o que ficou no caminho anda um pouco pro lado; o que não tem mais onde ficar vai guardado
export function arruma(){
  const r = { guardou: [], empurrou: [] }; for (const mv of [...P.moveis]){ if (mv.sobre || !P.moveis.includes(mv)) continue; const c = CAT[mv.t]; if (c.parede){ if (cabeNaParede(mv)) r.guardou.push(...tira([mv.id])); continue; } if (!casaDeixa(mv)) continue; if (empurra(mv, 1.6)) r.empurrou.push(mv); else r.guardou.push(...tira([mv.id])); } return r;
}

// ---- portas e janelas
export function imaVao(v, f, o = {}){ // f = { t, s }: onde o dedo está na parede
  const T = VAOS[v.t]; if (v.l == null) v.l = T.l; const [a, b] = livreEm(f.t, f.lado, clamp(f.s, f.t.s0 + .12, f.t.s1 - .12), 1), m = .1; let em = b - a > v.l + m * 2 ? clamp(G5(f.s - v.l / 2), a + m, b - v.l - m) : (a + b - v.l) / 2; const meio = (a + b - v.l) / 2; if (Math.abs(em - meio) < .09) em = meio; v.d = f.t.deitada ? 1 : 0; v.f = f.t.fixo; v.em = Math.round(em * 1000) / 1000; return v;
}
export function cabeVao(v, menos){
  const t = P.trechos.find(t => t.deitada === !!v.d && Math.abs(t.fixo - v.f) < .01 && v.em + v.l / 2 > t.s0 && v.em + v.l / 2 < t.s1); if (!t) return "Precisa de uma parede"; if ((t.fA || t.fB) && andarDe(t.deitada ? t.fixo : t.a) === PORAO) return "Do outro lado é só terra"; const [a, b] = livreEm(t, 1, v.em + v.l / 2, 1); if (v.em < a + .05 || v.em + v.l > b - .05) return "Não cabe nesse pedaço de parede";
  for (const q of t.vaos) if (q !== v && q !== menos && v.em < q.em + q.l + .16 && v.em + v.l > q.em - .16) return "Tem " + um(VAOS[q.t].nome) + " aí"; const [y0, y1] = alturasDoVao(v), m = .07;
  for (const p of P.moveis){ if (!CAT[p.t].parede) continue; const q = paredeDe(p.x, p.z, p.ry); if (!q || q.t !== t) continue; const [w, , h] = medida(p), pa = p.alt || 0; if (q.s + w / 2 > v.em - m && q.s - w / 2 < v.em + v.l + m && pa + h > y0 - m && pa < y1 + m) return "Tem " + um(nomeDe(p)) + " na parede"; } return null;
}
export function poeVao(v){ if (cabeVao(v)) return false; if (!P.vaos.includes(v)) P.vaos.push(v); deduz(); return P.vaos.includes(v); }
export function tiraVao(v){ P.vaos = P.vaos.filter(q => q !== v); deduz(); }

// ---- piso e tinta. Nada disso muda cômodo, então não precisa arrumar móvel
export function pintaParede(w, lado, s, comodo){ // comodo = true pinta o cômodo inteiro (ou a casa toda por fora)
  const l = comodoDe(...vizinhos(w)[lado]), pinta = (q, k) => { const e = le(q).slice(); if (e[k] === s) return 0; e[k] = s; poe(q, e); return 1; }; let n = 0; if (!comodo){ for (const q of entreQuinasDe(w, lado)) n += pinta(q, lado); return n; } for (const q of todas()) vizinhos(q).forEach((c, k) => { if (comodoDe(...c) === l) n += pinta(q, k); }); return n;
}
// de quina a quina olhando só um lado
function entreQuinasDe(w, lado){ const [d, i, j] = w, l = comodoDe(...vizinhos(w)[lado]), quina = (a, b) => d ? temV(a, lado ? b : b - 1) : temH(lado ? a : a - 1, b), anda = s => { const r = []; for (let k = 1; ; k++){ const q = d ? [1, i + s * k, j] : [0, i, j + s * k], no = d ? [s > 0 ? i + k : i - k + 1, j] : [i, s > 0 ? j + k : j - k + 1]; if (quina(...no) || !existe(q) || comodoDe(...vizinhos(q)[lado]) !== l) return r; r.push(q); } }; return [w, ...anda(1), ...anda(-1)]; }
export function pintaPiso(i, j, s, comodo){ // s = null tira o piso (só fora dos cômodos: vira grama de novo)
  if (!dentroDaGrade(i, j)) return 0; const l = comodoDe(i, j); if (s == null && l >= 0) return 0; let n = 0; const p = (a, b) => { if (pisoDe(a, b) !== s){ poePiso(a, b, s); n++; } }; if (!comodo) p(i, j); else if (l >= 0) for (const c of P.comodos[l].cel) p(c % NI, c / NI | 0);
  else { const de = pisoDe(i, j), f = [[i, j]], v = new Set([j * NI + i]); if (!de) p(i, j); else while (f.length){ const [a, b] = f.pop(); p(a, b); for (const [x, y] of [[a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]]) if (dentroDaGrade(x, y) && !v.has(y * NI + x) && comodoDe(x, y) < 0 && pisoDe(x, y) === de){ v.add(y * NI + x); f.push([x, y]); } } } return n;
}
// piso novo do lado de fora muda a altura do chão: o que estava em cima fica, o que era só de grama também
export const pedacoEm = (x, z) => { const i = colI(x), j = linJ(z); return dentroDaGrade(i, j) ? [i, j] : null; };
export const noDaGrade = (x, z) => [clamp(Math.round((x - OX) / Q), 0, NI), clamp(Math.round((z - OZ) / Q), VISTA.a * J2, VISTA.a * J2 + NJ1)];
export const pedacinhoDe = (t, s) => { const k = clamp(Math.floor((s - (t.deitada ? OX : OZ)) / Q + 1e-6), t.k0, t.k1 - 1); return t.deitada ? [1, k, t.linha] : [0, t.linha, k]; };
export const vaoEm = (t, s) => t.vaos.find(v => s > v.em - .06 && s < v.em + v.l + .06);
