"use strict";
// Casinha · v59: praça, café, academia e mercado redesenhados, no acabamento da rua nova (43-rua) e com peças do pacote
//  - LUG_DRAW[lugar]: o fundo, guardado em canvas por lugarBg. Assentos, porta e áreas de toque são os do 27-bairro.
//  - objetos44(c, tm, t): o que fica na altura das pessoas (balcão, mesas, gôndolas, saco de pancada…), ordenado por z.
//  - JANELAS44: o vidro é furado no fundo e atrás dele passa a vista da rua, com o céu da hora (vistaRua44).
//  - textos44: o que está escrito nas lousas e cartazes, na camada de cima (alta resolução).

// ---- ajudas ----
function movel44(t, cor, x, by){ const s = furnSprite(t, 0, cor), c = CAT[t]; ctx.drawImage(s.c, x - 1, by - c.h * T - (TOP[t] || 0) - 1); } // móvel do pacote com a base em by
function piso44(i, x0, y0, x1, y1, a, b){ // piso do pacote (os mesmos da casa); enquanto a imagem não chega, xadrez liso
  clipRect(x0, y0, x1 - x0, y1 - y0, () => { for (let y = y0; y < y1; y += 16) for (let x = x0; x < x1; x += 16) if (PISOS_CZ.ok) ctx.drawImage(PISOS_CZ.img, i * 16, 0, 16, 16, x, y, 16, 16); else R(x, y, 16, 16, ((x + y) >> 4) % 2 ? a : b); });
}
function caixa44(x, y, w, h, t){ R(x - 1, y - 1, w + 2, h + 2, t.o); R(x, y, w, h, t.m); R(x, y, w, 1, t.ll); R(x, y + 1, 1, h - 1, t.l); R(x + w - 1, y + 1, 1, h - 1, t.d); R(x, y + h - 1, w, 1, t.d); }
function prateleira44(x, y, w){ const m = MAD43; R(x - 1, y - 1, w + 2, 5, m.o); R(x, y, w, 3, m.m); R(x, y, w, 1, m.ll); R(x, y + 2, w, 1, m.d); R(x + 1, y + 4, w, 2, SOMB43); for (const a of [x + 5, x + w - 8]){ R(a, y + 4, 3, 4, m.o); R(a + 1, y + 4, 1, 3, m.l); } }
function pote44(x, by, cor){ const t = tons43(cor); R(x - 1, by - 9, 8, 9, "#4A4456"); R(x, by - 6, 6, 5, t.m); R(x, by - 6, 6, 1, t.l); R(x, by - 8, 6, 2, "#C9DAD8"); R(x, by - 7, 1, 6, "#E8F2EE"); R(x + 5, by - 5, 1, 4, t.d); R(x - 1, by - 11, 8, 3, MAD43.o); R(x, by - 10, 6, 1, MAD43.l); }
function xicara44(x, by, cor){ const t = tons43(cor || "#EFE6D6"); R(x - 1, by - 5, 7, 5, t.o); R(x, by - 4, 5, 3, t.m); R(x, by - 4, 5, 1, t.ll); R(x + 4, by - 3, 1, 2, t.d); R(x + 6, by - 4, 1, 3, t.o); }
// xícara cheia, de cima, no pires (nas mesas; na prateleira vai a xicara44, de lado)
const CAFEZINHO44 = ["..ooooo...", ".oWWWWWo..", ".oWccCWooo", ".omWWWdo.o", ".SommdoSo.", ".sSoooSs..", "..sssss..."];
function cafezinho44(x, by, vira){ mapa43(x, by - 7, vira ? CAFEZINHO44.map(l => l.split("").reverse().join("")) : CAFEZINHO44, { o: "#5A4038", W: "#FFFDF4", m: "#EFE2CC", d: "#CDB99C", c: "#7A4A2C", C: "#A86E42", S: "#FFF6E4", s: "#D9C6A6" }); }
function pacote44(x, by, cor){ const t = tons43(cor); R(x - 1, by - 12, 9, 12, t.o); R(x, by - 11, 7, 10, t.m); R(x, by - 11, 7, 2, t.d); R(x, by - 9, 1, 8, t.l); R(x + 6, by - 9, 1, 8, t.d); R(x + 1, by - 7, 5, 4, "#F0E2C6"); R(x + 3, by - 6, 1, 2, "#7A4A34"); }
function garrafa44(x, by, cor){ const t = tons43(cor); R(x + 1, by - 14, 4, 4, t.o); R(x + 2, by - 13, 2, 3, t.l); R(x, by - 11, 6, 11, t.o); R(x + 1, by - 10, 4, 9, t.m); R(x + 1, by - 10, 1, 9, t.ll); R(x + 4, by - 9, 1, 8, t.d); R(x + 1, by - 6, 4, 3, "#F0E2C6"); }
function pendente44(x, y0, y, cor){ const t = tons43(cor); R(x, y0, 1, y - y0, "#3A3040"); mapa43(x - 6, y, ["....ooooo....", "...olmmmdo...", "..olmmmmddo..", ".olmmmmmmddo.", "olmmmmmmmmddo", "ooooooooooooo", "...YyWWyY....", "....YyyY....."], { o: t.o, l: t.ll, m: t.m, d: t.d, Y: "#E9B85A", y: "#F6D88A", W: "#FFF6D6" }); }
function sombraParede44(y){ R(0, y, 288, 2, SOMB43); R(0, y + 2, 288, 3, SOMB43L); }
function capacho44(cor){ const t = tons43(cor); R(130, 199, 28, 10, t.o); R(131, 200, 26, 8, t.m); R(131, 200, 26, 1, t.l); for (let i = 0; i < 26; i += 2){ P(131 + i, 199, t.l); } R(133, 202, 22, 4, t.d); for (let i = 0; i < 5; i++){ P(135 + i * 4, 203, t.ll); P(136 + i * 4, 204, t.ll); } }

// ---- janela com a rua lá fora ----
const JANELAS44 = { cafe: [[107, 7, 24, 29], [134, 7, 24, 29]], mercado: [], academia: [] };
let vistaC44 = null, vistaS44 = "";
function vistaRua44(c, clima, h){
  const js = JANELAS44[c]; if (!js || !js.length) return;
  const oy = oyCena(), sig = [c, lo.height, Math.round(h * 10), clima || "", estacao()].join("|");
  if (sig !== vistaS44 || !vistaC44){
    vistaS44 = sig; vistaC44 = vistaC44 || document.createElement("canvas"); vistaC44.width = W * T; vistaC44.height = lo.height;
    const g = vistaC44.getContext("2d"), v = verdes43(), k = darkness(h) * 2, x0 = Math.min(...js.map(j => j[0])), x1 = Math.max(...js.map(j => j[0] + j[2])), y0 = js[0][1], hh = js[0][3];
    withCtx(g, 1, () => { ctx.save(); ctx.translate(0, oy);
      degrade43(coresCeu43(h, clima), x0, x1 - x0, y0 - 14, y0 + hh); ctx.drawImage(cidadeLonge43(), 60, 8, x1 - x0, 46, x0, y0 + 2, x1 - x0, 46);
      R(x0, y0 + hh - 9, x1 - x0, 9, v.ramp[2]); for (let x = x0 - 6, i = 0; x < x1; i++, x += 13) ctx.drawImage(massa43("vis" + (i % 3) + estacao(), 18, 13, [[5, 8, 5, 0], [12, 7, 5.5, 1], [9, 10, 5, 0]], v.ramp, { folha: 1, s: i % 3, cont: v.cont }), x, y0 + hh - 15 + i % 2);
      ctx.globalCompositeOperation = "multiply"; const n = k < .5 ? mix("#FFFFFF", "#FFC69C", k * 2) : mix("#FFC69C", "#5A549E", (k - .5) * 2); R(x0, y0, x1 - x0, hh, n); ctx.globalCompositeOperation = "source-over";
      if (k > .7){ for (let i = 0; i < 9; i++){ const q = hash(i, 4, 480); P(x0 + q % (x1 - x0), y0 + 1 + (q >>> 8) % 10, "#E8E6FF"); } }
      ctx.restore(); });
  }
  ctx.drawImage(vistaC44, 0, 0);
}
function vidro44(x, y, w, h){ ctx.clearRect(x, y, w, h); for (const [d, a] of [[w * .75, .3], [w * .75 + 1, .18], [w * .3, .16]]) for (let k = 0; k < h; k++){ const xx = Math.round(x + d - k * .7); if (xx >= x && xx < x + w) P(xx, y + k, "rgba(255,255,245," + a + ")"); } }

// ---- fundo guardado: refeito quando chega a arte do pacote, muda a estação ou a altura da cena ----
lugarBg = function(id){
  const k = [id, lo.height, estacao(), COZY.ok ? 1 : 0, PISOS_CZ.ok ? 1 : 0].join("|"); let c = lugBg.get(k); if (c) return c;
  if (lugBg.size > 8) lugBg.clear();
  c = document.createElement("canvas"); c.width = W * T; c.height = lo.height; const g = c.getContext("2d"); g.imageSmoothingEnabled = false;
  withCtx(g, 1, () => { ctx.save(); ctx.translate(0, c.height - CH15); LUG_DRAW[id](); ctx.restore(); });
  if (id === "praca") c.topo = medirTopo43(c);
  lugBg.set(k, c); return c;
};

