"use strict";
// Casinha · v59: rua redesenhada no acabamento do pacote de móveis
//  1. Pincéis novos (usados também pelo 44-lugares e pelo 45-viagens): tons de uma cor com luz de cima/esquerda
//     (a sombra puxa pro roxo e a luz pro amarelo, contorno escuro da própria cor), copas e nuvens arredondadas,
//     parede de tábua/tijolo/reboco, telha em escama, janela, porta, toldo, placa.
//  2. Fachadas (casas, nossa casa, café, academia, salão, mercado, praça, placa dos amigos), calçada, asfalto, postes.
//  3. Céu da rua: muda com a hora (manhã, dia, pôr do sol, noite com lua e estrelas), nuvens que andam e a cidade
//     lá atrás em outra velocidade (paralaxe). O fundo da rua (ruaBg) agora é transparente no céu.
//  4. Carros que passam: fusca, kombi, hatch e caminhonete.
// Os lugares das portas, das janelas (L.jan, que acendem à noite) e das placas são os mesmos do 27-bairro.
const SOMB43 = "rgba(58,34,78,.30)", SOMB43L = "rgba(58,34,78,.16)";
const LUZ43 = "rgba(255,240,196,.22)";
function tons43(c){ return { o: mix(c, "#2A1F33", .76), dd: mix(c, "#43304F", .5), d: mix(c, "#5A4268", .24), m: mix(c, c, 0), l: mix(c, "#FFF1C4", .3), ll: mix(c, "#FFFAE6", .6) }; }
const suave43 = (c, k) => mix(c, "#A98C80", k == null ? .2 : k); // tira a cor "chiclete" sem perder a identidade da casa
const CREME43 = tons43("#E6D6B8"), MAD43 = tons43("#946C48"), PEDRA43 = tons43("#A79FA3"), FERRO43 = tons43("#4B4658");
function mapa43(x, y, linhas, pal){ linhas.forEach((l, j) => { for (let i = 0; i < l.length; i++){ const c = pal[l[i]]; if (c) P(x + i, y + j, c); } }); }

// ---- massas arredondadas (copa, arbusto, nuvem): esferas iluminadas, quantizadas em poucos tons ----
const cache43 = new Map();
function massa43(k, w, h, bolas, ramp, o){
  o = o || {}; const c0 = cache43.get(k); if (c0) return c0;
  const n = ramp.length, g = new Int8Array(w * h).fill(-1), s = o.s || 1;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++){
    if (o.base != null && j > o.base) continue;
    let best = -1e9, L = 0;
    for (let b = 0; b < bolas.length; b++){
      const [cx, cy, r, bz] = bolas[b], dx = i + .5 - cx, dy = j + .5 - cy, passo = Math.max(5, Math.round(r * 2.1));
      const bump = o.folha ? (hash(Math.floor((Math.atan2(dy, dx) + Math.PI) / (Math.PI * 2) * passo), b, s) % 3 - 1) * .7 : 0;
      const rr = r + bump, d2 = dx * dx + dy * dy; if (d2 > rr * rr) continue;
      const z = Math.sqrt(rr * rr - d2), zz = z + (bz || 0);
      if (zz > best){ best = zz; L = (-.5 * dx - .74 * dy) / rr + .42 * z / rr; }
    }
    if (best <= -1e9) continue;
    if (o.folha){ const ii = i + (j >> 1) % 2; L += (hash(ii >> 1, j >> 1, s + 7) % 10 - 4.5) * .05; }
    L -= (j / h - .5) * (o.grad == null ? .5 : o.grad);
    g[j * w + i] = clamp(Math.floor((L + .62) / 1.62 * n), 0, n - 1);
  }
  const at = (i, j) => i < 0 || j < 0 || i >= w || j >= h ? -1 : g[j * w + i];
  for (let v = 0; v < 2; v++) for (let j = 0; j < h; j++) for (let i = 0; i < w; i++){ // pixel solto vira a cor dos vizinhos
    const t = at(i, j); if (t < 0) continue; const viz = [at(i - 1, j), at(i + 1, j), at(i, j - 1), at(i, j + 1)].filter(q => q >= 0);
    if (viz.length && !viz.includes(t)) g[j * w + i] = viz.sort((a, b) => a - b)[viz.length >> 1];
  }
  const c = document.createElement("canvas"); c.width = w + 2; c.height = h + 2;
  withCtx(c.getContext("2d"), 1, () => {
    for (let j = -1; j <= h; j++) for (let i = -1; i <= w; i++){
      const t = at(i, j);
      if (t >= 0) P(i + 1, j + 1, ramp[t]);
      else if (o.cont && (at(i - 1, j) >= 0 || at(i + 1, j) >= 0 || at(i, j - 1) >= 0 || at(i, j + 1) >= 0)) P(i + 1, j + 1, o.cont);
    }
  });
  c.tem = (i, j) => at(i, j) >= 0 && at(i - 1, j) >= 0 && at(i + 1, j) >= 0 && at(i, j + 1) >= 0; cache43.set(k, c); return c;
}
function verdes43(){ const a = (GRAMAS[estacao()] || GRAMAS.primavera).arb; return { cont: mix(a[2], "#231B36", .62), ramp: [mix(a[2], "#2B2A4E", .38), mix(a[2], "#2B2A4E", .08), mix(a[0], a[2], .25), mix(a[0], a[1], .45), mix(a[1], "#E9E58C", .22), mix(a[3], "#F4EDA0", .3)] }; }
function arvore43(x, by, i){
  const s = hash(x, i, 430) % 97, v = verdes43(), e = estacao(), alto = s % 3, w = 30, h = 40;
  R(x - 9, by, 20, 2, SOMB43); R(x - 7, by + 2, 17, 1, SOMB43L); // sombra na calçada
  // tronco com casca e raiz
  const t = MAD43; R(x - 3, by - 20, 6, 20, t.o); R(x - 4, by - 2, 8, 2, t.o); R(x - 2, by - 20, 4, 20, t.dd); R(x - 2, by - 20, 2, 20, t.d); R(x - 2, by - 14, 1, 13, t.m); P(x - 3, by - 1, t.d); P(x + 1, by - 8, t.o); P(x, by - 5, t.o); P(x - 1, by - 11, t.dd); R(x - 2, by - 19, 4, 4, "rgba(38,20,60,.4)");
  const b = [[15, 28, 9, -2], [8, 24, 6.6, 0], [22, 24, 6.6, -1], [10, 16, 7, 1], [20, 16.5, 7, 0], [15, 9.5, 7.2, 2], [14, 20, 7, 4]].map(([cx, cy, r, z], k) => [cx + (hash(s, k, 1) % 3 - 1), cy + (hash(s, k, 2) % 3 - 1), r, z]);
  const c = massa43("arv" + s + e, w, h, b, v.ramp, { folha: 1, s, cont: v.cont, grad: .55 });
  ctx.drawImage(c, x - 16, by - 53 - alto);
  if (e === "primavera" || e === "verao") for (let k = 0; k < 12; k++){ const q = hash(s, k, 433), i0 = 4 + q % (w - 8), j0 = 5 + (q >>> 6) % (h - 12); if (!c.tem(i0, j0) || !c.tem(i0 + 1, j0)) continue; const fx = x - 15 + i0, fy = by - 52 - alto + j0, cor = e === "primavera" ? "#F2A9BC" : "#E9A24C"; P(fx, fy, cor); P(fx + 1, fy, mix(cor, "#FFFFFF", .45)); P(fx, fy + 1, mix(cor, "#6A3050", .35)); }
  for (let k = 0; k < 4; k++){ const q = hash(s, k, 434); P(x - 8 + q % 18, by + 1 + (q >>> 5) % 4, v.ramp[3]); } // folhinhas no chão
}
function moita43(x, by, w, h, i){ const v = verdes43(), gp = GRAMAS[estacao()] || GRAMAS.primavera, n = Math.max(2, Math.round(w / 7)), b = []; for (let k = 0; k < n; k++){ const q = hash(x, k, 5), r = h * (.44 + (q % 4) * .075) * (k === 0 || k === n - 1 ? .86 : 1); b.push([r + .5 + k * (w - 2 * r - 1) / Math.max(1, n - 1), h - r * .82, r, q % 3]); }
  const c = massa43("moi" + x + ":" + w + "x" + h + estacao(), w, h, b, v.ramp, { folha: 1, s: hash(x, i || 0, 6) % 5 + 3, cont: v.cont, base: h - 1, grad: .4 }); R(x + 1, by, w, 1, SOMB43); ctx.drawImage(c, x - 1, by - h - 1);
  for (let k = 0; k < w / 5; k++){ const q = hash(x, k, 435), f = gp.flores[q % gp.flores.length]; P(x + 2 + (q >>> 3) % (w - 4), by - h + 2 + (q >>> 8) % Math.max(1, h - 4), f); } }
function nuvem43(x, y, w, q){ const h = Math.round(w * .46), b = [[w * .5, h * .55, h * .5, 2], [w * .28, h * .72, h * .34, 0], [w * .73, h * .7, h * .37, 1], [w * .12, h * .86, h * .2, 0], [w * .9, h * .86, h * .2, 0]];
  ctx.drawImage(massa43("nuv" + w + (q ? "q" : ""), w, h, b, q ? ["#D8A6B8", "#F0BDB2", "#FAD3B4", "#FFEBC8"] : ["#C5D3E6", "#DCE6F0", "#EFF4F6", "#FFFDF6"], { base: h - 2, grad: .5 }), x, y); }

