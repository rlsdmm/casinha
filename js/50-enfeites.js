"use strict";
// Casinha · v59: enfeites
// O que ainda estava no traço antigo dentro de casa: tudo que se pendura na parede (loja e o que já vem na casa),
// o quadro de troféus, o mural, a cena do espelho com o bebê, o gramado do lote vazio, a moto da entrega e os selos das
// fotos de viagem. Só desenho: nomes, preços, toques, luzes e o que cada um faz continuam onde estavam.

// ---------------------------------------------------------------------
// 1. Ferramentas
// ---------------------------------------------------------------------
const OURO50 = { o: "#5E3F1E", dd: "#8A6228", d: "#A97B34", m: "#CFA048", l: "#EBCB7C", ll: "#FFF1C4" };
const MOLD50 = { mad: MAD43, preta: tons43("#4B4658"), rosa: tons43("#CF8FA6"), menta: tons43("#8DB8A4"), clara: tons43("#D8CCBC"), azul: tons43("#5E6C9C") };
const PAL50 = {
  a: "#BFDDE0", A: "#DCE8DC", w: "#F6F4EC", P: "#8E86B8", p: "#ABA4CC", Y: "#F6D98A", y: "#E9B95A", g: "#7FB26A", G: "#5A8E52", b: "#6E9CC4", V: "#A9CDE0", B: "#46759F",
  c: "#F1E4CE", C: "#E3CFC0", o: "#E0903E", H: "#B8692A", O: "#F6CE94", n: "#E87A8E", k: "#2A1F33", v: "#8FB5AC", r: "#D2566E", R: "#F1A6B4", d: "#A83E58",
  t: "#D9745E", s: "#7FA88A", m: "#A9774C"
};
// quadro: moldura de um pixel com luz de cima, tela por dentro e a sombra da moldura na tela
function quadro50(x, y, w, h, t, linhas, pal){
  R(x, y, w, h, t.m); R(x, y, w, 1, t.ll); R(x, y, 1, h, t.l); R(x + w - 1, y + 1, 1, h - 1, t.d); R(x + 1, y + h - 1, w - 1, 1, t.dd);
  clipRect(x + 1, y + 1, w - 2, h - 2, () => { mapa43(x + 1, y + 1, linhas, pal ? Object.assign({}, PAL50, pal) : PAL50); R(x + 1, y + 1, w - 2, 1, "rgba(58,34,78,.22)"); R(x + 1, y + 2, 1, h - 3, "rgba(58,34,78,.10)"); });
}
// cantoneiras douradas (molduras chiques)
function cantos50(x, y, w, h){ for (const [a, b] of [[0, 0], [w - 3, 0], [0, h - 3], [w - 3, h - 3]]){ R(x + a, y + b, 3, 3, OURO50.m); R(x + a, y + b, 3, 1, OURO50.l); R(x + a, y + b, 1, 3, OURO50.l); P(x + a + 1, y + b + 1, OURO50.ll); P(x + a + 2, y + b + 2, OURO50.dd); } }
// o desenho pendurado ganha uma sombra macia na parede (fora do contorno, que o sprite já faz)
const comSombra50 = new WeakMap();
function sombra50(s){
  if (comSombra50.has(s)) return comSombra50.get(s);
  const c = document.createElement("canvas"); c.width = s.c.width; c.height = s.c.height; const g = c.getContext("2d");
  g.drawImage(s.c, 1, 1); g.globalCompositeOperation = "source-in"; g.fillStyle = "rgba(58,34,78,.26)"; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = "source-over"; g.drawImage(s.c, 0, 0);
  const r = Object.assign({}, s, { c }); comSombra50.set(s, r); return r;
}

// elipse em linhas inteiras (sem borrar)
function elip50(cx, cy, rx, ry, c){ for (let y = Math.ceil(cy - ry); y <= cy + ry; y++){ const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - Math.pow((y - cy) / (ry + .4), 2)))); if (w) R(cx - w, y, w * 2, 1, c); } }