// =====================================================================
// CAFÉ GRÃO DOCE
// =====================================================================
const ESPRESSO44 = ["..oWWo.oWWo.oWWo.oWWo.....", "..owvo.owvo.owvo.owvo.....", ".oooooooooooooooooooooooo.", ".olLLLLLLLLLLLLLLLLLLLLdo.", ".oRHHHHHHHHHHHHHHHHHHrrDo.", ".oRrkkkrrrrrkkkrrrrryyrDo.", ".oRrkYkrrrrrkGkrrrrryyrDo.", ".oDDkkkDDDDDkkkDDDDDDDDDo.", ".oooooooooooooooooooooooo.", ".oskLkssskLkssssskLksssso.", ".osskssssskssssssskssssso.", ".oswwwssswwwssssswwwsssso.", ".oswvvssswvvssssswvvsssso.", ".olLlLlLlLlLlLlLlLlLlLldo.", ".odddddddddddddddddddddDo.", ".oooooooooooooooooooooooo."];
const CADEIRA44 = ["ooo.........", "olo.........", "omoooo......", "olo.........", "omoooo......", "olo.........", "omo.........", "olo.........", "omoooooooo..", "olrrrrrrrro.", "oRRRRRRRRdo.", "oooooooooo..", "olo.....olo.", "omo.....omo.", "omo.....omo.", "omo.....omo.", "omo.....omo.", "ooo.....ooo."];
function cadeira44(x, by, dir, cor){ const t = tons43(cor), m = MAD43, L = dir > 0 ? CADEIRA44 : CADEIRA44.map(l => l.split("").reverse().join("")); R(x - 6, by, 12, 1, SOMB43); mapa43(dir > 0 ? x - 7 : x - 5, by - 18, L, { o: m.o, l: m.l, m: m.m, R: t.m, r: t.l, d: t.d }); }
function mesa44(x, by, i){
  const m = MAD43; elipse43(x, by, 10, 2, SOMB43);
  R(x - 6, by - 3, 12, 4, m.o); R(x - 5, by - 2, 10, 2, m.m); R(x - 5, by - 2, 10, 1, m.l); R(x - 2, by - 10, 4, 9, m.o); R(x - 1, by - 10, 2, 8, m.m); R(x - 1, by - 10, 1, 8, m.l);
  elipse43(x, by - 11, 11, 5, m.o); elipse43(x, by - 12, 11, 5, m.o); elipse43(x, by - 11, 10, 4, m.d); elipse43(x, by - 13, 10, 4, m.m); elipse43(x - 1, by - 14, 8, 2, mix(m.m, m.l, .55)); R(x - 6, by - 16, 8, 1, m.ll);
  cafezinho44(x - 9, by - 11, 0); cafezinho44(x + 3, by - 10, 1); // xícaras no pires e vasinho
  R(x - 2, by - 19, 5, 6, "#3E5668"); R(x - 1, by - 18, 3, 4, "#8FB4C0"); P(x - 1, by - 18, "#D8ECEC"); const f = ["#E2606A", "#F0C868", "#F2A9BC"][i % 3]; R(x, by - 22, 1, 4, "#4F7F46"); P(x - 1, by - 21, "#6FA060"); P(x + 1, by - 20, "#6FA060"); R(x - 1, by - 24, 3, 2, f); P(x, by - 25, f); P(x, by - 24, "#FFF1C2"); P(x + 2, by - 22, f);
}
LUG_DRAW.cafe = function(){
  const oy = oyCena(), cr = tons43("#E9D0AE"), m = MAD43, vd = tons43("#66836F"), esc = tons43("#7A5038"), az = tons43("#E3DCCB");
  // parede listrada, vigas no teto e lambri verde
  R(0, -oy, 288, oy + 62, cr.m); for (let x = 0; x < 288; x += 12){ R(x, -oy, 6, oy + 42, mix(cr.m, cr.l, .4)); R(x + 8, -oy, 1, oy + 42, mix(cr.m, cr.d, .35)); }
  R(0, -oy, 288, 7, esc.o); R(0, -oy, 288, 5, esc.m); R(0, -oy + 4, 288, 1, esc.d); R(0, -oy, 288, 1, esc.l); for (let x = 12; x < 288; x += 44){ R(x, -oy, 9, 10, esc.o); R(x + 1, -oy, 7, 8, esc.m); R(x + 1, -oy, 1, 8, esc.l); R(x + 7, -oy, 1, 8, esc.d); } R(0, -oy + 7, 288, 2, SOMB43L);
  R(0, 41, 288, 21, vd.o); R(0, 42, 288, 19, vd.m); R(0, 42, 288, 1, vd.ll); R(0, 43, 288, 1, vd.l); for (let x = 2; x < 288; x += 13){ R(x, 46, 11, 10, vd.d); R(x + 1, 47, 10, 9, mix(vd.m, vd.l, .25)); R(x + 1, 47, 9, 8, vd.m); } R(0, 57, 288, 4, vd.d); R(0, 57, 288, 1, vd.l);
  piso44(1, 0, 62, 288, 208, "#C99B62", "#BE9058"); sombraParede44(62);
  // ladrilho perto do balcão, com soleira de madeira
  piso44(10, 160, 68, 288, 116, "#D6CBBB", "#C9BDAB"); R(157, 68, 3, 51, esc.m); R(157, 68, 1, 51, esc.l); R(157, 116, 131, 3, esc.m); R(157, 116, 131, 1, esc.l); R(157, 119, 131, 1, SOMB43);
  // lousa do cardápio (o texto vem de textos44)
  R(17, 3, 76, 37, m.o); R(18, 4, 74, 35, m.m); R(18, 4, 74, 1, m.ll); R(18, 4, 1, 35, m.l); R(20, 6, 70, 31, "#23302C"); R(21, 7, 68, 29, "#35473F"); for (let i = 0; i < 26; i++){ const q = hash(i, 2, 481); R(22 + q % 60, 8 + (q >>> 8) % 27, 3 + q % 5, 1, "#3D5148"); } R(24, 17, 62, 1, "#8FA596"); R(18, 38, 74, 1, m.d); R(30, 39, 14, 2, "#F0E8D8"); P(46, 40, "#E79AAE"); R(18, 41, 76, 1, SOMB43);
  mapa43(76, 21, ["..s..s...", "...s..s..", "..s..s...", "wwwwwww..", "wkkkkkw.w", "wwwwwwwww", "wwwwwww..", ".wwwww...", "wwwwwwwww"], { w: "#EDE6D6", k: "#B98A62", s: "#9DB3A4" });
  // janela com floreira e cortininha
  R(102, 2, 61, 40, CREME43.o); R(103, 3, 59, 38, CREME43.m); R(103, 3, 59, 1, CREME43.ll); R(103, 3, 1, 38, CREME43.l); R(161, 3, 1, 38, CREME43.d); for (const [x, y, w, h] of JANELAS44.cafe){ R(x - 1, y - 1, w + 2, h + 2, CREME43.dd); vidro44(x, y, w, h); R(x, y, w, 1, "rgba(40,28,60,.3)"); }
  for (const [x, , w] of JANELAS44.cafe){ for (let i = 0; i < w; i++) for (let j = 0; j < 9; j++){ const q = ((i >> 1) + (j >> 1)) % 2, a = (i >> 1) % 2 && (j >> 1) % 2; P(x + i, 7 + j, a ? "#B5505A" : q ? "#D08A88" : "#F1E2CC"); } R(x, 15, w, 1, "#A5505A"); for (let i = 1; i < w; i += 4) R(x + i, 16, 2, 1, "#D08A88"); R(x - 1, 6, w + 2, 1, m.l); }
  R(100, 38, 65, 5, CREME43.o); R(101, 39, 63, 3, CREME43.l); R(101, 41, 63, 1, CREME43.d); vasoFlor43(105, 39, "#E2606A"); vasoFlor43(147, 39, "#F0C868");
  // atrás do balcão: azulejo, prateleiras e o móvel da cafeteira
  R(168, 1, 116, 47, az.d); for (let y = 1, l = 0; y < 48; y += 5, l++) for (let x = 168 - (l % 2) * 5; x < 284; x += 10){ const a = Math.max(168, x), b = Math.min(284, x + 9); if (b > a){ R(a, y, b - a, 4, az.m); R(a, y, b - a, 1, az.ll); } } R(167, 0, 118, 1, m.o); R(167, 1, 1, 47, m.o); R(284, 1, 1, 47, m.o);
  prateleira44(172, 14, 56); prateleira44(172, 32, 56);
  pote44(175, 14, "#6B4430"); pote44(184, 14, "#A8764A"); pacote44(195, 14, "#A9594E"); pacote44(204, 14, "#5F7F8E"); garrafa44(214, 14, "#C98A3A"); garrafa44(221, 14, "#6E9A60");
  for (let i = 0; i < 4; i++) xicara44(175 + i * 8, 32, ["#EFE6D6", "#C9675E", "#EFE6D6", "#6E94A0"][i]); for (let i = 0; i < 2; i++) xicara44(179 + i * 8, 27, i ? "#E3B65A" : "#EFE6D6"); pacote44(208, 32, "#7A9A6A"); pacote44(217, 32, "#8A5A40");
  R(164, 47, 122, 22, m.o); R(165, 48, 120, 5, az.m); R(165, 48, 120, 1, az.ll); R(165, 52, 120, 1, az.d); R(165, 53, 120, 15, m.m); R(165, 53, 120, 2, SOMB43); for (let x = 167; x < 284; x += 17){ R(x, 56, 14, 10, m.d); R(x + 1, 57, 13, 9, mix(m.m, m.l, .3)); R(x + 1, 57, 12, 8, m.m); R(x + 6, 60, 3, 1, "#E9C46A"); }
  mapa43(244, 33, ESPRESSO44, { o: "#3A2A34", W: "#F3ECDD", l: "#EDE8EC", L: "#C9C4D0", d: "#8E879A", H: "#E8A08E", R: "#D98676", r: "#B5505A", D: "#8A3A4A", k: "#3A3444", Y: "#F6D88A", G: "#8FC79A", y: "#F0D7A0", w: "#F3ECDD", v: "#CDBBA0", s: "#6E6880" });
  R(233, 40, 9, 9, "#3A3444"); R(234, 41, 7, 7, "#6B6478"); R(234, 41, 7, 1, "#A79FB2"); R(235, 35, 5, 6, "#3A3444"); R(236, 36, 3, 4, "#8A5A40"); R(236, 36, 3, 1, "#C9DAD8"); // moedor
  for (const x of [186, 214, 242, 270]) pendente44(x, -oy + 8, oy > 40 ? -26 : -8, "#66836F");
  if (oy > 40){ for (const [x, w] of [[20, 70], [104, 56], [190, 80]]){ prateleira44(x, -40, w); for (let i = 0; i * 11 < w - 12; i++){ const q = hash(i, x, 482) % 4; if (q === 0) pote44(x + 4 + i * 11, -40, "#A8764A"); else if (q === 1) pacote44(x + 3 + i * 11, -40, "#A9594E"); else if (q === 2) garrafa44(x + 4 + i * 11, -40, "#6E9A60"); else vasoFlor43(x + 1 + i * 11, -40, "#F2A9BC"); } } }
  // estante de livros, plantas e sacas de café
  movel44("estante", 0, 4, 84); movel44("planta", 0, 36, 82); movel44("planta", 1, 141, 80);
  movel44("tapete", 2, 104, 179);
  for (const [x, y, w] of [[56, 136, 30], [56, 184, 30], [128, 162, 30]]) elipse43(x, y + 1, w - 6, 7, SOMB43L);
  for (const [x, y] of [[56, 136], [56, 184], [128, 162]]){ cadeira44(x - 14, y, 1, "#B5505A"); cadeira44(x + 14, y, -1, "#B5505A"); }
  capacho44("#A9594E");
};
function saca44(x, by, abre){ const t = tons43("#C2A272"); R(x + 1, by, 17, 2, SOMB43); mapa43(x, by - 17, ["......o..o......", ".....olooldo....", "......ommo......", "....oollddoo....", "..oollmmmmddoo..", ".ollmmmmmmmmddo.", ".olmmffffffmmdo.", "ollmffkkkffmmddo", "olmmfkkkfkfmmmdo", "olmmfkkfkkfmmmdo", "olmmfkfkkkfmmddo", "ollmffkkkffmmddo", "olmmmffffffmmddo", ".olmmmmmmmmmddo.", ".oldmmmmmmmdddo.", "..odddddddddoo..", "...ooooooooo...."], { o: t.o, l: t.l, m: t.m, d: t.d, k: "#7A4A34", f: "#F0E2C6" }); if (abre){ R(x + 3, by - 16, 10, 5, t.o); R(x + 4, by - 15, 8, 3, "#5A3426"); for (let i = 0; i < 5; i++) P(x + 4 + (i * 3) % 8, by - 15 + i % 3, "#8A5A40"); } }
function balcao44(){
  const vd = tons43("#66836F"), m = MAD43, pd = tons43("#E3D6BF"), x = 162, w = 124;
  R(x - 2, 100, w + 4, 2, SOMB43); R(x - 1, 81, w + 2, 19, vd.o); R(x, 82, w, 17, vd.m); for (let i = 0; i < 6; i++){ const a = x + 3 + i * 20; R(a, 85, 18, 10, vd.d); R(a + 1, 86, 17, 9, vd.l); R(a + 1, 86, 16, 8, mix(vd.m, vd.d, .25)); } R(x, 97, w, 2, m.d); R(x, 97, w, 1, m.m); R(x, 82, w, 2, SOMB43);
  R(x - 3, 73, w + 6, 9, pd.o); R(x - 2, 74, w + 4, 7, pd.m); R(x - 2, 74, w + 4, 1, pd.ll); R(x - 2, 79, w + 4, 2, pd.d); for (let i = 0; i < 12; i++){ const q = hash(i, 5, 483); R(x + q % 118, 75 + (q >>> 8) % 4, 3, 1, mix(pd.m, pd.d, .4)); }
  // vitrine de bolos
  { const a = 164, y = 55; R(a, y, 38, 22, "#4A4456"); R(a + 1, y + 1, 36, 20, "#B9CDCB"); R(a + 1, y + 1, 36, 2, "#F2EEE4"); for (const yy of [y + 10, y + 19]){ R(a + 1, yy, 36, 2, "#F0E6D6"); R(a + 1, yy + 1, 36, 1, "#A79A8E"); }
    const bolos = [["..rr....", ".wWwwww.", ".wwwwwv.", ".bbbbbd.", ".wwwwwv."], ["........", ".cCcccc.", ".cccccd.", ".pppppq.", ".cccccd."], ["..kk....", ".kKkkkk.", ".kkkkkj.", ".wwwwwv.", ".kkkkkj."], ["........", "..aAa...", ".aaaaab.", ".aaaaab.", ".dddddd."]], pal = { r: "#C4504A", w: "#F3E8D2", W: "#FFFFFF", v: "#CDBBA0", b: "#C99A5E", d: "#8A5E40", c: "#D9A45C", C: "#F6DCA0", p: "#E79AAE", q: "#B96A84", k: "#7A4A34", K: "#B07A56", j: "#5A3426", a: "#E3B65A", A: "#FBE9A8" };
    bolos.forEach((b, i) => { mapa43(a + 3 + i * 9, y + 5, b, pal); mapa43(a + 3 + ((i + 2) % 4) * 9, y + 14, b, pal); }); for (let k = 0; k < 18; k++){ P(a + 28 - (k >> 1), y + 2 + k, "rgba(255,255,255,.45)"); P(a + 32 - (k >> 1), y + 2 + k, "rgba(255,255,255,.25)"); } }
  // caixa registradora, pote de biscoito, gorjeta
  { const a = 234; R(a, 66, 17, 11, "#3A3444"); R(a + 1, 67, 15, 9, "#8C7296"); R(a + 1, 67, 15, 1, "#C4AFCB"); R(a + 1, 74, 15, 2, "#66526E"); for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) P(a + 3 + i * 2, 69 + j * 2, "#F0E2C6"); R(a + 3, 59, 11, 8, "#3A3444"); R(a + 4, 60, 9, 5, "#7FD1B2"); R(a + 4, 60, 9, 1, "#C6F0E0"); R(a + 5, 62, 5, 1, "#3E6E62"); R(a + 13, 69, 2, 3, "#E9C46A"); }
  pote44(258, 77, "#D9A45C"); xicara44(268, 77); xicara44(268, 72, "#C9675E"); vasoFlor43(276, 78, "#F2A9BC");
}