// ---- materiais ----
function parede43(x, y, w, h, cor, mat){
  const t = tons43(cor);
  R(x - 1, y, w + 2, h, t.o); R(x, y, w, h, t.m);
  if (mat === "tabua"){ for (let j = 0; j < h; j++){ const f = j % 5; if (f === 0) R(x, y + j, w, 1, t.l); else if (f === 4) R(x, y + j, w, 1, t.d); }
    for (let l = 0; l * 5 < h; l++){ const q = hash(x, l, 440); const ex = x + 6 + q % (w - 12); R(ex, y + l * 5, 1, Math.min(5, h - l * 5), t.dd); const vx = x + 2 + (q >>> 7) % (w - 10); R(vx, y + l * 5 + 2, 4, 1, mix(t.m, t.d, .55)); } }
  else if (mat === "tijolo"){ const ar = mix(cor, "#E8D8C4", .5); R(x, y, w, h, mix(ar, "#5A4268", .16));
    for (let l = 0; l * 4 < h; l++) for (let c = -1; c * 7 < w + 7; c++){ const x0 = Math.max(x, x + c * 7 + (l % 2) * 3), x1 = Math.min(x + w, x + c * 7 + (l % 2) * 3 + 6), y0 = y + l * 4, hh = Math.min(3, y + h - y0); if (x1 <= x0 || hh <= 0) continue; const q = hash(c + x, l, 441) % 9, cc = q < 2 ? t.d : q > 6 ? mix(t.m, t.l, .6) : t.m; R(x0, y0, x1 - x0, hh, cc); R(x0, y0, x1 - x0, 1, mix(cc, "#FFF1C4", .22)); if (hh === 3) R(x0, y0 + 2, x1 - x0, 1, mix(cc, "#5A4268", .2)); } }
  else { // reboco com manchas e um pedaço de tijolo aparecendo
    for (let k = 0; k < w * h / 130; k++){ const q = hash(x + k, k, 442), a = x + 2 + q % (w - 8), b = y + 4 + (q >>> 8) % (h - 8); R(a, b, 3 + q % 3, 1, k % 2 ? mix(t.m, t.d, .5) : t.l); if (k % 2) R(a + 1, b + 1, 2, 1, mix(t.m, t.d, .5)); }
    const tj = tons43("#B5715A"); for (const [bx, byy] of [[x + 2, y + h - 17], [x + w - 11, y + 9]]) for (const [a, b, c] of [[0, 0, 5], [6, 0, 3], [-1, 3, 3], [3, 3, 5], [1, 6, 4]]){ const xx = Math.max(x, bx + a); R(xx, byy + b, c, 2, tj.m); R(xx, byy + b, c, 1, tj.l); R(xx, byy + b + 2, c, 1, t.d); }
  }
  R(x + w - 4, y, 4, h, SOMB43L); R(x + w - 1, y, 1, h, SOMB43); R(x, y, 1, h, LUZ43); // volume
  R(x, y, w, 3, SOMB43); R(x, y + 3, w, 2, SOMB43L); // sombra do beiral
}
function rodape43(x, by, w){ const t = PEDRA43; R(x - 1, by - 6, w + 2, 6, t.o); for (let i = 0, q; i < w; i += q){ q = 5 + hash(x + i, 1, 443) % 4; const ww = Math.min(q - 1, w - i), m = hash(x + i, 2, 443) % 3; R(x + i, by - 5, ww, 4, m ? mix(t.m, t.d, .35) : t.m); R(x + i, by - 5, ww, 1, t.l); R(x + i, by - 2, ww, 1, t.d); } }
// telhas em escama, com beiral, cumeeira e contorno. x0..x1 = largura no beiral; incl = quanto entra em cima
function telhado43(x0, x1, topo, base, cor, incl){
  const t = tons43(cor), h = base - topo, ent = y => Math.round(incl * (1 - (y - topo) / (h - 1)));
  for (let y = topo; y < base; y++){ const e = ent(y); R(x0 + e - 1, y, x1 - x0 - 2 * e + 2, 1, t.o); }
  for (let y = topo + 1; y < base; y++){
    const e = ent(y), a = x0 + e, b = x1 - e, d = base - 1 - y, lin = d >> 2, f = 3 - d % 4; // f: 0 em cima da telha, 3 na borda de baixo
    for (let x = a; x < b; x++){
      const u = x + (lin % 2 ? 3 : 0) + 600, tx = Math.floor(u / 6), dx = u - tx * 6, q = hash(tx, lin + x0, 444) % 11;
      let c = q < 2 ? mix(t.m, t.d, .6) : q > 8 ? mix(t.m, t.l, .6) : t.m;
      if (dx === 0) c = f === 3 ? t.dd : f === 0 ? t.dd : t.d; else if (f === 3) c = dx === 5 ? t.dd : mix(c, t.d, .45); else if (f === 0) c = t.d; else if (dx === 1 && f === 1) c = t.l; else if (dx === 2 && f === 1) c = mix(c, t.l, .6);
      if (x > b - 7) c = mix(c, "#43304F", .2); else if (x < a + 3) c = mix(c, "#FFF1C4", .14);
      P(x, y, c);
    }
  }
  const e = ent(topo) - 1; // cumeeira
  R(x0 + e - 1, topo - 2, x1 - x0 - 2 * e + 2, 4, t.o); for (let x = x0 + e; x < x1 - e; x += 6){ const ww = Math.min(5, x1 - e - x); R(x, topo - 1, ww, 2, t.m); R(x, topo - 1, ww, 1, t.l); }
  R(x0 - 2, base - 1, x1 - x0 + 4, 4, t.o); R(x0 - 1, base, x1 - x0 + 2, 2, CREME43.m); R(x0 - 1, base, x1 - x0 + 2, 1, CREME43.ll); // beiral
}
function chamine43(x, topo, base){ const t = tons43("#A9644E"); R(x - 1, topo - 1, 10, base - topo + 1, t.o); R(x, topo + 3, 8, base - topo - 3, t.d); for (let l = 0; topo + 3 + l * 3 < base; l++) for (let c = 0; c < 2; c++){ const xx = x + (l % 2 ? c * 4 - 1 : c * 4 + 0), a = Math.max(x, xx), b = Math.min(x + 8, xx + 3 + (l % 2)); R(a, topo + 3 + l * 3, b - a, 2, c ? mix(t.m, t.d, .4) : t.m); } R(x - 2, topo - 2, 12, 5, t.o); R(x - 1, topo - 1, 10, 3, PEDRA43.m); R(x - 1, topo - 1, 10, 1, PEDRA43.ll); R(x - 1, topo + 1, 10, 1, PEDRA43.d); }
// janela: (x, y, w, h) é o vidro. devolve os vidrinhos (acendem à noite sem cobrir a travessa)
function janela43(x, y, w, h, o){
  o = o || {}; const m = o.mold || CREME43, vx = x + (w >> 1), vy = y + Math.floor(h * .45);
  if (o.folha){ const f = tons43(o.folha); for (const sx of [x - 7, x + w + 2]){ R(sx - 1, y - 2, 7, h + 4, f.o); R(sx, y - 1, 5, h + 2, f.m); R(sx, y - 1, 5, 1, f.l); R(sx, y - 1, 1, h + 2, f.l); R(sx + 4, y - 1, 1, h + 2, f.d); for (let j = 2; j < h - 1; j += 2) R(sx + 1, y + j - 1, 3, 1, f.dd); } }
  R(x - 3, y - 3, w + 6, h + 6, m.o); R(x - 2, y - 2, w + 4, h + 4, m.m); R(x - 2, y - 2, w + 4, 1, m.ll); R(x - 2, y - 2, 1, h + 4, m.l); R(x + w + 1, y - 2, 1, h + 4, m.d);
  R(x - 1, y - 1, w + 2, h + 2, m.dd);
  R(x, y, w, h, "#4F7389"); R(x, y, w, 2, "#3B5670"); for (let k = 0; k < h; k++){ const a = x + w - 3 - k; if (a >= x && a < x + w) P(a, y + k, "#A9CDD2"); if (a - 1 >= x) P(a - 1, y + k, "#7FA9B6"); if (a - 5 >= x) P(a - 5, y + k, "#6A94A6"); } // reflexo na diagonal, igual ao espelho do guarda-roupa
  if (o.cort){ const c = tons43(o.cort); for (let j = 0; j < h - 1; j++){ const k = j < h * .55 ? 3 : j < h * .75 ? 2 : 3; R(x, y + j, k, 1, j % 5 === 4 ? c.d : c.m); P(x, y + j, c.l); R(x + w - k, y + j, k, 1, j % 5 === 4 ? c.dd : c.d); } R(x, y, w, 1, c.d); }
  R(vx, y, 1, h, m.l); R(x, vy, w, 1, m.l);
  R(x - 4, y + h + 1, w + 8, 4, m.o); R(x - 3, y + h + 2, w + 6, 2, m.m); R(x - 3, y + h + 2, w + 6, 1, m.ll); R(x - 3, y + h + 5, w + 6, 1, SOMB43); // peitoril
  if (o.flor){ const v = verdes43(), gp = GRAMAS[estacao()] || GRAMAS.primavera; R(x - 3, y + h + 1, w + 6, 6, MAD43.o); R(x - 2, y + h + 2, w + 4, 4, MAD43.m); R(x - 2, y + h + 2, w + 4, 1, MAD43.l); R(x - 2, y + h + 5, w + 4, 1, MAD43.d);
    for (let k = -2; k < w + 2; k++){ const q = hash(x + k, y, 445), a = 1 + q % 3; R(x + k, y + h + 2 - a, 1, a, v.ramp[1 + q % 4]); if (q % 3 === 0) P(x + k, y + h + 1 - a, gp.flores[(q >>> 4) % gp.flores.length]); if (q % 5 === 0) P(x + k, y + h + 3, v.ramp[2]); }
    R(x - 2, y + h + 7, w + 5, 1, SOMB43); }
  const v = []; for (const [a, b] of [[x, vx], [vx + 1, x + w]]) for (const [c, d] of [[y, vy], [vy + 1, y + h]]) v.push([a, c, b - a, d - c]); return v;
}
function degraus43(cx, by, w){ const t = PEDRA43; for (const [k, y] of [[0, by - 3], [3, by]]){ R(cx - w / 2 - k - 1, y - 1, w + 2 * k + 2, 4, t.o); R(cx - w / 2 - k, y, w + 2 * k, 2, t.m); R(cx - w / 2 - k, y, w + 2 * k, 1, t.ll); } R(cx - w / 2 - 3, by + 3, w + 7, 1, SOMB43); }
function porta43(cx, by, cor, o){
  o = o || {}; const t = tons43(cor), m = CREME43, x = cx - 8, y = by - 30;
  R(x - 1, y - 1, 18, 31, m.o); R(x, y, 16, 30, m.m); R(x, y, 16, 1, m.ll); R(x, y, 1, 30, m.l); R(x + 15, y, 1, 30, m.d);
  R(x + 2, y + 2, 12, 28, t.o); R(x + 3, y + 3, 10, 27, t.m); R(x + 3, y + 3, 10, 1, t.d); R(x + 3, y + 4, 1, 26, t.l); R(x + 12, y + 4, 1, 26, t.d);
  R(x + 5, y + 5, 6, 8, t.o); // vidrinho
  if (o.coracao){ R(x + 5, y + 5, 6, 8, t.d); R(x + 5, y + 5, 6, 1, t.dd); mapa43(x + 5, y + 6, [".a..a.", "aAaaaa", "aaaaaa", ".aaaa.", "..aa.."], { a: "#F2B8C2", A: "#FFF1F0" }); }
  else { R(x + 6, y + 6, 4, 6, "#6A94A6"); R(x + 6, y + 6, 4, 1, "#3B5670"); P(x + 8, y + 7, "#C4DFE0"); P(x + 7, y + 8, "#C4DFE0"); P(x + 6, y + 9, "#A9CDD2"); }
  for (const yy of [y + 15, y + 22]){ R(x + 5, yy, 6, 5, t.d); R(x + 5, yy, 6, 1, t.dd); R(x + 5, yy, 1, 5, t.dd); R(x + 6, yy + 4, 5, 1, t.l); R(x + 10, yy + 1, 1, 4, t.l); }
  P(x + 11, y + 17, "#F0C868"); P(x + 11, y + 18, "#A9793A");
}
function lampiao43(x, y){ mapa43(x, y, [".ooo.", "omlmo", "oYyYo", "oyWyo", "oYyYo", ".ooo.", "..o.."], { o: FERRO43.o, m: FERRO43.m, l: FERRO43.l, Y: "#E9B85A", y: "#F6D88A", W: "#FFF6D6" }); }
function caixaCorreio43(x, by, cor){ const t = tons43(cor || "#5B7FA6"); R(x, by - 11, 3, 11, MAD43.o); R(x + 1, by - 11, 1, 11, MAD43.l); mapa43(x - 3, by - 18, [".ooooooo.", "omllllmdo", "ommmmmddo", "omKKKmdoR", "ommmmmddR", "ommmmmddo", "ooooooooo"], { o: t.o, m: t.m, l: t.ll, d: t.d, K: t.o, R: "#C4504A" }); R(x - 1, by, 6, 1, SOMB43); }
function vasoFlor43(x, by, cor){ const v = verdes43(), t = tons43("#B5674A"); mapa43(x, by - 13, ["...f.g...", "..gfGgf..", ".fGgGfGg.", ".gGfgGgf.", "..gGgGg..", "..ooooo..", ".olmmmdo.", ".oollddo.", "..olmdo..", "..olmdo..", "..olmdo..", "..ooooo.."], { o: t.o, l: t.l, m: t.m, d: t.d, g: v.ramp[1], G: v.ramp[3], f: cor || "#F2A9BC" }); R(x + 2, by - 1, 7, 1, SOMB43); }
function placa43(x, y, w, h){ const t = tons43("#7A5236"); R(x - 1, y - 1, w + 2, h + 2, t.o); R(x, y, w, h, t.m); R(x, y, w, 1, t.l); R(x, y + h - 1, w, 1, t.d); for (let j = 3; j < h - 2; j += 3) for (let k = 0; k < w / 14; k++){ const q = hash(x + k, y + j, 446); R(x + 2 + q % (w - 9), y + j, 4 + q % 4, 1, mix(t.m, t.d, .55)); } R(x, y, 1, h, t.l); for (const a of [x + 2, x + w - 3]) P(a, y + (h >> 1), "#D9B36A"); R(x, y + h + 1, w + 1, 1, SOMB43); return [x + w / 2, y + h / 2, w - 8]; } // devolve centro e largura do letreiro (L.letreiro, escrito em textosCena43)