// ---------------------------------------------------------------------
// 2. Os desenhos (cada um num quadradinho de 16 x 16)
// ---------------------------------------------------------------------
const CORACAO50 = [".rr..rr.", "rRRrrrrr", "rRrrrrrr", "rrrrrrrd", ".rrrrrd.", "..rrrd..", "...rd..."];
const FOLHAS50 = ["#3E6B46", "#5A8E52", "#7FB26A", "#A9CC82"];
// casal de quem mora na casa: h/H cabelo, s/S pele, q/Q roupa, u/U bochecha
function casal50(){
  const cs = casalVisual(), [e, d] = [0, 1].map(i => { const v = cs[i] || { cabelo: i ? 3 : 0, pele: i ? 0 : 2, roupa: i ? 4 : 2 }; return [CABELOS[v.cabelo], PELES[v.pele], ROUPAS[v.roupa]]; });
  return { h: e[0], s: e[1], q: e[2], u: mix(e[1], "#E86478", .4), H: d[0], S: d[1], Q: d[2], U: mix(d[1], "#E86478", .4), k: "#2A1F33", e: "#A9D3E0", E: "#CFE5E2", x: "#E8445E", X: "#FFC4CE", l: "#F6DCC4", L: "#F3C7B0" };
}
function prateleira50(x, y){
  const m = MAD43; R(x + 1, y + 10, 14, 1, m.ll); R(x + 1, y + 11, 14, 1, m.m); R(x + 3, y + 12, 1, 1, m.dd); R(x + 12, y + 12, 1, 1, m.dd);
  R(x + 2, y + 8, 3, 2, "#C0705A"); R(x + 2, y + 8, 1, 2, "#DB937A"); P(x + 4, y + 9, "#8E4A42");
  mapa43(x + 1, y + 4, [".LgL.", "LgGgg", "gGgGg", ".GgG."], { L: FOLHAS50[3], g: FOLHAS50[2], G: FOLHAS50[1] });
  R(x + 6, y + 5, 2, 5, "#5E6C9C"); R(x + 6, y + 5, 1, 5, "#8290BC"); R(x + 6, y + 6, 2, 1, "#E9C878"); R(x + 8, y + 4, 1, 6, "#E9B95A"); P(x + 8, y + 9, "#C28E38"); R(x + 9, y + 6, 2, 4, "#C9607A"); R(x + 9, y + 6, 1, 4, "#E08DA0"); P(x + 10, y + 9, "#93405A");
  R(x + 12, y + 7, 3, 3, "#F1E4CE"); R(x + 12, y + 7, 1, 3, "#FFFAEC"); P(x + 14, y + 9, "#CDB79A"); P(x + 13, y + 6, "#5A4A3A"); P(x + 13, y + 5, "#F6C75A");
}
const RELOGIO50 = { 5: ["...lllll...", "..lwwtwwm..", ".lwwwwwwwm.", "lwwwwwwwwwm", "lwwwwwwwwwm", "lwtwwwwwtwm", "lwwwwwwwwwm", "mwwwwwwwwwd", ".mwwwwwwwd.", "..mwwtwwd..", "...ddddd..."], 4: ["..lllll..", ".lwwtwwm.", "lwwwwwwwm", "lwwwwwwwm", "ltwwwwwtm", "lwwwwwwwd", "mwwwwwwwd", ".mwwtwwd.", "..ddddd.."] };
function relogio50(x, y, aro, r){ mapa43(x + 7 - r, y + 8 - r, RELOGIO50[r], { l: aro.l, m: aro.m, d: aro.d, w: "#FBF3E4", t: "#A48C80" }); } // centro em (7, 8), onde os ponteiros giram
function ponteiros50(x, y, hr, r){
  const cx = x + 7, cy = y + 8, ah = (hr % 12) / 12 * Math.PI * 2, am = (hr % 1) * Math.PI * 2, tr = (a, n, c) => { for (let i = 1; i <= n; i++) P(cx + Math.round(Math.sin(a) * i), cy - Math.round(Math.cos(a) * i), c); };
  tr(am, r - 2, "#9A8AA0"); tr(ah, Math.max(1, r - 3), "#2A1F33"); P(cx, cy, "#D2566E");
}
const NEON50 = ["..pp...pp..", ".p..p.p..p.", "p....p....p", "p.........p", "p.........p", ".p.......p.", "..p.....p..", "...p...p...", "....p.p....", ".....p....."];
const ENFEITE50 = {
  quadroPaisagem: { d(x, y){ quadro50(x + 1, y + 3, 14, 11, OURO50, ["aaaaaaaaaaaa", "aaaawaaaYYaa", "aaawwPaaYYaa", "aaapPPPaaaaa", "AapPPPPPwPAA", "ApPPPPPpPPPA", "GgGggGggGGgG", "bbbbBbbbbGgg", "bVVbbbVbbbgg"]); } },
  quadroGato: { d(x, y){ quadro50(x + 1, y + 3, 14, 11, MOLD50.mad, ["vvvvvvvvvvvv", "vvovvvvvvovv", "vvoovvvvoovv", "vvooHooHoovv", "vvooooooooiv", "vvokooookoiv", "vvoowwwwooiv", "vvOowwnwoOiv", "iiwwiiiiwwii"], { i: "#7AA198" }); } },
  quadroCoracao: { d(x, y){ quadro50(x + 2, y + 3, 12, 11, MOLD50.rosa, ["cccccccccc", "cccccccccc", "cccccccccc", "cccccccccc", "cccccccccc", "cccccccccc", "cccccccccc", "cccccccccc", "cccccccccc"], { c: "#F8E8E2" }); mapa43(x + 4, y + 5, CORACAO50, PAL50); P(x + 3, y + 5, "#E9B9BE"); P(x + 12, y + 11, "#E9B9BE"); P(x + 3, y + 11, "#F0D2CE"); } },
  quadroAbstrato: { d(x, y){ quadro50(x + 1, y + 3, 14, 11, MOLD50.preta, ["cccccccccyyc", "cctttccccyyy", "ctttttcccyyc", "ctttttckcccc", "ctttttckcccc", "cctttcckbbbc", "sccccccbbbbb", "ssscckkkbbbb", "ssssscccbbbb"]); } },
  fotoCasal: { d(x, y){
    R(x + 2, y + 3, 12, 11, "#FBF7EE"); R(x + 13, y + 4, 1, 10, "#DDD3CC"); R(x + 3, y + 13, 11, 1, "#CFC3C0");
    mapa43(x + 3, y + 4, ["EhhheEHHHe", "hhhhhHHHHH", "hssshHSSSH", "hkskhHkSkH", "usssuUSSSU", "eqqqeeQQQe", "qqqqqQQQQQ"], casal50()); R(x + 3, y + 4, 10, 1, "rgba(58,34,78,.12)");
    P(x + 7, y + 11, "#D2566E"); P(x + 9, y + 11, "#D2566E"); R(x + 7, y + 12, 3, 1, "#D2566E"); P(x + 8, y + 13, "#D2566E"); R(x + 6, y + 2, 4, 2, "#E9C878"); R(x + 6, y + 2, 4, 1, "#F6E2A8"); } },
  prateleira: { d: prateleira50 },
  luzinhas: { anim(x, y, tm, hr){
    const cai = [0, 1, 1, 2, 2, 3, 3, 3, 3, 3, 3, 2, 2, 1, 1, 0], cores = ["#E8606E", "#F2C24E", "#6FC79A", "#6FA6E0", "#C98AE0"], noite = darkness(hr) > .08;
    for (let i = 0; i < T; i++) P(x + i, y + 4 + cai[i], "#4A5E40");
    for (let k = 0; k < 4; k++){
      const i = 1 + k * 4, by = y + 5 + cai[i], c = cores[(k + (x >> 4)) % cores.length], on = noite && Math.floor(tm / 420 + k * 1.7 + (x >> 4)) % 3 !== 0;
      if (on){ ctx.globalAlpha = .2; R(x + i - 2, by, 6, 4, c); R(x + i - 1, by - 1, 4, 6, c); ctx.globalAlpha = 1; }
      P(x + i, by, "#3A4A34"); P(x + i + 1, by, "#3A4A34"); R(x + i, by + 1, 2, 2, noite ? (on ? c : sh(c, -.5)) : c); P(x + i, by + 1, on ? "#FFFFFF" : noite ? sh(c, -.3) : sh(c, .45)); P(x + i + 1, by + 3, noite && !on ? sh(c, -.6) : sh(c, -.2));
    } } },
  relogio: { d(x, y){ relogio50(x, y, MOLD50.mad, 5); }, anim(x, y, tm, hr){ ponteiros50(x, y, hr, 5); } },
  espelho: { d(x, y){ mapa43(x + 3, y + 3, ["...lLLl...", ".llgggglm.", ".lgwwggGm.", "Lgwwggggmm", "lgwggggGGm", "lggggggGGm", "lggggwgGGm", "mgggwggGGd", ".mggggGGd.", ".mmGGGGdd.", "...mddd..."], { l: OURO50.l, L: OURO50.ll, m: OURO50.m, d: OURO50.dd, g: "#BBD9DE", G: "#97BFCB", w: "#F2FAFA" }); } },
  plantinha: { d(x, y){ mapa43(x + 2, y + 2, [".....DD.....", "....r..r....", "...rLgg.r...", "..LgGLgGLg..", ".LgGgLgGgGg.", ".GgLGgGgLgG.", ".gGTTgTTTGg.", "..gTtGttEg..", "..GTtgttEG..", "..LTtLttE...", "....tttE...."], { D: "#5A546C", r: "#BFA27E", t: "#C0705A", T: "#DB937A", E: "#8E4A42", g: FOLHAS50[2], G: FOLHAS50[1], L: FOLHAS50[3] }); } },
  letreiro: { d(x, y){
    const m = MAD43; for (const [a, b] of [[7, 2], [8, 2], [6, 3], [9, 3], [5, 4], [10, 4]]) P(x + a, y + b, "#BFA27E");
    R(x + 1, y + 5, 14, 9, m.m); R(x + 1, y + 5, 14, 1, m.ll); R(x + 1, y + 9, 14, 1, m.d); R(x + 1, y + 13, 14, 1, m.dd); R(x + 1, y + 6, 1, 7, m.l); R(x + 14, y + 6, 1, 7, m.d);
    mapa43(x + 4, y + 6, CORACAO50, PAL50); for (const [a, b] of [[2, 7], [13, 7], [2, 11], [13, 11]]) P(x + a, y + b, "#FFF1C4"); P(x + 3, y + 10, FOLHAS50[3]); P(x + 12, y + 10, FOLHAS50[3]); } },
  neon: { d(x, y){ // tubo apagado; de noite acende no anim
    mapa43(x + 2, y + 4, NEON50, { p: "#A8557E" }); mapa43(x + 2, y + 3, NEON50, { p: "#EE94BA" }); P(x + 4, y + 3, "#FFD9E8"); P(x + 9, y + 3, "#FFD9E8"); P(x + 2, y + 5, "#FFD9E8"); },
    anim(x, y, tm, hr){ if (darkness(hr) < .08) return; const f = .8 + .2 * Math.sin(tm / 260); ctx.globalAlpha = .24 * f; for (const [a, b] of [[-1, 0], [1, 0], [0, -1], [0, 1], [0, 2]]) mapa43(x + 2 + a, y + 3 + b, NEON50, { p: "#FF6FB0" }); ctx.globalAlpha = 1; mapa43(x + 2, y + 3, NEON50, { p: f > .75 ? "#FFE9F3" : "#FFC2DD" }); } },
  vitral: { d(x, y){ mapa43(x + 3, y + 3, ["..kkkkkk..", ".kbbkkrrk.", "kbBbkkrRrk", "kbbkyykrrk", "kkkyYYykkk", "kkkyYYykkk", "krrkyykbbk", "krRrkkbBbk", "kkkkkkkkkk", "kgGkggkGgk", "kggkgGkggk"], { k: "#4F4668", b: "#7FA6CC", B: "#C2DCEC", r: "#D2667E", R: "#F4B4BE", y: "#E9B95A", Y: "#FFF1C4", g: "#7FB08A", G: "#BADBB4" }); } },
  quadroOnda: { d(x, y){ quadro50(x + 1, y + 3, 14, 11, MOLD50.clara, ["cccccccccccc", "ccccwwwccttc", "cccwbbbwcttc", "ccwbBBbwcccc", "cwbBBwwbwccc", "wbBBwccwcccc", "bBBBbcccPPcc", "BBBBBbwbbPPb", "BBBbBBbbwbbb"]); } },
  leque: { d(x, y){
    for (let j = 1; j < 14; j++) for (let i = 0; i < 16; i++){
      const dx = i - 7.5, dy = 12.6 - j, r = Math.hypot(dx, dy), a = Math.atan2(dx, dy); if (dy < 0 || r > 7.9 || Math.abs(a) > 1.2) continue;
      const dobra = Math.floor((a + 1.2) / .3) % 2; P(x + i, y + j, r > 7 ? OURO50.l : r > 3.4 ? (dobra ? "#C24A48" : "#DB6A5E") : dobra ? MAD43.d : MAD43.l); }
    for (const [a, b] of [[4, 8], [10, 7]]) mapa43(x + a, y + b, [".f.", "fyf", ".f."], { f: "#FBE9E4", y: "#F2C24E" }); P(x + 7, y + 12, OURO50.ll); P(x + 8, y + 12, OURO50.m); } },
  vinil: { d(x, y){
    bola49(x + 9, y + 8, 5, "#2E2A36"); for (const [a, b] of [[11, 4], [12, 5], [13, 6], [11, 5], [12, 6]]) P(x + a, y + b, "#5E586C"); for (const [a, b] of [[13, 10], [12, 11], [11, 12]]) P(x + a, y + b, "#47425A"); R(x + 9, y + 7, 3, 3, "#D9745E"); P(x + 9, y + 7, "#F0A48C"); P(x + 10, y + 8, "#2E2A36");
    R(x + 1, y + 3, 8, 11, "#4F7F80"); R(x + 1, y + 3, 8, 1, "#8FB8B4"); R(x + 1, y + 3, 1, 11, "#74A09E"); R(x + 8, y + 4, 1, 10, "#385C62"); R(x + 2, y + 13, 7, 1, "#385C62"); mapa43(x + 2, y + 5, [".yyyy.", "yyyyyy", "tttttt", "......", ".tttt.", "......", "..tt.."], PAL50); } },
  guirlanda: { d(x, y){
    for (let j = 1; j < 14; j++) for (let i = 1; i < 15; i++){ const dx = i - 7.5, dy = j - 7.5, r = Math.hypot(dx, dy), q = hash(i, j, 501); if (r > 6.2 - (q % 3) * .35 || r < 2.6) continue; P(x + i, y + j, FOLHAS50[clamp(Math.round(1.4 - dx * .12 - dy * .18 + (q % 5 - 2) * .42), 0, 3)]); }
    for (const [a, b] of [[4, 4], [11, 5], [3, 9], [8, 2]]){ R(x + a, y + b, 2, 2, "#C2434E"); P(x + a, y + b, "#F0969A"); } P(x + 12, y + 9, "#F2CE6A"); P(x + 6, y + 3, "#F2CE6A");
    mapa43(x + 4, y + 10, ["rr....rr", "rRrRRrRr", ".rrddrr.", "..rd.rd.", ".rd...rd"], { r: "#D2566E", R: "#F1A6B4", d: "#A83E58" }); } },
  donut: { d(x, y){ quadro50(x + 2, y + 3, 12, 11, MOLD50.menta, ["cccccccccc", "cccnnnnccc", "ccnzznynqc", "cnznnnnnnq", "cnynhhnbnq", "cnnnccnnnq", "cqnbnnnwqH", "ccoqnnqqHc", "cccooHHccc"], { c: "#F8EFE0", n: "#E08BAA", z: "#F8C8D6", q: "#C46C8C", o: "#D9A877", H: "#B37C4E", h: "#C9A98A" }); } },
  planeta: { d(x, y){ quadro50(x + 1, y + 3, 14, 11, MOLD50.azul, ["iiwiiiiiiiii", "iiiiitttiiwi", "iiiitztttiii", "iwiitttthiyy", "iiiyyyyyyyii", "iyyitthhiiii", "yyiiihhiiiii", "iiiiiiiiiwii", "iiwiiiiiiiii"], { i: "#2B3056", z: "#F4B99A", h: "#A9553F" }); } },
  muralFotos: { d(x, y){
    cortica50(x, y); const fs = fotosOrdem().slice(0, 3), cor = [["#A9D3E0", "#7FB26A"], ["#F1C6CC", "#D2667E"], ["#CFE5D2", "#5E84A8"]];
    [[2, 4], [8, 5], [5, 8]].forEach(([a, b], i) => {
      const f = fs[i], mini = f && fotoMini.get(f[0]); if (!f && i) return;
      R(x + a + 1, y + b + 1, 6, 5, "rgba(58,34,78,.28)"); R(x + a, y + b, 6, 5, "#FBF7EE"); R(x + a, y + b + 4, 6, 1, "#DDD0C2");
      if (mini) ctx.drawImage(mini, x + a + 1, y + b + 1); else { R(x + a + 1, y + b + 1, 4, 2, cor[i][0]); R(x + a + 1, y + b + 3, 4, 1, cor[i][1]); P(x + a + 4, y + b + 1, "#F6D98A"); }
      P(x + a + 2, y + b, "#D2566E"); P(x + a + 3, y + b, "#A83E58");
    }); } },
  calendario: { d(x, y){
    R(x + 3, y + 4, 11, 10, "#D8CCC4"); R(x + 2, y + 3, 11, 10, "#FBF7EE"); R(x + 2, y + 3, 11, 3, "#D2566E"); R(x + 2, y + 3, 11, 1, "#EE93A2"); R(x + 2, y + 5, 11, 1, "#A83E58"); R(x + 12, y + 6, 1, 7, "#E6DBD0"); R(x + 2, y + 12, 11, 1, "#E0D3C8"); P(x + 12, y + 12, "#C4B4AC"); P(x + 11, y + 12, "#CFC0B6");
    for (const a of [4, 7, 10]){ P(x + a, y + 2, "#8A8496"); P(x + a, y + 3, "#5A546C"); } } },
  quadroNos: { d(x, y){
    const o = OURO50; R(x + 1, y + 2, 14, 12, o.m); R(x + 1, y + 2, 14, 1, o.ll); R(x + 1, y + 2, 1, 12, o.l); R(x + 14, y + 3, 1, 11, o.d); R(x + 1, y + 13, 14, 1, o.dd);
    clipRect(x + 2, y + 3, 12, 10, () => { mapa43(x + 2, y + 3, ["lllllllllllL", "llllxxxxlllL", "lhhhXxxxHHHL", "hhhhhxxHHHHH", "hhsshlLHSSHH", "hksskhHkSSkH", "usssshHSSSSU", "lsssslLSSSSL", "qqqqqqQQQQQQ", "qqqqqqQQQQQQ"], casal50()); R(x + 2, y + 3, 12, 1, "rgba(58,34,78,.18)"); }); cantos50(x + 1, y + 2, 14, 12); } }
};
for (const [k, n] of Object.entries(ENFEITE50)) if (DECOR_CAT[k]) Object.assign(DECOR_CAT[k], n);
decorSprite = (f0 => t => sombra50(f0(t)))(decorSprite);

