"use strict";
// Casinha · v59: miudezas da casa no mesmo acabamento do resto
//  1. Coelhos (adulto e filhote): orelhas separadas, rabinho e patas; comem, dormem, pulam e ficam de orelha caída.
//  2. Gato do pacote: agora senta de verdade, abaixa a cabeça pra comer, dá a pata e mexe as patas quando anda.
//     O Mingau e o gato de rua usam o mesmo desenho, com as cores deles.
//  3. Bebê engatinhando.
//  4. Sujeira no chão e louça na mesa.
//  5. Casamento: arco de flores, tapete com lanternas e cadeiras com laço.
//  6. Jantar à luz de velas: toalha, taças, rosa no vaso; a luz não estoura mais a mesa.
//  7. Cinema em casa: o filme ocupa a tela da TV (antes caía em cima do rack) e cada gênero tem uma cena de verdade.
//  8. Casinhas da lista de amigos e quadros pintados.
// Só desenho: tamanho dos quadros, lugares, tempos e dados são os mesmos.
const TOM49 = { rosa: tons43("#D9697F"), rosaC: tons43("#EFA3B1"), verde: tons43("#5F9A5B"), branco: tons43("#EFE7DC"), ouro: tons43("#D2A04A"), vinho: tons43("#8E3B52"), louca: tons43("#EDE7EA") };

// =====================================================================
// 1. COELHOS: quadro de 15x13, virados pra direita (o espelhado sai daqui)
// =====================================================================
// c cor, L luz, d sombra, D sombra funda, p dentro da orelha, k olho, w branco, n focinho, b bochecha, o cenoura, g folha
const COELHO49 = {
  corpo: ["....LLLL...", "..LLccccc..", ".Lcccccccc.", ".cccccccccc", "wwcccdccccc", "wwccdccccdc", ".cccdcccdd.", ".dddLLc.LL."],
  corre: ["....LLLLL..", "..LLcccccc.", ".Lccccccccc", "wwcccccccc.", "wwccdccccd.", ".ccddccdd..", "LLd....LLd."],
  cabeca: [".Lc.cd..", ".Lp.pd..", ".Lp.pd..", ".cp.pd..", ".cLLcc..", "cLcccccc", "ccccckcc", "ccccckcn", "cccbcccd", ".dcccdd."],
  feliz: [".Lc.cd..", ".Lp.pd..", ".Lp.pd..", ".cp.pd..", ".cLLcc..", "cLcccccc", "cccckckc", "ccccccck", "cccbcccn", ".dcccdd."],
  corrida: ["LLc.....", ".LppccLLc", "..ddccccc", "...ccckcc", "...ccckcn", "...cbcccd", "....dddd."],
  triste: [".........", ".........", "...cLLcc.", "..cLccccc", ".dLccckcc", "dLpccckcn", "dLpcbcccd", "dLp.dccd.", ".dd......"],
  come: [".Lc.cd..", ".Lp.pd..", ".cp.pd..", ".cLLcc..", "cLcccccc", "ccccckcc", "ccccckcn", "ccbccccd", ".dccccgg", "...doOoo"],
  dorme: [".....LLLLL.....", "...LLcccccc....", "..LcccccccLLLL.", ".LccccccLLcccpc", "wwcccccLccccccc", "wwccdccckkcckcn", ".cccdcccbccccd.", "..ddddddddddd.."],
  // filhote
  mCorpo: ["..LLL..", ".Lcccc.", "wcccccc", "wccdccd", ".dLd.Ld"],
  mCabeca: [".L.d..", ".p.d..", ".Lccc.", "Lccckc", "ccbccn", ".cccd."],
  mFeliz: [".L.d..", ".p.d..", ".Lccc.", "Lcckck", "ccbccn", ".cccd."],
  mTriste: ["......", "......", ".cLcc.", "dLcckc", "dpcbcn", "dp.cd."],
  mDorme: ["...LLLL..", ".LLcccLL.", "wccccLccc", "wcdcckkcn", ".ddddddd."]
};
function palCoelho49(pal){ const c = (pal && pal.c) || "#F4EEE6", claro = hexRGB(c)[0] > 225; return { c, L: (pal && pal.cL) || "#FFFFFF", d: claro ? "#D5C8C6" : (pal && pal.cD) || "#D9CFC4", D: mix(c, "#5A4268", .4), p: "#EFA3AE", k: "#2E2638", w: claro ? "#FFFFFF" : "#F6EEE4", n: "#D9788C", b: mix(c, "#EE8796", .45), o: "#E98A3C", O: "#F7B56A", g: "#6FA85C" }; }
drawCoelho = function(x, y, pose, f, triste, pal){
  const p = palCoelho49(pal), M = COELHO49; // y já vem 1 abaixo do quadro: o pé fica em y + 11
  if (pose === "sleep"){ if (f) mapa43(x, y + 6, [M.dorme[2]], p); mapa43(x, y + 4 - (f ? 1 : 0), M.dorme.slice(0, 3), p); mapa43(x, y + 7, M.dorme.slice(3), p); return; }
  if (pose === "walk" && f){ mapa43(x, y + 3, M.corre, p); mapa43(x + 6, y - 1, M.corrida, p); return; }
  mapa43(x, y + 4, M.corpo, p);
  if (triste){ mapa43(x + 6, y + 1, M.triste, p); return; }
  if (pose === "eat"){ mapa43(x + 7, y + 1 + (f ? 1 : 0), M.come, p); return; }
  mapa43(x + 7, y - 1 + (pose === "stand" && f ? 1 : 0), pose === "jump" ? M.feliz : M.cabeca, p);
};
drawFilhoteCoelho = function(x, y, pose, f, triste, pal){
  const p = palCoelho49(pal), M = COELHO49;
  if (pose === "sleep"){ if (f) mapa43(x + 3, y + 8, [M.mDorme[1]], p); mapa43(x + 3, y + 7 - (f ? 1 : 0), M.mDorme.slice(0, 2), p); mapa43(x + 3, y + 9, M.mDorme.slice(2, 5), p); return; }
  const pulo = pose === "walk" && f ? -1 : 0;
  mapa43(x + 2, y + 7 + pulo, M.mCorpo, p);
  mapa43(x + 6, y + 4 + pulo + (pose === "eat" ? 2 : pose === "stand" && f ? 1 : 0), triste ? M.mTriste : pose === "jump" ? M.mFeliz : M.mCabeca, p);
  if (pose === "eat"){ P(x + 12, y + 10, p.g); R(x + 11, y + 11, 3, 1, p.o); }
};