// =====================================================================
// MERCADO BOM PREÇO
// =====================================================================
const PROD44 = ["#C4504A", "#E3B65A", "#6FA060", "#5F86A8", "#D9864E", "#8C7296", "#4E8C86", "#B96A84", "#A8764A", "#E0D2B8"];
function produto44(x, by, q){ // lata, caixa, garrafa, pote ou saquinho; devolve a largura
  const c = tons43(PROD44[q % PROD44.length]), t = (q >>> 5) % 5, rot = "#F3EAD6";
  if (t === 0){ R(x, by - 5, 4, 5, c.m); R(x, by - 5, 4, 1, "#D8D2DA"); R(x, by - 1, 4, 1, "#9A93A6"); R(x, by - 4, 1, 3, c.ll); R(x + 3, by - 4, 1, 3, c.d); R(x + 1, by - 3, 2, 1, rot); return 4; }
  if (t === 1){ R(x, by - 7, 5, 7, c.m); R(x, by - 7, 5, 1, c.ll); R(x, by - 6, 1, 6, c.l); R(x + 4, by - 6, 1, 6, c.d); R(x + 1, by - 5, 3, 2, rot); return 5; }
  if (t === 2){ R(x + 1, by - 7, 1, 2, rot); R(x, by - 5, 3, 5, c.m); R(x, by - 5, 1, 5, c.ll); R(x + 2, by - 4, 1, 4, c.d); R(x, by - 3, 3, 1, rot); return 3; }
  if (t === 3){ R(x, by - 4, 4, 4, c.m); R(x, by - 5, 4, 1, c.dd); R(x, by - 4, 1, 4, c.ll); R(x + 3, by - 3, 1, 3, c.d); return 4; }
  R(x, by - 6, 5, 6, c.m); R(x + 1, by - 7, 3, 1, c.d); R(x, by - 5, 1, 4, c.l); R(x + 4, by - 5, 1, 5, c.d); R(x + 1, by - 4, 3, 2, rot); return 5;
}
function gondola44(by, h, s){ // prateleira do corredor: base em by
  const a = tons43("#8D97A8"), x = 22, w = 150, n = h > 20 ? 3 : 2, passo = (h - 1) / n;
  R(x, by, w + 3, 2, SOMB43); R(x - 1, by - h - 1, w + 2, h + 2, a.o); R(x, by - h, w, h, "#5C6274"); R(x, by - h, w, 1, a.ll);
  for (let l = 0; l < n; l++){ const yy = Math.round(by - 1 - (n - 1 - l) * passo) - 2; let px = x + 5; R(x + 3, yy - Math.round(passo) + 3, w - 6, 2, "#4A4F62");
    for (let i = 0; px < x + w - 8; i++){ const q = hash((i / 3) | 0, s * 10 + l, 484), lg = produto44(px, yy, q); px += lg + ((i + 1) % 3 ? 0 : 1); }
    R(x + 3, yy, w - 6, 2, "#EFE7D6"); R(x + 3, yy + 1, w - 6, 1, "#B9AF9E"); for (let i = 0; i < 9; i++){ const tx = x + 9 + i * 16 + (hash(i, s + l, 485) % 5); R(tx, yy, 5, 2, i % 3 ? "#F0D06A" : "#D9675A"); } }
  for (const [e, lado] of [[x, 0], [x + w - 4, 1]]){ R(e, by - h, 4, h, a.m); R(e, by - h, 1, h, a.l); R(e + 3, by - h, 1, h, a.d); R(lado ? e - 1 : e + 4, by - h + 1, 1, h - 1, a.o); } R(x, by - 1, w, 1, a.dd);
}
function banca44(x, by, frutas, cor){ // caixote inclinado de hortifruti
  const m = MAD43; R(x, by, 23, 2, SOMB43); R(x - 1, by - 17, 23, 18, m.o); R(x, by - 5, 21, 5, m.m); R(x, by - 5, 21, 1, m.ll); R(x, by - 3, 21, 1, m.d); R(x, by - 16, 21, 11, m.dd); clipRect(x, by - 18, 21, 13, () => frutas(x, by - 16)); R(x, by - 6, 21, 1, m.l);
  R(x + 14, by - 22, 1, 5, m.o); R(x + 10, by - 27, 9, 6, m.o); R(x + 11, by - 26, 7, 4, "#F6EFDC"); R(x + 12, by - 25, 3, 2, cor); R(x + 16, by - 25, 1, 2, "#6B4430");
}
function monte44(cor, folha){ const f = tons43(cor); return (x, y) => { for (let l = 0; l < 3; l++) for (let i = -1; i < 6; i++){ const a = x + i * 4 + (l % 2) * 2, b = y + 1 + l * 3; R(a, b, 4, 4, f.o); R(a, b, 3, 3, f.m); R(a, b, 2, 1, f.ll); P(a + 2, b + 2, f.d); if (folha && (i + l) % 2 === 0) P(a + 1, b - 1, "#4F7F46"); } }; }
function verdura44(x, y){ const v = tons43("#7FA652"); for (let l = 0; l < 2; l++) for (let i = 0; i < 4; i++){ const a = x + i * 6 - l * 2, b = y + l * 5; R(a, b, 6, 6, v.o); R(a, b + 1, 5, 4, v.m); R(a + 1, b, 3, 1, v.ll); P(a, b + 1, v.ll); P(a + 2, b + 2, v.ll); P(a + 4, b + 3, v.d); R(a + 1, b + 4, 3, 1, v.d); } }
function banana44(x, y){ for (let l = 0; l < 2; l++) for (let i = 0; i < 3; i++) mapa43(x + i * 7 + l * 2 - 1, y + l * 5, ["..kk...", ".oYYoo.", "oYyyYYo", "oyyoyyd", ".oo.ood"], { k: "#6B4A2A", o: "#8A6428", Y: "#F6DC86", y: "#E6BE54", d: "#C08F34" }); }
LUG_DRAW.mercado = function(){
  const oy = oyCena(), pr = tons43("#E4E0C8"), vd = tons43("#4B7F5C"), aco = tons43("#B9C0CB"), m = MAD43;
  R(0, -oy, 288, oy + 60, pr.m); for (let y = -oy; y < 60; y += 6) R(0, y, 288, 1, mix(pr.m, pr.d, .3)); for (let y = -oy + 1; y < 60; y += 6) R(0, y, 288, 1, mix(pr.m, pr.l, .5));
  R(0, -oy, 288, 6, vd.o); R(0, -oy, 288, 5, vd.m); R(0, -oy, 288, 1, vd.l); for (const x of [36, 108, 180, 252]){ R(x - 14, -oy + 5, 28, 4, "#5A5468"); R(x - 13, -oy + 6, 26, 2, "#FFF8E2"); R(x - 13, -oy + 9, 26, 1, "rgba(255,248,214,.4)"); } // luminárias
  R(0, 50, 288, 11, vd.o); R(0, 51, 288, 9, vd.m); R(0, 51, 288, 1, vd.ll); R(0, 58, 288, 2, vd.d); for (let x = 0; x < 288; x += 24) R(x, 52, 1, 6, vd.d);
  // chão de cerâmica clara com brilho
  for (let y = 61, l = 0; y < 208; y += 16, l++) for (let x = 0, c = 0; x < 288; x += 16, c++){ const q = hash(c, l, 486), b = tons43((c + l) % 2 ? "#E2D8C6" : "#D4C7B1"); R(x, y, 16, 16, b.m); R(x, y, 16, 1, b.l); R(x, y, 1, 16, b.l); R(x, y + 15, 16, 1, mix(b.m, b.d, .6)); R(x + 15, y, 1, 16, mix(b.m, b.d, .6)); if (q % 4 === 0){ R(x + 3, y + 3, 4, 1, b.ll); P(x + 3, y + 4, b.ll); } if (q % 7 === 0) R(x + 8, y + 10, 3, 1, mix(b.m, b.d, .4)); } sombraParede44(61);
  if (oy > 40){ // com o quintal a cena é mais alta: janelas em cima e bandeirinhas
    for (const x of [26, 114, 202]){ R(x - 1, -72, 62, 34, aco.o); R(x, -71, 60, 32, aco.m); R(x, -71, 60, 1, aco.ll); degrade43(["#CFE3EC", "#B9D3E0", "#A5C2D4"], x + 2, 56, -69, -41); R(x + 29, -69, 2, 28, aco.d); for (let k = 0; k < 28; k++) R(x + 22 - (k >> 1), -69 + k, 4, 1, "rgba(255,255,255,.35)"); }
    for (let x = 0; x < 288; x++){ const y = -26 + Math.round(Math.sin((x % 72) / 72 * Math.PI) * 7); P(x, y, "#5A5468"); if (x % 12 === 4) for (let j = 0; j < 7; j++){ const w = 8 - j - (j > 3 ? 1 : 0); if (w > 0) R(x - (w >> 1), y + 1 + j, w, 1, j === 0 ? "#FFF6DC" : ["#C4504A", "#E3B65A", "#4B7F5C", "#5F86A8"][Math.floor(x / 12) % 4]); } }
  }
  // placas dos corredores, penduradas por correntinha (o nome vem de textos44)
  for (const [x, c] of [[14, "#6FA060"], [68, "#C98A3A"], [122, "#5F86A8"]]){ for (const a of [x + 6, x + 41]) for (let y = -oy + 6; y < 4; y += 2) P(a, y, "#5A5468"); caixa44(x, 4, 48, 13, tons43(c)); R(x + 1, 18, 48, 1, SOMB43L); }
  mapa43(17, 6, ["....gg...", "...gGg...", "..oorroo.", ".orRrrrdo", ".orrrrrdo", ".orrrrddo", "..orrddo.", "...oooo.."], { g: "#CDE3A8", G: "#EAF5D0", o: "#5E2430", r: "#D9675A", R: "#F6B8A8", d: "#9A3A42" });
  mapa43(71, 7, [".ooooooo.", "oaAaAaado", "oAaaaaado", ".oaaaado.", ".oaaaado.", ".ooooooo."], { o: "#6B4224", a: "#EBC27A", A: "#FBE3AE", d: "#C48F4A" });
  mapa43(126, 6, ["..ooo..", "..obo..", ".owwwo.", "owwwwvo", "obbbbbo", "owwwwvo", "owwwwvo", "ooooooo"], { o: "#3E4A62", b: "#7FB6D8", w: "#FFFFFF", v: "#C9D3DE" });
  // padaria: cestos de pão na parede
  prateleira44(14, 44, 156);
  for (let i = 0; i < 6; i++){ const x = 17 + i * 26, c = tons43("#B98A56"), k = i % 3; // cesto
    if (k === 0) for (let j = 0; j < 5; j++){ R(x + 2 + j * 4, 26 - (j % 2) * 2, 4, 14, "#7A4E2A"); R(x + 3 + j * 4, 27 - (j % 2) * 2, 2, 12, "#E3B06A"); P(x + 3 + j * 4, 27 - (j % 2) * 2, "#F8DDA4"); for (let y = 29; y < 36; y += 3) P(x + 4 + j * 4, y - (j % 2) * 2, "#B97C40"); }
    else if (k === 1) for (const [a, b] of [[1, 33], [9, 32], [15, 33], [5, 29], [12, 28]]){ elipse43(x + a + 4, b + 2, 5, 3, "#7A4E2A"); elipse43(x + a + 4, b + 2, 4, 2, "#DDA45E"); R(x + a + 1, b + 1, 4, 1, "#F6D494"); }
    else for (const [a, b] of [[0, 31], [11, 31], [6, 27]]){ R(x + a, b, 11, 8, "#7A4E2A"); R(x + a + 1, b + 1, 9, 6, "#D09650"); R(x + a + 1, b + 1, 9, 2, "#F0C888"); R(x + a + 3, b + 3, 1, 3, "#A86E36"); R(x + a + 7, b + 3, 1, 3, "#A86E36"); }
    R(x - 1, 36, 25, 9, c.o); R(x, 37, 23, 7, c.m); for (let j = 0; j < 23; j += 2) for (let y = 0; y < 3; y++) R(x + j, 38 + y * 2, 1, 1, (j / 2 + y) % 2 ? c.l : c.d); R(x, 37, 23, 1, c.ll); }
  // geladeiras de porta de vidro
  { const x0 = 188, y0 = 2; R(x0 - 1, y0 - 1, 98, 62, aco.o); R(x0, y0, 96, 60, aco.m); R(x0, y0, 96, 1, aco.ll); R(x0, y0 + 1, 96, 7, "#5F86A8"); R(x0, y0 + 1, 96, 1, "#9FC4DC"); R(x0, y0 + 8, 96, 1, aco.dd);
    for (let d = 0; d < 3; d++){ const x = x0 + 2 + d * 31, y = y0 + 11; R(x, y, 30, 41, aco.o); R(x + 1, y + 1, 28, 39, "#DCEEF0"); R(x + 1, y + 1, 28, 2, "#FFFFFF");
      for (let l = 0; l < 4; l++){ const yy = y + 10 + l * 10; for (let i = 0, px = x + 2; px < x + 26; i++){ const q = hash(i, d * 4 + l, 487); if (d === 0){ R(px, yy - 7, 4, 7, "#8FA6B4"); R(px, yy - 7, 3, 7, "#FFFFFF"); R(px, yy - 4, 4, 2, ["#5F86A8", "#C4504A", "#6FA060"][l % 3]); R(px + 1, yy - 8, 2, 1, ["#5F86A8", "#C4504A", "#6FA060"][l % 3]); px += 5; } else px += produto44(px, yy, d === 1 ? (q % 3) + 64 : q) + 1; } R(x + 1, yy, 28, 1, "#8FA6B4"); }
      for (let k = 0; k < 38; k++){ const a = x + 20 - (k >> 1); P(a, y + 2 + k, "rgba(255,255,255,.5)"); P(a + 1, y + 2 + k, "rgba(255,255,255,.3)"); if (a + 6 < x + 29) P(a + 6, y + 2 + k, "rgba(255,255,255,.22)"); } R(x + (d === 2 ? 2 : 26), y + 16, 2, 10, aco.o); R(x + (d === 2 ? 2 : 26), y + 17, 1, 8, aco.ll); }
    R(x0, y0 + 53, 96, 7, aco.d); for (let i = 4; i < 92; i += 4) R(x0 + i, y0 + 55, 2, 3, aco.dd); }
  // hortifruti
  banca44(188, 96, monte44("#D9813A"), "#C4504A"); banca44(213, 96, monte44("#C4504A", 1), "#4B7F5C"); banca44(238, 96, verdura44, "#C4504A"); banca44(263, 96, banana44, "#4B7F5C");
  // cestinhas empilhadas, planta e capacho
  for (let i = 0; i < 4; i++){ const y = 198 - i * 3; R(196, y - 6, 17, 7, "#7A2E38"); R(197, y - 5, 15, 5, i % 2 ? "#C4504A" : "#B5444A"); R(197, y - 5, 15, 1, "#EDA090"); } R(198, 183, 13, 1, "#5A5468"); R(198, 183, 1, 4, "#5A5468"); R(210, 183, 1, 4, "#5A5468"); R(196, 199, 18, 1, SOMB43);
  capacho44("#4B7F5C");
};
function carrinho44(x, by, itens){ // carrinho de compras de lado, 16 px
  R(x, by, 15, 1, SOMB43); mapa43(x - 2, by - 14, ["..............oo", ".............olo", "ooooooooooooooo.", "olllllllllllllo.", ".ododododododo..", ".olololololol...", ".ododododododo..", "..ooooooooooo...", "...........o....", "..oooooooooo....", "..ollllllllo....", "...oo.....oo....", "..okko...okko...", "...oo.....oo...."], { o: "#4A4658", l: "#D3D8E0", d: "#8E97A8", k: "#2B2436" });
  for (let i = 0; i < Math.min(5, itens || 0); i++){ const q = hash(i, 3, 488); produto44(x + 1 + i * 2 + (i % 2), by - 11 + (i % 2), q); }
}
carrinhoSpr15 = function(x, by){ carrinho44(x, by, Object.values(carrinho15.itens).reduce((s, v) => s + v, 0)); };
function caixaMercado44(tm){ // caixa: balcão baixo (aparece o rosto de quem atende) com esteira, leitor e monitor
  const vd = tons43("#4B7F5C"), a = tons43("#8D97A8"), x = 208, w = 62, y = 151; R(x, 169, w + 2, 2, SOMB43);
  R(x - 1, y + 7, w + 2, 12, vd.o); R(x, y + 8, w, 10, vd.m); R(x, y + 8, w, 2, SOMB43); for (let i = 0; i < 4; i++){ R(x + 3 + i * 15, y + 10, 12, 6, vd.d); R(x + 4 + i * 15, y + 11, 11, 5, mix(vd.m, vd.l, .3)); R(x + 4 + i * 15, y + 11, 10, 4, vd.m); } R(x, y + 17, w, 1, vd.dd);
  R(x - 2, y - 1, w + 4, 9, a.o); R(x - 1, y, w + 2, 7, a.m); R(x - 1, y, w + 2, 1, a.ll); R(x - 1, y + 6, w + 2, 1, a.d);
  R(x + 1, y + 1, 28, 4, "#2B2836"); const f = Math.floor(tm / 160) % 6; for (let i = -1; i < 6; i++){ const q = x + 1 + i * 6 + f; if (q >= x + 1 && q < x + 28) R(q, y + 1, 1, 4, "#4A4658"); } R(x + 1, y + 1, 28, 1, "#5A5468");
  R(x + 44, y + 1, 9, 4, "#3A3444"); R(x + 45, y + 2, 7, 2, "#C4504A"); R(x + 46, y + 2, 3, 1, "#F6B8A8"); // leitor
  R(x + 19, y - 13, 12, 10, "#3A3444"); R(x + 20, y - 12, 10, 7, "#7FD1B2"); R(x + 20, y - 12, 10, 1, "#C6F0E0"); R(x + 21, y - 10, 6, 1, "#3E6E62"); R(x + 21, y - 8, 4, 1, "#3E6E62"); R(x + 24, y - 3, 2, 3, "#3A3444"); R(x + 22, y, 6, 1, "#3A3444");
  R(x + 58, y - 10, 1, 10, "#5A5468"); R(x + 54, y - 17, 9, 8, vd.o); R(x + 55, y - 16, 7, 6, "#F6EFDC"); R(x + 58, y - 15, 1, 4, "#4B7F5C"); P(x + 57, y - 14, "#4B7F5C"); // plaquinha 1
}