// ---------------------------------------------------------------------
// 3. Enfeites que já vêm na casa (quarto, sala, banheiro, cozinha e varanda)
// ---------------------------------------------------------------------
const FIXO50 = {
  coracao(x, y){ quadro50(x + 2, y + 3, 12, 10, MOLD50.mad, ["cccccccccc", "cccccccccc", "cccccccccc", "cccccccccc", "cccccccccc", "cccccccccc", "cccccccccc", "cccccccccc"], { c: "#F8EDDF" }); mapa43(x + 4, y + 5, CORACAO50, PAL50); },
  paisagem(x, y){ quadro50(x + 2, y + 3, 12, 10, OURO50, ["aaaaaaaYYa", "aawwaaaYYa", "awwwwaaaaa", "AAAAAAgAAA", "sssAAggGAA", "gggsAgGGgg", "ggggggHggG", "GgggGggggg"]); },
  paisagem2(x, y){ quadro50(x + 2, y + 3, 12, 10, OURO50, ["1111111111", "2222222222", "2223333222", "3334444333", "pp334433pP", "Pppp33ppPP", "1212441221", "PPPPp4pPPP"], { 1: "#D98087", 2: "#EDA084", 3: "#F6C48E", 4: "#FFF1C4" }); },
  espelho(x, y){ mapa43(x + 3, y + 4, ["..LLLLLL..", ".LggggggM.", "LgwwggGggM", "LgwggGgggM", "LgwgGggGgM", "LggGggGggM", "LgGggGggGM", "LggGggGwgM", "MMMMMMMMMM"], { L: MAD43.l, M: MAD43.d, g: "#BBD9DE", G: "#D9EEF0", w: "#FFFFFF" }); },
  toalha(x, y){
    R(x + 2, y + 5, 12, 1, "#C4C9D0"); P(x + 2, y + 5, "#8A8496"); P(x + 13, y + 5, "#8A8496");
    R(x + 4, y + 4, 8, 9, "#DD8AA0"); R(x + 4, y + 4, 8, 1, "#F4BFCB"); R(x + 4, y + 5, 1, 8, "#EDA7B8"); R(x + 11, y + 5, 1, 8, "#B9647E"); R(x + 8, y + 5, 1, 7, "#CB7690"); R(x + 4, y + 9, 8, 1, "#FBF3EA"); R(x + 4, y + 11, 8, 1, "#FBF3EA"); for (let i = 4; i < 12; i += 2) P(x + i, y + 12, "#F4BFCB");
  },
  relogio(x, y){ relogio50(x, y, tons43("#D9745E"), 4); },
  poster(x, y){
    R(x + 2, y + 3, 12, 11, "#3A3566"); R(x + 2, y + 3, 12, 1, "#6A62A8"); R(x + 13, y + 4, 1, 10, "#2A264C"); mapa43(x + 4, y + 5, [".a....a.", "..a..a..", ".aaaaaa.", "aakaakaa", "aaaaaaaa", "a.a..a.a"], { a: "#7FC4D8", k: "#2A1F33" }); P(x + 5, y + 7, "#C2E8EE");
    R(x + 3, y + 12, 10, 1, "#E9B95A"); R(x + 5, y + 12, 2, 1, "#D2667E"); R(x + 9, y + 12, 2, 1, "#D2667E"); P(x + 12, y + 5, "#FFF1C4"); P(x + 3, y + 9, "#D2667E");
  },
  arandela(x, y){ R(x + 7, y + 3, 2, 3, "#6A6478"); R(x + 7, y + 3, 1, 3, "#9A94A8"); R(x + 5, y + 5, 6, 1, "#4B4658"); mapa43(x + 4, y + 6, [".LccccD.", ".LcwwcD.", "LccwwccD", "LccwwccD", "LcccfccD", "LcccccDD"], { L: "#FFF6DC", c: "#F4DFAE", w: "#FFFBEE", f: "#FFE9A8", D: "#D4B77E" }); R(x + 4, y + 12, 8, 1, "#4B4658"); },
  prateleira: prateleira50
};
drawDecor = (f0 => function(kind, px, py, hr){
  const f = FIXO50[kind]; if (!f) return f0(kind, px, py, hr);
  ctx.drawImage(sombra50(sprite("fixo50:" + kind, 16, 16, f)).c, px - 1, py - 1); if (kind === "relogio") ponteiros50(px, py, hr, 4);
})(drawDecor);