// =====================================================================
// 2. GATO: cabeça do pacote, corpo sentado e corpo comendo novos. O Mingau e o de rua trocam só a cor.
// =====================================================================
const GATO49 = { senta: ["....oommmm....", "...ommmmmm....", "..ommmmmmmL...", "..ommmommmLl..", "..ommommmmLl..", ".tommommmmLl..", "t.oommmmmmoLl."], rabo: [["t.", "tt", ".t", ".."], ["..", "t.", "tt", ".t"]] };
function pintaGato49(tipo, c){ // troca os laranjas do pacote pelos tons do gato (mantém olhos, focinho e brancos)
  const q = PET_EXTRA[tipo]; if (!q) return;
  const x = c.getContext("2d"), d = x.getImageData(0, 0, c.width, c.height), a = d.data, r = [q.cD, q.c, q.cL].map(hexRGB);
  for (let i = 0; i < a.length; i += 4){
    if (a[i + 3] < 30 || (a[i] === OUTLINE[0] && a[i + 1] === OUTLINE[1] && a[i + 2] === OUTLINE[2])) continue;
    const R0 = a[i], G0 = a[i + 1], B0 = a[i + 2], l = .299 * R0 + .587 * G0 + .114 * B0; if (l > 222 || l < 92 || B0 > 150 && R0 - B0 < 70) continue; // brancos, olhos e rosados ficam
    const t = l < 150 ? r[0] : l < 184 ? r[1] : r[2]; a[i] = t[0]; a[i + 1] = t[1]; a[i + 2] = t[2];
  }
  x.putImageData(d, 0, 0);
}
function gato49(ox, oy, pose, f){ // no quadro de 17x13 do pacote, virado pra direita
  const im = PETS_CZ.img, q = PETS_CZ.q.gatoAnda, p = { o: "#D9813E", m: "#F2A65A", L: "#FBD39A", l: "#E8955A", t: "#D9813E" };
  const cabeca = (dx, dy, k) => { const a = q[k || 0]; ctx.drawImage(im, a[0] + 8, a[1], 9, 8, ox + 8 + dx, oy + dy, 9, 8); };
  if (pose === "eat"){ const a = q[0]; ctx.drawImage(im, a[0], a[1] + 6, 9, 7, ox, oy + 6, 9, 7); ctx.drawImage(im, a[0] + 8, a[1] + 8, 6, 5, ox + 8, oy + 8, 6, 5); R(ox + 7, oy + 6, 4, 3, p.m); cabeca(0, 4 + (f ? 1 : 0)); return; }
  mapa43(ox + 2, oy + 6, GATO49.senta, p); mapa43(ox + 1, oy + 8, GATO49.rabo[f ? 1 : 0], p); // sentado
  if (pose === "pata"){ R(ox + 13, oy + 9, 3, 1, p.L); R(ox + 15, oy + 8, 2, 2, p.L); }
  cabeca(-1, 0);
}
quadroPet = (q0 => function(tipo, pose, f){ if (pose === "walk") return (tipo === "gato" ? PETS_CZ.q.gatoAnda : PETS_CZ.q.caoAnda)[(f | 0) % 4]; return q0(tipo, pose, f); })(quadroPet);
let comoMingau49 = false; // o bichinho principal só guarda "gato": quando ele é o Mingau, desenha com as cores do Mingau
petSprite = (p0 => function(tipo, pose, f, esq, triste){
  if (comoMingau49 && tipo === "gato") tipo = "mingau";
  if (!PETS_CZ.ok) return p0(tipo, pose, f, esq, triste);
  if (pose === "walk") f = Math.floor(performance.now() / 110) % 4;
  if (tipo === "cachorro") return p0(tipo, pose, f, esq, triste);
  const meu = pose === "sit" || pose === "stand" || pose === "eat" || pose === "pata";
  if (tipo === "gato" && !meu) return p0(tipo, pose, f, esq, triste);
  return sprite(["petm", tipo, pose, f | 0, esq ? 1 : 0, triste ? 1 : 0].join(":"), 17, 13, (ox, oy) => {
    ctx.save(); if (esq){ ctx.translate(ox * 2 + 17, 0); ctx.scale(-1, 1); }
    if (meu) gato49(ox, oy, pose, f); else { const fr = quadroPet("gato", pose, f); ctx.drawImage(PETS_CZ.img, fr[0], fr[1], fr[2], fr[3], ox, oy, fr[2], fr[3]); }
    if (tipo !== "gato") pintaGato49(tipo, ctx.canvas);
    if (tipo === "mingau" && (meu ? pose !== "eat" : pose !== "sleep")){ R(ox + (meu ? 8 : 9), oy + 8, 5, 1, C.mint); P(ox + (meu ? 10 : 11), oy + 9, "#F0C050"); } // coleira de quem foi adotado
    ctx.restore();
    if (triste){ ctx.globalAlpha = .18; R(ox, oy, 17, 13, "#3A3F6A"); ctx.globalAlpha = 1; }
  });
})(petSprite);
petTruqueSpr = (t0 => function(tipo, pose, f, esq){ return PETS_CZ.ok && tipo === "gato" && pose === "pata" && f ? petSprite(tipo, "pata", 1, esq, false) : t0(tipo, pose, f, esq); })(petTruqueSpr);
const comMingau49 = fn => { const a = comoMingau49; comoMingau49 = !!pet && pet.raca === "mingau"; try { return fn(); } finally { comoMingau49 = a; } };
addPetObj = (a0 => function(objs, tm){ const n = objs.length; comMingau49(() => a0(objs, tm)); if (pet && pet.raca === "mingau") for (let i = n; i < objs.length; i++){ const g = objs[i].f; objs[i].f = () => comMingau49(g); } })(addPetObj);
renderHouseCard = (r0 => function(){ return comMingau49(() => r0.apply(this, arguments)); })(renderHouseCard);

// =====================================================================
// 3. BEBÊ ENGATINHANDO: virado pra esquerda, de fralda; mãos e joelhos alternam
// =====================================================================
drawEngatinha = function(L, ox, oy, f){
  const pele = PELES[L.pele], cab = CABELOS[L.cabelo], mac = ["#8FB6D8", "#EFA3B1", "#8DC29A", "#B7A2DC"][L.roupa % 4], esc = hexRGB(pele)[0] < 170;
  const p = { s: pele, S: sh(pele, -.16), l: sh(pele, .14), h: cab, H: sh(cab, .25), d: sh(cab, -.22), k: esc ? "#1E1220" : "#3A2433", b: mix(pele, "#E86478", .45), r: mix(pele, "#A83C50", .65), m: mac, M: sh(mac, -.18), n: sh(mac, .25), w: "#FFFFFF", W: "#DAD3E2" };
  mapa43(ox, oy - 2, ["..hhHh.......", ".hHHhhh......", "hhhhhhhh.....", "hssslshd.....", "sksskssS.ww..", "sksskssSmwww.", "bssrssbSnmwwW", ".ssssssmmmMwW"], p);
  mapa43(ox, oy + 6, f ? ["...SSmmmmMM.", "..ss..mm.MMS", ".ss...ss..SS"] : ["...SsmmmmMM.", "...ss.MMmm..", "...ss..SSss."], p);
};