// =====================================================================
// ACADEMIA MOVIMENTO
// =====================================================================
const TREINO44 = ["....ooooo..", "...oYyyyyo.", "...oykkkyo.", "...oyyyyyo.", "....ooooo..", "oooooolo...", "olllllmo...", "oooooomo...", ".....olo...", ".....omo...", ".....olo...", ".....omo...", "......olo..", "......omo..", "......olo..", "......omo..", "......olo..", "......omo.."];
function esteira44(x, by, tm){ // lona vista de cima, trilhos claros, motor vermelho e painel; com tm a lona anda
  const a = tons43("#9BA5BC"), c = tons43("#D2645A"), y = by - 15; R(x - 19, by + 1, 41, 2, SOMB43);
  R(x - 20, y, 41, 16, a.o); R(x - 19, y + 1, 39, 3, a.l); R(x - 19, y + 1, 39, 1, a.ll); R(x - 19, y + 11, 39, 3, a.m); R(x - 19, y + 11, 39, 1, a.l); R(x - 19, y + 14, 39, 1, a.dd);
  R(x - 19, y + 4, 29, 7, "#23263A"); R(x - 19, y + 4, 29, 1, "#181A2A"); const f = tm == null ? 0 : Math.floor(tm / 45) % 5; for (let i = 0; i < 7; i++){ const q = x + 9 - ((i * 5 + f) % 34); if (q >= x - 19) R(q, y + 5, 1, 6, "#3A3F58"); }
  R(x + 10, y + 1, 10, 13, c.o); R(x + 11, y + 2, 9, 11, c.m); R(x + 11, y + 2, 9, 2, c.ll); R(x + 11, y + 11, 9, 2, c.d); R(x + 13, y + 6, 5, 1, c.d); R(x + 13, y + 8, 5, 1, c.d);
  mapa43(x + 8, by - 31, TREINO44, { o: "#23263A", Y: "#C6F0E0", y: "#7FD1B2", k: "#2F6E60", l: "#C9CEDB", m: "#8E97B4" });
}
function halter44(x, by, cor, g){ const t = tons43(cor); if (g){ R(x, by - 7, 3, 7, t.o); R(x + 1, by - 6, 1, 5, t.l); R(x + 9, by - 7, 3, 7, t.o); R(x + 10, by - 6, 1, 5, t.m); R(x + 3, by - 5, 6, 3, "#3A3444"); R(x + 3, by - 4, 6, 1, "#C9CEDB"); } else { R(x, by - 5, 3, 5, t.o); R(x + 1, by - 4, 1, 3, t.l); R(x + 6, by - 5, 3, 5, t.o); R(x + 7, by - 4, 1, 3, t.m); R(x + 3, by - 3, 3, 1, "#C9CEDB"); } }
function anilha44(x, y, r, cor){ const t = tons43(cor); disco(x, y, r + 1, t.o); disco(x, y, r, t.m); R(x - r + 1, y - r + 1, r, 1, t.ll); disco(x, y, 1, "#C9CEDB"); }
function bola44(x, by, r, cor){ const t = tons43(cor); R(x - r + 1, by, r * 2, 1, SOMB43); disco(x, by - r - 1, r + 1, t.o); disco(x, by - r - 1, r, t.m); disco(x - 1, by - r - 2, Math.max(1, r - 2), mix(t.m, t.l, .6)); R(x - 3, by - r * 2, 2, 1, t.ll); }
function tapete44(x, y, cor){ const t = tons43(cor); R(x, y + 12, 36, 2, SOMB43); R(x - 1, y - 1, 36, 14, t.o); R(x, y, 34, 12, t.m); R(x, y, 34, 1, t.ll); R(x, y + 11, 34, 1, t.d); for (let i = 3; i < 32; i += 3) P(x + i, y + 3 + (i % 2) * 5, mix(t.m, t.d, .5)); R(x + 2, y + 2, 30, 1, mix(t.m, t.l, .5)); elipse43(x, y + 6, 3, 7, t.o); elipse43(x, y + 6, 2, 6, t.d); R(x - 1, y + 1, 1, 10, t.l); P(x, y + 6, t.o); }
LUG_DRAW.academia = function(){
  const oy = oyCena(), pr = tons43("#A6B0C4"), aco = tons43("#7E89A4"), cor = tons43("#D2645A"), esc = tons43("#4F5D7C");
  R(0, -oy, 288, oy + 60, pr.m); parede43(0, -oy, 288, oy + 60, "#A3ADC2", "tijolo");
  R(0, -oy, 288, 6, esc.o); R(0, -oy, 288, 5, esc.m); R(0, -oy, 288, 1, esc.l); for (const x of [40, 144, 248]){ R(x - 18, -oy + 5, 36, 4, "#3A3F54"); R(x - 17, -oy + 6, 34, 2, "#FFFBEA"); R(x - 17, -oy + 9, 34, 1, "rgba(255,248,214,.35)"); }
  R(0, 46, 288, 14, esc.o); R(0, 47, 288, 12, esc.m); R(0, 47, 288, 3, cor.m); R(0, 47, 288, 1, cor.ll); R(0, 50, 288, 1, esc.dd); R(0, 57, 288, 2, esc.d);
  // espelhão com o reflexo da sala
  R(11, 3, 182, 42, aco.o); R(12, 4, 180, 40, aco.m); R(12, 4, 180, 1, aco.ll); R(12, 43, 180, 1, aco.d); clipRect(14, 6, 176, 36, () => {
    degrade43(["#BFD6E0", "#B2CBD9", "#A5BFD1", "#9AB3C8"], 14, 176, 6, 32); R(14, 30, 176, 2, "#7E93AE"); R(14, 32, 176, 10, "#667591"); for (let i = 0; i < 40; i++){ const q = hash(i, 3, 489); P(14 + q % 176, 33 + (q >>> 9) % 9, "#7383A0"); }
    ctx.globalAlpha = .42; for (const x of [40, 84]){ mapa43(x - 6, 14, ESTEIRA43, { o: "#33405C", b: "#7FD1B2", B: "#C6F0E0", l: "#7E93AE", c: "#4F5D7C" }); } R(136, 18, 2, 18, "#33405C"); R(168, 18, 2, 18, "#33405C"); R(130, 20, 46, 1, "#33405C"); disco(131, 20, 4, "#8A5A64"); disco(174, 20, 4, "#8A5A64"); ctx.globalAlpha = 1;
    for (const [d, l, a] of [[40, 7, .3], [52, 3, .22], [104, 10, .24], [160, 4, .3], [170, 8, .2]]) for (let k = 0; k < 36; k++) R(14 + d - Math.round(k * .7), 6 + k, l, 1, "rgba(244,252,255," + a + ")"); });
  for (const x of [72, 132]) R(x, 5, 1, 38, "rgba(60,74,104,.45)"); R(12, 45, 181, 1, SOMB43);
  // cartaz, relógio e prateleira de toalhas
  { const m = tons43("#E3B65A"); R(203, 3, 40, 40, "#3A3444"); R(204, 4, 38, 38, m.m); R(204, 4, 38, 1, m.ll); for (let i = 0; i < 12; i++){ const a = i / 12 * Math.PI * 2; for (let r = 11; r < 26; r++){ const xx = Math.round(223 + Math.cos(a) * r), yy = Math.round(20 + Math.sin(a) * r); if (xx > 204 && xx < 241 && yy > 5 && yy < 33) P(xx, yy, m.l); } }
    mapa43(213, 9, ["........oooo........", ".......osSsso.......", "......osssssoo......", ".....osSssossso.....", ".....ossssoossso....", "......osssooossso...", ".......oooo.ossso...", "............osSso...", "..oooooooo..ossso...", ".osSSSsssdooossso...", "osSsssssssssssssdo..", "ossssssssssssssddo..", "osssssssssssssddo...", ".oddsssssssdddoo....", "..ooooooooooooo.....", "...................."], { o: "#5A2E34", s: "#C98A62", S: "#EBC19E", d: "#A4684A" }); R(205, 33, 36, 8, "#D2645A"); R(205, 33, 36, 1, "#EDA090"); R(203, 43, 41, 1, SOMB43); } // braço forte ("MOVA-SE" vem de textos44)
  disco(262, 14, 9, "#3A3444"); disco(262, 14, 8, "#D8DCE6"); disco(262, 14, 7, "#FFFDF6"); for (const [a, b] of [[262, 8], [262, 20], [256, 14], [268, 14]]) P(a, b, "#3A3444");
  prateleira44(250, 34, 30); for (let i = 0; i < 3; i++){ const c = tons43(["#F3EAD6", "#7FB6C8", "#F3EAD6"][i]); R(251 + i * 10, 28, 9, 6, c.o); R(252 + i * 10, 29, 7, 4, c.m); R(252 + i * 10, 29, 7, 1, c.ll); R(252 + i * 10, 31, 7, 1, c.d); }
  if (oy > 40) for (const x of [30, 110, 190]){ R(x - 1, -66, 66, 34, aco.o); R(x, -65, 64, 32, aco.m); degrade43(["#CFE3EC", "#B9D3E0", "#A5C2D4"], x + 2, 60, -63, -35); R(x + 31, -63, 2, 28, aco.d); for (let k = 0; k < 28; k++) R(x + 24 - (k >> 1), -63 + k, 4, 1, "rgba(255,255,255,.35)"); }
  // piso emborrachado em placas e o tablado de madeira do alongamento
  for (let y = 60, l = 0; y < 208; y += 24, l++) for (let x = 0, c = 0; x < 288; x += 24, c++){ const b = (c + l) % 2 ? "#4C5268" : "#474D62"; R(x, y, 24, 24, b); R(x, y, 24, 1, "#5A6078"); R(x, y, 1, 24, "#545A72"); R(x + 23, y, 1, 24, "#3C4156"); R(x, y + 23, 24, 1, "#3C4156"); for (let i = 0; i < 9; i++){ const q = hash(x + i, y, 490); P(x + 2 + q % 20, y + 2 + (q >>> 8) % 20, i % 4 === 0 ? "#7FA0A8" : i % 4 === 1 ? "#B07A74" : "#5E647C"); } }
  sombraParede44(60); R(20, 119, 94, 1, "#D9A84E"); R(20, 78, 94, 1, "#D9A84E"); R(20, 78, 1, 41, "#D9A84E"); R(113, 78, 1, 42, "#D9A84E"); // faixa amarela em volta das esteiras
  R(159, 148, 114, 40, "#4A3430"); clipRect(160, 149, 112, 38, () => { for (let l = 0; l < 8; l++) for (let c = -1; c < 5; c++){ const x = 160 + c * 32 + (l % 2) * 16, y = 149 + l * 5, q = hash(c, l, 491) % 5, b = tons43(["#C99A62", "#BF9058", "#D0A36C", "#C4955E", "#CB9E66"][q]); R(x, y, 31, 4, b.m); R(x, y, 31, 1, b.l); R(x + 6 + q * 3, y + 2, 6, 1, b.d); R(x, y + 4, 32, 1, "#8A5E40"); R(x + 31, y, 1, 4, "#8A5E40"); } }); R(159, 188, 115, 2, SOMB43);
  // estante de halteres, bebedouro, armários com banco, bolas
  R(118, 62, 74, 2, SOMB43); R(117, 58, 72, 27, "#23263A"); for (const y of [68, 80]){ R(118, y, 70, 4, aco.m); R(118, y, 70, 1, aco.ll); R(118, y + 3, 70, 1, aco.d); } R(118, 59, 2, 26, aco.l); R(186, 59, 2, 26, aco.d); for (let i = 0; i < 6; i++) halter44(121 + i * 11, 68, ["#D2645A", "#E3B65A", "#7FA0A8"][i >> 1]); for (let i = 0; i < 5; i++) halter44(121 + i * 13, 80, ["#8C7296", "#4F5D7C", "#D2645A", "#E3B65A", "#7FA0A8"][i], 1); R(117, 85, 73, 2, SOMB43);
  esteira44(44, 114); esteira44(88, 114);
  // banco de supino com suporte
  { const a = aco; R(134, 118, 42, 2, SOMB43); for (const x of [134, 172]){ R(x, 92, 5, 26, a.o); R(x + 1, 93, 3, 24, a.m); R(x + 1, 93, 1, 24, a.ll); R(x - 2, 116, 9, 3, a.o); R(x - 1, 116, 7, 1, a.l); R(x + (x < 150 ? 3 : -2), 97, 4, 2, a.o); } R(140, 107, 31, 8, cor.o); R(141, 108, 29, 5, cor.m); R(141, 108, 29, 1, cor.ll); R(141, 112, 29, 1, cor.d); R(144, 115, 3, 5, a.o); R(164, 115, 3, 5, a.o); R(145, 115, 1, 4, a.l); R(165, 115, 1, 4, a.l); }
  { const x = 256, y = 74; R(x - 1, y + 34, 19, 2, SOMB43); R(x - 1, y + 11, 18, 23, "#3E4A62"); R(x, y + 12, 16, 21, "#E4E8EC"); R(x, y + 12, 16, 1, "#FFFFFF"); R(x + 15, y + 13, 1, 20, "#B4BCCA"); R(x + 2, y + 15, 12, 7, "#3E4A62"); R(x + 4, y + 16, 2, 2, "#D2645A"); R(x + 10, y + 16, 2, 2, "#5F86A8"); R(x + 3, y + 21, 10, 1, "#9AA6B8"); R(x + 1, y - 1, 14, 12, "#3E6E8C"); R(x + 2, y, 12, 10, "#8CC4DC"); R(x + 2, y, 3, 10, "#D4EEF4"); R(x + 2, y + 5, 12, 1, "#6FAAC8"); R(x + 4, y - 3, 8, 3, "#3E6E8C"); R(x + 5, y - 2, 6, 1, "#C4E4EE"); }
  for (let i = 0; i < 4; i++){ const x = 12 + i * 13, c = tons43(["#5F86A8", "#E3B65A", "#8C7296", "#6E9A86"][i]); R(x - 1, 138, 14, 41, c.o); R(x, 139, 12, 38, c.m); R(x, 139, 12, 1, c.ll); R(x, 139, 1, 38, c.l); R(x + 11, 140, 1, 37, c.d); for (let j = 0; j < 3; j++) R(x + 3, 143 + j * 2, 6, 1, c.dd); R(x + 8, 156, 2, 4, c.o); P(x + 8, 156, "#F0E2C6"); R(x + 2, 170, 8, 1, c.dd); } R(12, 179, 54, 2, SOMB43);
  R(16, 186, 44, 5, MAD43.o); R(17, 187, 42, 2, MAD43.l); R(17, 189, 42, 1, MAD43.d); for (const x of [20, 53]){ R(x, 191, 3, 5, MAD43.o); R(x + 1, 191, 1, 4, MAD43.m); } R(17, 196, 42, 1, SOMB43); R(40, 180, 12, 7, "#33405C"); R(41, 181, 10, 5, "#5F86A8"); R(41, 181, 10, 1, "#9FC4DC"); R(43, 178, 6, 3, "#33405C"); // banco com mochila
  tapete44(170, 160, "#6FA99A"); tapete44(218, 160, "#C98A9C"); bola44(262, 200, 7, "#8C7296"); bola44(244, 203, 5, "#D2645A"); movel44("planta", 1, 264, 60 + 86);
  for (const [x, c] of [[82, "#D2645A"], [93, "#E3B65A"], [104, "#5F86A8"]]){ const t = tons43(c); R(x + 1, 205, 8, 1, SOMB43); mapa43(x, 195, ["..oooo..", ".olmmdo.", ".oo..oo.", ".oo..oo.", ".olmmdo.", "ollmmmdo", "olmmmmdo", "ommmmddo", ".ommddo.", "..oooo.."], { o: t.o, l: t.ll, m: t.m, d: t.d }); } // kettlebells
  capacho44("#D2645A");
};
function saco44(tm){ // saco de pancada: balança quando alguém está batendo
  const bate = [...Object.values(npcVis).filter(o => o && o.st && o.st.pose === "soco"), ...(me && me.acao && me.acao.id === "b-saco" && EU15.cena === "academia" ? [1] : [])].length || Object.entries(jogadores).some(([id, j]) => id !== pid && j && j.online && cenaDe(j) === "academia" && j.acao && j.acao.id === "b-saco");
  const s = bate ? Math.round(Math.abs(Math.sin(tm / 220)) * 3) : 0, x = 214 + s, c = tons43("#B5444A");
  R(209 + s, 122, 15, 2, SOMB43); for (let y = 62; y < 82; y++) P(219 + Math.round(s * (y - 62) / 24), y, y % 2 ? "#C9CEDB" : "#5A5F74"); R(x + 1, 81, 9, 3, "#3A3444"); R(x + 2, 82, 7, 1, "#C9CEDB");
  R(x, 84, 11, 31, c.o); R(x - 1, 86, 13, 27, c.o); R(x, 85, 11, 29, c.m); R(x + 1, 85, 2, 29, c.l); P(x + 1, 87, c.ll); R(x + 9, 86, 2, 28, c.d); R(x, 92, 11, 3, "#F3EAD6"); R(x + 9, 92, 2, 3, "#CDBBA0"); R(x, 108, 11, 1, c.dd); R(x + 1, 114, 9, 1, c.dd);
}