// ---------------------------------------------------------------------
// 4. Cozinha: mural de cortiça e quadro de troféus
// ---------------------------------------------------------------------
function cortica50(x, y){
  const m = MAD43; R(x + 1, y + 3, 14, 11, m.m); R(x + 1, y + 3, 14, 1, m.ll); R(x + 1, y + 3, 1, 11, m.l); R(x + 14, y + 4, 1, 10, m.d); R(x + 2, y + 13, 13, 1, m.dd);
  R(x + 2, y + 4, 12, 9, "#C79A66"); R(x + 2, y + 4, 12, 1, "#9C7145"); R(x + 2, y + 5, 1, 8, "#B08150"); for (let i = 0; i < 16; i++){ const q = hash(i, 7, 503); P(x + 3 + q % 11, y + 5 + (q >>> 5) % 8, i % 3 ? "#B4865A" : "#DDB684"); }
}
const contorno50 = (x, y) => { R(x, y + 3, 16, 11, "#2D1C30"); R(x + 1, y + 2, 14, 13, "#2D1C30"); };
drawMural = function(tm){
  const px = MURAL.x * T, py = MURAL.y * T, lista = muralLista().slice(0, 5); contorno50(px, py); cortica50(px, py);
  [[3, 5], [8, 5], [11, 6], [4, 9], [8, 9]].forEach(([a, b], i) => {
    if (!lista[i]) return; const c = PAPEIS[lista[i][1].cor] || PAPEIS[0];
    R(px + a + 1, py + b + 1, 3, 3, "rgba(58,34,78,.28)"); R(px + a, py + b, 3, 3, c); R(px + a, py + b + 2, 3, 1, sh(c, -.16)); P(px + a + 1, py + b, "#D2566E");
  });
  if (muralNovos()){ ctx.globalAlpha = .45 + .45 * Math.sin(tm / 260); const g = "#FFE08A"; R(px + 1, py + 2, 14, 1, g); R(px + 1, py + 14, 14, 1, g); R(px, py + 3, 1, 11, g); R(px + 15, py + 3, 1, 11, g); ctx.globalAlpha = 1; }
};
drawQuadroTrofeus = function(tm){
  const px = QUADRO.x * T, py = QUADRO.y * T, n = CONQUISTAS.filter(c => conquistas[c.id]).length, m = MAD43; contorno50(px, py);
  R(px + 1, py + 3, 14, 11, m.m); R(px + 1, py + 3, 14, 1, m.ll); R(px + 1, py + 3, 1, 11, m.l); R(px + 14, py + 4, 1, 10, m.d); R(px + 2, py + 13, 13, 1, m.dd);
  R(px + 2, py + 4, 12, 9, "#4A3D7C"); R(px + 2, py + 4, 12, 1, "#322A58"); R(px + 2, py + 5, 12, 2, "#5A4C92"); R(px + 2, py + 11, 12, 1, m.l); R(px + 2, py + 12, 12, 1, "#322A58");
  [1, 5, 10].forEach((meta, i) => {
    const on = n >= meta, x = px + 3 + i * 4, y = py + 6, c = on ? OURO50 : { ll: "#8E82BE", l: "#7A6EAE", m: "#6A5E9E", d: "#574C88", dd: "#453B70" };
    R(x, y, 3, 2, c.m); P(x, y, c.ll); P(x + 2, y, c.l); P(x + 2, y + 1, c.d); P(x + 1, y + 2, c.d); P(x + 1, y + 3, c.dd); R(x, y + 4, 3, 1, on ? "#5E4030" : c.dd);
  });
  ctx.globalAlpha = .16; for (let i = 0; i < 6; i++) R(px + 9 - i, py + 5 + i, 2, 1, "#FFFFFF"); ctx.globalAlpha = 1; // brilho do vidro
  const k = Math.floor(tm / 260) % 14; if (n && k < 3){ ctx.globalAlpha = .9; P(px + 4 + k * 4, py + 6, "#FFFFFF"); ctx.globalAlpha = 1; }
};