// ---- casas ----
const JEITO43 = { jorge: ["tabua", "#8A5A48"], cida: ["reboco", "#7F9A6A"], azul: ["tabua", "#F0E4CC"], livia: ["reboco", "#B9785A"], hideo: ["tabua", "#7A6AA0"], laranja: ["tijolo", "#7E9A86"], osvaldo: ["tabua", "#6E8298"] };
fachadaCasa = function(L){
  const x = L.x0, w = L.w, by = 124, c = L.casa, top = c.sobrado ? 50 : 74, [mat, jan] = JEITO43[L.id] || ["tabua", "#8A5A48"], cor = suave43(c.parede, .2), teto = suave43(c.teto, .16);
  R(x + w - 3, top + 6, 5, by - top - 6, SOMB43L); // sombra da casa no quintal
  chamine43(x + w - 20, top - 30, top - 8);
  parede43(x + 4, top, w - 8, by - top, mat === "tijolo" ? suave43("#D79A74", .1) : cor, mat); rodape43(x + 4, by, w - 8);
  telhado43(x, x + w, top - 24, top, teto, 15);
  L.jan = []; for (const yy of c.sobrado ? [58, 88] : [88]) for (const xx of [x + 11, x + w - 20]) L.jan.push(...janela43(xx, yy, 9, 13, { cort: mix(c.teto, "#FFF4E0", .55), flor: 1 }));
  if (c.sobrado) L.jan.push(...janela43(L.porta - 5, 58, 10, 13, { cort: mix(c.teto, "#FFF4E0", .55), flor: 1 }));
  porta43(L.porta, by - 3, mix(c.teto, "#4A3040", .22)); degraus43(L.porta, by - 1, 18); lampiao43(L.porta + 10, by - 28);
  moita43(x + 5, by, 13, 7, 1); moita43(x + w - 18, by, 12, 7, 2);
};
fachadaNossa = function(L){
  const x = L.x0, w = L.w, by = 124, p = paletaNossa(), top = 60, teto = suave43(p.teto, .2), cor = suave43(mix(p.parede, p.teto, .08), .16);
  R(x + w - 3, top + 8, 5, by - top - 8, SOMB43L);
  chamine43(x + 14, top - 40, top - 10);
  parede43(x + 4, top, w - 8, by - top, cor, "tabua"); rodape43(x + 4, by, w - 8);
  telhado43(x - 1, x + w + 1, top - 30, top, teto, 20);
  // janelinha do sótão, com telhadinho próprio
  { const t = tons43(teto), pr = tons43(cor), cx = L.porta, y = top - 27;
    R(cx - 9, y + 8, 18, 18, pr.o); R(cx - 8, y + 8, 16, 17, pr.m); for (let i = 0; i < 9; i++) R(cx - i, y + 1 + i, 2 * i, 1, pr.m); R(cx + 5, y + 9, 3, 16, SOMB43L);
    for (let i = 0; i < 12; i++){ const yy = y + i; R(cx - i - 2, yy - 1, 4, 4, t.o); R(cx + i - 2, yy - 1, 4, 4, t.o); }
    for (let i = 0; i < 12; i++){ const yy = y + i; R(cx - i - 1, yy, 2, 2, i % 3 === 2 ? t.d : t.l); R(cx + i - 1, yy, 2, 2, i % 3 === 2 ? t.dd : t.m); } R(cx - 8, y + 11, 16, 2, SOMB43L); }
  L.jan = [...janela43(L.porta - 4, top - 13, 8, 7, {})];
  for (const [a, b] of [[x + 15, 78], [x + w - 28, 78], [x + 15, 101], [x + w - 28, 101]]) L.jan.push(...janela43(a, b, 13, b > 90 ? 12 : 11, { cort: "#E9B7BE", folha: mix(teto, "#4A3040", .12), flor: b > 90 }));
  porta43(L.porta, by - 3, "#B4506A", { coracao: 1 }); degraus43(L.porta, by - 1, 18); lampiao43(L.porta - 15, by - 29); lampiao43(L.porta + 10, by - 29);
  L.letreiro = placa43(L.porta - 26, top + 4, 52, 11); // nome da casa (o texto vem da camada de cima)
  moita43(x + 4, by, 26, 8, 1); moita43(x + w - 30, by, 26, 8, 2); vasoFlor43(L.porta - 21, by - 1, "#F2A9BC"); vasoFlor43(L.porta + 13, by - 1, "#F0C868");
};
function toldo43(x, w, y, a, b){
  const A = tons43(a), B = tons43(b), f = 7; R(x - 1, y - 1, w + 2, 11, A.o);
  for (let i = 0; i < w; i++){ const n = Math.floor(i / f), t = n % 2 ? B : A, d = i % f; for (let j = 0; j < 10; j++) P(x + i, y + j, j === 0 ? t.ll : j < 3 ? t.l : d === f - 1 ? t.d : j > 7 ? t.d : t.m); }
  for (let i = 0; i < w; i += f){ const t = (i / f) % 2 ? B : A, ww = Math.min(f, w - i); R(x + i, y + 10, ww, 1, t.dd); R(x + i, y + 11, ww, 2, t.m); R(x + i, y + 13, ww, 1, t.o); if (ww > 3){ R(x + i + 1, y + 13, ww - 2, 1, t.d); R(x + i + 1, y + 14, ww - 2, 1, t.o); } }
  R(x, y + 15, w, 3, SOMB43); R(x, y + 18, w, 1, SOMB43L);
}
fachadaCafe = function(L){
  const x = L.x0, w = L.w, by = 124, top = 54, mad = tons43("#8A5A40");
  R(x + w - 1, top + 6, 5, by - top - 6, SOMB43L);
  parede43(x + 2, top, w - 4, by - top, "#C98F6E", "tijolo"); rodape43(x + 2, by, w - 4);
  // cornija
  R(x - 1, top - 5, w + 2, 8, mad.o); R(x, top - 4, w, 6, mad.m); R(x, top - 4, w, 1, mad.ll); R(x, top - 1, w, 1, mad.d); for (let i = 3; i < w - 3; i += 6){ R(x + i, top, 3, 2, mad.l); R(x + i + 3, top, 1, 2, mad.dd); }
  L.letreiro = placa43(x + 14, top + 9, w - 28, 11); lampiao43(x + 6, top + 11); lampiao43(x + w - 11, top + 11);
  // vitrine
  const vx = x + 8, vy = 99; R(vx - 3, vy - 3, 46, 25, mad.o); R(vx - 2, vy - 2, 44, 23, mad.m); R(vx - 2, vy - 2, 44, 1, mad.l); R(vx - 1, vy - 1, 42, 21, mad.dd); R(vx, vy, 40, 19, "#7E5B52"); R(vx, vy, 40, 3, "#5E4448"); // luz quente de dentro
  R(vx, vy + 3, 40, 6, "#B98658"); R(vx + 2, vy + 3, 36, 4, "#D8A868");
  R(vx, vy + 9, 40, 1, mad.l); R(vx, vy + 10, 40, 1, mad.o);
  const doce = [["..rr..", ".rRrr.", "bBbbbd", ".bbbd."], [".cccc.", "cCcccd", "cccccd", "dddddd"], ["..aa..", ".aAaa.", "aaaaad", "dddddd"], [".pPpp.", "pPpppq", "bbbbbd", ".bbbd."], ["wWwwww", "wwwwwv", "bbbbbd", "dddddd"]], pal = { r: "#C4504A", R: "#F09A8A", b: "#C99A5E", B: "#E8C68A", d: "#8A5E40", c: "#D9A45C", C: "#F6DCA0", a: "#E3B65A", A: "#FBE9A8", p: "#E79AAE", P: "#FBD9DE", q: "#B96A84", w: "#F3E8D2", W: "#FFFFFF", v: "#CDBBA0" };
  doce.forEach((d, i) => mapa43(vx + 2 + i * 8, vy + 5, d, pal)); [2, 4, 0, 1, 3].forEach((k, i) => mapa43(vx + 1 + i * 8, vy + 14, doce[k], pal)); R(vx, vy + 18, 40, 1, mad.l);
  for (let k = 0; k < 10; k++){ P(vx + 34 - k, vy + k, "rgba(255,250,230,.55)"); P(vx + 35 - k, vy + k, "rgba(255,250,230,.35)"); P(vx + 30 - k, vy + k, "rgba(255,250,230,.3)"); }
  R(vx - 4, vy + 21, 48, 3, mad.o); R(vx - 3, vy + 21, 46, 2, mad.l); R(vx - 3, vy + 22, 46, 1, mad.d);
  // porta de vidro
  { const cx = L.porta, y = by - 32; R(cx - 10, y, 20, 32, mad.o); R(cx - 9, y + 1, 18, 31, mad.m); R(cx - 9, y + 1, 1, 31, mad.l); R(cx + 8, y + 1, 1, 31, mad.d); R(cx - 6, y + 4, 12, 18, mad.o); R(cx - 5, y + 5, 10, 16, "#C79A62"); R(cx - 5, y + 5, 10, 3, "#8E6A50"); R(cx - 5, y + 15, 10, 6, "#A87850"); for (let k = 0; k < 9; k++) P(cx + 3 - k + 1, y + 6 + k, "#F3DFAE"); R(cx - 6, y + 24, 12, 6, mad.d); R(cx - 6, y + 24, 12, 1, mad.dd); R(cx - 5, y + 29, 11, 1, mad.l);
    R(cx - 3, y + 11, 7, 5, mad.o); R(cx - 2, y + 12, 5, 3, "#F3E8D2"); R(cx - 1, y + 13, 3, 1, "#C4504A"); P(cx + 6, y + 17, "#F0C868"); P(cx + 6, y + 18, "#A9793A"); degraus43(cx, by, 20); }
  toldo43(x + 1, w - 2, 78, "#C4565E", "#F0E4CC");
  // mesinha com guarda-sol fechado, banco e quadro-negro
  { const mx = x + w - 15, t = MAD43; R(mx - 6, by - 11, 13, 4, t.o); R(mx - 5, by - 10, 11, 2, t.l); R(mx - 5, by - 9, 11, 1, t.m); R(mx - 1, by - 7, 3, 7, t.o); R(mx, by - 7, 1, 6, t.m); R(mx - 4, by - 1, 9, 2, t.o); mapa43(mx - 2, by - 15, [".s...", "www..", "wwwww", "vww.."], { w: "#F7EEDC", v: "#CDBBA0", s: "rgba(255,255,255,.6)" }); R(mx - 5, by + 1, 11, 1, SOMB43); }
  vasoFlor43(x + 1, by, "#E2606A");
  L.jan = [[vx + 1, vy, 38, 3], [L.porta - 5, 97, 10, 3]];
};