// =====================================================================
// PRAÇA DAS FLORES
// =====================================================================
function calcamento44(teste, cor){ // pedras de verdade em qualquer formato: teste(x, y) devolve [fiada, posição] ou null
  const t = tons43(cor || "#D0BFA2"); for (let y = 66; y < 208; y++) for (let x = 0; x < 288; x++){ const r = teste(x, y); if (!r) continue; const [l, u, bx, by] = r, q = hash(l, u, 492) % 7, b = q < 2 ? mix(t.m, t.d, .28) : q > 5 ? mix(t.m, t.l, .5) : t.m; P(x, y, bx || by ? mix(t.d, "#7A6878", .25) : r[4] ? mix(b, "#FFF6DC", .4) : b); }
}
function lampiaoPraca44(x, by){ const t = FERRO43; R(x - 5, by, 12, 2, SOMB43); mapa43(x - 5, by - 46, ["....ooo....", "...olmdo...", "..ooooooo..", "..oYyyyYo..", ".oYyWWyyYo.", ".oyWWyyyYo.", ".oyWyyyyYo.", ".oYyyyyYYo.", "..oYyyyYo..", "..ooooooo..", "...omldo...", "....olo....", "....omo....", "...ooloo...", "..olmmddo..", "...ooloo..."], { o: t.o, l: t.ll, m: t.m, d: t.d, Y: "#E9BE6E", y: "#F8DF9C", W: "#FFFBE8" }); R(x - 1, by - 31, 3, 28, t.o); R(x, by - 31, 1, 28, t.l); R(x - 3, by - 5, 7, 5, t.o); R(x - 2, by - 4, 5, 3, t.m); R(x - 2, by - 4, 5, 1, t.ll); R(x - 2, by - 18, 5, 1, t.o); }
function bancoPraca44(cx){ const m = MAD43, f = FERRO43, x = cx - 17; R(x + 1, 120, 34, 2, SOMB43); for (let i = 0; i < 3; i++){ R(x + 1, 98 + i * 4, 32, 4, m.o); R(x + 2, 99 + i * 4, 30, 2, i ? m.m : m.l); R(x + 2, 99 + i * 4, 30, 1, m.ll); } R(x + 1, 110, 32, 6, m.o); R(x + 2, 111, 30, 2, m.ll); R(x + 2, 113, 30, 1, m.l); R(x + 2, 114, 30, 1, m.d);
  for (const a of [x, x + 30]){ R(a, 97, 4, 14, f.o); R(a + 1, 98, 1, 12, f.l); R(a, 115, 4, 6, f.o); R(a + 1, 115, 1, 5, f.l); R(a - 1, 107, 6, 3, f.o); R(a, 108, 4, 1, f.l); } }