// ---------------------------------------------------------------------
// 5. Espelho: a cena atrás de quem se olha, e o bebê sentadinho no tapete
// ---------------------------------------------------------------------
let cenaEsp50 = null;
cenaEspelho = function(){
  if (cenaEsp50) return cenaEsp50;
  const c = document.createElement("canvas"); c.width = ESP_W; c.height = ESP_H; const W0 = ESP_W, H0 = ESP_H, x = c.getContext("2d"); x.imageSmoothingEnabled = false;
  withCtx(x, 1, () => {
    // papel de parede: faixas largas, filete e raminhos
    R(0, 0, W0, H0, "#EBD3DC"); for (let i = 0; i < W0; i += 12){ R(i, 0, 6, 92, "#E4C6D2"); R(i, 0, 1, 92, "#F5E4E9"); R(i + 6, 0, 1, 92, "#DAB8C6"); }
    for (let j = 12, r = 0; j < 86; j += 13, r++) for (let i = 9 + (r % 2) * 12; i < W0; i += 24){ P(i, j - 1, "#D98AA0"); P(i - 1, j, "#D98AA0"); P(i + 1, j, "#C9748C"); P(i, j + 1, "#C9748C"); P(i, j, "#F6D98A"); P(i, j + 2, "#7FA88A"); P(i + 1, j + 3, "#7FA88A"); P(i - 1, j + 3, "#A9CC9A"); }
    R(0, 0, W0, 7, "rgba(58,34,78,.16)");
    // lambri com almofadas e rodapé
    R(0, 84, W0, 20, "#EDE0D2"); R(0, 84, W0, 1, "#FFFAF0"); R(0, 85, W0, 1, "#D2BFB0"); for (let i = 3; i < W0; i += 18){ R(i, 88, 14, 10, "#D8C7B8"); R(i + 1, 89, 13, 9, "#FBF2E6"); R(i + 1, 89, 12, 8, "#F3E8DA"); } R(0, 100, W0, 4, "#FBF2E6"); R(0, 100, W0, 1, "#FFFFFF"); R(0, 103, W0, 1, "#BFA594");
    // assoalho
    for (let j = 104, r = 0; j < H0; j += 6, r++){ const f = 26, d = (r * 11) % f; for (let i = -d; i < W0; i += f){ const q = hash(i + 60, r, 504), t = ["#B98A60", "#B28259", "#C09268", "#AB7C54"][q % 4]; R(i, j, f, 6, t); R(i, j, f, 1, sh(t, .14)); R(i, j + 5, f, 1, sh(t, -.24)); R(i, j, 1, 6, sh(t, -.24)); P(i + 6 + q % 12, j + 2, sh(t, -.14)); P(i + 7 + q % 12, j + 3, sh(t, -.1)); } } R(0, 104, W0, 2, "rgba(58,34,78,.22)");
    // tapete redondo de crochê
    for (const [rx, ry, cor] of [[36, 7.6, "#8E4A62"], [35, 7, "#D98AA0"], [31, 6, "#F1BBC6"], [27, 5, "#D98AA0"], [23, 4.2, "#F6D3D6"], [14, 2.4, "#EDB0BE"]]) elip50(48, 126, rx, ry, cor);
    for (let i = 0; i < 34; i++){ const a = i / 34 * Math.PI * 2; P(Math.round(48 + Math.cos(a) * 33), Math.round(126 + Math.sin(a) * 6.6), i % 2 ? "#F9DDE2" : "#B9647E"); }
    // cortina de veludo do provador
    const vel = ["#4B3A7A", "#5E4A96", "#735DB0", "#8D78C8", "#A996DC"]; for (let i = 5; i < 19; i++){ const q = [1, 2, 4, 3, 1, 0, 2, 4, 3, 1, 0, 2, 3, 1][i - 5]; R(i, 8, 1, i < 17 ? 96 : 93, vel[q]); }
    for (let i = 5; i < 19; i++){ const h = Math.abs(i - 11) > 5 ? 0 : 1; R(i, 62, 1, 3, h ? "#CFA048" : "#A97B34"); P(i, 62, "#F3DC9A"); } R(17, 64, 2, 5, "#CFA048"); R(17, 69, 2, 2, "#8A6228"); R(5, 102, 13, 2, "rgba(42,31,51,.35)"); R(3, 6, 20, 2, "#CFA048"); R(3, 6, 20, 1, "#F3DC9A"); for (let i = 6; i < 19; i += 4) R(i, 5, 2, 4, "#A97B34"); R(22, 5, 3, 4, "#EBCB7C");
    // vaso com costela-de-adão
    elip50(82, 106, 9, 2, "rgba(58,34,78,.28)"); mapa43(76, 93, [".oooooooooo.", "olTTTttttEEo", "ollTtttttEEo", ".oooooooooo.", ".olTtttttEo.", ".olTtttttEo.", ".olTttttEEo.", "..olttttEo..", "..olttttEo..", "..otttEEEo..", "...oooooo..."], { o: "#5A2F2C", l: "#E8AC92", T: "#D28A70", t: "#C0705A", E: "#8E4A42" });
    const v = ["#2E5440", "#3E6B46", "#5A8E52", "#7FB26A", "#A9CC82"];
    const folha = (a, n, w, g) => { const c = Math.cos(a), s = Math.sin(a); for (let j = -26; j <= 4; j++) for (let i = -17; i <= 17; i++){ const u = (i * s - j * c), q = i * c + j * s, f = u / n, lar = w * Math.sin(Math.PI * Math.pow(clamp(f, 0, 1), .8)); if (f < 0 || f > 1 || Math.abs(q) > lar + .2) continue; P(82 + i, 95 + j, Math.abs(q) > lar - .7 ? v[0] : Math.abs(q) < .5 ? v[3] : v[clamp((q < 0 ? 3 : 1) + g, 0, 4)]); } };
    folha(-1.15, 15, 3.2, 0); folha(1.15, 13, 3.2, 0); folha(-.75, 20, 3.6, 0); folha(.72, 18, 3.6, 0); folha(-.36, 24, 3.8, 0); folha(.38, 23, 3.8, 0); folha(0, 27, 4, 1);
    // luz macia entrando de lado
    for (let j = 8; j < 104; j++){ const a = Math.round(58 - j * .32); x.globalAlpha = .13 * (1 - j / 130); R(a, j, 17, 1, "#FFF6DC"); R(a + 22, j, 7, 1, "#FFF6DC"); } x.globalAlpha = 1;
  });
  return (cenaEsp50 = c);
};
// bebê: 22 x 21, sentado de frente. k = dorme | acordado | chora | feliz
function bebeSentado50(L, k, grande){
  return sprite(["bebe50", L.pele, L.cabelo, L.roupa | 0, k, grande ? 1 : 0].join(":"), 22, 21, (x, y) => {
    const s = PELES[L.pele], sD = mix(s, "#8A4A52", .28), sL = mix(s, "#FFF1DC", .24), h = CABELOS[L.cabelo], hL = mix(h, "#FFF1C4", .16), hD = mix(h, "#2A1F33", .35), r = ROUPAS[(L.roupa | 0) % ROUPAS.length], rL = mix(r, "#FFF6E6", .45), rD = mix(r, "#3A2A52", .32), bo = mix(s, "#E05A70", .45);
    // corpo: macacãozinho com gola e barriguinha
    for (const [a, b, w] of [[6, 12, 10], [5, 13, 12], [5, 14, 12], [4, 15, 14], [4, 16, 14], [4, 17, 14], [5, 18, 12]]) R(x + a, y + b, w, 1, r); R(x + 7, y + 13, 5, 4, rL); R(x + 14, y + 13, 2, 5, rD); R(x + 5, y + 18, 12, 1, rD); R(x + 10, y + 15, 1, 1, "#FFFFFF"); R(x + 10, y + 17, 1, 1, "#FFFFFF");
    // bracinhos
    const alto = k === "feliz" ? -2 : 0; R(x + 3, y + 13 + alto, 2, 3, r); R(x + 17, y + 13 + alto, 2, 3, rD); R(x + 1, y + 14 + alto * 2, 2, 2, s); R(x + 19, y + 14 + alto * 2, 2, 2, sD); if (alto){ R(x + 2, y + 12, 2, 2, r); R(x + 18, y + 12, 2, 2, rD); }
    // perninhas pra frente e solas dos pés
    R(x + 3, y + 17, 5, 3, rL); R(x + 14, y + 17, 5, 3, r); for (const a of [2, 16]){ R(x + a, y + 17, 4, 4, s); R(x + a, y + 17, 4, 1, sL); R(x + a + 3, y + 18, 1, 3, sD); P(x + a + 1, y + 19, bo); P(x + a + 2, y + 19, bo); }
    // cabeça
    for (const [j, a, w] of [[1, 7, 8], [2, 5, 12], [3, 4, 14], [4, 4, 14], [5, 3, 16], [6, 3, 16], [7, 3, 16], [8, 3, 16], [9, 4, 14], [10, 4, 14], [11, 6, 10]]) R(x + a, y + j, w, 1, s); R(x + 2, y + 7, 1, 2, s); R(x + 19, y + 7, 1, 2, sD); R(x + 6, y + 3, 5, 2, sL); R(x + 17, y + 5, 1, 5, sD); R(x + 6, y + 11, 10, 1, sD); R(x + 7, y + 12, 8, 1, mix(sD, r, .3));
    // cabelinho: um topete; mais cheio quando já engatinha (com a sombra dele na testa)
    R(x + 6, y + 3, 9, 1, sD); for (const a of [8, 11, 12]) P(x + a, y + 4, sD); if (grande){ R(x + 5, y + 4, 12, 1, sD); P(x + 9, y + 5, sD); P(x + 13, y + 5, sD); }
    R(x + 9, y, 4, 1, h); R(x + 7, y + 1, 8, 1, h); R(x + 6, y + 2, 9, 1, h); P(x + 8, y + 3, h); P(x + 11, y + 3, h); P(x + 12, y + 3, h); R(x + 8, y + 1, 3, 1, hL); P(x + 14, y + 2, hD); P(x + 12, y + 1, hD); if (grande){ R(x + 5, y + 2, 12, 2, h); R(x + 4, y + 3, 2, 4, h); R(x + 16, y + 3, 2, 4, hD); R(x + 7, y + 2, 4, 1, hL); P(x + 9, y + 4, h); P(x + 13, y + 4, h); }
    // carinha
    const o = "#2A1F33"; R(x + 5, y + 9, 2, 1, bo); R(x + 15, y + 9, 2, 1, bo);
    if (k === "dorme"){ R(x + 6, y + 8, 3, 1, o); R(x + 13, y + 8, 3, 1, o); R(x + 10, y + 10, 2, 1, sD); }
    else if (k === "chora"){ R(x + 6, y + 7, 3, 1, o); R(x + 13, y + 7, 3, 1, o); R(x + 9, y + 9, 4, 2, "#8E3348"); R(x + 10, y + 10, 2, 1, "#E88A98"); for (const a of [7, 14]){ P(x + a, y + 8, "#BFE4F2"); R(x + a, y + 9, 1, 2, "#8EC8E4"); } }
    else { for (const a of [7, 13]){ R(x + a, y + 6, 2, 3, o); P(x + a, y + 6, "#FFFFFF"); P(x + a + 1, y + 8, "#6A5A80"); } if (k === "feliz"){ R(x + 9, y + 9, 4, 1, "#8E3348"); R(x + 10, y + 10, 2, 1, "#E88A98"); } else R(x + 10, y + 10, 2, 1, "#A04A5A"); P(x + 11, y + 8, sD); }
  });
}
function retratoBebe50(x, fid, L, fase, t){
  let k = "acordado"; try { comBebe(fid, () => { const e = bebeEstado(t); if (e && e.k) k = e.k; }); } catch (_){}
  const g = fase === "engatinhando", pisca = k === "acordado" && Date.now() % 3400 < 150, s = bebeSentado50(L, pisca ? "dorme" : k, g), z = 2, pulo = k === "feliz" && Math.floor(Date.now() / 260) % 2 ? 1 : 0, cx = 47, by = 129;
  x.drawImage(s.c, 0, 0, s.c.width, s.c.height, Math.round(cx - s.c.width * z / 2), by - s.c.height * z - pulo, s.c.width * z, s.c.height * z);
  const b = sprite("bola50", 7, 7, (ox, oy) => { bola49(ox + 3, oy + 3, 3, "#D9745E"); R(ox + 3, oy, 1, 7, "#FBF3E4"); R(ox, oy + 3, 7, 1, "#E9B95A"); P(ox + 1, oy + 1, "#F6C2AE"); P(ox + 5, oy + 5, "#A9513F"); }); // brinquedo do lado
  x.drawImage(b.c, 0, 0, b.c.width, b.c.height, 73, 116, b.c.width * 1.5, b.c.height * 1.5);
  if (k === "dorme"){ x.fillStyle = "#6E5CA0"; for (const [a, c, m] of [[68, 78, 5], [75, 68, 4]]){ const d = Math.round(Math.sin(Date.now() / 600 + a) * 1.5); x.fillRect(a, c + d, m, 1); for (let i = 0; i < m; i++) x.fillRect(a + m - 1 - i, c + d + i, 1, 1); x.fillRect(a, c + d + m - 1, m, 1); } }
}