// =====================================================================
// 4. SUJEIRA (16x16) E LOUÇA (13x7, na mesa)
// =====================================================================
const SUJ49 = {
  po: ["...l.l...", "..lLLll..", ".lLLlLmm.", "lLlLLlmmd", ".LlLlmmdd", ".mlmmmdd.", "..ddddd.."], poP: [".lL.", "lLlm", "mlmd", ".dd."],
  bolacha: ["..ooo...", ".obBbo..", "obbCb...", "oBbbb.b.", "obCbbo..", ".obbBbo.", "..oooo.."],
  camisa: ["...ll..ll...", ".lmmLkkLmml.", "lmmmmLLmmmmm", "mmdmmmmmmdmm", "dm.lmmmmm.md", "...lmmdmm...", "...mmdmmm...", "..lmmmmdmm..", "..mmdmmmmd..", "...dddddd..."],
  calca: ["..llllllll..", ".mmmmKmmmmd.", ".lmmmmmmmmd.", ".lmmmddmmmd.", "lmmmd..dmmmd", "lmmd....dmmd", "mmmd....dmmm", "mmd......dmm", "LLd......dLL"],
  meia: ["rwr..", "www..", "www..", "wwWr.", ".wwwr", "..WW."],
  folha: ["...lll", "..lLml", ".lLmmd", ".Lmmd.", "tmdd..", "t....."], folhaB: ["ll....", "lmLl..", ".mmLl.", ".dmmLm", "..dddm", ".....t"],
  pe: [".aa.", "aAAa", "aBAa", "aAAa", ".aa.", "....", ".aa.", "aBAa", ".aa."], pingo: [".a.", "aAa", ".a."],
  tufo: ["..L.L.", ".LLcc.", "LLcccd", "Lcccdd", ".cddd."], fios: [["..aa", ".a..", "a..."], ["a...", ".a..", "..aa"], ["aa..", "..a.", "...a"], [".a", ".a", "a."]],
  louca: ["......kk.....", "..wwwwkk.....", ".wrRrgwwWbbb.", "wwwwwwwwWbBbb", ".WWWWWWWDbBb.", ".wwwwwwwWbBb.", "..DDDDDDDDDD."]
};
drawSujeira = function(tipo, x, y, v){
  const sv = (i, k) => hash(v, i, k), M = SUJ49, som = (a, b, w) => R(x + a, y + b, w, 1, "rgba(58,34,78,.18)");
  switch (tipo){
    case "po": { // novelos de poeira
      const p = { L: "#E6DFE2", l: "#C6BCC4", m: "#A79CA8", d: "#837888" }, l = [[1, 2], [6, 7], [0, 8], [7, 1]], a = l[v % 4], b = l[(v + 1) % 4];
      som(a[0] + 2, a[1] + 7, 6); mapa43(x + a[0], y + a[1], M.po, p); som(b[0] + 3, b[1] + 5, 3); mapa43(x + b[0] + 2, y + b[1] + 1, M.poP, p);
      for (let i = 0; i < 5; i++) P(x + 1 + sv(i, 1) % 14, y + 1 + sv(i, 2) % 14, i % 2 ? p.l : p.d); break; }
    case "migalhas": { // bolacha mordida e os farelos
      const p = { o: "#8A5630", b: "#DDAE6C", B: "#F4D6A0", C: "#5E3A28" }, e = v % 2 ? 6 : 2; som(e + 1, 11, 6); mapa43(x + e, y + 4, M.bolacha, p);
      for (let i = 0; i < 12; i++){ const a = x + 1 + sv(i, 3) % 14, b = y + 2 + sv(i, 4) % 13; P(a, b, i % 3 ? p.B : p.o); if (i % 5 === 0){ P(a + 1, b, p.b); P(a, b + 1, p.o); } } break; }
    case "roupa": {
      const t = tons43(["#D9697F", "#6E9CC4", "#6FA88C", "#9A86C4"][v % 4]), jeans = tons43("#5E7FA8"), p = { l: t.l, L: t.ll, m: t.m, d: t.d, k: t.dd }, q = { l: jeans.l, L: jeans.ll, m: jeans.m, d: jeans.d, K: "#E3C27A" };
      if (v % 3 === 1) mapa43(x + 1, y + 2, M.calca, q); else mapa43(x + 1, y + 2, M.camisa, p);
      mapa43(x + (v % 2 ? 0 : 10), y + 10, M.meia, { w: "#F4EEE6", W: "#CFC4CC", r: t.m }); break; }
    case "folhas": {
      const cs = [["#F0B24E", "#E0883A", "#A85A2C"], ["#E07A4A", "#C2502F", "#8A3426"], ["#F2D26A", "#D9AE3A", "#A07A28"], ["#A9C266", "#7F9F48", "#566F34"]];
      [[1, 1, 0], [9, 2, 1], [4, 8, 2], [10, 10, 3]].slice(0, 3 + v % 2).forEach(([a, b, k]) => { const c = cs[(v + k) % 4]; som(a + 1, b + 5, 4); mapa43(x + a + sv(k, 5) % 2, y + b, (k + v) % 2 ? M.folha : M.folhaB, { l: c[0], L: mix(c[0], "#FFF4D0", .4), m: c[1], d: c[2], t: "#6E4A33" }); }); break; }
    case "lama": { // duas pegadas e respingos
      const p = { a: "#5E4030", A: "#7E5A40", B: "#9C7654" }; mapa43(x + 2, y + 6, M.pe, p); mapa43(x + 9, y, M.pe, p); mapa43(x + 7 + v % 2, y + 11, M.pingo, p);
      for (let i = 0; i < 4; i++) P(x + 1 + sv(i, 6) % 14, y + 1 + sv(i, 7) % 14, i % 2 ? p.a : p.A); break; }
    case "pelos": {
      const pp = pet && PET_TIPOS[pet.tipo] ? PET_TIPOS[pet.tipo] : PET_TIPOS.gato, p = { c: pp.c, L: sh(pp.cL, .25), d: sh(pp.cD, -.12) };
      const l = [[2, 3], [8, 8], [9, 2], [2, 9]], a = l[v % 4], b = l[(v + 1) % 4]; som(a[0] + 1, a[1] + 5, 4); mapa43(x + a[0], y + a[1], M.tufo, p); mapa43(x + b[0], y + b[1], M.poP, { L: p.L, l: p.c, m: p.c, d: p.d });
      for (let i = 0; i < 6; i++) mapa43(x + sv(i, 8) % 12, y + sv(i, 9) % 13, M.fios[(i + v) % 4], { a: i % 3 ? p.d : p.c }); break; }
  }
};
{ const s0 = sprite; sprite = function(key, w, h, fn, outline){ return key === "louca" ? s0(key, w, h, (ox, oy) => mapa43(ox, oy, SUJ49.louca, { w: "#F6F1EE", W: "#D9CFD6", D: "#B4A8B4", k: "#A9A6B4", r: "#B9554E", R: "#E08A5A", g: "#7FA65C", b: "#6E9CC4", B: "#A9CBE0" })) : s0(key, w, h, fn, outline); }; }