function canteiro44(x, by, w, i){ const g = GRAMAS[estacao()] || GRAMAS.primavera; rodape43(x, by, w); moita43(x, by - 4, w, 11, i); for (let k = 0; k < w / 4; k++){ const q = hash(x + k, i, 493), fx = x + 2 + q % (w - 5), fy = by - 13 + (q >>> 7) % 7, c = g.flores[(q >>> 4) % g.flores.length]; R(fx, fy, 2, 2, c); P(fx, fy, mix(c, "#FFFFFF", .5)); P(fx + 1, fy + 1, mix(c, "#6A3050", .3)); } }
LUG_DRAW.praca = function(){
  const est = estacao(), g = GRAMAS[est] || GRAMAS.primavera, v = verdes43(), p = PEDRA43;
  // mata ao fundo: esconde o pé da cidade
  const longe = v.ramp.map(c => mix(c, "#8FB7B0", .34)), perto = v.ramp.map(c => mix(c, "#8FB7A0", .14));
  for (let x = -8, i = 0; x < 288; i++){ const q = hash(i, 5, 494), w = 24 + q % 10; ctx.drawImage(massa43("pf" + w + est, w, 26, [[w * .3, 14, 9, 0], [w * .7, 12, 9.5, 1], [w * .5, 20, 10, 0]], longe, { folha: 1, s: w, cont: mix(v.cont, "#7FA3A0", .45) }), x, 42 + q % 5); x += w - 8; }
  R(0, 62, 288, 146, g.g);
  for (let x = -6, i = 0; x < 288; i++){ const q = hash(i, 6, 494), w = 20 + q % 9; ctx.drawImage(massa43("pp" + w + est, w, 18, [[w * .28, 11, 7.5, 0], [w * .7, 10, 8, 1], [w * .5, 14, 7.5, 0]], perto, { folha: 1, s: w + 2, cont: mix(v.cont, "#6F9A8C", .18) }), x, 53 + q % 4); x += w - 6; }
  R(0, 70, 288, 2, SOMB43); R(0, 72, 288, 2, SOMB43L);
  // gramado: faixas de corte, tufos e florzinhas
  for (let y = 74; y < 208; y++) for (let x = 0; x < 288; x++){ const u = Math.floor((x + y * .8) / 22) % 2; if (u && (x + y) % 2 === 0) P(x, y, mix(g.g, g.gL, .28)); }
  for (let i = 0; i < 520; i++){ const q = hash(i, 9, 495), x = q % 288, y = 75 + (q >>> 9) % 132; if (i % 4 === 0){ R(x, y, 3, 1, g.gD); P(x, y - 1, g.gD); P(x + 2, y - 1, g.gD); } else if (i % 4 === 1){ P(x, y, g.gL); P(x + 1, y - 1, g.gL); } else P(x, y, i % 2 ? g.gD : g.gL); if (i % 13 === 0){ const c = g.flores[(q >>> 5) % g.flores.length]; P(x, y - 1, c); P(x - 1, y, c); P(x + 1, y, c); P(x, y + 1, c); P(x, y, "#F6D88A"); } }
  // caminhos e o largo do chafariz
  const cx = 144, cy = 106, ondul = (a, s) => Math.round(Math.sin(a / 9 + s) + Math.sin(a / 4.3 + s * 2) * .6);
  calcamento44((x, y) => { const dx = x - cx, dy = (y - cy) * 2.1, r = Math.sqrt(dx * dx + dy * dy); if (r < 62){ const an = Math.floor(r / 9), n = Math.max(6, Math.round((an * 9 + 4.5) * .62)), u = (Math.atan2(dy, dx) / Math.PI / 2 + 1) * n + an * .5, f = u - Math.floor(u), rr = r / 9 - an; return [an + 40, Math.floor(u) % n, f < Math.min(.3, 1.1 / 9 * 1.4), rr < .16, dy < 0 && rr > .7]; }
    const hz = y >= 133 + ondul(x, 1) && y < 154 + ondul(x, 3), vt = y > 120 && x >= 127 + ondul(y, 2) && x < 161 + ondul(y, 5); if (!hz && !vt) return null; const l = Math.floor(y / 7), xx = x + (l % 2) * 7 + (hash(l, 1, 496) % 3), c = Math.floor(xx / 14); return [l, c, xx - c * 14 === 0, y % 7 === 0, y % 7 === 1]; });
  // meio-fio do largo e sombra na grama
  for (let a = 0; a < 720; a++){ const an = a / 720 * Math.PI * 2, x = Math.round(cx + Math.cos(an) * 63), y = Math.round(cy + Math.sin(an) * 63 / 2.1); if (y > 130) continue; // embaixo o largo emenda no caminho
    P(x, y, p.o); P(x, y + 1, mix(g.gD, "#3A2A50", .3)); if (y < cy) P(x, y + 1, p.l); }
  // árvores, canteiros, bancos
  [[13, 92, 81], [57, 86, 82], [101, 80, 83], [188, 81, 84], [231, 87, 85], [274, 92, 86]].forEach(([x, by, i]) => { elipse43(x, by, 14, 3, SOMB43); arvore43(x, by, i); });
  canteiro44(4, 128, 34, 1); canteiro44(250, 128, 34, 2); bancoPraca44(64); bancoPraca44(224);
  // chafariz de três andares
  elipse43(cx, 112, 37, 11, SOMB43); elipse43(cx, 107, 36, 13, p.o); elipse43(cx, 106, 35, 12, p.d); elipse43(cx, 102, 36, 12, p.o); elipse43(cx, 102, 35, 11, p.l); elipse43(cx, 102, 34, 10, p.m); elipse43(cx, 102, 31, 9, p.o); elipse43(cx, 103, 30, 8, "#3F7690"); elipse43(cx, 104, 29, 7, "#5C9DB8"); elipse43(cx, 105, 25, 5, "#7CBACD"); for (let i = 0; i < 9; i++){ const q = hash(i, 4, 497), a = cx - 32 + i * 8; R(a, 112 + (i % 3 ? 0 : 1) - Math.abs(i - 4) / 2 | 0, 1, 4, p.dd); }
  R(cx - 5, 84, 11, 21, p.o); R(cx - 4, 84, 9, 20, p.m); R(cx - 4, 84, 2, 20, p.ll); R(cx + 3, 84, 2, 20, p.d); R(cx - 6, 99, 13, 5, p.o); R(cx - 5, 99, 11, 3, p.l);
  elipse43(cx, 87, 18, 5, p.o); elipse43(cx, 85, 19, 5, p.o); elipse43(cx, 86, 17, 4, p.d); elipse43(cx, 84, 18, 4, p.l); elipse43(cx, 84, 15, 3, "#3F7690"); elipse43(cx, 85, 13, 2, "#7CBACD");
  R(cx - 3, 70, 7, 15, p.o); R(cx - 2, 70, 5, 14, p.m); R(cx - 2, 70, 1, 14, p.ll); R(cx + 2, 70, 1, 14, p.d);
  elipse43(cx, 71, 10, 3, p.o); elipse43(cx, 70, 9, 2, p.l); elipse43(cx, 70, 7, 1, "#7CBACD"); mapa43(cx - 4, 59, ["..ooooo..", ".olllmmo.", "ollmmmmdo", ".ommmmdo.", "..ommdo..", "...omo...", "..olmdo..", "..olmdo..", "...ooo...", "...ooo..."], { o: p.o, l: p.ll, m: p.m, d: p.d });
  // balanço de madeira com piso de casca de árvore
  elipse43(60, 181, 33, 8, mix("#B08A5E", g.gD, .35)); elipse43(60, 181, 31, 7, "#C09A6A"); for (let i = 0; i < 70; i++){ const q = hash(i, 8, 498), a = 32 + q % 56, b = 175 + (q >>> 8) % 12; if (((a - 60) / 31) ** 2 + ((b - 181) / 7) ** 2 < .9) R(a, b, 2, 1, i % 2 ? "#A87E50" : "#D8B88A"); }
  // moitas dos cantos de baixo
  canteiro44(2, 206, 40, 3); canteiro44(246, 206, 40, 4);
};
function balanco44(tm){ // estrutura e assentos: a corda acompanha quem está sentado
  const m = MAD43; guarda44("balanco", () => { R(30, 181, 60, 2, SOMB43); for (const [x, d] of [[33, 1], [85, -1]]) for (let y = 146; y < 182; y++) for (const s of [-1, 1]){ const xx = x + Math.round(s * (y - 146) * .11); R(xx, y, 3, 1, m.o); P(xx + 1, y, s < 0 ? m.l : m.m); }
  R(27, 142, 66, 6, m.o); R(28, 143, 64, 4, m.m); R(28, 143, 64, 1, m.ll); R(28, 146, 64, 1, m.d); });
  for (const x0 of [50, 70]){ let dx = 0; for (const o of ocupa44) if (Math.abs(o.x - x0) < 6 && Math.abs(o.y - 176) < 3) dx = o.x - x0; for (let y = 148; y < 168; y++){ const s = Math.round(dx * (y - 148) / 20); P(x0 - 6 + s, y, y % 3 ? "#D8C6A2" : "#8A7458"); P(x0 + 6 + s, y, y % 3 ? "#D8C6A2" : "#8A7458"); } R(x0 - 7 + dx, 167, 15, 4, m.o); R(x0 - 6 + dx, 168, 13, 1, m.ll); R(x0 - 6 + dx, 169, 13, 1, m.m); }
}
function pipoca44(tm, tem){ // carrinho de pipoca; as pipocas pulam quando o Seu Osvaldo está
  const v = tons43("#C4504A"), c = tons43("#F3E8D2"), x = 211; guarda44("pipoca1", () => { R(x + 1, 173, 32, 2, SOMB43);
  R(x + 1, 158, 30, 13, v.o); R(x + 2, 159, 28, 11, v.m); for (let i = 0; i < 28; i += 8) R(x + 2 + i, 159, 4, 11, c.m); R(x + 2, 159, 28, 1, c.ll); R(x + 2, 169, 28, 1, v.d); R(x + 30, 160, 6, 2, "#3A3444"); R(x + 34, 160, 2, 5, "#3A3444");
  R(x + 2, 141, 28, 18, "#4A3444"); R(x + 3, 142, 26, 16, "#F6E2B0"); R(x + 3, 142, 26, 3, "#FFF6D8"); R(x + 12, 142, 8, 4, "#8E97A8"); R(x + 13, 143, 6, 2, "#D3D8E0"); for (let i = 0; i < 26; i++){ const h = 4 + Math.round(2.4 * Math.sin(i / 25 * Math.PI)) + hash(i, 2, 499) % 2; R(x + 3 + i, 158 - h, 1, h, i % 2 ? "#FFFBEA" : "#F3DFA2"); if (i % 3 === 0) P(x + 3 + i, 158 - h + 2, "#D9B45E"); } });
  if (tem) for (let i = 0; i < 5; i++){ const ph = (tm / 460 + i * .23) % 1, a = x + 8 + (i * 5) % 18; P(a, 153 - Math.round(Math.sin(ph * Math.PI) * 7), "#FFFFFF"); }
  guarda44("pipoca2", () => { for (let k = 0; k < 15; k++) P(x + 24 - (k >> 1), 143 + k, "rgba(255,255,255,.55)");
  R(x + 2, 141, 1, 18, v.o); R(x + 29, 141, 1, 18, v.o);
  R(x - 2, 132, 36, 9, v.o); for (let i = 0; i < 34; i++){ const t = Math.floor(i / 5) % 2 ? c : v; R(x - 1 + i, 133, 1, 7, t.m); P(x - 1 + i, 133, t.ll); P(x - 1 + i, 139, t.d); } for (let i = 0; i < 34; i += 5){ const t = (i / 5) % 2 ? c : v; R(x - 1 + i, 141, 4, 1, t.m); R(x - 1 + i, 142, 4, 1, v.o); }
  R(x + 14, 128, 4, 5, v.o); R(x + 15, 126, 2, 4, "#E9C46A"); for (const wx of [x + 7, x + 25]){ disco(wx, 170, 4, "#3A2A34"); disco(wx, 170, 3, "#C9A25A"); disco(wx, 170, 2, "#3A2A34"); P(wx, 170, "#F3DCA0"); } });
}
function pombo44(x, by, tm, i){ const f = Math.floor(tm / 260 + i * 5) % 14, bica = f === 3 || f === 5 || f === 6, e = hash(Math.floor(tm / 9000), i, 500) % 2; R(x - 3, by, 7, 1, SOMB43); const L = bica ? [".........", "..ooo....", ".oaabooo.", "oabbbaaho", ".obbboohg", "..o.o..p."] : ["....ooo..", "....ohgp.", ".oooohho.", "oaabbao..", ".oabbbo..", "..o.o...."]; mapa43(x - 4, by - 5, e ? L.map(l => l.split("").reverse().join("")) : L, { o: "#4A4860", a: "#8E93AC", b: "#B4B9CE", h: "#6F7492", g: "#5E9A8A", p: "#E9B45A" }); }
function aguaFonte44(tm){
  const cx = 144; // fios que caem dos dois pratos e ondinhas no tanque
  for (const [r, y0, y1, n] of [[8, 71, 83, 4], [17, 86, 103, 6]]) for (let i = 0; i < n; i++){ const a = (i + .5) / n * Math.PI, dx = Math.round(Math.cos(a) * r), b = Math.round(Math.sin(a) * (r / 5)); for (let y = y0 + b; y < y1 + b; y++) if ((y * 3 - Math.floor(tm / 55) + i * 5) % 7) P(cx + dx + (Math.abs(dx) > r * .6 && y > y0 + b + 5 ? Math.sign(dx) : 0), y, (y - Math.floor(tm / 55) + i) % 3 ? "#CBE8EE" : "#FFFFFF"); }
  for (let i = 0; i < 6; i++){ const ph = (tm / 900 + i / 6) % 1, y = 60 - Math.round(Math.sin(ph * Math.PI) * 9), lado = i % 2 ? 1 : -1; P(cx + Math.round(lado * ph * 8), y + Math.round(ph * ph * 12), "#FFFFFF"); }
  for (let i = 0; i < 7; i++){ const ph = (tm / 1500 + i / 7) % 1, a = i * 2.4, x = cx + Math.round(Math.cos(a) * 20), y = 106 + Math.round(Math.sin(a) * 3), w = 2 + Math.floor(ph * 6); ctx.globalAlpha = (1 - ph) * .9; R(x - (w >> 1), y, w, 1, "#E6F6F6"); } ctx.globalAlpha = 1;
}