// ---------------------------------------------------------------------
// 6. Lote vazio (modo "do zero"): o mesmo gramado rico do jardim, com matinho, florzinhas e um pouco de terra
// ---------------------------------------------------------------------
drawTerreno = function(est, chuva){
  const gp = GRAMAS[est] || GRAMAS.primavera, g = gp.g, gD = gp.gD, gL = gp.gL, mD = mix(g, gD, .55), mL = mix(g, gL, .5), ter = mix("#A98660", g, est === "inverno" ? .45 : .3), terD = mix("#86674A", g, .3);
  R(0, 0, W * T, H * T, g);
  // manchas largas de luz e sombra, pra não ficar liso
  for (let i = 0; i < 26; i++){ const q = hash(i, 3, 505), cx = q % (W * T), cy = (q >>> 9) % (H * T), rx = 12 + (q >>> 18) % 16, ry = 5 + (q >>> 22) % 6; for (let y = -ry; y <= ry; y++){ const w = Math.round(rx * Math.sqrt(1 - y * y / (ry * ry + 1))) + hash(i, y + 20, 506) % 4; R(cx - w, cy + y, w * 2, 1, i % 2 ? mix(g, gL, .16) : mix(g, gD, .1)); } }
  for (let ty = 0; ty < H; ty++) for (let tx = 0; tx < W; tx++){
    const px = tx * T, py = ty * T;
    for (let i = 0; i < 2; i++){ const q = hash(tx, ty, 100 + i); R(px + q % 12, py + (q >>> 4) % 13, 3 + (q >>> 9) % 3, 2 + (q >>> 12) % 2, i ? mL : mD); }
    for (let i = 0; i < 8; i++){ const q = hash(tx, ty, i), ax = px + 1 + q % 14, ay = py + (q >>> 5) % 14; if (i % 3 === 0){ P(ax, ay, gL); P(ax - 1, ay + 1, gD); P(ax + 1, ay + 1, gD); } else if (i % 3 === 1){ P(ax, ay, gL); P(ax, ay + 1, gD); } else P(ax, ay, gD); }
    const k = hash(tx, ty, 120);
    if (k % 4 === 0){ const ax = px + 2 + k % 11, ay = py + 2 + (k >>> 6) % 11; P(ax, ay, gL); P(ax + 1, ay, gL); P(ax, ay + 1, gL); P(ax + 1, ay + 1, mD); }
    if (k % 9 === 3){ const ax = px + 2 + (k >>> 3) % 10, ay = py + 3 + (k >>> 8) % 10; R(ax - 1, ay + 1, 5, 1, "rgba(20,45,30,.25)"); R(ax, ay, 3, 1, "#D6D0C6"); R(ax, ay + 1, 3, 1, "#A9A29A"); P(ax + 1, ay - 1, "#E4DFD6"); }
    if (k % 6 === 1){ const ax = px + 3 + (k >>> 4) % 10, ay = py + 6 + (k >>> 9) % 8, e = mix(gD, "#2A3A2E", .25); R(ax - 2, ay + 1, 6, 1, "rgba(20,45,30,.2)"); for (const [dx, h, c] of [[-2, 2, gD], [-1, 4, e], [0, 5, gL], [1, 4, gD], [2, 5, g], [3, 2, e]]) R(ax + dx, ay - h + 1, 1, h, c); P(ax, ay - 4, sh(gL, .15)); } // moitinha de mato
    if (k % 47 === 5) for (let j = 0; j < 7; j++) for (let i = 0; i < 14; i++){ const d = Math.hypot((i - 6.5) / 6.8, (j - 3) / 3.4); if (d < .72 || (d < 1.05 && hash(tx * 9 + i, ty * 9 + j, 507) % 2)) P(px + 1 + i, py + 5 + j, hash(i, j, k) % 6 ? ter : terD); } // terrinha aparecendo
    for (let i = 0; i < gp.nFlor; i++){
      const q = hash(tx, ty, 20 + i); if (q % gp.raro || q % 5 > 1) continue; const fx = px + 2 + (q >>> 3) % 12, fy = py + 2 + (q >>> 7) % 11, cor = gp.flores[(q >>> 11) % gp.flores.length];
      if (gp.folhas){ R(fx, fy, 2, 1, cor); P(fx + ((q >>> 13) % 2), fy + 1, sh(cor, -.2)); } else if (gp.geada){ P(fx, fy, cor); if (q % 3 === 0) P(fx + 1, fy, "#DDE7EA"); } else { P(fx, fy - 1, cor); P(fx - 1, fy, cor); P(fx + 1, fy, cor); P(fx, fy, (q >>> 14) % 2 ? "#FFE08A" : "#FFFFFF"); P(fx, fy + 1, "#4F9050"); }
    }
  }
  if (chuva){ ctx.fillStyle = "rgba(30,50,90,.13)"; ctx.fillRect(0, 0, W * T, H * T); for (let ty = 1; ty < H - 1; ty++) for (let tx = 1; tx < W - 1; tx++){ const q = hash(tx, ty, 78); if (q % 17 === 0) poca36(tx * T + 1 + (q >>> 8) % 5, ty * T + 3 + (q >>> 4) % 8, 6 + (q >>> 12) % 7, 3 + (q >>> 16) % 3); } }
};