// =====================================================================
// 5. CASAMENTO
// =====================================================================
// rosa vista de cima (5x5 ou 3x3) e folhas: o arco inteiro é feito delas
function rosa49(x, y, c, g){ const t = tons43(c); if (g) mapa43(x - 2, y - 2, [".ll.", "lmmLd", "mdlmd", "lmdmd", ".ddd."], { l: t.l, L: t.ll, m: t.m, d: t.d }); else mapa43(x - 1, y - 1, [".l.", "lmd", ".d."], { l: t.ll, m: t.m, d: t.d }); }
const FLORES49 = ["#E58C9E", "#F4E9DC", "#D2566E", "#F1C38C", "#F6D5DA"];
function arcoSpr49(){
  return sprite("arco49", 70, 60, (ox, oy) => {
    const b = TOM49.branco, v = [TOM49.verde.dd, TOM49.verde.d, TOM49.verde.m, TOM49.verde.l], cx = ox + 35, rx = 27, y0 = oy + 27, alt = 21;
    const arco = a => [cx - Math.cos(a) * rx, y0 - Math.sin(a) * alt];
    // véu preso no alto, caindo dos dois lados e amarrado no meio
    for (const s of [-1, 1]) for (let j = 0; j < 45; j++){ const w = j < 20 ? 7 - j * .22 : j < 24 ? 2.6 : 2.6 + (j - 24) * .16, x = cx + s * (rx - 2) - (s > 0 ? w : 0) - s * 1; for (let i = 0; i < w; i++) P(Math.round(x + i), oy + 13 + j, i % 3 === 1 ? "#FFFDF6" : i % 3 ? "#EFE6E0" : "#DDD0D2"); }
    for (let i = -22; i <= 22; i++){ const k = Math.abs(i) / 22, h = Math.round(4 + 7 * Math.sin(Math.PI * ((Math.abs(i) % 11.5) / 11.5))); for (let j = 0; j < h; j++) P(cx + i, Math.round(oy + 7 + k * k * 9) + j, (i + j) % 4 ? "#F6EEE8" : "#DDD0D2"); }
    // postes brancos
    for (const px of [ox + 6, ox + 61]){ R(px, y0 - 2, 4, 33, b.m); R(px, y0 - 2, 1, 33, b.ll); R(px + 3, y0 - 2, 1, 33, b.d); R(px - 1, oy + 57, 6, 3, b.m); R(px - 1, oy + 57, 6, 1, b.ll); R(px - 1, oy + 59, 6, 1, b.dd); }
    for (let a = 0; a <= Math.PI; a += .02){ const [x, y] = arco(a); R(Math.round(x) - 1, Math.round(y), 3, 2, b.m); P(Math.round(x), Math.round(y) - 1, b.ll); }
    // folhagem e rosas: no arco e descendo um pedaço dos postes
    const pontos = []; for (let k = 0; k <= 40; k++){ const [x, y] = arco(Math.PI * k / 40); pontos.push([x, y, 1]); } for (let k = 0; k < 9; k++) for (const s of [-1, 1]) pontos.push([cx + s * rx, y0 + k * 2, 1 - k * .08]);
    pontos.forEach(([x, y, g], k) => { for (let i = 0; i < 9; i++){ const q = hash(k, i, 490), dx = (q % 100) / 100 * 9 - 4.5, dy = ((q >>> 8) % 100) / 100 * 8 - 4; if (dx * dx + dy * dy > 22 * g) continue; const px = Math.round(x + dx), py = Math.round(y + dy); P(px, py, v[(q >>> 16) % 3 + (dy < 0 ? 1 : 0)]); P(px + 1, py, v[(q >>> 18) % 3]); } });
    pontos.forEach(([x, y], k) => { if (k > 40 ? k % 5 : k % 2) return; const q = hash(k, 7, 491); rosa49(Math.round(x + q % 5 - 2), Math.round(y + (q >>> 5) % 5 - 2), FLORES49[(q >>> 9) % 5], (q >>> 12) % 3); });
    // laço e os dois sininhos no meio
    const sx = cx, sy = oy + 11; mapa43(sx - 6, sy, [".rr...rr..", "rRRr.rRRr.", "rRrrrrrRr.", ".rr.rr.rr.", "...r..r..."], { r: "#D2566E", R: "#F1A6B4" });
    mapa43(sx - 6, sy + 4, ["..yy...yy..", ".yYyo.yYyo.", ".yYyo.yYyo.", "yYyyoyYyyoo", "..oo...oo.."], { y: "#E9B64C", Y: "#FCE6A8", o: "#A9793A" });
    // vasos de rosas no pé
    for (const px of [ox + 1, ox + 58]){ mapa43(px, oy + 50, ["lllllllll.", ".mmmmmmmd.", ".lmmmmmmd.", "..lmmmmd..", "..lmmmmd..", "..lmmmdd..", "..mmmddd..", "..mmmmdd..", ".mmmmmmdd."], { l: b.ll, m: b.m, d: b.d }); for (let i = 0; i < 16; i++){ const q = hash(px, i, 492); P(px + q % 10, oy + 44 + (q >>> 5) % 6, v[(q >>> 9) % 4]); } [[1, 47], [5, 45], [8, 47], [3, 49], [7, 49]].forEach(([a, c], i) => rosa49(px + a, oy + c, FLORES49[(i + (px & 3)) % 5], i % 2 === 0)); }
  });
}
drawArco = function(x, y, tm){ // x, y = canto do quadrado do meio; os noivos ficam um de cada lado, dentro do arco
  const s = arcoSpr49().c; R(x - 26, y + 14, 14, 2, SOMB43); R(x + 28, y + 14, 14, 2, SOMB43); ctx.drawImage(s, x + 8 - (s.width >> 1), y + 16 - s.height);
  const k = Math.floor(tm / 420); for (let i = 0; i < 4; i++){ const q = hash(k + i * 7, i, 493); if ((k + i) % 3) continue; const a = Math.PI * (q % 100) / 100; P(Math.round(x + 8 - Math.cos(a) * 27), Math.round(y - 18 - Math.sin(a) * 21), "#FFFDF0"); } // brilhinhos nas flores
  for (let i = 0; i < 5; i++){ const t = (tm / 5200 + i * .2) % 1, q = hash(i, Math.floor(tm / 5200 + i * .2), 494), px = x - 16 + q % 48 + Math.round(Math.sin(t * 9 + i) * 3), py = Math.round(y - 26 + t * 40); ctx.globalAlpha = t > .85 ? (1 - t) / .15 : 1; R(px, py, 2, 1, i % 2 ? "#F4C3CB" : "#E58C9E"); ctx.globalAlpha = 1; } // pétalas caindo
};
drawCadeira13 = function(x, y, frente){ // cadeira branca vista de trás (quem assiste olha pro altar), com laço no encosto
  const b = TOM49.branco;
  if (!frente){ R(x + 2, y + 15, 12, 1, SOMB43); R(x + 4, y + 7, 8, 5, b.m); R(x + 4, y + 7, 8, 1, b.ll); R(x + 4, y + 11, 8, 1, b.dd); return; } // assento
  mapa43(x, y + 2, ["...o........o...", "..oLoooooooodo..", "..oLLLLLLLLLdo..", "..oLlllllllldo..", "..oLoooooooodo..", "..oL.l....l.do..", "..oL.l....l.do..", "..oL.l....l.do..", "..oLLLLLLLLLdo..", "..oLlllllllldo..", "..oLoooooooodo..", "..oL........do..", "..oL........do..", "...o........o..."], { o: b.o, L: b.ll, l: b.l, d: b.d });
  mapa43(x + 4, y + 4, [".rr..rr.", ".rRkkRr.", ".rr..rr.", "..r..r.."], { r: "#CF5670", R: "#F3AEBB", k: "#A23A54" });
};
// tapete claro com renda e pétalas, e uma lanterna acesa de cada lado a cada quadrado
function tapete49(x, y, k){
  R(x + 1, y, 14, T, "#D9C7C0"); R(x + 2, y, 12, T, "#FBF3EA"); R(x + 2, y, 1, T, "#FFFFFF"); R(x + 13, y, 1, T, "#E8D9D0"); for (let j = 0; j < T; j += 4){ R(x, y + j + 1, 1, 2, "#F4E9DE"); R(x + 15, y + j + 1, 1, 2, "#E8D9D0"); }
  R(x + 4, y, 1, T, "#EFA3B1"); R(x + 11, y, 1, T, "#EFA3B1");
  for (let i = 0; i < 7; i++){ const q = hash(k, i, 495); R(x + 3 + q % 9, y + (q >>> 5) % 15, 1 + (q >>> 10) % 2, 1, ["#E58C9E", "#D2566E", "#F4C3CB"][(q >>> 12) % 3]); }
}
const lanternaSpr49 = () => sprite("lanterna49", 7, 11, (ox, oy) => mapa43(ox, oy, ["..ggg..", ".g...g.", "..ooo..", ".ommmo.", ".oyYyo.", ".oYWYo.", ".oYWYo.", ".oywyo.", ".ommmo.", "ooooooo"], { g: "#CC9B45", o: "#8A6A3A", m: "#D9B25A", y: "#F2C46A", Y: "#FCE39A", W: "#FFFFFF", w: "#F6EFE2" }));
addCasamentoObjs = function(objs, tm){
  const c = casamento; if (!c || c.estado === "fim" || (c.andar || 0) !== andarAtual) return;
  if (!c.ini && srvNow() < (c.data || 0) - 2 * HORA) return; // a decoração aparece 2h antes
  const x = c.ax * T, y = c.ay * T, livre = k => MAP[c.ay + k] && MAP[c.ay + k][c.ax] === 0; let n = 0; while (n < 3 && livre(n + 1)) n++;
  objs.push({ z: y + 1, f: () => drawArco(x, y, tm) });
  objs.push({ z: -1e6, f: () => { for (let k = 1; k <= n; k++) tapete49(x, y + k * T, k); if (n) for (let i = 0; i < 16; i += 2) P(x + i, y + (n + 1) * T, "#E8D9D0"); } });
  if (n) for (const s of [-1, 1]) objs.push({ z: y + T + 11, f: () => { const l = lanternaSpr49().c, px = x + 8 + s * 13 - (l.width >> 1); R(px + 1, y + T + 11, 8, 1, SOMB43); ctx.drawImage(l, px, y + T + 12 - l.height); if (darkness(hourNow()) > .1) halo45(px + 4, y + T + 6, 12, "#FFC864", .28); } });
  for (const [cx, cy] of csCadeiras(c)){ objs.push({ z: (cy + 1) * T - 3.5, f: () => drawCadeira13(cx * T, cy * T, false) }); objs.push({ z: (cy + 1) * T - 2.5, f: () => drawCadeira13(cx * T, cy * T, true) }); }
};