// =====================================================================
// O que fica na altura das pessoas, por lugar (z = linha do pé)
// =====================================================================
const ocupa44 = []; // quem está na cena agora (preenchido no drawBairro, pra corda do balanço acompanhar)
// peça parada: desenhada uma vez só e guardada num canvas do tamanho dela (cada quadro só copia a imagem)
const pecas44 = new Map();
function guarda44(k, f){
  k += "|" + (COZY.ok ? 1 : 0) + estacao(); let p = pecas44.get(k);
  if (!p){
    if (pecas44.size > 60) pecas44.clear();
    const LG = W * T + 32, AL = 272, c = document.createElement("canvas"); c.width = LG; c.height = AL; const g = c.getContext("2d", { willReadFrequently: true });
    withCtx(g, 1, () => { ctx.save(); ctx.translate(16, 48); f(); ctx.restore(); });
    const d = g.getImageData(0, 0, LG, AL).data; let x0 = LG, y0 = AL, x1 = 0, y1 = 0;
    for (let y = 0; y < AL; y++) for (let x = 0; x < LG; x++) if (d[(y * LG + x) * 4 + 3]){ if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    const q = document.createElement("canvas"); q.width = Math.max(1, x1 - x0 + 1); q.height = Math.max(1, y1 - y0 + 1); q.getContext("2d").drawImage(c, -x0, -y0);
    p = { c: q, x: x0 - 16, y: y0 - 48 }; pecas44.set(k, p);
  }
  ctx.drawImage(p.c, p.x, p.y);
}
function objetos44(c, tm, t){
  const l = [];
  if (c === "cafe"){
    l.push({ z: 98, f: () => guarda44("balcao", balcao44) }); [[56, 136], [56, 184], [128, 162]].forEach(([x, y], i) => l.push({ z: y - .5, f: () => guarda44("mesa" + i, () => mesa44(x, y, i)) })); l.push({ z: 176, f: () => guarda44("sacas", () => { saca44(244, 172); saca44(262, 174); }) }, { z: 188, f: () => guarda44("saca3", () => { saca44(253, 187, 1); movel44("planta", 2, 270, 204); }) });
    if (aberto("cafe")) l.push({ z: 0, f: () => { for (let i = 0; i < 3; i++){ const ph = (tm / 1400 + i / 3) % 1; ctx.globalAlpha = .7 * (1 - ph); R(250 + i * 7 + Math.round(Math.sin(ph * 6 + i) * 1.5), 31 - Math.round(ph * 12), 2, 2, "#FFFFFF"); } ctx.globalAlpha = 1; } });
  }
  if (c === "mercado"){ l.push({ z: 95.5, f: () => guarda44("gondola1", () => gondola44(96, 29, 1)) }, { z: 131.5, f: () => guarda44("gondola2", () => gondola44(132, 18, 2)) }, { z: 167.5, f: () => guarda44("gondola3", () => gondola44(168, 18, 3)) }, { z: 166, f: () => caixaMercado44(tm) }); for (let i = 0; i < 3; i++) l.push({ z: 191 + i * .01, f: () => guarda44("carrinho" + i, () => carrinho44(236 + i * 10, 191)) }); }
  if (c === "academia"){ l.push({ z: 119, f: () => saco44(tm) }); for (const x of [44, 88]) if (ocupa44.some(o => Math.abs(o.x - x) < 6 && Math.abs(o.y - 110) < 3)) l.push({ z: 100, f: () => esteira44(x, 114, tm) }); }
  if (c === "praca"){ const h = brAgora(t), osv = npcEstado("npc-osvaldo", t); l.push({ z: 100, f: () => aguaFonte44(tm) }, { z: 175.5, f: () => balanco44(tm) }, { z: 170, f: () => pipoca44(tm, osv && osv.cena === "praca" && osv.s && osv.s.a === "pipoca") }, { z: 132, f: () => guarda44("lampioes", () => { lampiaoPraca44(20, 134); lampiaoPraca44(268, 134); }) }); [[104, 146], [118, 150], [196, 143]].forEach(([x, y], i) => l.push({ z: y, f: () => pombo44(x, y, tm, i) })); }
  return l;
}

// ---- letras das lousas e cartazes, em alta resolução ----
function textos44(mctx, c, K, oy, fs){
  const l = { cafe: [[48, 12, "Grão Doce", "#F6EEDC", 1, 56], [24, 21.5, "Café", "#E6DCC6", .74, 30, "left"], [24, 27.5, "Pão de queijo", "#E6DCC6", .74, 46, "left"], [24, 33.5, "Bolo do dia", "#F0D06A", .74, 40, "left"]],
    mercado: [[44, 11, "Frutas", "#FFFDF0", .8, 32], [98, 11, "Padaria", "#FFFDF0", .8, 32], [152, 11, "Frios", "#FFFDF0", .8, 30], [219, 6.5, "Geladinhos", "#FFFDF0", .74, 60]],
    academia: [[223, 37.3, "Mova-se!", "#FFF6E0", .82, 34]] }[c]; if (!l) return;
  mctx.save(); mctx.textBaseline = "middle";
  for (const [x, y, txt, cor, k, w, al] of l){ mctx.font = fonteJogo(Math.round(Math.max(fs * .8, 4.9 * K) * k)); mctx.textAlign = al || "center"; mctx.fillStyle = "rgba(24,16,30,.55)"; mctx.fillText(txt, x * K, (y + oy) * K + Math.max(1, K * .35), w * K); mctx.fillStyle = cor; mctx.fillText(txt, x * K, (y + oy) * K, w * K); }
  mctx.restore();
}