// ---------------------------------------------------------------------
// 7. Entrega: moto, caixa de pizza e maleta de quem sai pra trabalhar
// ---------------------------------------------------------------------
sprite = (f0 => function(k, w, h, fn, c){
  if (k.startsWith("moto14:")) fn = (x, y) => {
    const b = k === "moto14:undefined" ? "#C9525A" : k.slice(7), t = tons43(b.startsWith("#") ? b : "#C9525A");
    mapa43(x, y, ["yyyyyyy......kk.....", "yYYYYYy.......kk....", "yYrrYYz......cck....", "yYYYYYz.......Wt....", "zzzzzzzssss...ltt...", "..ddttsssssss.ltmF..", ".dllttttt.....lttm..", "dltttttttttttllttdd.", "dtkkktdddddddttkkkt.", ".kkgkk.dddddddkkgkk.", ".kgGgk........kgGgk.", "..kgk..........kgk.."],
      { y: "#F2CE6A", Y: "#E9B95A", z: "#B8842E", r: t.m, k: "#2E2A36", s: "#4B4658", c: "#C4C9D0", W: "#BBD9DE", l: t.l, t: t.m, m: t.d, d: t.dd, F: "#FFF1C4", g: "#6A6478", G: "#C4C9D0" });
  };
  else if (k === "caixa14") fn = (x, y) => { R(x, y, 9, 5, "#E3BE8C"); R(x, y, 9, 1, "#F6E0B8"); R(x, y + 2, 9, 1, "#C49A64"); R(x, y + 4, 9, 1, "#B0834E"); R(x + 3, y + 1, 3, 1, "#D2566E"); P(x + 4, y + 3, "#8A6228"); };
  else if (k === "maleta14") fn = (x, y) => { R(x + 2, y, 2, 1, "#4B3428"); R(x, y + 1, 6, 4, "#8A5A3C"); R(x, y + 1, 6, 1, "#B98A60"); R(x, y + 3, 6, 1, "#6B4429"); R(x + 2, y + 3, 2, 1, "#EBCB7C"); };
  return f0(k, w, h, fn, c);
})(sprite);