// =====================================================================
// 6. JANTAR À LUZ DE VELAS
// =====================================================================
const tacaSpr49 = () => sprite("taca49", 3, 6, (ox, oy) => mapa43(ox, oy, ["w.w", "wVw", "wvw", ".w.", ".w.", "www"], { w: "#D9E6EA", v: "#8E2F48", V: "#C4566E" }), false);
drawJantar = function(m, geo, g, F, tm){
  const x = m.x * T, y = m.y * T, [tx, ty, tw, th] = geo.tb, v = TOM49.vinho, X0 = x + tx, Y0 = y + ty;
  // toalha: tampo com brilho de um lado, barra caindo na frente e renda recortada
  R(X0 + 1, Y0 + 1, tw - 2, th - 3, v.m); R(X0 + 1, Y0 + 1, tw - 2, 1, v.l); R(X0 + 1, Y0 + 2, 1, th - 4, v.l); R(X0 + tw - 2, Y0 + 2, 1, th - 4, v.d);
  for (let j = 3; j < th - 4; j += 4) for (let i = 3 + (j >> 2) % 2 * 3; i < tw - 3; i += 6) P(X0 + i, Y0 + j, v.d);
  R(X0 + 4, Y0 + 3, tw - 8, 1, "#C98A94"); R(X0 + 4, Y0 + th - 5, tw - 8, 1, "#C98A94"); R(X0 + 3, Y0 + 4, 1, th - 9, "#C98A94"); R(X0 + tw - 4, Y0 + 4, 1, th - 9, "#C98A94");
  R(X0, Y0 + th - 2, tw, 3, v.d); R(X0, Y0 + th - 2, tw, 1, v.l); for (let i = 2; i < tw; i += 5) R(X0 + i, Y0 + th - 1, 1, 2, v.dd);
  for (let i = 0; i < tw; i++){ P(X0 + i, Y0 + th + 1, i % 4 === 3 ? "#CDBCB4" : "#F4EBDF"); if (i % 4 === 1) P(X0 + i, Y0 + th + 2, "#E3D5CA"); }
  // prato, talheres e taça de cada um
  geo.pr.forEach(([px, py], i) => {
    const a = x + px, b = y + py; R(a - 3, b + 1, 1, 5, "#D9D2D6"); P(a - 3, b + 1, "#FFFFFF"); R(a + 10, b + 1, 1, 5, "#D9D2D6"); P(a + 10, b + 1, "#FFFFFF");
    if (g.comida) ctx.drawImage(comidaSpr(g.comida).c, a - 1, b - 1);
    else { rbox(a, b, 9, 7, "#F6F1EE"); R(a + 1, b + 6, 7, 1, "#CFC4CC"); R(a + 2, b + 2, 5, 3, "#E3DAE0"); R(a + 2, b + 2, 5, 1, "#D2C7D0"); }
    ctx.drawImage(tacaSpr49().c, a + (i ? -4 : 9), b - 7);
  });
  const acesa = F && (F.f !== "velas" || F.d > 900);
  geo.velas.forEach(([vx, vy], i) => {
    const X = x + vx, Y = y + vy, ch = 5 - i;
    if (acesa && typeof velaCozy === "function" && velaCozy(X, Y, tm, i)) return;
    R(X - 2, Y + 5, 5, 1, C.gold); R(X - 1, Y + 6, 3, 1, "#A9793A"); P(X, Y + 4, C.gold); R(X, Y + 4 - ch, 2, ch, C.cream); P(X + 1, Y + 5 - ch, C.creamD); P(X, Y + 4 - ch, "#FFFFFF");
    if (acesa){ const fr = (Math.floor(tm / 140) + i) % 3, cy = Y + 3 - ch; P(X, cy, "#FFE08A"); P(X + 1, cy, "#F6A04A"); P(X + (fr === 1 ? 1 : 0), cy - 1, "#FFF4C8"); if (fr !== 2) P(X, cy - 2, "#FFE08A"); }
  });
  for (const [a, b] of [[5, 8], [tw - 7, 6], [8, th - 7], [tw - 10, th - 8], [tw >> 1, 5]]){ P(X0 + a, Y0 + b, "#E58C9E"); P(X0 + a + 1, Y0 + b, "#F4C3CB"); }
};
addJantarObjs = function(objs, tm){
  const t = srvNow();
  for (const g of Object.values(encontros)){
    if (!g || g.estado !== "aceito") continue;
    const m = moveis[g.mov], geo = m && JT_GEO[m.t]; if (!geo) continue;
    const F = jtFase(g, t); if (F && F.f === "fim") continue;
    if (!F && !Object.keys(g.chegou || {}).length) continue;
    objs.push({ z: (m.y + CAT[m.t].h) * T - .6, f: () => drawJantar(m, geo, g, F, tm) });
    if (F){ // escuro no cômodo e luz de vela só em volta da mesa, sem lavar as cores dela
      const k = F.f === "velas" ? F.d / JT_VELAS : 1, fl = .9 + .1 * ((Math.floor(tm / 150) % 3) / 2);
      escurecer(objs, comodo(m.x, m.y), .3 * k, geo.velas.map(([vx, vy]) => [m.x * T + vx + 1, m.y * T + vy, 24, "255,170,90", (F.d > 900 ? .24 : 0) * fl]));
    }
  }
};