// ---- céu, cidade ao longe (camadas à parte, com paralaxe) e gramado dos fundos ----
const BAY43 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
// degradê em faixas com emenda pontilhada (cores = de cima pra baixo)
function degrade43(cores, x0, w, y0, y1){
  const n = cores.length; for (let y = y0; y < y1; y++){ const v = (y - y0) / Math.max(1, y1 - y0) * (n - 1), i = Math.min(n - 2, Math.floor(v)), r = v - i; R(x0, y, w, 1, cores[i]); if (r > .72) for (let x = x0; x < x0 + w; x++) if ((BAY43[y & 3][x & 3] + .5) / 16 < (r - .72) / .28) P(x, y, cores[i + 1]); }
}
// céu pela hora: [hora, cores de cima pra baixo]. Entre uma e outra as cores se misturam (a luz da noite ainda escurece por cima)
const CEUS43 = [
  [0,    ["#3E4A92", "#4A58A2", "#5B6AB2", "#7280C0", "#8D97CC", "#A6A9D2"]],
  [5,    ["#4C5AA0", "#6470B2", "#8785BE", "#B097BE", "#D8AAB4", "#F0C3AE"]],
  [6.3,  ["#86AEDC", "#A2BEE0", "#C6C9DE", "#E6CDCB", "#F6D2B4", "#FBE0B2"]],
  [8,    ["#7FC0E4", "#92CCE9", "#A8D8EC", "#BFE3EE", "#D8EDEC", "#EEF3E2"]],
  [15.8, ["#7FC0E4", "#92CCE9", "#A8D8EC", "#BFE3EE", "#D8EDEC", "#EEF3E2"]],
  [17.4, ["#7FA6D6", "#A2ABD2", "#D0AFC0", "#F0B49C", "#FAC48A", "#FFDD9E"]],
  [18.6, ["#6A72B8", "#8D7ABC", "#BC84B0", "#E48F96", "#F6A880", "#FCC888"]],
  [19.8, ["#4A529C", "#5C5EA8", "#7A6EB2", "#9C80B6", "#BE92B2", "#D6A6AC"]],
  [21,   ["#3E4A92", "#4A58A2", "#5B6AB2", "#7280C0", "#8D97CC", "#A6A9D2"]],
  [24,   ["#3E4A92", "#4A58A2", "#5B6AB2", "#7280C0", "#8D97CC", "#A6A9D2"]]
];
function coresCeu43(h, clima){
  let i = 0; while (i < CEUS43.length - 2 && h >= CEUS43[i + 1][0]) i++;
  const [h0, a] = CEUS43[i], [h1, b] = CEUS43[i + 1], k = clamp((h - h0) / (h1 - h0), 0, 1);
  return a.map((c, j) => { const m = mix(c, b[j], k); return clima ? mix(m, j > 3 ? "#C3CBD6" : "#93A0B6", clima === "garoa" ? .5 : .72) : m; });
}
let ceuC43 = null, ceuSig43 = ""; const nuv43 = []; // nuvens da última pintura (as estrelas não aparecem na frente delas)
function ceu43(cam, tm, clima, h, y1){ // desenha o céu inteiro da cena de fora (coordenada da tela), nuvens e a cidade ao longe
  const alt = lo.height - CH15 + (y1 || 84), sig = Math.round(h * 10) + "|" + (clima || "") + "|" + alt;
  if (sig !== ceuSig43 || !ceuC43){ ceuSig43 = sig; ceuC43 = ceuC43 || document.createElement("canvas"); ceuC43.width = W * T; ceuC43.height = alt; withCtx(ceuC43.getContext("2d"), 1, () => degrade43(coresCeu43(h, clima), 0, W * T, 0, alt)); }
  ctx.drawImage(ceuC43, 0, 0);
  const oy = lo.height - CH15, vw = W * T, quente = h > 16.6 && h < 19.6 || h > 5 && h < 7.4;
  if (clima) ctx.globalAlpha = .55; nuv43.length = 0;
  for (let i = 0; i < 7; i++){ const w = 30 + (hash(i, 3, 5) % 4) * 8, per = vw + 120, x = ((hash(i, 1, 5) % per + tm / (190 + i * 26) - cam * .16) % per + per) % per - 70, y = Math.round((hash(i, 2, 5) % Math.max(26, 26 + oy * .8)) + (i % 2) * 3 + Math.max(0, oy * .1)); nuvem43(Math.round(x), y, w, quente ? 1 : 0); nuv43.push([Math.round(x) + w / 2, y + w * .26, w * .5, w * .24]); }
  ctx.globalAlpha = 1;
  const c = cidadeLonge43(); ctx.drawImage(c, Math.round(cam * .45), 0, vw, c.height, 0, oy + 24, vw, c.height);
}
let cidC43 = null, cidSig43 = "";
function cidadeLonge43(){ // prédios e copas do horizonte (faixa de y 24 a 84)
  const sig = estacao(); if (cidC43 && cidSig43 === sig) return cidC43;
  cidSig43 = sig; cidC43 = cidC43 || document.createElement("canvas"); cidC43.width = Math.ceil(W * T + (RUA_W - W * T) * .45) + 4; cidC43.height = 62;
  const g = cidC43.getContext("2d"), LG = cidC43.width; g.clearRect(0, 0, LG, 62);
  withCtx(g, 1, () => { ctx.save(); ctx.translate(0, -24);
    for (const [cam, cor, luz, alt, larg] of [[0, "#B9D0DE", "#CADDE4", 30, 15], [1, "#9DBACB", "#B9CFD6", 20, 13]]) for (let x = -4, i = 0; x < LG; i++){
      const q = hash(i, cam, 450), w = larg - 5 + q % 9, h = alt - 10 + (q >>> 5) % 22, y = 78 - h; R(x, y, w, h + 6, cor); R(x, y, 1, h + 6, luz); if (q % 3 === 0){ R(x + 2, y - 3, w - 5, 3, cor); } if (q % 5 === 0) R(x + (w >> 1), y - 6, 1, 6, cor);
      for (let yy = y + 3; yy < 74; yy += 4) for (let xx = x + 2; xx < x + w - 2; xx += 3) if (hash(xx, yy, 451) % 3) P(xx, yy, luz); x += w + (q >>> 9) % 4 - 1; }
    const v = verdes43(), longe = v.ramp.map(c => mix(c, "#A9CBD2", .5));
    for (let x = -6, i = 0; x < LG; i++){ const q = hash(i, 1, 452), w = 22 + q % 12; ctx.drawImage(massa43("lon" + w + estacao(), w, 18, [[w * .3, 11, 7.5, 0], [w * .68, 10, 8, 1], [w * .5, 14, 8, 0]], longe.slice(1, 5), { folha: 1, s: w }), x, 63 + q % 4); x += w - 8; }
    ctx.restore(); });
  return cidC43;
}
function quintais43(){ // gramado dos fundos com arbustos (faz parte do fundo da rua)
  const v = verdes43(), perto = v.ramp.map(c => mix(c, "#8FB7A0", .22)), g = GRAMAS[estacao()] || GRAMAS.primavera;
  R(0, 81, RUA_W, 43, mix(g.g, g.gD, .35)); for (let i = 0; i < 900; i++){ const q = hash(i, 7, 453), x = q % RUA_W, y = 82 + (q >>> 11) % 41; if (i % 3){ P(x, y, g.gL); P(x, y + 1, g.gD); } else R(x, y, 3, 1, g.gD); }
  for (let x = -8, i = 0; x < RUA_W; i++){ const q = hash(i, 2, 454), w = 20 + q % 9; ctx.drawImage(massa43("per" + w + estacao(), w, 16, [[w * .28, 10, 7, 0], [w * .7, 9, 7.5, 1], [w * .5, 13, 7, 0]], perto, { folha: 1, s: w + 3, cont: mix(v.cont, "#6F9A8C", .3) }), x, 72 + q % 5); x += w - 6; }
}
// lua e estrelas: depois da luz da noite (senão ficam apagadas), só onde o fundo deixa ver o céu
let topo43 = null, lua43 = null;
function medirTopo43(c){ // primeira linha pintada de cada coluna do fundo da rua
  const d = c.getContext("2d").getImageData(0, 0, c.width, c.height).data, t = new Uint16Array(c.width).fill(c.height);
  for (let x = 0; x < c.width; x++) for (let y = 0; y < c.height; y++) if (d[(y * c.width + x) * 4 + 3] > 40){ t[x] = y; break; }
  return t;
}
function astros43(topo, cam, tm, h, clima, ate){
  if (clima || !topo) return; const f = h >= 19 ? clamp((h - 19) / 1.2, 0, 1) : h < 5 ? 1 : h < 6 ? 6 - h : 0; if (f <= 0) return;
  const oy = lo.height - CH15, lim = ate || oy + 40, livre = (x, y) => y < (topo[clamp(x + cam, 0, topo.length - 1)] || 0) && y < lim && !nuv43.some(([a, b, c, d]) => ((x - a) / c) ** 2 + ((y - b) / d) ** 2 < 1);
  for (let i = 0; i < (ate ? 84 : 46); i++){ const q = hash(i, 5, 470), x = q % (W * T), y = (q >>> 10) % lim; if (!livre(x, y)) continue; const br = (Math.floor(tm / 420) + i * 3) % 11 === 0 ? .35 : i % 4 ? .65 : 1; ctx.globalAlpha = f * br; P(x, y, i % 5 ? "#E8E6FF" : "#FFEFC4"); if (i % 9 === 0 && br > .5){ ctx.globalAlpha = f * .35; for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) if (livre(x + a, y + b)) P(x + a, y + b, "#E8E6FF"); } }
  if (!lua43){ lua43 = document.createElement("canvas"); lua43.width = lua43.height = 17; withCtx(lua43.getContext("2d"), 1, () => { disco(8, 8, 7, "#E9D9A6"); disco(8, 7, 6, "#FFF6D8"); disco(7, 6, 4, "#FFFDF0"); for (const [a, b] of [[10, 9], [5, 10], [11, 5]]){ R(a, b, 2, 2, "#EBDDB4"); P(a, b, "#D9C893"); } }); }
  const lx = 214, ly = 6 + Math.round(oy * .3); ctx.globalAlpha = f * .28; ctx.drawImage(luzSpr("255,240,200", 30, 1), lx - 22, ly - 22, 60, 60); ctx.globalAlpha = f;
  for (let i = 0; i < 17; i++){ const a = clamp((topo[clamp(lx + i + cam, 0, topo.length - 1)] || 0) - ly, 0, 17); if (a) ctx.drawImage(lua43, i, 0, 1, a, lx + i, ly, 1, a); }
  ctx.globalAlpha = 1;
}
function cerca43(x0, x1, by){ const t = tons43("#D8C7A4"); R(x0, by - 11, x1 - x0, 2, t.o); R(x0, by - 11, x1 - x0, 1, t.d); R(x0, by - 5, x1 - x0, 2, t.o); R(x0, by - 5, x1 - x0, 1, t.d); for (let x = x0; x < x1 - 2; x += 5){ R(x - 1, by - 14, 5, 14, t.o); R(x, by - 13, 3, 13, t.m); R(x, by - 13, 1, 13, t.l); R(x + 2, by - 13, 1, 13, t.d); P(x - 1, by - 14, "rgba(0,0,0,0)"); } }
function calcada43(){
  const t = tons43("#CDBFAC"), rej = mix(t.m, "#5A4268", .3); R(0, 124, RUA_W, 28, rej);
  for (const [l, y, h] of [[0, 124, 5], [1, 130, 6], [2, 137, 6], [3, 144, 6]]) for (let c = -1; c * 20 < RUA_W; c++){
    const x = c * 20 + (l % 2) * 10, q = hash(c + 9, l, 460), m = [t.m, mix(t.m, t.l, .35), mix(t.m, t.d, .18), mix(t.m, "#BBA9A6", .35)][q % 4];
    R(x, y, 19, h, m); R(x + 1, y, 17, 1, mix(m, "#FFF6DC", .3)); R(x + 1, y + h - 1, 18, 1, mix(m, "#5A4268", .1)); P(x, y, rej); P(x + 18, y, rej); P(x, y + h - 1, rej); P(x + 18, y + h - 1, rej);
    if (q % 4 === 0) R(x + 3 + (q >>> 4) % 10, y + 2 + (q >>> 9) % 2, 2 + q % 3, 1, mix(m, "#5A4268", .1));
    if (q % 23 === 1){ let a = x + 4 + (q >>> 5) % 8; const v = (q >>> 9) % 2 ? 1 : -1; for (let k = 1; k < h; k++){ P(a, y + k, mix(m, "#43304F", .42)); a += (q >>> (k + 9)) % 2 ? v : 0; } }
    if (q % 13 === 2){ const g = verdes43().ramp; P(x + 19, y + h - 1, g[2]); P(x + 19, y + h - 2, g[4]); P(x + 18, y + h, g[3]); P(x + 20, y + h - 1, g[2]); } }
  R(0, 124, RUA_W, 2, SOMB43L); // sombra das casas
  const s = PEDRA43; R(0, 150, RUA_W, 5, s.o); for (let x = 0; x < RUA_W; x += 22){ const m = hash(x, 1, 461) % 3 ? mix(s.m, s.l, .35) : s.m; R(x, 151, 21, 3, m); R(x, 151, 21, 1, s.ll); R(x, 153, 21, 1, s.d); } // meio-fio
}
function asfalto43(){
  const b = "#57505F"; R(0, 155, RUA_W, 39, b);
  for (let i = 0; i < 620; i++){ const q = hash(i, 13, 462), x = q % RUA_W, y = 157 + (q >>> 11) % 36; if (i % 4 === 0) R(x, y, 3 + q % 5, 1, "#4E4757"); else if (i % 4 === 1) R(x, y, 2 + q % 3, 1, "#625A69"); else P(x, y, i % 2 ? "#6C6472" : "#484151"); }
  R(0, 155, RUA_W, 3, "rgba(30,18,46,.34)"); R(0, 158, RUA_W, 1, "rgba(30,18,46,.18)");
  for (let i = 0; i < 9; i++){ let x = 60 + i * 131 + hash(i, 3, 463) % 40, y = 160 + hash(i, 4, 463) % 8; for (let k = 0; k < 12; k++){ P(x, y, "#3F394A"); x += hash(i, k, 464) % 3 - 1 + (i % 2); y += k % 2; } } // rachaduras
  const lin = "#D8C184", linD = "#B9A06E"; for (let x = 6; x < RUA_W; x += 30){ R(x, 173, 15, 2, lin); R(x, 174, 15, 1, linD); for (let k = 0; k < 3; k++) P(x + hash(x, k, 465) % 15, 173 + k % 2, b); }
  for (const L of LOTES) if (L.lugar) for (let k = 0; k < 6; k++){ const y = 158 + k * 6; R(L.porta - 14, y, 28, 4, "#CFC8CC"); R(L.porta - 14, y, 28, 1, "#E6E0DE"); R(L.porta - 14, y + 3, 28, 1, "#AFA7B0"); for (let j = 0; j < 7; j++){ const q = hash(L.porta + k, j, 466); R(L.porta - 14 + q % 27, y + (q >>> 5) % 4, 1 + q % 2, 1, b); } }
  for (let x = 100; x < RUA_W; x += 290){ mapa43(x, 181, ["...ooooooo...", ".oommmmmmmoo.", "omdmdmdmdmdmo", "ommdmdmdmdmmo", ".oomdmdmdmoo.", "...ooooooo..."], { o: "#38323F", m: "#6E6674", d: "#4C4554" }); } // bueiro
  const s = PEDRA43; R(0, 193, RUA_W, 5, s.o); for (let x = 9; x < RUA_W + 22; x += 22){ R(x - 22, 194, 21, 3, s.m); R(x - 22, 194, 21, 1, s.l); }
  const g = GRAMAS[estacao()] || GRAMAS.primavera; R(0, 198, RUA_W, 10, g.g); for (let i = 0; i < 500; i++){ const q = hash(i, 5, 467), x = q % RUA_W, y = 198 + (q >>> 11) % 9; P(x, y, i % 2 ? g.gL : g.gD); }
  for (let x = 4, i = 0; x < RUA_W; i++){ const q = hash(i, 6, 468), w = 14 + q % 12; moita43(x, 208, w, 8, i); x += w + 5 + q % 16; }
}
// ---- vitrine de loja: (x, y, w, h) é o vidro; dentro() desenha o que se vê lá dentro ----
function vitrine43(x, y, w, h, m, fundo, dentro){
  R(x - 3, y - 3, w + 6, h + 6, m.o); R(x - 2, y - 2, w + 4, h + 4, m.m); R(x - 2, y - 2, w + 4, 1, m.ll); R(x - 2, y - 2, 1, h + 4, m.l); R(x + w + 1, y - 2, 1, h + 4, m.d); R(x - 1, y - 1, w + 2, h + 2, m.dd);
  R(x, y, w, h, fundo); if (dentro) clipRect(x, y, w, h, dentro);
  R(x, y, w, 2, "rgba(30,20,50,.32)"); for (const [d, a] of [[w * .62, .34], [w * .62 + 1, .22], [w * .62 - 5, .2]]) for (let k = 0; k < h; k++){ const xx = Math.round(x + d - k * .8); if (xx >= x && xx < x + w) P(xx, y + k, "rgba(255,250,235," + a + ")"); }
  R(x - 4, y + h + 1, w + 8, 4, m.o); R(x - 3, y + h + 2, w + 6, 2, m.l); R(x - 3, y + h + 3, w + 6, 1, m.d); R(x - 3, y + h + 5, w + 6, 1, SOMB43);
}
// porta de vidro de loja (uma ou duas folhas). larg = largura total
function portaVidro43(cx, by, larg, m, o){
  o = o || {}; const x = Math.round(cx - larg / 2), h = o.h || 32, y = by - h, fundo = o.fundo || "#C79A62", n = o.duas ? 2 : 1, wf = Math.floor((larg - 2) / n);
  R(x - 1, y - 1, larg + 2, h + 1, m.o); R(x, y, larg, h, m.m); R(x, y, larg, 1, m.ll); R(x, y, 1, h, m.l); R(x + larg - 1, y, 1, h, m.d);
  for (let i = 0; i < n; i++){ const a = x + 1 + i * wf + (i ? larg - 2 - wf * n : 0), w = wf; R(a, y + 1, w, h - 1, m.d); R(a, y + 1, 1, h - 1, m.l); R(a + 2, y + 3, w - 4, h - 10, m.o); R(a + 3, y + 4, w - 6, h - 12, fundo);
    R(a + 3, y + 4, w - 6, 3, mix(fundo, "#2E2140", .35)); R(a + 3, y + h - 13, w - 6, 5, mix(fundo, "#4A3040", .28)); for (let k = 0; k < h - 14; k++){ const xx = a + w - 5 - k; if (xx >= a + 3 && xx < a + w - 3) P(xx, y + 6 + k, "rgba(255,250,230,.4)"); }
    R(a + 2, y + h - 6, w - 4, 4, m.m); R(a + 2, y + h - 6, w - 4, 1, m.dd); R(a + 2, y + h - 3, w - 4, 1, m.l);
    const px = n === 2 ? (i ? a + 1 : a + w - 2) : a + w - 3; R(px, y + Math.round(h * .5), 1, 5, "#F0D7A0"); P(px, y + Math.round(h * .5) + 5, "#A9793A"); }
  R(x, y + h - 1, larg, 1, m.dd);
}
function elipse43(cx, cy, rx, ry, c){ for (let dy = -ry; dy <= ry; dy++){ const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - Math.pow(dy / (ry + .5), 2)))); R(cx - w, cy + dy, w * 2, 1, c); } }
function cornija43(x, w, y, m, dentes){ R(x - 1, y - 5, w + 2, 8, m.o); R(x, y - 4, w, 6, m.m); R(x, y - 4, w, 1, m.ll); R(x, y - 3, w, 1, m.l); R(x, y - 1, w, 1, m.d); if (dentes) for (let i = 3; i < w - 3; i += 6){ R(x + i, y, 3, 2, m.l); R(x + i + 3, y, 1, 2, m.dd); } else R(x, y + 1, w, 1, m.dd); }
// halter (letreiro da academia)
const HALTER43 = ["..oo....................oo..", ".oCCo..................oCCo.", "oDCCo.oo............oo.oDCCo", "oDCCooCCo..........oCCooDCCo", "oDCCooDCoooooooooooooCDoDCCo", "oDCCooDCollllllllllloCDoDCCo", "oDCCooDCoddddddddddDoCDoDCCo", "oDCCooDDoooooooooooooDDoDCCo", "oDDCo.oo............oo.oDDCo", ".oDDo..................oDDo.", "..oo....................oo.."];
const ESTEIRA43 = ["...........ooo..", "..........oBbbo.", "...........ooo..", "...........oo...", "..........ool...", "..........oo....", ".........ool....", "........ooo.....", "........ool.....", ".......ooo......", "oooooooooooooo..", "occccccccccccco.", "olllllllllllloo.", ".oooooooooooooo.", "..oo........oo.."];
fachadaAcademia = function(L){
  const x = L.x0, w = L.w, by = 124, top = 54, aco = tons43("#4F5D7C"), cor = tons43("#D2645A");
  R(x + w - 1, top + 6, 5, by - top - 6, SOMB43L);
  parede43(x + 2, top, w - 4, by - top, "#8E99AF", "tijolo"); rodape43(x + 2, by, w - 4);
  // letreiro de halter em cima do telhado, em dois pezinhos de ferro
  for (const a of [x + w / 2 - 9, x + w / 2 + 7]){ R(a, top - 10, 3, 8, aco.o); R(a + 1, top - 10, 1, 7, aco.l); }
  mapa43(x + w / 2 - 14, top - 19, HALTER43, { o: cor.o, C: cor.m, D: cor.d, l: "#E9E2EA", d: "#A79FB2" }); R(x + w / 2 - 12, top - 18, 2, 1, cor.ll); R(x + w / 2 + 11, top - 18, 2, 1, cor.ll);
  cornija43(x, w, top - 1, aco); R(x + 2, top + 3, w - 4, 2, cor.m); R(x + 2, top + 3, w - 4, 1, cor.l); R(x + 2, top + 5, w - 4, 1, SOMB43L);
  L.letreiro = placa43(x + 12, top + 6, w - 24, 11); lampiao43(x + 4, top + 9); lampiao43(x + w - 9, top + 9);
  const dentro = "#5B6A8A";
  vitrine43(x + 9, 83, 27, 26, aco, dentro, () => { // esteiras no espelho
    R(x + 9, 83, 27, 14, "#6C7DA0"); R(x + 9, 103, 27, 6, "#3A3F54"); R(x + 9, 103, 27, 1, "#4B5170"); mapa43(x + 10, 91, ESTEIRA43, { o: "#262A3C", b: "#7FD1B2", B: "#C6F0E0", l: "#8E97B4", c: "#565E7A" });
    R(x + 27, 87, 7, 9, "#262A3C"); R(x + 28, 88, 5, 7, "#E3B65A"); mapa43(x + 28, 89, ["..r..", ".rrr.", "..r..", ".r.r."], { r: "#8A4A3C" }); R(x + 28, 100, 6, 7, "#262A3C"); R(x + 29, 101, 4, 5, "#7FB6C8"); P(x + 29, 101, "#D8F0F0"); }); // cartaz e bebedouro
  vitrine43(x + w - 36, 83, 27, 26, aco, dentro, () => { // estante de pesos e bola
    const a = x + w - 36; R(a, 83, 27, 14, "#6C7DA0"); R(a, 103, 27, 6, "#3A3F54"); R(a, 103, 27, 1, "#4B5170");
    for (const yy of [92, 100]){ R(a + 2, yy, 17, 2, "#262A3C"); R(a + 2, yy, 17, 1, "#8E97B4"); for (let i = 0; i < 3; i++){ const c = ["#D2645A", "#E3B65A", "#7FD1B2"][(i + (yy > 95 ? 1 : 0)) % 3]; R(a + 3 + i * 5, yy - 4, 4, 4, "#262A3C"); R(a + 3 + i * 5, yy - 4, 1, 3, c); R(a + 6 + i * 5, yy - 4, 1, 3, c); R(a + 4 + i * 5, yy - 3, 2, 1, "#DAD4E2"); } }
    R(a + 1, 87, 1, 17, "#262A3C"); R(a + 19, 87, 1, 17, "#262A3C"); disco(a + 23, 104, 3, "#262A3C"); disco(a + 23, 104, 2, "#8C7296"); P(a + 22, 103, "#CDB7D6"); });
  portaVidro43(L.porta, by - 1, 20, aco, { duas: 1, fundo: "#6C7DA0", h: 34 }); degraus43(L.porta, by - 1, 22);
  { const cx = L.porta, y = 82; R(cx - 13, y - 1, 26, 6, cor.o); R(cx - 12, y, 24, 4, cor.m); R(cx - 12, y, 24, 1, cor.ll); R(cx - 12, y + 3, 24, 1, cor.d); R(cx - 12, y + 5, 24, 2, SOMB43); } // marquise
  for (const a of [x + 38, x + w - 44]) { R(a, by - 7, 7, 7, aco.o); R(a + 1, by - 6, 5, 5, aco.m); R(a + 1, by - 6, 5, 1, aco.ll); ctx.drawImage(massa43("bux" + estacao(), 9, 9, [[4.5, 4.5, 4.2, 0]], verdes43().ramp, { folha: 1, s: 3, cont: verdes43().cont }), a - 2, by - 17); }
  L.jan = [[x + 10, 83, 25, 2], [x + w - 35, 83, 25, 2], [L.porta - 5, 95, 10, 2]];
};
const PERUCA43 = [["..hhhh..", ".hHHhhh.", "hHhhhhhh", "hhpppphh", "hhpppphh", "hh.pp.hh", "h..pp..h", "..ssss..", ".sSsssd.", ".sssssd."], ["..hhhh..", ".hHHhhh.", ".hhhhhh.", ".hppppd.", "..pppp..", "...pp...", "...pp...", "..ssss..", ".sSsssd.", ".sssssd."]];
fachadaSalao = function(L){ // salão: rosa queimado, vitrine com as cabeças de peruca e o poste listrado
  const x = L.x0, w = L.w, by = 124, top = 62, ame = tons43("#8A4A70");
  R(x + w - 1, top + 6, 5, by - top - 6, SOMB43L);
  parede43(x + 2, top, w - 4, by - top, "#DDA5B4", "tabua"); rodape43(x + 2, by, w - 4);
  cornija43(x, w, top - 1, ame, 1);
  { const cx = x + w / 2, o = ame.o; R(cx - 9, top - 13, 18, 9, o); R(cx - 7, top - 15, 14, 3, o); R(cx - 8, top - 12, 16, 8, ame.m); R(cx - 6, top - 14, 12, 2, ame.m); R(cx - 6, top - 14, 12, 1, ame.ll); mapa43(cx - 4, top - 12, ["pp....pp", "p.p..p.p", ".pp..pp.", "...pp...", "..p..p..", ".p....p."], { p: "#F6E3C8" }); } // frontão com tesoura
  L.letreiro = placa43(x + 10, top + 6, w - 20, 11);
  toldo43(x + 1, w - 2, 82, "#A9557F", "#F3E4D0");
  vitrine43(x + 8, 101, 24, 15, ame, "#7A5268", () => { const a = x + 8; R(a, 101, 24, 9, "#C78EA0"); R(a, 101, 24, 2, "#8E5A74"); R(a, 114, 24, 2, "#F0D9C4");
    mapa43(a + 2, 104, PERUCA43[0], { h: "#7A3F2E", H: "#B06A48", p: "#EBC19E", s: "#F3E8D8", S: "#FFFFFF", d: "#C9B2A6" }); mapa43(a + 13, 104, PERUCA43[1], { h: "#D9A84E", H: "#F6DB92", p: "#C98E62", s: "#F3E8D8", S: "#FFFFFF", d: "#C9B2A6" }); });
  portaVidro43(L.porta, by - 1, 18, ame, { fundo: "#D9A0A8", h: 27 }); degraus43(L.porta, by - 1, 18);
  { const px = x + w - 11, f = FERRO43; R(px - 1, 99, 8, 3, f.o); R(px, 98, 6, 3, "#C9A25A"); R(px, 98, 6, 1, "#F3DCA0"); R(px, 101, 6, 18, f.o); for (let j = 0; j < 17; j++) for (let i = 0; i < 4; i++){ const q = (i + j) % 6; P(px + 1 + i, 101 + j, q < 2 ? "#C4504A" : q === 3 ? "#4E78A6" : i === 3 ? "#D6CCD2" : "#F7F1EA"); } R(px - 1, 117, 8, 4, f.o); R(px, 118, 6, 2, "#C9A25A"); R(px, 118, 6, 1, "#F3DCA0"); } // poste de barbeiro
  vasoFlor43(L.porta + 12, by, "#F0C868");
  L.jan = [[x + 9, 101, 22, 2], [L.porta - 4, 101, 8, 2]];
};
function caixote43(x, by, cor, verde){ // caixote de feira com frutas
  const m = MAD43, f = tons43(cor);
  mapa43(x - 1, by - 13, verde ? ["....ooooo.....", "...oglogloo...", "..oolfolfogo..", ".oglofoodolfo.", ".olfdolfdoffo.", ".offdoffdofdo.", "..oooooooooo.."] : ["..............", "....oooooo....", "..oolLLlllloo.", ".olLGllGllGldo", ".ollGllGllGddo", ".odlGldGddGdo.", "..oooooooooo.."], { o: f.o, l: f.ll, L: f.ll, f: f.m, d: f.d, g: "#5E9A50", G: mix(f.d, "#2E4A2E", .35) });
  R(x - 1, by - 7, 14, 8, m.o); R(x, by - 6, 12, 6, m.m); for (const yy of [by - 6, by - 3]){ R(x, yy, 12, 2, m.l); R(x, yy + 2, 12, 1, m.dd); } R(x, by - 6, 1, 6, m.d); R(x + 11, by - 6, 1, 6, m.d); R(x, by + 1, 13, 1, SOMB43);
}
fachadaMercado = function(L){
  const x = L.x0, w = L.w, by = 124, top = 58, vd = tons43("#4B7F5C"), aco = tons43("#7D8794");
  R(x + w - 1, top + 6, 5, by - top - 6, SOMB43L);
  parede43(x + 2, top, w - 4, by - top, "#DCD6B8", "tabua"); rodape43(x + 2, by, w - 4);
  cornija43(x, w, top - 1, vd, 1);
  { const cx = x + w / 2; mapa43(cx - 9, top - 19, ["........vv........", ".......vVv........", "....ooovvooo......", "..oorrrooorroo....", ".orRRrrrrrrrrro...", ".orRrrrrrrrrrdo...", "orrRrrrrrrrrrddo..", "orrrrrrrrrrrrddo..", "orrrrrrrrrrrrddo..", ".orrrrrrrrrrddo...", ".orrrrrrrrrrddo...", "..orrrrrrrrddo....", "...oorrdorrdo.....", ".....ooo.oo......."], { o: "#5E2430", r: "#C4504A", R: "#F0A08A", d: "#9A3A42", v: "#3C6A46", V: "#8CC27A" }); } // maçã no telhado
  L.letreiro = placa43(x + 16, top + 6, w - 32, 11); lampiao43(x + 7, top + 8); lampiao43(x + w - 12, top + 8);
  vitrine43(x + 9, 99, 26, 17, vd, "#7E6A58", () => { const a = x + 9; R(a, 99, 26, 17, "#B89468"); R(a, 99, 26, 2, "#7E6A58"); for (const yy of [106, 112]){ R(a, yy, 26, 2, "#8A6444"); R(a, yy, 26, 1, "#D9B684"); for (let i = 0; i < 6; i++){ const q = hash(i, yy, 471), c = tons43(["#C4504A", "#E3B65A", "#6FA060", "#5F86A8", "#D9864E", "#EFE4D0", "#8C7296"][q % 7]), hh = 3 + q % 3; R(a + 1 + i * 4, yy - hh, 3, hh, c.m); R(a + 1 + i * 4, yy - hh, 3, 1, c.l); R(a + 3 + i * 4, yy - hh, 1, hh, c.d); } } });
  portaVidro43(L.porta, by - 1, 28, aco, { duas: 1, fundo: "#C9A878", h: 29 }); degraus43(L.porta, by - 1, 28);
  toldo43(x + 1, w - 2, 80, "#4F8A62", "#F3EAD2");
  caixote43(x + w - 41, by, "#C4504A", 1); caixote43(x + w - 27, by, "#E0913E", 1); caixote43(x + w - 34, by - 9, "#7FA652"); // frutas do lado de fora
  { const q = x + w - 13; R(q - 1, by - 14, 11, 14, MAD43.o); R(q, by - 13, 9, 11, "#3E4A44"); R(q, by - 13, 9, 1, MAD43.l); R(q + 2, by - 10, 5, 1, "#E6E2CC"); R(q + 2, by - 8, 4, 1, "#E9C46A"); R(q + 2, by - 6, 5, 1, "#E6E2CC"); P(q, by - 1, MAD43.m); P(q + 8, by - 1, MAD43.m); } // cavalete de oferta
  L.jan = [[x + 10, 99, 24, 2], [L.porta - 11, 99, 22, 2]];
};
fachadaPraca = function(L){ // entrada da praça: cerca viva, dois pilares, a placa e o chafariz lá dentro
  const x = L.x0, w = L.w, by = 124, cx = L.porta, p = PEDRA43, fe = FERRO43, g = GRAMAS[estacao()] || GRAMAS.primavera, cam = tons43("#CDBFAC");
  arvore43(x + 15, 113, 71); arvore43(x + w - 15, 112, 72);
  for (let y = 104; y < 124; y++){ const m = 8 + Math.round((y - 104) * .3); R(cx - m - 1, y, m * 2 + 2, 1, cam.d); R(cx - m, y, m * 2, 1, y % 5 === 4 ? cam.d : mix(cam.m, cam.l, .3)); } for (let i = 0; i < 7; i++){ const q = hash(i, 3, 472); R(cx - 8 + q % 14, 106 + i * 2, 1, 2, cam.d); }
  // chafariz: tanque redondo, coluna e prato de cima (os pingos são animados no 27-bairro)
  elipse43(cx, 108, 27, 8, SOMB43); elipse43(cx, 105, 26, 8, p.o); R(cx - 26, 101, 52, 4, "rgba(0,0,0,0)"); elipse43(cx, 105, 25, 7, p.d); elipse43(cx, 102, 26, 7, p.o); elipse43(cx, 102, 25, 6, p.l); elipse43(cx, 102, 22, 5, p.dd); elipse43(cx, 103, 22, 4, "#4F86A0"); elipse43(cx, 104, 20, 3, "#79B4C8");
  for (const [a, b, c] of [[-14, 103, 6], [6, 105, 7], [-4, 106, 5], [12, 102, 4]]) R(cx + a, b, c, 1, "#C4E4E6");
  R(cx - 3, 93, 7, 11, p.o); R(cx - 2, 93, 5, 10, p.m); R(cx - 2, 93, 1, 10, p.ll); R(cx + 2, 93, 1, 10, p.d); elipse43(cx, 94, 10, 2, p.o); elipse43(cx, 93, 10, 2, p.o); elipse43(cx, 93, 9, 1, p.l); R(cx - 6, 93, 12, 1, "#79B4C8");
  for (const s of [-1, 1]) for (let j = 0; j < 7; j++) P(cx + s * (9 + (j > 3 ? 1 : 0)), 95 + j, j % 3 === 2 ? "#FFFFFF" : "#BFE3EA");
  // mureta e cerca viva
  for (const [a, b] of [[x, cx - 23], [cx + 24, x + w]]){ rodape43(a, by, b - a); moita43(a, by - 5, b - a, 13, a); }
  // pilares de pedra com bola em cima
  for (const a of [cx - 24, cx + 15]){ R(a - 1, 95, 11, 30, p.o); for (let j = 0; j < 5; j++){ const yy = 96 + j * 6; R(a, yy, 9, 5, j % 2 ? p.m : mix(p.m, p.d, .3)); R(a, yy, 9, 1, p.l); R(a + 8, yy, 1, 5, p.d); if (j % 2) R(a + 4, yy + 1, 1, 4, p.d); } R(a, 125, 9, 1, SOMB43); }
  // arco de ferro com coração e a placa
  for (let i = -19; i <= 19; i++){ const y = 84 - Math.round(Math.sqrt(Math.max(0, 1 - Math.pow(i / 20, 2))) * 13); R(cx + i, y - 1, 1, 4, fe.o); } for (let i = -18; i <= 18; i++){ const y = 84 - Math.round(Math.sqrt(Math.max(0, 1 - Math.pow(i / 20, 2))) * 13); P(cx + i, y, fe.l); P(cx + i, y + 1, fe.m); }
  R(cx - 1, 76, 2, 8, fe.o); mapa43(cx - 4, 74, [".oo.oo..", "oHhohho.", "ohhhhho.", ".ohhho..", "..oho...", "...o...."], { o: fe.o, h: "#C4565E", H: "#F2B8C2" });
  L.letreiro = placa43(cx - 26, 84, 52, 11);
  for (const a of [cx - 24, cx + 15]){ R(a + 1, 95, 7, 2, p.o); }
  L.jan = [];
};
placaAmigos = function(L){ // poste de madeira com a plaquinha em seta e uma casinha de passarinho
  const cx = L.porta, t = MAD43, v = tons43("#C08A5A");
  R(cx - 2, 86, 5, 38, t.o); R(cx - 1, 86, 3, 38, t.m); R(cx - 1, 86, 1, 38, t.l); R(cx + 1, 86, 1, 38, t.d);
  R(cx - 13, 91, 26, 12, v.o); for (let i = 0; i < 6; i++) R(cx + 13 + i, 91 + i, 1, 12 - i * 2, v.o); R(cx - 12, 92, 25, 10, v.m); for (let i = 0; i < 5; i++) R(cx + 13 + i, 93 + i, 1, 8 - i * 2, v.m); R(cx - 12, 92, 25, 1, v.ll); R(cx - 12, 101, 25, 1, v.d); P(cx - 11, 96, v.dd); R(cx - 12, 103, 26, 1, SOMB43);
  const r = tons43("#B5596A"), c = tons43("#E6D6B8"); R(cx - 6, 77, 13, 10, c.o); R(cx - 5, 78, 11, 8, c.m); R(cx - 5, 78, 1, 8, c.ll); R(cx + 5, 78, 1, 8, c.d); for (let i = 0; i < 6; i++){ R(cx - 2 - i, 71 + i, 5 + i * 2, 2, r.o); R(cx - 1 - i, 71 + i, 3 + i * 2, 1, i % 2 ? r.m : r.l); } disco(cx, 81, 2, c.o); R(cx - 1, 85, 4, 1, t.o);
  moita43(cx - 11, 124, 22, 8, 5); L.jan = []; L.letreiro = [cx + 1, 97.5, 25];
};
desenharRuaBg = function(c){
  const g = c.getContext("2d"), oy = c.height - CH15; g.imageSmoothingEnabled = false; g.clearRect(0, 0, c.width, c.height);
  withCtx(g, 1, () => {
    ctx.save(); ctx.translate(0, oy); quintais43();
    cerca43(0, LOTES[0].x0 + 2, 124); cerca43(LOTES[LOTES.length - 1].x0 + LOTES[LOTES.length - 1].w - 2, RUA_W, 124);
    LOTES.forEach((L, i) => { const p = LOTES[i + 1]; if (p) cerca43(L.x0 + L.w - 6, p.x0 + 8, 124); });
    for (const L of LOTES){ if (L.casa) fachadaCasa(L); else if (L.nossa) fachadaNossa(L); else if (L.lugar === "cafe") fachadaCafe(L); else if (L.lugar === "academia") fachadaAcademia(L); else if (L.salao) fachadaSalao(L); else if (L.lugar === "mercado") fachadaMercado(L); else if (L.lugar === "praca") fachadaPraca(L); else if (L.placa) placaAmigos(L); }
    calcada43(); ARVORES.forEach((x, i) => arvore43(x, 125, i));
    for (const L of LOTES) if (L.casa) caixaCorreio43(L.porta + 19, 127, L.casa.teto);
    asfalto43();
    ctx.restore();
  });
  topo43 = medirTopo43(c);
};
desenharFrente = function(c){
  const g = c.getContext("2d"), oy = c.height - CH15, t = FERRO43;
  withCtx(g, 1, () => { ctx.save(); ctx.translate(0, oy);
    for (const x of POSTES){
      R(x - 4, 151, 11, 2, SOMB43); R(x - 3, 146, 7, 6, t.o); R(x - 2, 147, 5, 4, t.m); R(x - 2, 147, 5, 1, t.l); R(x - 1, 110, 3, 38, t.o); R(x, 110, 1, 37, t.l); R(x - 2, 141, 5, 1, t.o); R(x - 2, 121, 5, 1, t.o);
      R(x, 107, 9, 3, t.o); R(x + 1, 108, 7, 1, t.l); P(x - 1, 109, t.o); P(x + 2, 111, t.o); P(x + 3, 110, t.o);
      mapa43(x + 3, 109, ["...ooo...", "..omlmo..", ".ommlmdo.", ".oYyyYYo.", ".oywWyYo.", ".oywyyYo.", "..oYyYo..", "...ooo..."], { o: t.o, m: t.m, l: t.ll, d: t.d, Y: "#DDAE58", y: "#F3D488", w: "#FFF1C2", W: "#FFFDF0" }); }
    ctx.restore(); });
};