// ---------------------------------------------------------------------
// 8. Selinho do destino no cantinho da foto da viagem
// ---------------------------------------------------------------------
const SELO50 = {
  praia: [["...yy...", ".rrwwrr.", "rrwwwwrr", "rwwrrwwr", "....m...", "....m...", "..aamaa.", ".aaaaaa."], { r: "#D2566E", w: "#FBF3E4", m: "#946C48", a: "#E9CB8E", y: "#D2566E" }],
  cachoeira: [["ggVwVwgg", "GgVwbVgG", "GgVwVwgG", ".GVbwVG.", ".gVwVwg.", ".wwVwww.", "wbVwwVbw", ".bbbbbb."], { g: "#7FB26A", G: "#4F7F4C", V: "#A9CDE0", w: "#F6FAFA", b: "#6E9CC4" }],
  cidade: [["......y.", "..k..yy.", "..kk..y.", ".kkk.kk.", ".kyk.kyk", "kkkkkkkk", "kykykkyk", "kkkkkkkk"], { k: "#4F5684", y: "#F2CE6A" }],
  girassois: [["..yYyY..", ".YyyyyY.", "yyhHHhyy", "YyHhHhyY", "yyhHhHyy", ".YyyyyY.", "..YyYy..", "...gG..."], { y: "#F2C24E", Y: "#E09A34", h: "#6B4429", H: "#8A5A3C", g: "#7FB26A", G: "#4F7F4C" }],
  parque: [["...rrb...", ".yk...kb.", ".k.k.k.k.", "g...w...r", "gkkwpwkkr", "b...w...y", ".k.k.k.k.", ".gk.w.ky.", "...www..."], { k: "#9A8FB8", w: "#6A6090", p: "#D2566E", r: "#D2566E", b: "#6E9CC4", y: "#E9B95A", g: "#6FA67C" }]
};
iconeDestino = (f0 => function(d, x, y){ const s = SELO50[d]; if (!s) return f0(d, x, y); mapa43(x, y, s[0], s[1]); })(iconeDestino);