// =====================================================================
// 7. CINEMA EM CASA: a cena ocupa a tela inteira (21x12 na TV comum, 34x12 na grande)
// =====================================================================
const FILME49 = {
  pato: [[".....yy...", "....yyyy..", "....ykyoo.", "Y...yyyo..", "yyyyyyy...", "yYYyyyy...", ".yyyyy....", "..o..o...."], [".....yy...", "....yyyy..", "....ykyoo.", "Y...yyyo..", "yyyyyyy...", "yyYYyyy...", ".yyyyy....", "...oo....."]],
  tombo: ["..o..o....", ".o..o.....", ".yyyyy....", "yyyyyyyyo.", "yYYyyyxyoo", ".yyyyyyy.."], banana: ["..b..", ".bBb.", "b.b.b"],
  elaEle: [["..k....k..", ".kkk..kkkk", ".kkk..kkkk", "..k....kkk", ".kkk..kkkk", "kkkkkkkkk."], ["...k.kk...", "..kkkkkkk.", "..kkkkkkk.", "...kk.kkk.", "..kkkkkkk.", ".kkkkkkkkk"]], guarda: ["....r....", "..rRrRr..", ".rRRrRRr.", "rrr.r.rrr", "....r....", "....r...."],
  casa: ["....e.....", "...eee....", "..eeeee.e.", ".eeeeeeee.", "..eyeeye..", "..eeeeee..", "..eedeye..", "..eedeee.."], fantasma: ["...wwww...", "..wwwwww..", ".wwwwwwww.", ".wkkwwkkw.", ".wkkwwkkw.", ".wwwwwwww.", ".wwwkkwww.", ".wwwkkwww.", ".wwwwwwww.", ".w.ww.ww.w"], morcego: [["m..m", "mmmm", ".mm."], [".mm.", "mmmm", "m..m"]],
  pinto: ["..yy..", ".yyyy.", ".ykyko", "yyyyy.", ".YYy..", "..oo.."], cogu: [".rrr.", "rwrwr", "..c.."],
  barco: ["......r...", ".....mrr..", "..ww.mWWw.", ".www.mWWWw", ".www.mWWw.", ".....m....", "hhhhhhhhhh", ".dhyhyhd..", "..dddddd.."], ilha: ["..g.gg.", ".gggg.g", "...t...", "...t...", ".sssss.", "sssssss"], nad: ["..n.", ".nn.", ".nnn", "nnnn"]
};
const PALF49 = { y: "#F2C23E", Y: "#FCE39A", k: "#2A1F33", x: "#2A1F33", o: "#E07B3A", b: "#E9C84C", B: "#FCE99A", h: "#4A2E22", r: "#C2503A", s: "#EDB98E", a: "#3F6EA8", v: "#D2566E", j: "#2E3A5E", p: "#C2503A", P: "#F1C38C", m: "#5E4030", e: "#2A2140", d: "#4A2E22", w: "#F6EFE2", W: "#E0D2BE", c: "#EADFCB", g: "#4F8A4E", t: "#7A5238", n: "#3E4A5C" };
const bola49 = (cx, cy, r, c) => { for (let dy = -r; dy <= r; dy++){ const w = Math.round(Math.sqrt((r + .2) * (r + .2) - dy * dy)); R(cx - w, cy + dy, w * 2 + 1, 1, c); } };
const filme49 = (x, y, l, extra) => mapa43(x, y, l, extra ? Object.assign({}, PALF49, extra) : PALF49);
function ceu49(x, y, w, cores){ let j = 0; for (const [c, h] of cores){ R(x, y + j, w, h, c); j += h; } }
const CENA49 = {
  comedia(x, y, w, h, d, mo){
    ceu49(x, y, w, [["#8CC4DE", 4], ["#A9D6E4", 3], ["#7FB26A", 1], ["#6A9E58", 4]]); for (const [a, b, l] of [[2, 1, 5], [w - 9, 2, 6]]){ const q = x + (a + Math.floor(d / 900)) % w; R(q, y + b, l, 1, "#F6F8F4"); R(q + 1, y + b - 1, l - 3, 1, "#FFFFFF"); }
    for (let i = 0; i < w; i += 3){ R(x + i, y + 5, 2, 3, "#F1E7D6"); P(x + i, y + 4, "#F1E7D6"); } R(x, y + 6, w, 1, "#D9C9B4"); // cerca
    if (mo && mo.tipo === "rir"){ const c = x + (w >> 1) - 5; filme49(c, y + 5, FILME49.tombo); filme49(c + 9, y + 8, FILME49.banana); if (Math.floor(d / 200) % 2) for (const [a, b] of [[1, 3], [5, 2], [8, 4]]){ P(c + a, y + b, "#FFE08A"); P(c + a + 1, y + b, "#FFFFFF"); } return; }
    filme49(x + Math.floor(d / 110) % (w + 12) - 10, y + 3, FILME49.pato[Math.floor(d / 200) % 2]);
  },
  romance(x, y, w, h, d, mo){ // os dois em silhueta no pôr do sol; chuva e guarda-chuva na parte triste
    const chora = mo && mo.tipo === "chorar", junto = chora || (mo && mo.tipo === "own"), cx = x + (w >> 1), px = cx - 5;
    ceu49(x, y, w, chora ? [["#59658A", 3], ["#7583A4", 3], ["#94A2BC", 3], ["#4A5A78", 3]] : [["#8A4E86", 2], ["#C9607C", 2], ["#EE8A6E", 2], ["#F9B77E", 3], ["#6E4A80", 3]]);
    if (chora){ for (let i = 0; i < w; i += 2){ const a = (i * 5 + Math.floor(d / 70)) % w, b = (i * 7 + Math.floor(d / 40)) % 12; R(x + a, y + b, 1, 2, "#C4D6E6"); } }
    else { bola49(cx, y + 6, 4, "#FFE3A0"); bola49(cx, y + 6, 3, "#FFF3CC"); R(x, y + 9, w, 3, "#6E4A80"); for (let j = 0; j < 2; j++){ const l = 9 - j * 4 + Math.floor(d / 400 + j) % 2 * 2; R(cx - (l >> 1), y + 9 + j, l, 1, j ? "#E08A72" : "#F9C48A"); } }
    filme49(px, y + 5, FILME49.elaEle[junto ? 1 : 0], { k: chora ? "#232B47" : "#3A1F44" }); R(x, y + 11, w, 1, chora ? "#232B47" : "#3A1F44");
    if (chora) filme49(cx - 4, y, FILME49.guarda, { r: "#C2404E", R: "#EE8A8E" }); else if (junto) mapa43(cx - 2, y + Math.floor(d / 350) % 2, ["r.rr", "rrRr", "rrrr", ".rr."], { r: "#E8445E", R: "#FFC4CE" });
  },
  terror(x, y, w, h, d, mo, t){ // casa em contraluz na frente da lua cheia
    const susto = mo && mo.tipo === "susto", dd = susto ? t - mo.t0 : 0; if (susto && dd < 180){ R(x, y, w, h, "#F6F4FF"); return; }
    ceu49(x, y, w, [["#2A2150", 3], ["#3B2C68", 3], ["#553C80", 3], ["#6E4C90", 3]]); for (let i = 0; i < w / 4; i++) P(x + hash(i, 1, 496) % w, y + hash(i, 2, 496) % 5, "#A79CD0");
    bola49(x + 8, y + 5, 4, "#F4E9C4"); P(x + 6, y + 4, "#D9CBA0"); R(x + 10, y + 3, 1, 2, "#D9CBA0"); const preto = "#140E22", aceso = mo && mo.tipo === "abraco" ? "#F0454E" : Math.floor(d / 600) % 5 ? "#FFC84E" : "#4A3E6A";
    filme49(x + 3, y + 2, FILME49.casa, { e: preto, y: aceso, d: "#000000" }); R(x, y + 10, w, 2, preto); for (let i = 0; i < w; i += 3) P(x + i, y + 9, preto);
    const ax = x + w - 5; R(ax, y + 4, 1, 6, preto); for (const [a, b] of [[-1, 5], [-2, 4], [-3, 4], [1, 4], [2, 3], [2, 2], [-1, 3], [-1, 2]]) P(ax + a, y + b, preto); // árvore seca
    const v = Math.floor(d / 90) % (w + 20); filme49(x + w - v, y + 1 + Math.round(Math.sin(d / 300)), FILME49.morcego[Math.floor(d / 160) % 2], { m: preto });
    for (let i = 0; i < w; i++) if ((i + Math.floor(d / 220)) % 7 < 4) P(x + i, y + 10, "#8E76B4"); // neblina
    if (d % 9000 < 130) R(x, y, w, h, "rgba(255,255,255,.5)");
    if (susto) filme49(x + (w >> 1) - 5, y + Math.max(1, 5 - Math.floor((dd - 180) / 60)), FILME49.fantasma);
  },
  animacao(x, y, w, h, d, mo){
    ceu49(x, y, w, [["#A5DCD6", 4], ["#C6EBDC", 4], ["#7CC07A", 4]]); bola49(x + w - 4, y + 2, 2, "#FFE08A");
    if (mo && mo.tipo === "viva") ["#E0555E", "#F2A65A", "#F6D868", "#7CC07A", "#6E9CC4"].forEach((c, k) => { for (let a = .1; a < 3.05; a += .05) P(Math.round(x + w / 2 - Math.cos(a) * (w / 2 - 1 - k)), Math.round(y + 9 - Math.sin(a) * (8 - k)), c); });
    for (let i = 0; i < w; i++){ const c1 = Math.round(1.6 * Math.sin(i / 3.2 + 1)), c2 = Math.round(1.2 * Math.sin(i / 2.4)); R(x + i, y + 7 - c1, 1, 5 + c1, "#93CF88"); R(x + i, y + 9 - c2, 1, 3 + c2, "#5FA866"); }
    filme49(x + 2, y + 7, FILME49.cogu); if (w > 26) filme49(x + w - 8, y + 8, FILME49.cogu, { r: "#6E9CC4" });
    const px = x + 1 + Math.floor(d / 85) % Math.max(1, w - 5), own = mo && mo.tipo === "own", py = y + (own ? 6 : 5 - Math.round(Math.abs(Math.sin(d / 240)) * 4)); filme49(own ? x + (w >> 1) - 3 : px, py, FILME49.pinto);
    if (own) mapa43(x + (w >> 1) - 2, y + 1 + Math.floor(d / 300) % 2, ["rr.rr", "rrrrr", ".rrr.", "..r.."], { r: "#E8445E" }); if (mo && mo.tipo === "rir") for (let i = 0; i < w / 4; i++) P(x + 1 + i * 4, y + (i * 3 + Math.floor(d / 130)) % 8, ["#E0555E", "#6E9CC4", "#9A86C4", "#F2A65A"][i % 4]);
  },
  aventura(x, y, w, h, d, mo){
    if (mo && mo.tipo === "uau"){ // o tesouro na praia
      ceu49(x, y, w, [["#79B8DA", 3], ["#A9D6E4", 3], ["#3F86B4", 2], ["#E9CB8E", 4]]); for (let i = 0; i < w; i++){ if ((i + Math.floor(d / 200)) % 5 < 2) P(x + i, y + 6, "#8CC4DE"); if (i % 4 < 2) P(x + i, y + 8, "#F6E2B4"); if (i % 5 === 1) P(x + i, y + 10, "#CDA968"); }
      filme49(x + w - 8, y + 1, ["..g.gg.", ".gggg.g", "g..tg..", "...t...", "...t...", "..t....", "..t...."]); const bx = x + (w >> 1) - 7; mapa43(bx, y + 3, [".hhhhhhh.", "hddddddDh", "hYyYyYyYh", "hhhhohhhh", "hHHHoHHDh", "hHHHHHHDh", "hhhhhhhhh"], { h: "#4A2E22", d: "#7A4E30", D: "#5E3A28", y: "#F2C23E", Y: "#FFF1B0", H: "#A06A3E", o: "#F2C23E" });
      for (let i = 0; i < 6; i++) if ((Math.floor(d / 170) + i) % 3 === 0) P(bx - 1 + hash(i, 3, 496) % 11, y + hash(i, 4, 496) % 5, i % 2 ? "#FFFFFF" : "#FFE08A"); return;
    }
    ceu49(x, y, w, [["#79B8DA", 3], ["#9ACDE0", 3], ["#C2E2E4", 1], ["#3F86B4", 5]]); R(x + 2, y + 1, 4, 1, "#F6F8F4"); if (w > 26) filme49(x + w - 8, y + 2, FILME49.ilha, { s: "#E9CB8E" });
    const by = y + Math.floor(d / 420) % 2, bx = x + Math.max(0, Math.round((w > 26 ? 6 : 3) + Math.sin(d / 1700) * 3)); filme49(bx, by + 1, FILME49.barco, { h: "#8A5A38", d: "#5E3A28", r: "#C2503A" });
    for (let i = 0; i < w; i++){ const k = (i + Math.floor(d / 160)) % 6; if (k < 3) P(x + i, y + 9, "#8CC4DE"); if (k === 1) P(x + i, y + 8, "#D3ECEC"); if ((i + Math.floor(d / 240)) % 7 < 3) P(x + i, y + 11, "#2F6C98"); }
    if (mo && mo.tipo === "susto"){ const q = x + w - 6 - Math.floor(d / 160) % 5; filme49(q, y + 6, FILME49.nad); R(q - 1, y + 10, 6, 1, "#D3ECEC"); }
    if (mo && mo.tipo === "viva") for (let i = 0; i < 8; i++){ const a = i / 8 * 6.28, r = 1 + Math.floor(d / 120) % 3; P(Math.round(x + w - 6 + Math.cos(a) * r), Math.round(y + 3 + Math.sin(a) * r), ["#F6C667", "#E8445E", "#FFFFFF"][i % 3]); }
  }
};
// onde fica a tela de cada TV (a partir do canto do móvel). Girada não mostra a tela de frente
function telaFilme49(m){ const b = baseT(m.t); return b === "tvG" ? [7, -9, 34, 12] : (typeof telaCozy === "function" && telaCozy("tv")) || [5, -7, 22, 10]; }
drawFilme = function(c, m, tm){
  const ct = m && CAT[m.t]; if (!ct || ct.virt) return;
  const [a, b, w, h] = telaFilme49(m), x = Math.round(m.x * T) + a, y = Math.round(m.y * T) + b, t = srvNow(), d = t - c.ini, mo = momentoAgora(c, t);
  clipRect(x, y, w, h, () => {
    if (d < 3000){ // contagem do rolo de filme
      R(x, y, w, h, "#E3D8C4"); const n = clamp(3 - Math.floor(Math.max(0, d) / 1000), 1, 3), cx = x + (w >> 1), cy = y + (h >> 1), an = (Math.max(0, d) / 1000 % 1) * Math.PI * 2;
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++){ const v = (Math.atan2(i - (w >> 1), -(j - (h >> 1))) + Math.PI * 2) % (Math.PI * 2); if (v < an) P(x + i, y + j, "#CDBFA8"); }
      R(x, cy, w, 1, "#B4A48C"); R(cx, y, 1, h, "#B4A48C"); for (let i = 0; i < 28; i++){ const q = i / 28 * 6.28; P(Math.round(cx + Math.cos(q) * 5), Math.round(cy + Math.sin(q) * 5), "#5E4E44"); } R(cx - 2, cy - 3, 5, 7, "#E3D8C4"); txt3(String(n), cx - 1, cy - 2, "#3A2A30"); return;
    }
    if (d > CN_DUR - 4000){ R(x, y, w, h, "#1A1424"); R(x + 2, y + 2, w - 4, 1, "#8A6A3A"); R(x + 2, y + h - 3, w - 4, 1, "#8A6A3A"); txt3("FIM", x + (w >> 1) - 5, y + (h >> 1) - 2, "#F6C667"); return; }
    (CENA49[c.genero] || CENA49.comedia)(x, y, w, h, d, mo, t, tm);
  });
  ctx.globalAlpha = .12; R(x, y, w, 1, "#FFFFFF"); ctx.globalAlpha = 1;
};