// ---- carros (viram pros dois lados; a cor vem do 27-bairro). Base em y 14; rodas à parte ----
const CARROS43 = [
  { r: [7, 23], m: [ // fusca
    "...........lllllll............",
    ".........llcccccccll..........",
    "........lcVvvcvVvvccl.........",
    ".......lcVvvvcvvVvvccl........",
    "......llcvvvvcvvvvvccclll.....",
    "...lllccccccccccccccccccccll..",
    "..lccccccccccccccccccccccccfl.",
    ".rcccddddccccccdcccccdddddcff.",
    ".rccdddddddccccdcchcdddddddcc.",
    ".ddddddddddccccdccccdddddddddp",
    ".pppd.....dddddddddd.....dpppp"] },
  { r: [6, 23], m: [ // kombi de duas cores
    "..bbbbbbbbbbbbbbbbbbbbbbbbb...",
    ".bBBBBBBBBBBBBBBBBBBBBBBBBbb..",
    ".bVvvbVvvbVvvbVvvbVvvbbVvvvb..",
    ".bvvvbvvvbvvvbvvvbvvvbbvvvvvb.",
    ".bbbbbbbbbbbbbbbbbbbbbbbbbbbb.",
    ".lllllllllllllllllllllllllllll",
    ".rcccccccccccccccccdccccccccff",
    ".rccccccccccccccccchdcccccccff",
    ".ccccccccccccccccccdcccccccccc",
    ".cddddddcccccccccccdcddddddccc",
    ".pdd...dddddddddddddddd...ddpp"] },
  { r: [7, 23], m: [ // hatch
    "........lllllllllll...........",
    ".......lcccccccccccl..........",
    "......lcVvvvcVvvvvccl.........",
    ".....lcVvvvvcvVvvvvccl........",
    "...llccvvvvvcvvvvvvvcclll.....",
    "..lccccccccccccccccccccccclll.",
    ".rlccccccccccccccccccccccccfff",
    ".rcccccccccchccccccchccccccccf",
    ".cccdddddcccccdcccccddddddcccc",
    ".ccdddddddccccdccccddddddddccd",
    ".pdd.....ddddddddddd.....dddpp"] },
  { r: [6, 23], m: [ // caminhonete
    "................llllll........",
    "...............lccccccl.......",
    "..............lcVvvVvvcl......",
    "..............lcvvvvVvvcl.....",
    ".kkkkkkkkkkkkklcvvvvvvvccll...",
    ".llllllllllllllcccccccccccccl.",
    ".rcccccccccccccccccccccccccfff",
    ".rccccccccccccdcchccccccccccff",
    ".ccddddddcccccdcccccdddddddccc",
    ".cdddddddddcccdccccdddddddddcc",
    ".pdd...ddddddddddddd.....dddpp"] }
];
CORES_CARRO.splice(0, CORES_CARRO.length, "#C4504A", "#4E78A6", "#DDAA4C", "#6FA58E", "#8C7296", "#E8DFCF", "#CE7F4E");
function carro43(ox, oy, tipo, cor, esq, roda){
  const M = CARROS43[tipo], t = tons43(cor), pal = { c: t.m, l: t.l, d: t.d, V: "#C6E2E2", v: "#6E98A8", b: "#EFE4D0", B: "#FFFBEF", k: t.dd, r: "#C4504A", f: "#FFF0B8", h: "#F3E4C0", p: "#B9B2BC" };
  M.m.forEach((l, j) => { for (let i = 0; i < l.length; i++){ const c = pal[l[i]]; if (c) P(ox + (esq ? 31 - i - 1 : i + 1), oy + 1 + j, c); } });
  for (const r of M.r){ const wx = ox + (esq ? 31 - r - 1 : r + 1), wy = oy + 11; disco(wx, wy, 3, "#2B2436"); R(wx - 1, wy - 3, 3, 1, "#4A4258"); R(wx - 1, wy - 1, 3, 3, "#A79FB2"); P(wx, wy, "#5A5268"); for (const [a, b] of roda ? [[-1, -1], [1, 1]] : [[1, -1], [-1, 1]]) P(wx + a, wy + b, "#EDE7F0"); }
}
const TIPO_CARRO43 = [0, 1, 2, 3, 0, 2, 1]; // fusca, kombi, hatch, caminhonete, na ordem das CORES_CARRO
const tipoCarro43 = cor => TIPO_CARRO43[CORES_CARRO.indexOf(cor)] || 0;
const spriteCarro43 = (cor, esq, roda) => sprite("car43:" + cor + ":" + (esq ? 1 : 0) + ":" + roda, 32, 15, (ox, oy) => carro43(ox, oy, tipoCarro43(cor), cor, esq, roda));
carSpr = spriteCarro43;
ruaBgKey = "";
// pingos do chafariz da entrada da praça: caem do prato pra água (o resto do chafariz é do fundo)
function aguaPraca43(cx, tm){
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++){ const ph = (tm / 520 + i / 3) % 1; P(cx + s * (9 + (ph > .5 ? 1 : 0)), 97 + Math.floor(ph * 5), "#FFFFFF"); }
  for (let i = 0; i < 4; i++){ const ph = (tm / 1300 + i / 4) % 1, w = 2 + Math.floor(ph * 5), lado = i % 2 ? 1 : -1; ctx.globalAlpha = 1 - ph; R(cx + lado * 10 - w / 2, 102 + (i > 1 ? 1 : 0), w, 1, "#E6F6F6"); } ctx.globalAlpha = 1;
}
// letreiros da rua, na camada de cima (alta resolução): L.letreiro = [centro x, centro y, largura]
function letreiros43(mctx, K, fs, cam, oy){
  mctx.save(); const fp = Math.round(Math.max(fs * .84, 5.2 * K)); mctx.font = fonteJogo(fp); mctx.textAlign = "center"; mctx.textBaseline = "middle"; mctx.lineJoin = "round";
  for (const L of LOTES){
    const txt = L.lugar ? LUGARES[L.lugar].nome : L.nossa ? (nomeCasa || nomeCasaPadrao()) : L.placa ? "Amigos" : L.salao ? "Salão" : null; if (!txt || !L.letreiro) continue;
    const [cx, cy, lw] = L.letreiro, x = (cx - cam) * K, y = (cy + oy) * K; if (x < -80 * K || x > canvas.width + 80 * K) continue;
    mctx.fillStyle = "rgba(38,20,24,.75)"; mctx.fillText(txt, x, y + Math.max(1, K * .45), lw * K); mctx.fillStyle = "#FFF0CC"; mctx.fillText(txt, x, y, lw * K);
  }
  mctx.restore();
}