// =====================================================================
// 8. CASINHAS DOS AMIGOS (46x38) E QUADROS PINTADOS (10x8 por dentro)
// =====================================================================
casinhaSpr = function(cod, luz){
  const h = [...cod].reduce((a, ch) => (Math.imul(a, 31) + ch.charCodeAt(0)) | 0, 7) >>> 0, teto = ["#7E6CB4", "#B9604E", "#5E9A72", "#6E8FB4", "#C4788C", "#C2954A"][h % 6], parede = ["#EFE3CF", "#E3CDB6", "#D8E0E2", "#EDD6D4"][(h >>> 4) % 4], mat = ["tabua", "reboco", "tijolo"][(h >>> 6) % 3];
  return sprite(["casa49", h % 6, (h >>> 4) % 4, (h >>> 6) % 3, (h >>> 8) % 4, luz ? 1 : 0, estacao()].join(":"), 46, 38, (ox, oy) => {
    const g = GRAMAS[estacao()] || GRAMAS.primavera; R(ox, oy + 33, 46, 5, g.g); R(ox, oy + 33, 46, 1, g.gL); for (let i = 0; i < 14; i++){ const q = hash(i, h % 24, 497); P(ox + q % 46, oy + 34 + (q >>> 7) % 4, i % 3 ? g.gD : g.flores[i % g.flores.length]); }
    parede43(ox + 9, oy + 15, 28, 18, parede, mat === "tijolo" ? "tabua" : mat); chamine43(ox + 28, oy + 2, oy + 12); telhado43(ox + 6, ox + 40, oy + 4, oy + 15, teto, 8);
    const t = tons43(["#8A4E44", "#4E6E8A", "#6E5A3A", "#5E7A5A"][(h >>> 8) % 4]); R(ox + 19, oy + 21, 8, 12, t.o); R(ox + 20, oy + 22, 6, 11, t.m); R(ox + 20, oy + 22, 1, 11, t.l); R(ox + 25, oy + 22, 1, 11, t.d); R(ox + 21, oy + 23, 4, 3, luz ? "#FBDD8C" : "#6A94A6"); P(ox + 24, oy + 28, "#F0C868"); R(ox + 18, oy + 33, 10, 1, "#C9C1C4"); R(ox + 17, oy + 34, 12, 1, "#A79FA3");
    for (const wx of [11, 29]){ R(ox + wx - 1, oy + 20, 7, 8, "#4A3A44"); R(ox + wx, oy + 21, 5, 6, luz ? "#FBDD8C" : "#6A94A6"); if (!luz){ P(ox + wx + 3, oy + 22, "#C4DFE0"); P(ox + wx + 2, oy + 23, "#A9CDD2"); } R(ox + wx + 2, oy + 21, 1, 6, CREME43.l); R(ox + wx, oy + 23, 5, 1, CREME43.l); R(ox + wx - 2, oy + 28, 9, 1, CREME43.m); }
    const v = verdes43().ramp; for (const [a, b, r] of [[5, 29, 5], [40, 31, 3], [44, 32, 2]]) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++){ if (i * i + j * j > r * r + 1 || oy + b + j > oy + 34) continue; const q = -i * .5 - j * .8 + (hash(i + a, j, 498) % 5 - 2) * .4; P(ox + a + i, oy + b + j, v[clamp(Math.round(2.4 + q * 2.4 / r), 0, v.length - 1)]); }
    for (let i = 0; i < 5; i++){ const q = hash(i, h % 24, 499); P(ox + 2 + q % 7, oy + 26 + (q >>> 5) % 7, g.flores[i % g.flores.length]); }
    R(ox + 34, oy + 29, 1, 5, "#5E4030"); mapa43(ox + 32, oy + 26, ["rRRr", "rrrd", "rrrd"], { r: "#B9554E", R: "#E08A7A", d: "#7E3438" });
  });
};
// q = 1 rabisco, 2 bonito, 3 obra-prima (moldura dourada trabalhada)
const QUADRO49 = {
  paisagem: [["aaaaaaaaaa", "aayyaaaaaa", "aayyaaggaa", "aaaaaggggg", "ggggaggggg", "gggggggggg", "GgGggGGggG", "GGGGGGGGGG"], ["AAAAAAAyyA", "AwwAAAAyYy", "aaaaaPaayy", "aaPPaPPPaa", "gPPPPPPPPg", "GggggggggG", "GGgbbbgGGG", "GgbbbbbbgG"]],
  flor: [["cccccccccc", "ccrrccpcc", "crRrcpPpcc", "ccrrccpccc", "cccgcgcccc", "cccvvvvccc", "cccvVvvccc", "mmmvvvvmmm"], ["ccccyccccc", "crrcyYpppc", "rRRrgpPPpc", "crrgygpppc", "cccggggccc", "ccvVvvvdcc", "ccvVvvvdcc", "mmmvvvdmmm"]],
  gato: [["llllllllll", "lolllllloL", "loollllool", "looOooOool", "lookookool", "lLoonnooLl", "llooooooll", "llllllllll"], ["AAAAAAAwwA", "AaAAAAAwwA", "AAAoAoAAAa", "AAAoooAAAA", "AaAkokAAoA", "AAAooooAAo", "AAAoOooooA", "mmmmmmmmmm"]],
  mar: [["AAAAAAAAAA", "AAAwAAAAAA", "aaawwaaaaa", "aaawwwaaaa", "BBhhhhhBBB", "BbBBBbBBBB", "BBBbBBBBbB", "SSSSBBBBBB"], ["PPPPPPPPPP", "ppppYYpppp", "ppwpYYpppp", "ywwyyyyyyy", "BhhhBYBBBB", "BBbBBYBbBB", "bBBBYBBBBb", "SSSbbbBBBB"]],
  abstrato: [["cccccccccc", "crrrcccccc", "crrrccyycc", "crrrccyycc", "ccccccbbbc", "ckkkkcbbbc", "ccccccbbbc", "cccccccccc"], ["ccrrrccccB", "crrRrryccB", "crrrkyYycc", "ccrkcyyycc", "cckccckccc", "bbkcckGGcc", "bBkkkcGgGc", "bbccccGGcc"]],
  casal: [["lllxllxlll", "lhhxxxxHHl", "hhhhxxHHHH", "hsssllSSSH", "skskllkSkS", "lsssllSSSl", "aaaallrrrr", "aaaallrrrr"], ["PPPxPPxPPP", "PhhxXxxHHP", "hhhhxxHHHH", "hssspPSSSH", "skskppkSkS", "bssspPSSSB", "AaaaarrrrR", "aaaaarrrrr"]]
};
const PALQ49 = { a: "#A9D3E0", A: "#7FB4D2", g: "#7FB26A", G: "#5A8E52", y: "#F2CE6A", Y: "#FCE9A8", w: "#F6F4EC", P: "#8E86B8", b: "#6E9CC4", c: "#F1E4CE", r: "#D2566E", R: "#F1A6B4", p: "#EE9A78", v: "#5E84A8", V: "#9CC0D6", d: "#43607E", m: "#A9774C", l: "#D9CDE8", L: "#F2ECFA", o: "#E0903E", O: "#F6CE94", k: "#2A1F33", n: "#E87A8E", B: "#3F78A8", h: "#5E3A28", H: "#9A5A34", S: "#E9CB8E", s: "#E9B892" };
// o retrato do casal continua com o cabelo, a pele e a roupa de quem mora na casa
function casalPal49(){
  const cs = casalVisual(), [e, d] = [0, 1].map(i => { const v = cs[i] || { cabelo: i ? 3 : 0, pele: i ? 0 : 2, roupa: i ? 4 : 2 }; return { h: CABELOS[v.cabelo], s: PELES[v.pele], a: ROUPAS[v.roupa] }; });
  return { l: "#F3DDE6", P: "#F4C9C4", p: "#EBB3B4", x: "#E8445E", X: "#FFC4CE", k: "#2A1F33", h: e.h, s: e.s, a: e.a, A: sh(e.a, .25), b: mix(e.s, "#E86478", .4), H: d.h, S: d.s, r: d.a, R: sh(d.a, .25), B: mix(d.s, "#E86478", .4) };
}
drawQuadro12 = (d0 => function(tema, q, x, y){
  const l = QUADRO49[tema]; if (!l || q < 2) return d0(tema, q, x, y);
  const ouro = q === 3, t = ouro ? TOM49.ouro : MAD43, pal = tema === "gato" ? Object.assign({}, PALQ49, ouro ? { A: "#4E5A8E", a: "#6A78AC", w: "#FCE9A8" } : { ".": "#D9CDE8" }) : tema === "casal" ? casalPal49() : tema === "mar" && ouro ? Object.assign({}, PALQ49, { P: "#C9708A" }) : PALQ49;
  R(x + 1, y + 2, 14, 12, ouro ? "#8A6228" : t.o); R(x + 2, y + 3, 12, 10, t.m); R(x + 2, y + 3, 12, 1, t.ll); R(x + 2, y + 3, 1, 10, t.l); R(x + 13, y + 4, 1, 9, t.d); R(x + 2, y + 12, 12, 1, t.dd);
  if (ouro) for (const [a, b] of [[1, 2], [12, 2], [1, 11], [12, 11]]){ R(x + a, y + b, 3, 3, t.m); R(x + a, y + b, 3, 1, t.l); R(x + a, y + b, 1, 3, t.l); P(x + a + 1, y + b + 1, "#FFF1C4"); P(x + a + 2, y + b + 2, "#8A6228"); }
  clipRect(x + 3, y + 4, 10, 8, () => { mapa43(x + 3, y + 4, l[q - 2], pal); R(x + 3, y + 4, 10, 1, "rgba(58,34,78,.18)"); });
})(drawQuadro12);
