"use strict";
// Casinha · v59: férias. Antes as 60 atividades dividiam quatro poses sorteadas; agora cada uma tem a sua cena.
//  - ATIV48[destino][atividade] diz onde cada pessoa fica (gente), o que aparece atrás (fundo), na mão (mao), na frente
//    (frente) e o que brilha por cima da noite (luz). hora = hora de cinema; cena = outro lugar (aquário, teatro, recife…).
//  - quem está noutro lugar some da paisagem dos outros até voltar.
// Só desenho: tempo, ganhos e dados continuam no 27-bairro (feAtiv).

// =====================================================================
// PEÇAS QUE SE REPETEM
// =====================================================================
const CORFOGO48 = ["#FF8FB8", "#FFD98A", "#8FE3C4", "#9FD3F2", "#C9A6F2", "#FFB27A"], CORLUZ48 = ["#FFD98A", "#F59AB4", "#8FE3C4", "#9FD3F2"];
const sobe48 = (tm, per, k) => ((tm / per + k) % 1 + 1) % 1;
function sombra48(x, by, w){ R(x - (w >> 1), by, w, 1, SOMB43); R(x - (w >> 1) + 1, by + 1, w - 2, 1, SOMB43L); }
function vira48(c, x, y, dir){ // folhinha virada pro outro lado
  if (dir > 0){ poe45(c, x, y); return; } ctx.save(); ctx.translate(x + c.width - 1, y - 1); ctx.scale(-1, 1); ctx.drawImage(c, 0, 0); ctx.restore();
}
function vapor48(x, y, tm, cor){ for (let k = 0; k < 3; k++){ const f = sobe48(tm, 1500, k / 3); ctx.globalAlpha = .65 * (1 - f); R(Math.round(x + Math.sin(f * 6 + k * 2) * 2), Math.round(y - f * 10), 2, 2, cor || "#FFFDF6"); } ctx.globalAlpha = 1; }
function notas48(x, y, tm, larg){ for (let k = 0; k < 3; k++){ const f = sobe48(tm, 2100, k / 3); ctx.globalAlpha = f < .15 ? f / .15 : 1 - f; pixNote(x + Math.sin(f * 5 + k * 2.4) * (larg || 9) + (k - 1) * 5, y - f * 24, ["#CECBF6", "#FFD98A", "#F9B4CB"][k]); } ctx.globalAlpha = 1; }
function coracoes48(x, y, tm){ for (let k = 0; k < 2; k++){ const f = sobe48(tm, 2400, k / 2); ctx.globalAlpha = f < .15 ? f / .15 : 1 - f; pixHeart(x - 2 + Math.sin(f * 5 + k * 3) * 5, y - f * 18, "#F0707A"); } ctx.globalAlpha = 1; }
function brilhos48(x, y, w, h, tm, n, s){ for (let i = 0; i < n; i++){ const q = hash(i, Math.floor(tm / 420), 640 + (s || 0)); if (q % 3) continue; const a = x + q % w, b = y + (q >>> 9) % h; P(a, b, "#FFFFFF"); if (q % 2){ P(a - 1, b, "#FFF1C2"); P(a + 1, b, "#FFF1C2"); P(a, b - 1, "#FFF1C2"); P(a, b + 1, "#FFF1C2"); } } }
function aro48(cx, cy, r, c){ const n = Math.ceil(r * 7); for (let i = 0; i < n; i++){ const a = i / n * Math.PI * 2; P(Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r), c); } }
// sol (ou lua) nascendo ou se pondo atrás do desenho do fundo
function solAtras48(x, y, r, cores){
  const oy = oyCena(), max = a => topo45 && topo45[a] != null ? topo45[a] - oy : 208;
  for (const [k, c] of cores) for (let dx = -k; dx <= k; dx++){ const a = x + dx; if (a < 0 || a > 287) continue; const h = Math.round(Math.sqrt(k * k - dx * dx)), y0 = y - h, y1 = Math.min(y + h, max(a) - 1); if (y1 >= y0) R(a, y0, 1, y1 - y0 + 1, c); }
}
function varal48(x0, y0, x1, y1, b, tm, passo){ // fio de luzinhas (acende por cima da noite)
  const L = Math.abs(x1 - x0), at = f => [Math.round(x0 + (x1 - x0) * f), Math.round(y0 + (y1 - y0) * f + Math.sin(f * Math.PI) * b)], l = [], n = Math.round(L / (passo || 9));
  for (let i = 0; i <= L; i++){ const [x, y] = at(i / L); P(x, y, "#3A2F44"); } for (let i = 0; i <= n; i++){ const [x, y] = at(i / n); l.push([x, y + 2, CORLUZ48[i % 4]]); } luzinhas45(l, tm, 1, 620);
}
function fogos48(tm, agua){
  for (let k = 0; k < 5; k++){
    const u = tm / (2300 + k * 170) + k * .37, v = Math.floor(u), f = u - v, q = hash(v, k, 620), x = 34 + q % 222, y = 18 + (q >>> 9) % 38, c = CORFOGO48[(q >>> 4) % 6];
    if (f < .22){ const g = f / .22, yy = Math.round(150 - (150 - y) * (1 - (1 - g) * (1 - g))); R(x, yy, 1, 4, "#FFF6DC"); R(x, yy + 4, 1, 4, mix(c, "#3A2F50", .4)); continue; }
    const g = (f - .22) / .78, r = 28 * (1 - Math.pow(1 - g, 3)), a = g < .5 ? 1 : 1 - (g - .5) / .5, claro = mix(c, "#FFFFFF", .45);
    if (g < .35) halo45(x, y, 46, rgb45(c), (1 - g / .35) * .7);
    if (agua){ ctx.globalAlpha = a * .5; for (let i = 0; i < 6; i++) R(x - 7 + hash(i, v, 621) % 9, 97 + i * 6, 4 + hash(i, k, 622) % 6, 1, c); }
    ctx.globalAlpha = a;
    for (let i = 0; i < 20; i++){ const an = i / 20 * Math.PI * 2 + q % 7 * .1, co = Math.cos(an), si = Math.sin(an) * .94, rr = r * (i % 2 ? 1 : .6), px = x + co * rr, py = y + si * rr + g * g * 9; R(Math.round(px), Math.round(py), 2, 2, i % 2 ? c : claro); if (g > .08) P(Math.round(px - co * 4), Math.round(py - si * 4), claro); if (g > .16 && g < .7) P(Math.round(px - co * 7), Math.round(py - si * 7), c); }
    ctx.globalAlpha = 1;
  }
}
// ---- coisas na mão ----
const MAO48 = {
  coco: [["...rr", "..r..", "..r..", ".ooo.", "oWWWo", "ogllo", "oglmo", ".ooo."], { o: "#3B4A34", r: "#F28FA8", W: "#FFFDF4", g: "#6FA05A", l: "#8CBB6C", m: "#557F48" }],
  acai: [["..y.r..", ".yWrRr.", "oppPppo", "oWWWWWo", ".oLLLo.", "..ooo.."], { o: "#4A2F44", y: "#F2CE6A", W: "#FFF6E8", r: "#D2485A", R: "#F6A0A8", p: "#5B3566", P: "#80508C", L: "#D9C9BE" }],
  tigela: [["..s.s..", ".......", "ollyllo", "oWWWWWo", ".oLLLo.", "..ooo.."], { o: "#5A3B3A", l: "#E9A64E", y: "#FBE0A0", W: "#F4E8D2", L: "#CDB99C", s: "rgba(255,255,255,.7)" }],
  taca: [["ooooo", "oPppo", "oPppo", ".opo.", "..o..", ".ooo."], { o: "#5A4A6A", P: "#B070B8", p: "#7F3F86" }],
  quente: [["..oooo..", ".oPPPPo.", "orRrRrro", "obyByBbo", ".obbbbo.", "..oooo.."], { o: "#6A3A2A", P: "#F2CE92", r: "#B9483C", R: "#DD7360", b: "#D99C56", B: "#E9B870", y: "#F6D77A" }],
  livro: [[".oooo.oooo.", "oWWWWoWWWWo", "oWggWoWggWo", "oWWWWoWWWWo", "oWggWoWggWo", "oWWWWoWWWWo", "occccocccco"], { o: "#4A3448", W: "#FFFDF4", g: "#B9AEB8", c: "#C4504A" }],
  sacola: [[".oooo.", ".o..o.", "oooooo", "oclcco", "occcdo", "oWWWdo", "occcdo", "oooooo"], { o: "#3A2F44", c: "#E07A92", l: "#F6B6C4", d: "#B85A76", W: "#FFF6F0" }],
  sacola2: [[".oooo.", ".o..o.", "oooooo", "oclcco", "occcdo", "oWWWdo", "occcdo", "oooooo"], { o: "#33304A", c: "#5F9AA8", l: "#A6D0D2", d: "#467884", W: "#FFF6F0" }],
  maca: [["..gg.", ".oko.", "orRro", "orrro", ".ooo."], { o: "#6A2430", g: "#6FA05A", k: "#5A3B2A", r: "#D2485A", R: "#F6A0A8" }],
  espeto: [["oo", "bo", "o.", "m.", "m.", "m.", "m."], { o: "#6A3A2A", b: "#B9703C", m: "#8A6246" }]
};
function mao48(k, x, y, corta){ const [l, p] = MAO48[k]; mapa43(x, y, corta ? l.slice(corta) : l, p); }
// ---- móveis e barracas de rua ----
function barraca48(x, by, w, A, B, itens, quem, tm){
  const m = MAD43; R(x - 1, by, w + 6, 2, SOMB43); R(x + 2, by - 36, w - 4, 22, mix(A, "#2E2440", .74)); R(x + 2, by - 36, w - 4, 5, mix(A, "#2E2440", .84));
  for (const a of [x, x + w - 4]){ R(a, by - 40, 4, 40, m.o); R(a + 1, by - 40, 2, 40, m.m); R(a + 1, by - 40, 1, 40, m.ll); }
  const vend = () => blitAvatar(GENTE48[quem], x + (w >> 1), by - 15, "down", 0, Math.floor((tm || 0) / 2300 + x) % 4 === 0 ? "arms" : Math.floor((tm || 0) / 800) % 2 ? "breath" : "stand"); if (quem) vend();
  R(x - 2, by - 16, w + 4, 16, m.o); R(x - 1, by - 12, w + 2, 11, m.m); for (let i = 6; i < w + 2; i += 7){ R(x - 1 + i, by - 12, 1, 11, m.dd); R(x + i, by - 12, 1, 11, m.l); } R(x - 1, by - 15, w + 2, 3, m.l); R(x - 1, by - 15, w + 2, 1, m.ll); R(x - 1, by - 12, w + 2, 1, SOMB43);
  itens(x + 1, by - 15, w - 2, tm || 0); if (quem) clipRect(x, by - 40, w, 17, vend); toldo43(x - 3, w + 6, by - 48, A, B);
}
const vaso48 = (x, by, c) => { const t = tons43(c); mapa43(x, by - 8, [".ooo.", "olllo", ".omo.", "olmmo", "olmdo", "olmdo", ".ddo.", ".ooo."], { o: t.o, l: t.ll, m: t.m, d: t.d }); };
const cesto48 = (x, by) => mapa43(x, by - 7, ["..oooo..", ".o....o.", "oooooooo", "olmlmlmo", "omlmlmlo", ".olmlmo.", "..oooo.."], { o: "#6A4934", l: "#EBCB92", m: "#C99A5C" });
const ITENS48 = {
  coco(x, y, w){ for (let l = 0; l < 2; l++) for (let i = 0; i < 6 - l; i++){ if (l && i > 0 && i < 4) continue; const a = x + 5 + i * 7 + l * 4, b = y - 3 - l * 5; disco(a, b, 3, "#3B4A34"); disco(a, b, 3, "#6FA05A"); disco(a - 1, b - 1, 1, "#A9CE86"); P(a + 2, b + 2, "#3B4A34"); } for (let i = 4; i < w - 2; i += 8){ R(x + i, y - 21, 1, 3, "#CDB99C"); disco(x + i, y - 16, 2, "#557F48"); P(x + i - 1, y - 17, "#A9CE86"); } },
  acai(x, y, w){ for (let i = 2, k = 0; i < w - 8; i += 10, k++){ if (k === 2){ R(x + i, y - 9, 7, 9, "#3A2F44"); R(x + i + 1, y - 8, 5, 5, "#80508C"); R(x + i + 1, y - 8, 1, 5, "#C9A6E0"); R(x + i + 1, y - 2, 5, 1, "#8C8494"); continue; } mao48("acai", x + i, y - 8); } for (let i = 3, k = 0; i < w - 4; i += 7, k++){ const c = ["#D2485A", "#F2CE6A", "#7FA652", "#E07A92"][k % 4]; R(x + i, y - 21, 1, 3, "#CDB99C"); disco(x + i, y - 16, 2, c); } },
  festa(x, y, w, tm){ for (let i = 2, k = 0; i < w - 8; i += 9, k++){ xicara44(x + i, y, ["#C4504A", "#5F86A8", "#E9B64C"][k % 3]); vapor48(x + i + 2, y - 6, tm + k * 400); } for (let i = 2, k = 0; i < w - 4; i += 7, k++){ R(x + i, y - 21, 1, 4, "#CDB99C"); mapa43(x + i - 1, y - 17, ["rWr", "WrW", "rWr"], { r: "#D2485A", W: "#FFF6EC" }); } },
  arte(x, y, w){ for (let i = 1, k = 0; i < w - 6; i += k % 2 ? 9 : 7, k++) k % 2 ? cesto48(x + i, y) : vaso48(x + i, y, ["#D2645A", "#4F9AA6", "#E9B64C", "#8C7296"][(k >> 1) % 4]); for (let i = 4; i < w - 2; i += 6){ const c = ["#F2A9BC", "#8FE3C4", "#FFD98A", "#9FD3F2"][(i >> 1) % 4]; R(x + i, y - 20, 1, 6, "#CDB99C"); disco(x + i, y - 13, 1, c); } },
  malha(x, y, w){ const cs = ["#C4504A", "#5F86A8", "#6B9A6A", "#E9B64C", "#A8668A"]; for (let i = 1, k = 0; i < w - 9; i += 11, k++) for (let j = 0; j < 2; j++){ const t = tons43(cs[(k * 2 + j) % 5]); R(x + i, y - 4 - j * 4, 10, 4, t.o); R(x + i + 1, y - 3 - j * 4, 8, 2, t.m); for (let q = 0; q < 8; q += 2) P(x + i + 1 + q, y - 3 - j * 4, t.ll); } for (let i = 2, k = 2; i < w - 4; i += 8, k++){ const t = tons43(cs[k % 5]); R(x + i, y - 21, 4, 11, t.o); R(x + i, y - 21, 3, 10, t.m); for (let q = 0; q < 9; q += 3) R(x + i, y - 20 + q, 3, 1, t.ll); } },
  comida(x, y, w, tm){ for (let i = 1, k = 0; i < w - 9; i += 12, k++){ const c = ["#E9A64E", "#C4604A", "#7FA652"][k % 3]; R(x + i, y - 5, 11, 5, "#3A3444"); R(x + i + 1, y - 4, 9, 3, "#8C8494"); R(x + i + 1, y - 5, 9, 2, c); R(x + i + 2, y - 5, 3, 1, mix(c, "#FFF1C4", .5)); vapor48(x + i + 5, y - 8, tm + k * 500); } for (let i = 3; i < w - 2; i += 9){ R(x + i, y - 21, 1, 3, "#CFC9D2"); disco(x + i, y - 17, 1, "#CFC9D2"); } }
};
function mesaVela48(x, by, tm, centro){ // mesa redonda de toalha branca
  const t = tons43("#F4EADB"); elipse43(x, by, 14, 2, SOMB43); for (let j = 0; j < 9; j++){ const w = 13 - Math.round(Math.abs(j - 2) * .25); R(x - w - 1, by - 10 + j, w * 2 + 2, 1, t.o); for (let i = -w; i < w; i++) P(x + i, by - 10 + j, (i + 40) % 6 < 1 ? t.d : (i + 40) % 6 < 3 ? t.ll : t.m); } elipse43(x, by - 11, 14, 4, t.o); elipse43(x, by - 12, 14, 4, t.o); elipse43(x, by - 12, 13, 3, "#FFFCF2"); R(x - 8, by - 9, 14, 1, t.d);
  if (centro === "fondue"){ R(x - 5, by - 19, 10, 7, "#4A2A34"); R(x - 4, by - 18, 8, 5, "#C4504A"); R(x - 4, by - 18, 1, 5, "#F09A8A"); R(x - 4, by - 19, 8, 2, "#F6D77A"); R(x - 3, by - 19, 3, 1, "#FFF1C2"); R(x + 5, by - 17, 3, 1, "#4A2A34"); vapor48(x, by - 22, tm); for (const [a, b] of [[-10, -13], [9, -13]]){ R(x + a - 1, by + b, 4, 2, "#D9A05C"); R(x + a - 1, by + b, 3, 1, "#F2CE92"); } }
  else if (centro === "cafe") mapa43(x - 8, by - 29, [".......yy.......", ".......yy.......", ".....pp..gg.....", "....oppoogg.....", "...oWWWWWWWWo...", "....oooooooo....", ".......yy.......", "...cc..yy..rr...", "..occoppggorro..", ".oWWWWWWWWWWWWo.", "..oooooooooooo..", ".......yy.......", "..bb...yy...pp..", ".obboccyyggoppo.", "oWWWWWWWWWWWWWWo", ".oooooooooooooo.", "......oyyo......"], { o: "#8A6A78", W: "#FFFFFF", y: "#E0B45A", p: "#F2A0B8", g: "#9CCB8C", c: "#A9744C", r: "#E0606E", b: "#8FC4E4" });
  else { for (const s of [-1, 1]){ R(x + s * 9 - 3, by - 14, 6, 3, "#C9BDB4"); R(x + s * 9 - 2, by - 14, 4, 1, "#FFFFFF"); P(x + s * 9, by - 14, s < 0 ? "#C4604A" : "#7FA652"); mapa43(x + s * 4 - 1, by - 18, ["oro", "oro", ".o.", ".o."], { o: "#B8C4CE", r: "#A8435A" }); } const f = Math.floor(tm / 140) % 2; R(x - 1, by - 20, 2, 7, "#FFF1DC"); R(x - 1, by - 20, 1, 7, "#FFFFFF"); R(x - 1, by - 23 + f, 2, 3 - f, "#F6B24A"); P(x - f, by - 23, "#FFF0B0"); R(x - 2, by - 14, 4, 1, "#C99A4C"); }
}
function bike48(x, by, d, tm, cor){
  const c = tons43(cor), a0 = tm / 150 * d, L = (u, v, p, q, k) => { linha45(x + u * d, by + v, x + p * d, by + q, c.o, 2); linha45(x + u * d, by + v, x + p * d, by + q, k || c.m); };
  R(x - 14, by + 1, 28, 1, SOMB43); for (const a of [-9, 9]){ const cx = x + a * d, cy = by - 6; aro48(cx, cy, 6, "#2B2533"); aro48(cx, cy, 5, "#5A5366"); for (let k = 0; k < 3; k++){ const an = a0 + k * Math.PI / 3; linha45(Math.round(cx - Math.cos(an) * 4), Math.round(cy - Math.sin(an) * 4), Math.round(cx + Math.cos(an) * 4), Math.round(cy + Math.sin(an) * 4), "#B8B0BC"); } P(cx, cy, "#2B2533"); }
  L(-9, -6, -1, -5); L(-9, -6, -4, -13); L(-4, -13, -1, -5); L(-4, -12, 6, -13); L(-1, -5, 6, -13); L(9, -6, 6, -16, c.l); R(x - 4 * d - 3, by - 15, 7, 2, "#3A2F44"); L(6, -17, 4, -18, "#3A2F44"); mapa43(x + (d > 0 ? 7 : -13), by - 18, ["oooooo", "olmlmo", ".omlo."], { o: "#6A4934", l: "#EBCB92", m: "#C99A5C" });
}
function cavalo48(x, by, d, tm, cor){
  const f = Math.floor(tm / 130) % 4, t = tons43(cor), cr = "#4A2F2A";
  const c = peca45("cav" + cor + f, 42, 34, () => {
    const pernas = [[0, 0, 0, 0], [-2, 2, 2, -2], [0, 0, 0, 0], [2, -2, -2, 2]][f]; [[8, 1], [12, 0], [24, 1], [28, 0]].forEach(([a, tras], i) => { const e = pernas[i], c1 = tras ? t.dd : t.d; for (let j = 0; j < 12; j++) R(Math.round(a + e * j / 12), 20 + j, 3, 1, j > 9 ? "#3A2A30" : j > 7 ? "#F4E8D2" : c1); });
    elipse43(18, 17, 12, 6, t.m); elipse43(17, 14, 9, 2, t.l); elipse43(18, 21, 10, 2, t.d); disco(27, 15, 5, t.m);
    for (let j = 0; j < 12; j++){ const a = Math.round(26 + j * .62); R(a, 14 - j, 7 - Math.round(j * .2), 1, t.m); R(a + 5 - Math.round(j * .2), 14 - j, 1, 1, t.d); R(a - 1, 14 - j, 2, 1, cr); }
    R(32, 2, 7, 5, t.m); R(32, 2, 6, 1, t.l); R(36, 4, 5, 4, t.d); R(37, 4, 4, 1, t.l); P(39, 6, "#3A2A30"); P(35, 3, "#2A1F2A"); R(33, 0, 1, 2, t.l); R(35, 0, 1, 2, t.m); R(31, 0, 2, 4, cr);
    for (let j = 0; j < 12; j++) R(Math.round(6 - Math.sin(j / 11 * 2.4) * 4), 13 + j, 3 - (j > 9 ? 1 : 0), 1, j % 4 ? cr : "#6A4338");
    R(12, 11, 11, 7, "#C4504A"); R(12, 11, 11, 1, "#F09A8A"); R(12, 16, 11, 1, "#F6D77A"); R(14, 9, 8, 3, "#6A4934"); R(14, 9, 8, 1, "#A97A58"); R(37, 7, 1, 1, cr); linha45(24, 9, 36, 6, "#5A3B2A");
  });
  R(x - 14, by, 30, 1, SOMB43); R(x - 12, by + 1, 26, 1, SOMB43L); vira48(c, x - (d > 0 ? 18 : 23), by - 32 - (f % 2), d);
}
function vara48(x, y, d, xb, yb, tm, i){ // vara, linha e boia; de vez em quando o peixe pula
  const px = x + d * 17, py = y - 17, u = tm / 4600 + i * .43, f = u - Math.floor(u), puxa = f > .72; linha45(x - d, y + 1, px, py - (puxa ? 0 : 1), "#6A4934"); linha45(x, y, px - d * 5, py + 4, "#A97A58");
  for (let k = 0; k <= 14; k++){ const g = k / 14; P(Math.round(px + (xb - px) * g), Math.round(py + (yb - py) * g + Math.sin(g * Math.PI) * (puxa ? 0 : 5)), "rgba(255,255,255,.75)"); }
  const b = yb + Math.round(Math.sin(tm / 330 + i) * .7) + (puxa ? 1 : 0); R(xb - 1, b - 2, 3, 2, "#D2485A"); R(xb - 1, b, 3, 1, "#FFFFFF"); const g = sobe48(tm, 1500, i * .5); ctx.globalAlpha = (1 - g) * .8; R(Math.round(xb - 4 - g * 5), b + 1, 3, 1, "#E8F9F2"); R(Math.round(xb + 2 + g * 5), b + 1, 3, 1, "#E8F9F2"); ctx.globalAlpha = 1;
  if (puxa){ const q = (f - .72) / .28; peixe48(Math.round(xb + 8 + q * 14), Math.round(b - Math.sin(q * Math.PI) * 17), "#E9A64E", 1); for (let k = 0; k < 4; k++) P(xb + 6 + k * 2, Math.round(b - 2 - Math.sin(q * Math.PI) * (3 + k % 2 * 3)), "#FFFFFF"); }
}
// ---- bichos ----
function peixe48(x, y, cor, d){ const t = tons43(cor), l = ["..oooo..o", ".ollmmooc", "olkmmmmcc", "ommmmmmcc", ".omdddooc", "..oooo..o"]; mapa43(x, y, d > 0 ? l.map(s => s.split("").reverse().join("")) : l, { o: t.o, l: t.ll, m: t.m, d: t.d, c: t.l, k: "#2A1F2A" }); }
function golfinho48(x, y, q, d){ // q = -2 (subindo) … 2 (descendo)
  const c = peca45("golf" + q, 40, 36, () => {
    const a = q * .42, co = Math.cos(a), si = Math.sin(a), at = (s, v) => { const w = v + s * s * .02; return [Math.round(20 + s * co - w * si), Math.round(17 + s * si + w * co)]; }, pinta = (s, v, k) => P(...at(s, v), k);
    for (let s = -14; s <= 11; s += .4){ const w = s > 6 ? 3 - (s - 6) * .34 : s > -3 ? 4 : 4 + (s + 3) * .32; for (let v = -w; v <= w; v += .4) pinta(s, v, v > w * .3 ? "#EAF3F4" : v < -w * .5 ? "#7E9DBA" : "#5E7C9A"); }
    for (let s = 11; s <= 15; s += .4) for (let v = 0; v <= 1; v += .5) pinta(s, v, v > .5 ? "#EAF3F4" : "#5E7C9A");
    for (let k = 0; k <= 5; k += .4) for (let s = -3 - k * .7; s <= 3 - k * 1.3; s += .4) pinta(s, -3.4 - k, "#46607C"); for (let k = 0; k <= 5; k += .4) for (let s = 1 - k; s <= 4 - k * 1.1; s += .4) pinta(s, 3 + k * .8, "#46607C");
    for (let k = 0; k <= 5; k += .4) for (const s of [-1, 1]) for (let g = 0; g <= 2; g += .5) pinta(-14 - k * .8 - g * .5, s * k * .9, "#46607C"); pinta(8, -.4, "#2A1F2A"); pinta(8.6, -.4, "#2A1F2A"); pinta(-1, -3.2, "#A9C3D6"); pinta(1, -3.4, "#A9C3D6");
  }); vira48(c, x - 20, y - 17, d);
}
function golfinhos48(tm, y0){ for (let k = 0; k < 3; k++){ const u = tm / 2300 + k * .36, v = Math.floor(u), f = (u - v) / .62, d = (v + k) % 2 ? -1 : 1, x0 = [70, 150, 112][k] + hash(v, k, 623) % 40, yy = y0 + k * 7 - 7, larg = 62; if (f > 1.25) continue; const xs = f < 0 ? 0 : x0 + d * f * larg - d * larg / 2;
  if (f <= 1){ const y = yy + 7 - Math.sin(f * Math.PI) * 32; clipRect(0, 0, 288, yy, () => golfinho48(Math.round(xs), Math.round(y), clamp(Math.round((f - .5) * 5), -2, 2), d)); for (let i = 0; i < 4; i++) P(Math.round(xs - d * (6 + i * 3)), Math.round(y + 6 + i * 2 + (tm / 60 + i) % 3), "#E8F9F2"); }
  for (const [px, g] of [[x0 - d * larg / 2, f / .3], [x0 + d * larg / 2, (f - .86) / .36]]) if (g > 0 && g < 1){ ctx.globalAlpha = 1 - g; for (let i = -3; i <= 3; i++) R(Math.round(px + i * (2 + g * 2.4)), Math.round(yy - 1 - Math.sin(g * Math.PI) * (9 - Math.abs(i) * 2)), 2, 2, i % 2 ? "#FFFFFF" : "#C2EDE8"); R(Math.round(px - 7 - g * 5), yy, 14 + Math.round(g * 10), 1, "#F4FBF6"); ctx.globalAlpha = 1; } } }
// ---- gente ----
const vivo48 = (i, tm) => ({ dir: "down", frame: 0, pose: Math.floor((tm + i * 700) / 2200) % 6 === 0 ? "blink" : Math.floor((tm + i * 400) / 800) % 2 ? "breath" : "stand" });
const sentado48 = (i, tm, come) => { const c = come && Math.floor((tm + i * 500) / 650) % 3 === 2; return { pose: c ? "sit" + come : "sit", frame: c ? 1 : 0 }; };
const danca48 = (i, tm) => ({ pose: Math.floor((tm + i * 260) / 520) % 2 ? "arms" : "stand", frame: Math.floor(tm / 260) % 2 ? 1 : 3 });
const lado48 = (cx, by, esp, o) => (i, n, tm) => ({ x: Math.round(cx + (i - (n - 1) / 2) * esp), by, ...vivo48(i, tm), ...(typeof o === "function" ? o(i, tm, n) : o) });
function vaivem48(x0, x1, by, vel, esp){ // passeia de um lado pro outro, um atrás do outro
  return (i, n, tm) => { const L = x1 - x0, u = (tm / 1000 * vel + 9999 - i * esp) % (2 * L), vai = u < L; return { x: Math.round(vai ? x0 + u : x1 - (u - L)), by, dir: vai ? "right" : "left", frame: Math.floor((tm + i * 90) / 115) % 4, pose: "stand" }; };
}
function mesaPra2(cx, by, come){ // um de cada lado da mesa; do terceiro em diante, atrás dela
  return (i, n, tm) => i < 2 ? { x: cx + (i ? 15 : -15), by: by - 3, dir: i ? "left" : "right", semSombra: 1, ...sentado48(i, tm, come || "eat") } : { x: cx - 8 + (i - 2) * 16, by: by - 13, dir: "down", ...sentado48(i, tm, come || "eat") };
}
const cadeiras48 = (cx, by, cor) => { cadeira44(cx - 14, by - 1, 1, cor || "#C4565E"); cadeira44(cx + 14, by - 1, -1, cor || "#C4565E"); };
function naAgua48(av, x, y, prof, tm, i, o){ // corpo cortado na linha d'água, com espuma e anéis
  const s = Math.round(Math.sin(tm / 380 + i * 1.7) * 1.3); clipRect(x - 14, y - 60, 28, 60, () => blitAvatar(av, x, y + prof + s, o && o.dir || "down", 0, o && o.pose || "stand"));
  R(x - 8, y - 1, 16, 2, "#F4FBF6"); R(x - 6, y + 1, 12, 1, "#AEE0DE"); const f = sobe48(tm, 1300, i * .4); ctx.globalAlpha = (1 - f) * .85; R(Math.round(x - 11 - f * 7), y, 4, 1, "#FFFFFF"); R(Math.round(x + 7 + f * 7), y, 4, 1, "#FFFFFF"); ctx.globalAlpha = 1;
}
function toalhaXadrez48(x, y, w, h){ const a = tons43("#D2645A"), b = tons43("#F9EFE0"); R(x + 1, y + h, w, 1, SOMB43); R(x - 1, y - 1, w + 2, h + 2, a.o); for (let q = 0; q < w; q++) for (let k = 0; k < h; k++){ const u = (q >> 2) % 2, v = (k >> 1) % 2; P(x + q, y + k, u && v ? a.m : u || v ? mix(a.m, b.m, .55) : b.m); } }
function tripe48(x, by, tm){ // câmera no tripé, com flash de tempos em tempos
  for (const a of [-6, 0, 6]) linha45(x, by - 13, x + a, by, "#3A2F44"); R(x - 6, by - 22, 12, 9, "#2B2533"); R(x - 5, by - 21, 10, 7, "#5A5366"); R(x - 5, by - 21, 10, 1, "#8C8494"); R(x - 4, by - 20, 8, 5, "#9FD3E2"); R(x - 4, by - 17, 8, 2, "#E9CFA0"); R(x - 2, by - 19, 2, 3, "#5A3B4A"); R(x + 1, by - 19, 2, 3, "#8A5A4A"); R(x + 2, by - 24, 4, 2, "#2B2533"); if (Math.floor(tm / 300) % 2) P(x - 5, by - 20, "#E0503A");
}
function flash48(x, y, tm){ const f = (tm % 2600) / 2600; if (f > .16) return; const a = 1 - f / .16; halo45(x, y, 90, "255,255,250", a); ctx.globalAlpha = a * .4; R(0, -oyCena(), 288, 208 + oyCena(), "#FFFFFF"); ctx.globalAlpha = 1; for (const [p, q, w, h] of [[-9, 0, 19, 1], [0, -9, 1, 19], [-3, -1, 7, 3], [-1, -3, 3, 7]]) R(x + p, y + q, w, h, "#FFFFFF"); }
const poseFoto48 = (i, tm) => { const k = Math.floor(tm / 2600) % 3; return k === 0 ? { pose: "arms" } : k === 1 ? { pose: "stand", dir: i % 2 ? "left" : "right" } : { pose: "stand" }; };

// =====================================================================
// OUTROS LUGARES (fechada = lugar com luz própria, não escurece com a hora)
// =====================================================================
// ---- debaixo d'água: o recife do mergulho e o aquário gigante ----
const PEIXES48 = ["#E9A64E", "#F2CE6A", "#E07A92", "#6FB0D0", "#8C7ACA", "#7FC0A0"];
function aguaFunda48(x, y, w, h, escuro){
  degrade43(escuro ? ["#3E8FB4", "#2F779E", "#235E88", "#1B476E", "#163657"] : ["#A6E6E4", "#6FCAD4", "#48A9C4", "#3488AE", "#28698F"], x, w, y, y + h);
  for (let k = 0; k < 6; k++){ const a = x + w * (.06 + k * .18), l = 9 + hash(k, w, 652) % 12; for (let j = 0; j < h * .82; j++) R(Math.round(a - j * .42), y + j, l + Math.round(j * .07), 1, "rgba(255,255,255," + (.13 * (1 - j / h / .82)).toFixed(3) + ")"); }
}
function coral48(x, by, cor, s){
  poe45(peca45("coral" + cor + s, 28, 30, () => { const t = tons43(cor), ramo = (a, b, an, L, w, n) => { for (let i = 0; i < L; i += .5){ const px = Math.round(a + Math.cos(an) * i), py = Math.round(b - Math.sin(an) * i); R(px, py, w, w, i > L - 2 && n > 1 ? t.ll : t.m); P(px, py, t.l); } if (n < 3) for (const k of [-.6, .55]) ramo(a + Math.cos(an) * L * .6, b - Math.sin(an) * L * .6, an + k + (hash(s, Math.round(L + k * 9), 650) % 10 - 5) * .04, L * .66, Math.max(1, w - 1), n + 1); }; for (const [dx, an, L] of [[13, 1.57, 14], [11, 2.15, 10], [15, 1, 10]]) ramo(dx, 28, an, L, 3, 1); }), x - 14, by - 30);
}
function esponja48(x, by, cor){ const t = tons43(cor); for (const [dx, h] of [[-6, 11], [6, 8], [0, 17]]){ R(x + dx - 3, by - h, 6, h, t.o); R(x + dx - 2, by - h + 1, 4, h - 1, t.m); R(x + dx - 2, by - h + 1, 1, h - 1, t.ll); R(x + dx + 1, by - h + 3, 1, h - 3, t.d); R(x + dx - 1, by - h + 1, 2, 2, t.dd); } }
function alga48(x, by, h, tm, i){ for (let j = 0; j < h; j++){ const a = Math.round(x + Math.sin(j / 6 + tm / 800 + i * 1.3) * Math.min(3, j / 5)); R(a, by - j, j > h - 5 ? 1 : 2, 1, (j + i) % 5 < 2 ? "#5E9E72" : "#3F7C62"); if (j % 5 === 2) P(a + (j % 2 ? 2 : -1), by - j, "#86C08C"); } }
function bolhas48(x, y, tm, alt, i){ for (let k = 0; k < 4; k++){ const f = sobe48(tm, 2600, k / 4 + i * .31), a = Math.round(x + Math.sin(f * 9 + k * 2 + i) * 3), b = Math.round(y - f * alt); if (f > .92) continue; if (k % 2){ P(a, b, "#E8F9F8"); P(a + 1, b, "#BFE6EC"); } else { R(a + 1, b, 2, 1, "#E8F9F8"); R(a, b + 1, 1, 2, "#E8F9F8"); R(a + 3, b + 1, 1, 2, "#A6D8E2"); R(a + 1, b + 3, 2, 1, "#A6D8E2"); } } }
function cardume48(tm, x0, x1, y0, y1, n, s){ clipRect(x0, y0, x1 - x0, y1 - y0, () => { for (let i = 0; i < n; i++){ const q = hash(i, s, 651), L = x1 - x0 + 30, d = q % 2 ? 1 : -1, a = ((q % L + d * tm / 1000 * (10 + q % 15)) % L + L) % L; peixe48(Math.round(x0 - 15 + a), Math.round(y0 + 5 + (q >>> 8) % Math.max(4, y1 - y0 - 24) + Math.sin(tm / 700 + i) * 3), PEIXES48[(q >>> 5) % 6], d); } }); }
function fundoMar48(x, w, by, s){ // areia, pedras e corais; by = linha da areia
  degrade43(["#C9BE98", "#DCCDA0", "#BFA97E"], x, w, by, by + 40); for (let i = 0; i < w / 5; i++){ const q = hash(i, s, 653); R(x + q % w, by + 3 + (q >>> 9) % 26, 4 + q % 5, 1, i % 2 ? "#B49C72" : "#EBDFB8"); }
  for (const [f, h, l] of [[.02, 24, 34], [.36, 14, 26], [.84, 28, 40]]) pedra45(Math.round(x + w * f), by + 6, l, h, Math.round(f * 50), ["#33485E", "#45607A", "#567692", "#6E8EA6", "#8CAABC", "#AAC4D0"]);
  [[.1, "#E07A92", 1], [.27, "#E9A64E", 2], [.46, "#B884C8", 3], [.7, "#E8705E", 4], [.94, "#F2B0A0", 5]].forEach(([f, c, k]) => coral48(Math.round(x + w * f), by + 7 + k % 3 * 3, c, k)); esponja48(Math.round(x + w * .2), by + 13, "#F2CE6A"); esponja48(Math.round(x + w * .79), by + 15, "#8C7ACA");
  mapa43(Math.round(x + w * .57), by + 14, ["...o...", "..oao..", "ooaaaoo", "oaaAaao", ".oaaao.", ".oaoao.", ".oo.oo."], { o: "#8A3A3C", a: "#E8705E", A: "#F9B0A0" });
}
CENAS.recife48 = {
  fechada: 1,
  bg(){ const oy = oyCena(); aguaFunda48(0, -oy, 288, 208 + oy, 0); for (const [x, w, h] of [[-20, 90, 46], [54, 60, 26], [206, 104, 54]]) for (let i = 0; i < w; i++){ const f = i / w, a = Math.round(h * Math.sin(f * Math.PI) * (.82 + (hash(i >> 2, w, 654) % 10) * .03)); R(x + i, 176 - a, 1, a, "rgba(36,92,130,.42)"); } fundoMar48(0, 288, 172, 5); },
  anim(tm){ [[30, 26], [38, 34], [44, 22], [120, 24], [196, 30], [204, 40], [270, 28]].forEach(([x, h], i) => alga48(x, 182, h, tm, i)); cardume48(tm, 0, 288, 24, 164, 11, 1); bolhas48(76, 176, tm, 130, 1); bolhas48(232, 178, tm, 150, 2); for (let k = 0; k < 2; k++){ const f = sobe48(tm, 26000, k * .5), x = Math.round(-30 + f * 350), y = Math.round(52 + k * 44 + Math.sin(tm / 1500 + k) * 6), a = Math.floor(tm / 420 + k) % 2; mapa43(x, y, a ? ["....ooooo.....", "oo.ogGgGgo....", ".gogGgGgGgo.oo", "..oGgGgGgGoogo", "..ogGgGgGggkgo", "...oooooooooo.", "..go....og...."] : ["....ooooo.....", "...ogGgGgo....", "ooogGgGgGgo.oo", ".goGgGgGgGoogo", "..ogGgGgGggkgo", ".ggooooooooogo", ".oo.......oo.."], { o: "#2E5A4C", g: "#7FB078", G: "#B4D48C", k: "#1E2A30" }); } },
  frente(tm){ alga48(6, 210, 44, tm, 8); alga48(14, 210, 30, tm, 9); alga48(276, 210, 50, tm, 11); alga48(284, 210, 36, tm, 12); const f = .06 + Math.sin(tm / 900) * .02; ctx.globalCompositeOperation = "lighter"; for (let k = 0; k < 3; k++) for (let j = 0; j < 150; j += 2){ ctx.globalAlpha = f * (1 - j / 150); R(Math.round(60 + k * 86 - j * .42 + Math.sin(tm / 2400 + k) * 8), j - 12, 15, 2, "#BDEBEA"); } ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over"; }
};
function baleia48(x, y){
  poe45(peca45("baleia", 96, 44, () => {
    const cima = i => i <= 26 ? 15 * Math.sqrt(Math.max(0, 1 - Math.pow((i - 26) / 27, 2))) : Math.max(2, 15 * (1 - Math.pow((i - 26) / 52, 1.5))), baixo = i => i <= 26 ? 13 * Math.sqrt(Math.max(0, 1 - Math.pow((i - 26) / 26.5, 2))) : Math.max(1, 13 * (1 - Math.pow((i - 26) / 44, 1.25)));
    for (let i = 0; i < 76; i++){ const a = Math.round(22 - cima(i)), b = Math.round(22 + baixo(i)); for (let j = a; j < b; j++) P(i, j, j < a + 3 ? "#8FB4CC" : j > 22 + baixo(i) * .3 && i < 50 ? ((j + (i >> 3)) % 3 ? "#E4EEF0" : "#BCD0DA") : j > b - 3 ? "#456C8A" : "#5F8AA8"); }
    for (let k = 0; k < 13; k++){ R(74 + k, 19 - Math.round(Math.sin(k / 12 * 2) * 12), 3, 5 - (k >> 2), "#5F8AA8"); R(74 + k, 22 - Math.round(k * .35), 3, 4 - (k >> 2), "#456C8A"); }
    for (let k = 0; k < 11; k++) R(30 + Math.round(k * 1.1), 28 + k, 9 - Math.round(k * .7), 1, k < 2 ? "#8FB4CC" : "#456C8A"); R(1, 26, 17, 1, "#3A5A78"); R(17, 25, 3, 1, "#3A5A78"); R(13, 20, 2, 2, "#1E2A3A"); P(13, 20, "#FFFFFF"); for (const [a, b] of [[34, 13], [40, 12], [47, 15], [30, 16]]) P(a, b, "#A9C8DA");
  }), x, y);
}
CENAS.aquario48 = {
  fechada: 1,
  bg(){
    const oy = oyCena(); R(0, -oy, 288, 208 + oy, "#212848"); for (let x = -8; x < 288; x += 38){ R(x, -oy, 1, oy + 148, "#181D38"); R(x + 1, -oy, 1, oy + 148, "#303960"); }
    R(8, 1, 272, 142, "#10142A"); R(9, 2, 270, 140, "#4A5E86"); R(9, 2, 270, 1, "#9DB2D2"); R(9, 2, 1, 140, "#7C93B8"); R(12, 5, 264, 134, "#10142A"); clipRect(13, 6, 262, 132, () => { aguaFunda48(13, 6, 262, 132, 1); fundoMar48(13, 262, 112, 7); });
    degrade43(["#34477A", "#2A3765", "#222B52"], 0, 288, 146, 210); R(0, 146, 288, 2, "#161B34"); for (let i = 0; i < 60; i++){ const q = hash(i, 1, 655); R(q % 284, 150 + (q >>> 9) % 56, 3 + q % 5, 1, i % 2 ? "#3E528A" : "#27325C"); }
    for (const x of [30, 232]){ R(x, 150, 26, 14, "#10142A"); R(x + 1, 151, 24, 11, "#E9EEF2"); R(x + 1, 151, 24, 2, "#FFFFFF"); R(x + 3, 154, 9, 6, "#6FB0D0"); for (let k = 0; k < 3; k++) R(x + 14, 154 + k * 2, 9 - k * 2, 1, "#6E7C98"); R(x + 11, 164, 4, 14, "#10142A"); R(x + 12, 164, 1, 13, "#4A5E86"); }
  },
  anim(tm){
    clipRect(13, 6, 262, 132, () => { [[40, 22], [48, 30], [150, 20], [214, 26], [222, 34]].forEach(([x, h], i) => alga48(x, 124, h, tm, i)); const f = sobe48(tm, 24000, .72); baleia48(Math.round(290 - f * 400), Math.round(36 + Math.sin(tm / 1700) * 5)); bolhas48(70, 118, tm, 100, 1); bolhas48(196, 118, tm, 104, 3); });
    cardume48(tm, 13, 275, 10, 112, 12, 2);
    for (const x of [100, 187]){ R(x, 6, 2, 132, "#10142A"); R(x, 6, 1, 132, "#5F78A2"); } for (const [x, a] of [[30, .16], [34, .1], [120, .14], [206, .14], [211, .1]]) for (let k = 0; k < 60; k++) P(Math.round(x + 38 - k * .6), 10 + k, "rgba(255,255,255," + a + ")");
    ctx.globalCompositeOperation = "lighter"; for (let i = 0; i < 9; i++){ ctx.globalAlpha = .1 + Math.sin(tm / 600 + i * 2) * .05; elipse43(Math.round(24 + i * 30 + Math.sin(tm / 900 + i) * 6), 160 + (i * 13) % 34, 13, 2, "#5FA6C8"); } ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
  }
};
// ---- museu ----
CENAS.museu48 = {
  fechada: 1,
  bg(){
    const oy = oyCena(), p = tons43("#E4D3BC"), c = tons43("#F4EDE0"), g = tons43("#D9B36A");
    R(0, -oy, 288, oy + 104, p.m); for (let y = -oy + 4, l = 0; y < 88; y += 12, l++) for (let x = l % 2 * 10 - 4; x < 288; x += 20) mapa43(x, y, ["..a..", ".aba.", "abbba", ".aba.", "..a.."], { a: mix(p.m, p.d, .35), b: mix(p.m, p.l, .4) });
    R(0, 86, 288, 18, c.o); R(0, 87, 288, 17, c.m); R(0, 87, 288, 1, c.ll); for (let x = 4; x < 288; x += 30){ R(x, 91, 25, 9, c.d); R(x + 1, 92, 24, 8, c.ll); R(x + 1, 92, 23, 7, c.m); } R(0, 102, 288, 2, c.d); R(0, -oy, 288, 7, c.o); R(0, -oy, 288, 6, c.m); R(0, -oy, 288, 1, c.ll); R(0, -oy + 4, 288, 1, c.d);
    piso44(1, 0, 104, 288, 208, "#C99B62", "#BE9058"); sombraParede44(104); R(0, 7, 288, 2, "#3A2F44"); R(0, 7, 288, 1, "#6E6578");
    const moldura = (x, y, w, h, fn) => { R(x - 6, y - 6, w + 13, h + 13, SOMB43); R(x - 6, y - 6, w + 12, h + 12, g.o); R(x - 5, y - 5, w + 10, h + 10, g.m); R(x - 5, y - 5, w + 10, 1, g.ll); R(x - 5, y - 5, 1, h + 10, g.l); R(x + w + 4, y - 5, 1, h + 10, g.d); R(x - 5, y + h + 4, w + 10, 1, g.d); R(x - 2, y - 2, w + 4, h + 4, g.o); R(x - 1, y - 1, w + 2, h + 2, g.dd); clipRect(x, y, w, h, fn); R(x + (w >> 1) - 7, y + h + 10, 14, 5, g.o); R(x + (w >> 1) - 6, y + h + 11, 12, 3, g.l); };
    moldura(28, 26, 48, 38, () => { degrade43(["#8FB4C0", "#A9C8C4", "#C9D8C0"], 28, 48, 26, 54); R(28, 54, 48, 10, "#B9875A"); R(28, 54, 48, 1, "#E0B27C"); mapa43(45, 46, [".ooooooooo.", "oLllmmmmddo", "oLllmmmmddo", ".olllmmddo.", ".olllmmddo.", "..ollmddo..", "..ooooooo.."].concat(["..........."]), { o: "#3E4A64", L: "#DCE8F2", l: "#8FA9C8", m: "#6A86AC", d: "#4C658C" }); for (const [x, y, n] of [[40, 34, 5], [52, 30, 6], [62, 37, 5], [47, 41, 4], [57, 43, 4]]) ctx.drawImage(girassol45(n), x - n, y - n); });
    moldura(106, 18, 76, 50, () => { degrade43(["#26265A", "#3B3A7C", "#6A5AA0", "#B97AA6"], 106, 76, 18, 54); for (let i = 0; i < 26; i++){ const q = hash(i, 3, 656); P(106 + q % 76, 19 + (q >>> 8) % 24, i % 4 ? "#C9C8F0" : "#FFFFFF"); } for (const [x, y, r] of [[122, 28, 4], [150, 25, 3]]) { aro48(x, y, r + 2, "#8A86CC"); disco(x, y, r - 2, "#FFF1C2"); } disco(169, 30, 6, "#F6DFA0"); disco(167, 29, 5, "#FFF6D6"); for (let i = 0; i < 76; i++){ const a = Math.round(6 + Math.sin(i / 11) * 4 + Math.sin(i / 5) * 1.4); R(106 + i, 60 - a, 1, a + 10, "#3E5A5E"); P(106 + i, 60 - a, "#6F9484"); }
      const t = tons43("#D98AA0"); R(134, 46, 20, 15, "#3A2540"); R(135, 47, 18, 14, "#F2DCC2"); R(135, 47, 18, 1, "#FFF6E0"); for (let k = 0; k < 8; k++) R(143 - k - 3, 39 + k, 2 * k + 8, 1, k % 2 ? t.m : t.l); R(132, 47, 25, 1, t.o); R(141, 53, 6, 8, "#8A4A54"); R(137, 50, 4, 4, "#FFD98A"); R(148, 50, 4, 4, "#FFD98A"); pixHeart(153, 34, "#F0707A"); pixHeart(159, 28, "#F59AB4"); });
    moldura(212, 26, 48, 38, () => { degrade43(["#7E9A86", "#9DB08E", "#B8B98C"], 212, 48, 26, 60); for (let i = 0; i < 48; i++){ const h = 13 + Math.round(Math.sin(i / 6) * 3 + Math.sin(i / 2.6)); R(212 + i, 64 - h, 1, h, "#5F7F74"); P(212 + i, 64 - h, "#8FB09A"); } for (let j = 0; j < 9; j++) R(217 + Math.round(Math.sin(j / 2) * 3), 53 + j, 6 + (j >> 1), 1, "#C9B27C");
      mapa43(225, 31, ["...oo.......oo...", "...oao.....oao...", "..oaapo...opaao..", "..oaaaaoooaaaao..", ".oaaadaaadaaadao.", ".oaaaaaaaaaaaaao.", ".oaakkaaaaakkaao.", ".oaaWkaaaaaWkaao.", ".oaaaaaannaaaaao.", ".owaaawwwwwaaawo.", "..owaawkwkwaawo..", "...oowwwwwwwoo...", "...oooooooooo....", "..ommmmmmmmmmo...", ".ommmWWWWWWmmmo..", "ommmmmWWWWmmmmmo.", "ommmmmmmmmmmmmmo.", "ommoaaaoaaaommmo.", "ommoaaaaoaaaommo.", "ommmoooooooommmo.", "ommmmmmmmmmmmmmo.", "ommmmmmmmmmmmmmo.", "ommmmmmmmmmmmmmo."], { o: "#4A2F33", a: "#E09A56", d: "#B8703A", p: "#F2A9BC", k: "#2F3A2E", W: "#FFF6E4", n: "#D9707F", w: "#FFF1DC", m: "#4B5F6E" }); });
    for (const x of [52, 144, 236]){ R(x - 3, 8, 7, 5, "#3A2F44"); R(x - 2, 9, 5, 3, "#6E6578"); R(x - 2, 13, 5, 1, "#FFF6D0"); }
    for (const [a, b] of [[22, 82], [98, 190], [206, 266]]){ for (let i = 0; i <= b - a; i++){ const y = Math.round(119 + Math.sin(i / (b - a) * Math.PI) * 6); R(a + i, y, 1, 3, "#5A2030"); R(a + i, y, 1, 2, "#B8405A"); P(a + i, y, "#E8839A"); } for (const x of [a, b]){ R(x - 4, 131, 10, 2, SOMB43); R(x - 1, 114, 4, 17, g.o); R(x, 115, 2, 16, g.m); R(x, 115, 1, 16, g.ll); disco(x + 1, 113, 2, g.o); disco(x + 1, 113, 1, g.ll); R(x - 3, 129, 8, 3, g.o); R(x - 2, 129, 6, 2, g.l); } }
    movel44("planta", 0, 2, 126); movel44("planta", 2, 270, 126);
  },
  anim(tm){ ctx.globalCompositeOperation = "lighter"; for (const [x, w] of [[52, 34], [144, 50], [236, 34]]) for (let j = 0; j < 62; j += 2){ ctx.globalAlpha = .1 * (1 - j / 80); const l = 6 + w * 2 * j / 62; R(Math.round(x - l / 2), 14 + j, Math.round(l), 2, "#FFE9B8"); } ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over"; brilhos48(108, 20, 74, 46, tm, 4, 1); }
};
// ---- quem trabalha nos passeios (gente de lá, não os vizinhos) ----
const GENTE48 = {
  vende: { corpo: "ela", roupa: 3, traje: 3, cabelo: 1, estilo: 6, pele: 3 }, vende2: { corpo: "ele", roupa: 6, traje: 0, cabelo: 4, estilo: 0, pele: 1, acess: 1 }, vende3: { corpo: "ela", roupa: 4, traje: 0, cabelo: 0, estilo: 2, pele: 2 },
  atriz: { corpo: "ela", roupa: 4, traje: 1, cabelo: 3, estilo: 12, pele: 1 }, ator: { corpo: "ele", roupa: 2, traje: 4, cabelo: 0, estilo: 9, pele: 3 },
  bater: { corpo: "ele", roupa: 1, traje: 5, cabelo: 8, estilo: 3, pele: 2 }, guita: { corpo: "ela", roupa: 2, traje: 2, cabelo: 6, estilo: 5, pele: 0 }, baixo: { corpo: "ele", roupa: 7, traje: 0, cabelo: 5, estilo: 8, pele: 4 },
  massa: { corpo: "ela", roupa: 0, traje: 3, cabelo: 0, estilo: 2, pele: 2 }, massa2: { corpo: "ele", roupa: 0, traje: 3, cabelo: 1, estilo: 0, pele: 3 }, garcom: { corpo: "ele", roupa: 7, traje: 0, cabelo: 1, estilo: 9, pele: 1 },
  sanfona: { corpo: "ele", roupa: 1, traje: 0, cabelo: 4, estilo: 4, pele: 2, barba: 1 }, violino: { corpo: "ela", roupa: 0, traje: 1, cabelo: 2, estilo: 1, pele: 0 }, par1: { corpo: "ela", roupa: 5, traje: 1, cabelo: 5, estilo: 10, pele: 3 }, par2: { corpo: "ele", roupa: 6, traje: 0, cabelo: 2, estilo: 0, pele: 1 }, par3: { corpo: "ela", roupa: 1, traje: 1, cabelo: 4, estilo: 2, pele: 1 }, par4: { corpo: "ele", roupa: 2, traje: 0, cabelo: 4, estilo: 0, pele: 2, acess: 1 }
};
// ---- teatro e show ----
function facho48(x, y, an, L, w, cor, a){ ctx.globalCompositeOperation = "lighter"; for (let j = 0; j < L; j += 2){ ctx.globalAlpha = a * (1 - j / L * .75); const l = 3 + w * j / L; R(Math.round(x + Math.sin(an) * j - l / 2), Math.round(y + Math.cos(an) * j), Math.round(l), 2, cor); } ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over"; }
CENAS.palco48 = {
  fechada: 1,
  bg(){
    const oy = oyCena(), g = tons43("#D9B36A"), m = MAD43; R(0, -oy, 288, 208 + oy, "#33203A"); for (const x of [2, 268]){ for (let y = -oy + 6; y < 120; y += 44){ R(x, y, 18, 32, "#241630"); R(x + 1, y + 1, 16, 22, "#4A2C46"); R(x + 1, y + 20, 16, 11, g.d); R(x + 1, y + 20, 16, 1, g.ll); for (let k = 0; k < 5; k++) R(x + 2 + k * 3, y + 23, 1, 7, g.l); } }
    R(22, -oy, 244, oy + 130, g.o); R(23, -oy, 242, oy + 130, g.m); for (const x of [24, 260]){ R(x, -oy, 1, oy + 130, g.ll); R(x + 3, -oy, 1, oy + 130, g.d); } R(29, 3, 230, 120, g.o);
    clipRect(30, 4, 228, 118, () => { degrade43(["#2B2A5E", "#46408A", "#8A62A4", "#E09A9C", "#F6C79A"], 30, 228, 4, 92); for (let i = 0; i < 34; i++){ const q = hash(i, 5, 657); P(30 + q % 228, 6 + (q >>> 8) % 42, i % 3 ? "#C9C8F0" : "#FFFFFF"); } disco(196, 36, 12, "#F6DFA0"); disco(193, 34, 10, "#FFF6D6"); for (const [x, y] of [[199, 40], [192, 42], [201, 33]]) disco(x, y, 1, "#E9CB88");
      for (let i = 0; i < 228; i++){ const a = Math.round(14 + Math.sin(i / 26) * 7 + Math.sin(i / 9) * 2); R(30 + i, 96 - a, 1, a, "#5A4A8A"); } for (const [x, w, h] of [[84, 9, 34], [96, 20, 24], [118, 9, 42], [128, 13, 28]]){ R(x, 88 - h, w, h, "#4A3A72"); R(x, 88 - h, 1, h, "#7A68AA"); for (let k = 0; k < 10; k++) R(x + (w >> 1) - (k >> 1), 78 - h + k, k + 1, 1, "#C46A86"); R(x + (w >> 1) - 1, 94 - h, 2, 4, "#FFD98A"); }
      for (let i = 0; i < 228; i++){ const a = Math.round(6 + Math.sin(i / 15 + 2) * 3); R(30 + i, 98 - a, 1, a, "#3F7A6A"); P(30 + i, 98 - a, "#7FB890"); }
      R(30, 97, 228, 26, m.d); for (let k = 0; k < 5; k++){ R(30, 97 + k * 5, 228, 5, k % 2 ? m.m : mix(m.m, m.l, .3)); R(30, 97 + k * 5, 228, 1, m.dd); for (let i = 0; i < 6; i++) R(34 + hash(i, k, 658) % 220, 97 + k * 5, 1, 5, m.dd); } });
    R(18, 122, 252, 14, m.o); R(19, 123, 250, 12, m.dd); R(19, 123, 250, 2, m.ll); for (let x = 26; x < 266; x += 8) R(x, 126, 1, 8, m.d); for (let x = 36; x < 262; x += 24){ R(x - 3, 119, 8, 4, "#3A2F44"); R(x - 2, 118, 6, 2, "#FFF1C2"); }
    degrade43(["#4A2438", "#3E1E32", "#30182A"], 0, 288, 136, 210); for (let x = -6, i = 0; x < 288; x += 25, i++){ const t = tons43("#A83A4C"); R(x, 148, 22, 18, "#241226"); R(x + 1, 149, 20, 16, t.d); R(x + 1, 149, 20, 2, t.l); R(x + 1, 151, 20, 1, t.m); if (hash(i, 2, 659) % 3){ disco(x + 11, 144, 5, "#1C1020"); R(x + 5, 146, 13, 4, "#1C1020"); } }
  },
  anim(tm){
    const p = GENTE48.atriz, q = GENTE48.ator, ph = tm / 900, a = Math.round(120 + Math.sin(ph) * 9), b = Math.round(160 - Math.sin(ph) * 9);
    facho48(96, 2, .24, 118, 34, "#8A6A40", .5); facho48(192, 2, -.24, 118, 34, "#8A5A70", .5); elipse43(a, 116, 13, 2, "rgba(255,240,190,.4)"); elipse43(b, 116, 13, 2, "rgba(255,220,230,.4)");
    blitAvatar(p, a, 116, Math.floor(tm / 2400) % 3 ? "right" : "down", Math.floor(tm / 260) % 2 ? 1 : 3, Math.floor(tm / 620) % 2 ? "arms" : "stand"); blitAvatar(q, b, 116, Math.floor(tm / 2400) % 3 ? "left" : "down", Math.floor(tm / 260) % 2 ? 3 : 1, Math.floor(tm / 620) % 2 ? "stand" : "arms"); notas48(140, 86, tm, 24);
    cortina45(30, 4, 114, 1, "#B03A4C", tm); cortina45(258, 4, 114, -1, "#B03A4C", tm + 600); const t = tons43("#B03A4C"); for (let i = 0; i < 228; i++){ const h = 9 + Math.round(Math.abs(Math.sin(i / 228 * Math.PI * 7)) * 8), u = i % 8; R(30 + i, 4, 1, h, u < 2 ? t.l : u < 5 ? t.m : t.d); P(30 + i, 4 + h, "#E9C46A"); P(30 + i, 5 + h, t.o); }
  },
  frente(){ const t = tons43("#B8405A"); for (let x = -24, i = 0; x < 288; x += 24, i++){ const meio = x > 80 && x < 190; if (!meio && hash(i, 3, 659) % 4){ disco(x + 12, 184, 6, "#1A0F20"); R(x + 4, 188, 17, 6, "#1A0F20"); } R(x, 190, 23, 20, "#241226"); R(x + 1, 191, 21, 19, t.m); R(x + 1, 191, 21, 2, t.ll); R(x + 3, 195, 17, 15, t.d); R(x + 3, 195, 17, 1, t.dd); for (const [p, q] of [[7, 199], [15, 199], [11, 204]]) P(x + p, q, t.dd); } }
};
CENAS.show48 = {
  fechada: 1,
  bg(){
    const oy = oyCena(), f = tons43("#6E6A80"); degrade43(["#17173A", "#22204E", "#3A2C66", "#5A3A76"], 0, 288, -oy, 150); for (let i = 0; i < 50; i++){ const q = hash(i, 6, 660); P(q % 288, -oy + (q >>> 8) % (oy + 60), i % 4 ? "#8E8CC8" : "#FFFFFF"); }
    R(46, 22, 196, 78, "#120E22"); degrade43(["#4A2A78", "#8A3A8E", "#D2587E", "#F09A6A"], 48, 192, 24, 98); for (let y = 24; y < 98; y += 3) R(48, y, 192, 1, "rgba(18,14,34,.34)"); for (let k = 0; k < 7; k++) R(144 - 15 + k * 1 - (k < 3 ? 0 : 0), 36 + k, 1, 1, "#FFFFFF"); mapa43(127, 38, [".....oooo.......oooo.....", "...ooaaaaoo...ooaaaaoo...", "..oaaWaaaaao.oaaaaaaaao..", ".oaaWWaaaaaaoaaaaaaaaaao.", ".oaWWaaaaaaaaaaaaaaaaaao.", "oaaWaaaaaaaaaaaaaaaaaaaao", "oaaaaaaaaaaaaaaaaaaaaaaao", "oaaaaaaaaaaaaaaaaaaaaaaao", ".oaaaaaaaaaaaaaaaaaaaaao.", ".oaaaaaaaaaaaaaaaaaaaaao.", "..oaaaaaaaaaaaaaaaaaaao..", "...oaaaaaaaaaaaaaaaaao...", "....oaaaaaaaaaaaaaaao....", ".....oaaaaaaaaaaaaao.....", "......oaaaaaaaaaaao......", ".......oaaaaaaaaao.......", "........ooaaaaaoo........", "..........oaaao..........", "...........ooo..........."], { o: "#5A2A5E", a: "#FF86A8", W: "#FFFFFF" });
    const tr = (x0, y0, x1, y1) => { const v = x0 === x1; if (v){ R(x0, y0, 9, y1 - y0, "#241F36"); R(x0 + 1, y0, 2, y1 - y0, f.l); R(x0 + 6, y0, 2, y1 - y0, f.d); for (let y = y0; y < y1 - 8; y += 8) { linha45(x0 + 2, y, x0 + 6, y + 8, f.m); } } else { R(x0, y0, x1 - x0, 9, "#241F36"); R(x0, y0 + 1, x1 - x0, 2, f.l); R(x0, y0 + 6, x1 - x0, 2, f.d); for (let x = x0; x < x1 - 8; x += 8) linha45(x, y0 + 2, x + 8, y0 + 6, f.m); } }; tr(26, 6, 26, 128); tr(253, 6, 253, 128); tr(20, 4, 268, 4);
    R(16, 98, 256, 34, "#17132A"); R(18, 99, 252, 18, "#3A3450"); for (let x = 18; x < 270; x += 18) R(x, 99, 1, 18, "#2A2540"); R(18, 99, 252, 1, "#8A84A8"); R(18, 117, 252, 14, "#241F36"); for (let x = 24; x < 268; x += 13) R(x, 121, 8, 2, "#5A3A76");
    for (const x of [30, 238]) for (let k = 0; k < 3; k++){ R(x - 2, 64 + k * 17, 24, 17, "#120E22"); R(x - 1, 65 + k * 17, 22, 15, "#3A3450"); disco(x + 10, 72 + k * 17, 6, "#120E22"); disco(x + 10, 72 + k * 17, 4, "#4A4464"); disco(x + 10, 72 + k * 17, 1, "#8A84A8"); }
    { const c = tons43("#D2485A"); disco(144, 100, 9, c.o); disco(144, 100, 8, c.m); disco(144, 100, 6, "#F4E8D2"); pixHeart(142, 98, "#D2485A"); for (const x of [131, 157]){ R(x - 6, 91, 13, 9, c.o); R(x - 5, 92, 11, 7, c.m); R(x - 5, 92, 11, 1, c.ll); } for (const x of [122, 166]){ R(x - 7, 84, 15, 2, "#8A6428"); R(x - 7, 84, 13, 1, "#F6DF90"); R(x, 86, 1, 15, "#8A84A8"); } }
    degrade43(["#2A2046", "#1E1836", "#161228"], 0, 288, 132, 210);
  },
  anim(tm){
    const c = ["#7A2A5A", "#2A5A7A", "#7A6A2A", "#4A2A7A", "#2A7A5A"]; for (let k = 0; k < 5; k++) facho48(52 + k * 46, 12, Math.sin(tm / 1100 + k * 1.3) * .5, 122, 38, c[(k + Math.floor(tm / 1600)) % 5], .62);
    const bate = Math.floor(tm / 230) % 2; blitAvatar(GENTE48.bater, 144, 97 - bate, "down", 0, bate ? "arms" : "stand"); blitAvatar(GENTE48.guita, 96, 116, "down", bate ? 1 : 3, "stand"); blitAvatar(GENTE48.baixo, 190, 116, "down", bate ? 3 : 1, "stand");
    for (const [x, k] of [[96, "#E9B64C"], [190, "#5F9AA8"]]){ const t = tons43(k); mapa43(x - 9, 101 - bate, [".oooo..........", "ollmmo.....ooo.", "olmkmoaaaaaabbo", "olmmmo.....ooo.", ".ommmo.........", "..ooo.........."], { o: t.o, l: t.ll, m: t.m, k: "#2A1F2A", a: "#6A4934", b: "#3A2A30" }); }
    R(143, 104, 1, 14, "#8A84A8"); disco(143, 103, 1, "#D9D2E6"); notas48(100, 84, tm, 12); notas48(192, 84, tm + 700, 12); for (let i = 0; i < 26; i++){ const q = hash(i, 7, 661), f = sobe48(tm, 3600 + q % 1500, (q % 97) / 97); R(Math.round(q % 288 + Math.sin(tm / 400 + i) * 4), Math.round(f * 130), 2, i % 2 ? 1 : 2, CORFOGO48[i % 6]); }
  },
  frente(tm){ for (let i = 0; i < 15; i++){ const q = hash(i, 8, 662), x = i * 20 + q % 7, pulo = Math.round(Math.abs(Math.sin(tm / 260 + q)) * 3), y = 190 + q % 6 - pulo; if (x > 112 && x < 176) continue; disco(x, y, 6, "#0F0B1C"); R(x - 8, y + 6, 17, 30, "#0F0B1C"); if (q % 3) for (const s of [-1, 1]) linha45(x + s * 7, y + 8, x + s * 9, y - 9, "#0F0B1C", 3); if (q % 5 === 0){ R(x + 8, y - 13, 3, 5, "#DDE6FF"); halo45(x + 9, y - 11, 9, "200,215,255", .8); } } }
};
// ---- livraria, metrô, spa e restaurante giratório ----
const LOMBADA48 = ["#C4504A", "#5F86A8", "#E9B64C", "#6B9A6A", "#8C7296", "#D98AA0", "#46597A", "#B9875A"];
CENAS.livraria48 = {
  fechada: 1,
  bg(){
    const oy = oyCena(), m = MAD43; R(0, -oy, 288, oy + 106, m.dd);
    for (let c = 0; c < 4; c++){ const x = c * 72; for (let y = 82, l = 0; y > -oy - 26; y -= 26, l++){ R(x + 5, y - 20, 63, 21, "#3A2430"); R(x + 5, y - 20, 63, 3, "#2A1826"); let a = x + 6; for (let i = 0; a < x + 65; i++){ const q = hash(i + c * 40, l, 663), w = 3 + q % 3, h = 12 + (q >>> 4) % 6, t = LOMBADA48[(q >>> 7) % 8]; if (q % 11 === 0){ for (let k = 0; k < 3; k++){ const u = LOMBADA48[(q + k * 3) % 8]; R(a, y - 3 - k * 4, 12, 4, mix(u, "#2A1F33", .6)); R(a, y - 2 - k * 4, 11, 2, u); } a += 14; continue; } if (q % 13 === 1){ vaso48(a + 1, y + 1, "#4F9AA6"); a += 8; continue; } if (a + w > x + 67) break; R(a, y - h, w, h + 1, mix(t, "#2A1F33", .55)); R(a, y - h, w - 1, h + 1, t); R(a, y - h, 1, h + 1, mix(t, "#FFF1C4", .4)); R(a, y - h + 3, w - 1, 1, mix(t, "#FFF1C4", .55)); a += w; } R(x, y + 1, 72, 5, m.o); R(x, y + 2, 72, 3, m.m); R(x, y + 2, 72, 1, m.ll); }
      R(x - 3, -oy, 7, oy + 104, m.o); R(x - 2, -oy, 5, oy + 104, m.m); R(x - 2, -oy, 1, oy + 104, m.ll); R(x + 2, -oy, 1, oy + 104, m.d); }
    R(0, 88, 288, 16, m.o); R(0, 89, 288, 14, m.m); R(0, 89, 288, 1, m.ll); for (let x = 6; x < 288; x += 36){ R(x, 92, 30, 9, m.dd); R(x + 1, 93, 28, 7, m.l); R(x + 2, 94, 26, 5, m.m); }
    piso44(0, 0, 104, 288, 208, "#A9744C", "#9A6844"); sombraParede44(104);
    { const e = tons43("#D9B36A"); linha45(214, -oy, 204, 112, m.o, 4); linha45(215, -oy, 205, 112, e.l, 2); linha45(232, -oy, 222, 112, m.o, 4); linha45(233, -oy, 223, 112, e.m, 2); for (let y = -oy + 6; y < 108; y += 11){ const d = Math.round((y + oy) / (112 + oy) * 10); R(216 - d, y, 17, 3, m.o); R(216 - d, y, 17, 1, e.ll); } }
    R(114, 8, 60, 15, m.o); R(115, 9, 58, 13, tons43("#4B7F5C").m); R(115, 9, 58, 1, tons43("#4B7F5C").ll); mapa43(136, 11, [".ooooo.ooooo.", "oWWWWWoWWWWWo", "oWgggWoWgggWo", "oWWWWWoWWWWWo", "oWgggWoWgggWo", "oWWWWWoWWWWWo", "occcccocccccc", ".ooooooooooo."], { o: "#2E4A38", W: "#FFFDF4", g: "#C9BFB0", c: "#D9B36A" }); for (const x of [120, 156]) R(x, 14, 13, 2, "#F4E8D2");
    movel44("tapete", 2, 120, 184); movel44("poltrona", 1, 108, 164); movel44("poltrona", 3, 164, 164); movel44("abajur", 0, 136, 156); movel44("planta", 1, 4, 128); movel44("planta", 0, 264, 128);
    for (const [x, by, s] of [[22, 190, 1], [222, 194, 2]]){ R(x - 1, by, 48, 2, SOMB43); R(x - 1, by - 15, 48, 6, m.o); R(x, by - 14, 46, 4, m.l); R(x, by - 14, 46, 1, m.ll); for (const a of [x + 1, x + 41]){ R(a, by - 9, 5, 9, m.o); R(a + 1, by - 9, 3, 8, m.m); } for (let k = 0; k < 4; k++) for (let j = 0; j < 2 + (k + s) % 3; j++){ const u = LOMBADA48[(k * 3 + j * 5 + s) % 8]; R(x + 2 + k * 11, by - 18 - j * 4, 10, 4, mix(u, "#2A1F33", .6)); R(x + 3 + k * 11, by - 17 - j * 4, 8, 2, u); R(x + 3 + k * 11, by - 17 - j * 4, 8, 1, mix(u, "#FFF1C4", .4)); } }
  },
  anim(){ halo45(144, 142, 40, "255,214,150", .38); }
};
CENAS.metro48 = {
  fechada: 1,
  bg(){
    const oy = oyCena(), p = tons43("#D5DBE0"), b = tons43("#E08A4C"); R(0, -oy, 288, oy + 132, p.m); R(0, -oy, 288, oy + 6, p.d); R(0, 2, 288, 5, "#FFFDF0"); R(0, 1, 288, 1, p.dd); R(0, 7, 288, 1, p.dd); for (let x = 0; x < 288; x += 96){ R(x, 8, 1, 124, p.d); R(x + 1, 8, 1, 124, p.ll); }
    R(54, 11, 180, 12, p.o); R(55, 12, 178, 10, "#FFFFFF"); R(62, 16, 164, 2, "#C4504A"); for (let i = 0; i < 8; i++){ disco(66 + i * 22, 17, 2, "#C4504A"); disco(66 + i * 22, 17, 1, i === 3 ? "#F6D77A" : "#FFFFFF"); } R(110, 13, 1, 8, "#5F86A8"); R(154, 13, 1, 8, "#6B9A6A");
    for (const x of [12, 108, 204]){ R(x - 4, 28, 80, 54, p.o); R(x - 3, 29, 78, 52, p.ll); R(x - 3, 80, 78, 1, p.d); R(x - 1, 31, 74, 48, "#2A2A3E"); }
    R(0, 88, 288, 3, p.dd); for (let x = 8; x < 276; x += 23){ R(x, 94, 22, 24, b.o); R(x + 1, 95, 20, 22, b.m); R(x + 1, 95, 20, 2, b.ll); R(x + 1, 95, 1, 21, b.l); R(x + 3, 99, 16, 14, mix(b.m, b.l, .4)); R(x, 116, 22, 12, b.o); R(x + 1, 117, 20, 6, b.l); R(x + 1, 117, 20, 1, b.ll); R(x + 1, 123, 20, 4, b.d); } R(8, 128, 275, 4, "#3A3A4C"); R(0, 132, 288, 2, "#3A3A4C");
    degrade43(["#7C7A8C", "#8A8898", "#76748A"], 0, 288, 134, 210); for (let i = 0; i < 90; i++){ const q = hash(i, 9, 664); P(q % 288, 136 + (q >>> 9) % 70, i % 2 ? "#6A687C" : "#A09EAE"); } R(0, 198, 288, 3, "#E9C46A"); for (let x = 2; x < 288; x += 7) disco(x + 1, 199, 1, "#C99A3C");
  },
  anim(tm){
    const est = tm % 9000 > 6600; for (const x of [12, 108, 204]) clipRect(x, 32, 72, 46, () => { R(x, 32, 72, 46, "#23233A"); if (est){ R(x, 32, 72, 46, "#DCE4E2"); const d = Math.round(tm / 5) % 48; for (let a = -d; a < 72; a += 12) R(x + a, 32, 1, 46, "#B4C2C2"); for (let y = 38; y < 78; y += 9) R(x, y, 72, 1, "#B4C2C2"); for (let a = -d; a < 96; a += 48){ R(x + a + 4, 42, 28, 10, "#C4504A"); R(x + a + 6, 46, 24, 2, "#FFFFFF"); R(x + a + 38, 54, 6, 24, "#5F86A8"); } }
      else { for (let k = 0; k < 5; k++){ const u = Math.round((hash(k, x, 665) % 130 - tm / 2.2) % 130 + 130) % 130 - 30; R(x + u, 40 + k * 8, 26, 1, "#4A4A6E"); } const l = Math.round(130 - tm / 2.4 % 130) - 20; R(x + l, 36, 18, 3, "#FFE9A8"); R(x + l - 8, 37, 10, 1, "#C9A860"); } for (let k = 0; k < 44; k++) P(x + 56 - (k >> 1), 33 + k, "rgba(255,255,255,.28)"); });
  },
  frente(tm){ const a = tons43("#E9C46A"); R(0, 21, 288, 3, a.o); R(0, 21, 288, 2, a.l); for (let i = 0; i < 9; i++){ const x = 18 + i * 32, s = Math.sin(tm / 420 + i * .3) * 2.4; linha45(x, 23, Math.round(x + s), 32, "#4A4456"); const q = Math.round(x + s); R(q - 4, 32, 9, 7, "#4A4456"); R(q - 2, 34, 5, 3, "#D5DBE0"); } for (const x of [94, 196]){ R(x - 1, 23, 4, 172, a.o); R(x, 23, 2, 171, a.m); R(x, 23, 1, 171, a.ll); R(x - 3, 193, 8, 3, a.o); } }
};
CENAS.spa48 = {
  fechada: 1,
  bg(){
    const oy = oyCena(), b = tons43("#CBB878"), m = MAD43, v = tons43("#8FA88C"); R(0, -oy, 288, oy + 104, b.m);
    for (let x = 0, i = 0; x < 288; x += 7, i++){ R(x, -oy, 7, oy + 104, i % 2 ? b.m : mix(b.m, b.l, .35)); R(x, -oy, 1, oy + 104, b.d); R(x + 1, -oy, 1, oy + 104, b.ll); for (let y = -oy + 8 + hash(i, 1, 666) % 20; y < 100; y += 27){ R(x, y, 7, 1, b.dd); R(x + 1, y + 1, 6, 1, b.ll); } } R(0, 96, 288, 8, m.o); R(0, 97, 288, 6, m.m); R(0, 97, 288, 1, m.ll);
    piso44(1, 0, 104, 288, 208, "#C99B62", "#BE9058"); sombraParede44(104);
    disco(144, 48, 32, m.o); disco(144, 48, 31, m.m); disco(143, 47, 30, m.l); disco(144, 48, 28, m.o); ctx.save(); ctx.beginPath(); ctx.arc(144.5, 48.5, 27, 0, 7); ctx.clip(); degrade43(["#BFE0DC", "#D6ECD8", "#EEF2D2"], 116, 57, 20, 78); for (let i = 0; i < 9; i++){ const x = 118 + i * 6, c = i % 2 ? "#6FA06A" : "#94BE80"; R(x, 18, 3, 62, c); R(x, 18, 1, 62, mix(c, "#FFF6C8", .45)); for (let y = 24 + i * 5 % 11; y < 78; y += 12) R(x, y, 3, 1, "#4E7A50"); } for (let i = 0; i < 26; i++){ const q = hash(i, 2, 667), x = 118 + q % 52, y = 22 + (q >>> 8) % 50; R(x, y, 5, 1, "#5E9462"); R(x + 1, y + 1, 3, 1, "#A9CE8C"); } ctx.restore(); R(143, 20, 3, 57, m.o); R(144, 20, 1, 57, m.l); R(116, 47, 57, 3, m.o); R(116, 48, 57, 1, m.l);
    for (const [x, w] of [[22, 58], [208, 58]]){ prateleira44(x, 58, w); prateleira44(x, 82, w); for (let i = 0; i < 4; i++) garrafa44(x + 4 + i * 8, 58, ["#8FA88C", "#D98AA0", "#7FA0B8", "#E9C9A0"][i]); for (let k = 0; k < 3; k++){ const t = tons43(k % 2 ? "#F4EADB" : "#B9D2C4"); R(x + 38, 53 - k * 5, 16, 5, t.o); R(x + 39, 54 - k * 5, 14, 3, t.m); R(x + 39, 54 - k * 5, 14, 1, t.ll); } for (let i = 0; i < 3; i++){ R(x + 5 + i * 9, 75, 6, 7, "#8A7A5A"); R(x + 6 + i * 9, 76, 4, 6, "#FFF1DC"); } for (const [dx, r] of [[40, 4], [40, 3]]) disco(x + dx + 4, 79 - (4 - r) * 5, r, r > 3 ? "#5A5468" : "#7A7488"); R(x + 40, 74, 3, 1, "#A9A3B4"); }
    movel44("bonsai", 0, 96, 112); movel44("planta", 0, 4, 128); movel44("planta", 1, 268, 128); { const t = tons43("#B9D2C4"); R(66, 176, 156, 24, t.o); R(67, 177, 154, 22, t.m); for (let i = 0; i < 154; i += 6) R(67 + i, 177, 3, 22, mix(t.m, t.l, .4)); R(67, 177, 154, 1, t.ll); R(70, 180, 148, 16, t.d); R(71, 181, 146, 14, mix(t.m, t.l, .5)); }
    for (const x of [100, 160]){ R(x - 2, 172, 34, 2, SOMB43); R(x - 1, 118, 30, 54, m.o); R(x, 119, 28, 52, m.m); R(x, 119, 28, 1, m.ll); R(x, 119, 1, 52, m.l); R(x + 2, 121, 24, 48, "#D9CDBE"); R(x + 3, 122, 22, 46, "#FFFDF6"); R(x + 5, 123, 18, 11, "#CFC3B8"); R(x + 6, 124, 16, 9, "#FFFFFF"); }
    { const p = PEDRA43; R(238, 172, 34, 2, SOMB43); elipse43(254, 168, 16, 5, p.o); elipse43(254, 167, 15, 4, p.d); elipse43(254, 165, 14, 3, "#6FB4C8"); elipse43(251, 164, 8, 1, "#C2E8EC"); R(262, 140, 7, 27, b.o); R(263, 141, 5, 26, b.m); R(263, 141, 1, 26, b.ll); R(250, 145, 14, 4, b.o); R(251, 146, 13, 2, b.l); } vasoFlor43(230, 172, "#E9A6C4"); vasoFlor43(44, 176, "#E9A6C4");
  },
  anim(tm){ for (const x0 of [22, 208]) for (let i = 0; i < 3; i++){ const x = x0 + 7 + i * 9, f = Math.floor(tm / 150 + i) % 2; R(x, 72 + f, 2, 4 - f, "#F6B24A"); P(x, 73, "#FFF0B0"); halo45(x + 1, 74, 11, "255,200,120", .4); } for (let j = 0; j < 14; j++) P(251 + (Math.floor(tm / 90 + j) % 2), 149 + j, j % 3 ? "#C2E8EC" : "#FFFFFF"); vapor48(144, 120, tm); vapor48(92, 104, tm + 600); }
};
let giroJan48 = null;
CENAS.giratorio48 = {
  fechada: 1,
  bg(){
    const oy = oyCena(), v = tons43("#6A3A56"), g = tons43("#D9B36A"); R(0, -oy, 288, 208 + oy, "#2A1C34"); for (let y = -oy; y < 6; y += 12) R(0, y, 288, 1, "#3A2846"); R(0, 5, 288, 4, g.o); R(0, 6, 288, 2, g.l);
    R(0, 108, 288, 18, v.o); R(0, 109, 288, 16, v.m); R(0, 109, 288, 1, v.ll); for (let x = 5; x < 288; x += 32){ R(x, 113, 26, 9, v.d); R(x + 1, 114, 25, 8, v.l); R(x + 1, 114, 24, 7, v.m); } R(0, 104, 288, 5, g.o); R(0, 105, 288, 3, g.m); R(0, 105, 288, 1, g.ll);
    degrade43(["#5A2A44", "#6A3450", "#582A44"], 0, 288, 126, 210); for (let y = 132, l = 0; y < 208; y += 13, l++) for (let x = l % 2 * 13; x < 288; x += 26) mapa43(x, y, ["..a..", ".aba.", "ab.ba", ".aba.", "..a.."], { a: "#7E4662", b: "#C99A5C" }); sombraParede44(126);
    vasoFlor43(16, 142, "#E2606A"); vasoFlor43(262, 142, "#E2606A");
  },
  anim(tm){
    const f = faixa45("giro48", 540, 96, () => { degrade43(["#1B1B44", "#2B2862", "#4A3C82", "#7A5696"], 0, 540, 0, 70); for (let i = 0; i < 90; i++){ const q = hash(i, 1, 668); P(q % 540, (q >>> 9) % 40, i % 4 ? "#A9A8DC" : "#FFFFFF"); } disco(410, 17, 8, "#F6DFA0"); disco(408, 16, 7, "#FFF6D6");
      for (const [z, cor, luz, alt, larg] of [[0, "#3C3A6E", "#4A488A", 40, 19], [1, "#2B2A54", "#3A3A70", 30, 22]]) for (let x = 0, i = 0; x < 540; i++){ const q = hash(i, z, 669), w = Math.min(larg - 5 + q % 11, 540 - x), h = alt - 12 + (q >>> 5) % 32, y = 80 - h; R(x, y, w, h, cor); R(x, y, 1, h, luz); if (q % 4 === 1) R(x + (w >> 1), y - 7, 1, 7, cor); if (q % 7 === 2 && w > 9) for (let k = 0; k < 5; k++) R(x + 2 + k, y - 1 - k, w - 4 - k * 2, 1, cor); for (let j = y + 3; j < 78; j += 4) for (let a = x + 2; a < x + w - 2; a += 3){ const u = hash(a, j, 670); if (u % 5 < 2) R(a, j, 1, 2, u % 11 ? "#F6C66A" : "#9FD3F2"); } x += w; }
      R(0, 80, 540, 16, "#23234E"); for (let i = 0; i < 150; i++){ const q = hash(i, 4, 671); R(q % 540, 81 + (q >>> 9) % 14, 3 + q % 6, 1, ["#F6C66A", "#4A488A", "#8A5A96", "#3A3A70"][q % 4]); } });
    clipRect(0, 9, 288, 95, () => corre45(f, 9, tm / 150)); for (const x of [-4, 92, 188, 284]){ R(x, 9, 8, 95, "#1C1228"); R(x + 1, 9, 6, 95, "#4A3458"); R(x + 1, 9, 1, 95, "#7E6490"); } for (const x of [30, 126, 222]) for (let k = 0; k < 80; k++) P(x + 34 - (k >> 1), 14 + k, "rgba(255,255,255,.1)");
    pendente44(144, -oyCena(), 30, "#A8435A"); halo45(144, 60, 46, "255,206,140", .34);
  }
};
// ---- terraço do hotel e parque ----
HZ45.terraco48 = 132; HZ45.parque48 = 108;
let terJan48 = [];
CENAS.terraco48 = {
  bg(){
    terJan48 = []; for (const [z, cor, luz, alt, larg] of [[0, "#B4C8DA", "#C8DAE4", 76, 20], [1, "#8FA9C2", "#A9C0D0", 60, 24], [2, "#6A86A6", "#86A0BA", 42, 30]]) for (let x = -8, i = 0; x < 288; i++){ const q = hash(i, z, 672), w = larg - 6 + q % 12, h = alt - 14 + (q >>> 5) % 36, y = 140 - h; R(x, y, w, h, cor); R(x, y, 2, h, luz); R(x, y, w, 1, luz); if (q % 4 === 1) R(x + (w >> 1), y - 9, 1, 9, cor); if (q % 5 === 2) R(x + 3, y - 4, w - 7, 4, cor); if (q % 9 === 3) for (let k = 0; k < 7; k++) R(x + 2 + k, y - 1 - k, Math.max(1, w - 4 - k * 2), 1, cor); for (let j = y + 4; j < 134; j += 5) for (let a = x + 3; a < x + w - 3; a += 4){ const u = hash(a, j, 673); R(a, j, 2, 2, mix(cor, "#33466A", .35)); if (u % 5 < 2 + (z > 1 ? 1 : 0)) terJan48.push([a, j, u, z]); } x += w + (z ? 0 : 1); }
    { const oy = oyCena(), dd = ctx.getImageData(0, 0, 288, 140 + oy).data, cs = ["#B4C8DA", "#8FA9C2", "#6A86A6"].map(c => hexRGB(mix(c, "#33466A", .35)).join()); terJan48 = terJan48.filter(([x, y, , z]) => { if (x < 0 || x > 285) return false; const p = ((y + oy) * 288 + x) * 4; return [dd[p], dd[p + 1], dd[p + 2]].join() === cs[z]; }); }
    const m = tons43("#A97A54"); R(0, 140, 288, 68, m.m); for (let y = 140, l = 0; y < 208; y += 8, l++){ R(0, y, 288, 8, l % 2 ? m.m : mix(m.m, m.l, .25)); R(0, y, 288, 1, m.dd); R(0, y + 1, 288, 1, mix(m.m, m.l, .5)); for (let k = 0; k < 4; k++) R(hash(k, l, 674) % 286, y, 1, 8, m.dd); }
    { const f = tons43("#5A5F78"); R(0, 108, 288, 4, f.o); R(0, 109, 288, 2, f.l); R(0, 112, 288, 30, "rgba(190,220,236,.26)"); for (let x = 0; x < 288; x += 48){ R(x + 4, 108, 4, 36, f.o); R(x + 5, 109, 2, 34, f.m); R(x + 5, 109, 1, 34, f.ll); for (let k = 0; k < 26; k++) P(x + 34 - (k >> 1), 113 + k, "rgba(255,255,255,.4)"); } R(0, 141, 288, 3, f.o); R(0, 141, 288, 1, f.l); R(0, 144, 288, 3, SOMB43); }
    for (const [x, w] of [[-4, 58], [234, 58]]){ const t = tons43("#8A5A48"); moita43(x + 3, 154, w - 6, 18, x + 40); R(x, 152, w, 13, t.o); R(x + 1, 153, w - 2, 11, t.m); R(x + 1, 153, w - 2, 1, t.ll); for (let k = 6; k < w; k += 9) R(x + k, 154, 1, 10, t.d); R(x + 1, 165, w, 2, SOMB43); }
    movel44("namoradeira", 1, 30, 196); movel44("telescopio", 0, 214, 190); { R(68, 194, 14, 2, SOMB43); R(68, 183, 14, 4, MAD43.o); R(69, 184, 12, 2, MAD43.l); R(74, 187, 2, 7, MAD43.o); mapa43(70, 180, ["oro", "oro", ".o.", ".o."], { o: "#B8C4CE", r: "#E9A64E" }); mapa43(76, 180, ["oro", "oro", ".o.", ".o."], { o: "#B8C4CE", r: "#D2587E" }); }
  },
  anim(){},
  luzes: () => [[144, 150, 90, "255,206,150", .62], [40, 160, 46, "255,206,150", .6], [250, 160, 46, "255,206,150", .6]],
  brilho(tm, k){ ctx.globalAlpha = clamp(k * 1.3, 0, 1); const c = Math.floor(tm / 4200); for (const [x, y, q] of terJan48){ if (((q >>> 4) + ((q >>> 9) % 9 === 0 ? c : 0)) % 6 === 0) continue; R(x, y, 2, 2, q % 9 === 0 ? "#A6D8F0" : q % 5 === 0 ? "#F2A85A" : "#FCDF94"); } ctx.globalAlpha = 1; for (const [x, y] of [[96, 38], [210, 52]]) if (Math.floor(tm / 800 + x) % 2) disco(x, y, 1, "#FF6A6A"); }
};
CENAS.parque48 = {
  bg(){
    const g = GRAMAS[estacao()] || GRAMAS.primavera, v = verdes43();
    for (const [z, cor, luz, alt, larg] of [[0, "#BACDDC", "#CEDEE6", 58, 20], [1, "#9DB4C8", "#B6C9D4", 42, 18]]) for (let x = -6, i = 0; x < 288; i++){ const q = hash(i, z, 675), w = larg - 4 + q % 9, h = alt - 14 + (q >>> 5) % 30, y = 112 - h; R(x, y, w, h, cor); R(x, y, 1, h, luz); if (q % 4 === 1) R(x + (w >> 1), y - 7, 1, 7, cor); for (let j = y + 4; j < 108; j += 6) for (let a = x + 3; a < x + w - 2; a += 4) R(a, j, 1, 2, mix(cor, "#5F7FA0", .4)); x += w; }
    for (let i = 0; i < 15; i++) arvoreta45(-4 + i * 21 + hash(i, 1, 676) % 7, 118 + hash(i, 2, 676) % 4, 26 + hash(i, 3, 676) % 14, i);
    degrade43([mix(g.g, g.gD, .55), g.g, mix(g.g, g.gD, .3)], 0, 288, 112, 210); for (let x = 0; x < 288; x++) R(x, 111 - hash(x, 3, 676) % 3, 1, 4, x % 3 ? mix(g.g, g.gD, .5) : g.gL); for (let i = 0; i < 150; i++){ const q = hash(i, 4, 677), x = q % 286, y = 120 + (q >>> 9) % 86; R(x, y, 2 + q % 3, 1, i % 2 ? g.gD : g.gL); }
    // lago com patos, caminho e canteiros
    for (let y = 126; y < 152; y++){ const w = Math.round(52 * Math.sqrt(Math.max(0, 1 - Math.pow((y - 139) / 13.4, 2)))), f = (y - 126) / 26; R(232 - w - 2, y, w * 2 + 4, 1, mix(g.gD, "#5A4268", .3)); R(232 - w, y, w * 2, 1, mix("#9CCBD8", "#5597B0", f)); } for (const [x, by, w, h, s] of [[176, 146, 13, 8, 1], [196, 153, 11, 7, 2], [272, 152, 14, 9, 3]]) pedra45(x, by, w, h, s);
    for (let y = 152; y < 208; y++){ const f = (y - 152) / 56, c = 40 - f * 34; R(Math.round(c - 9 - f * 12), y, Math.round(18 + f * 24), 1, "#D9C49A"); P(Math.round(c - 10 - f * 12), y, mix(g.gD, "#5A4268", .2)); P(Math.round(c + 9 + f * 12), y, mix(g.gD, "#5A4268", .2)); if (y % 5 === 0) R(Math.round(c - 5 + (y % 3) * 4), y, 5, 1, "#C4AC80"); }
    for (let i = 0; i < 26; i++){ const q = hash(i, 5, 678), x = 60 + q % 224, y = 158 + (q >>> 9) % 46; if (x > 92 && x < 200 && y > 168) continue; flor45(x, y, g.flores[i % g.flores.length]); } for (const [x, y] of [[66, 170], [210, 200], [262, 178], [278, 204], [84, 204]]) tufo45(x, y, v, 7);
    ctx.drawImage(massa43("copa48" + estacao(), 92, 66, [[40, 22, 26, 1], [16, 30, 20, 0], [66, 30, 22, 0], [44, 44, 20, 2]], v.ramp, { folha: 1, s: 4, cont: v.cont, grad: .55 }), -36, 62); lampiaoPraca44(82, 158);
  },
  anim(tm){ for (let i = 0; i < 6; i++){ const q = hash(i, Math.floor(tm / 700), 679); R(192 + q % 80, 131 + (q >>> 8) % 15, 3 + q % 4, 1, "#E8F6F4"); } for (let k = 0; k < 3; k++){ const x = Math.round(220 + Math.sin(tm / 4200 + k * .5) * 26 - k * 9), d = Math.cos(tm / 4200 + k * .5) > 0; mapa43(x, 134 + k % 2, (d ? ["..oo.", "..ogy", "oooo.", "owwwo", ".ooo."] : [".oo..", "ygo..", ".oooo", "owwwo", ".ooo."]), k ? { o: "#8A6A3A", g: "#F6D77A", y: "#E9883C", w: "#F6E08C" } : { o: "#4A4456", g: "#4B7F5C", y: "#E9B64C", w: "#EFE6D6" }); R(x - 1, 139 + k % 2, 7, 1, "#E8F6F4"); } borboleta45(Math.round(120 + Math.sin(tm / 1300) * 60), Math.round(150 + Math.sin(tm / 700) * 12), tm, 1); borboleta45(Math.round(180 + Math.sin(tm / 1700 + 2) * 50), Math.round(162 + Math.sin(tm / 900 + 1) * 12), tm, 2); }
};
// ---- caminhos que correm: trilha no mato, cavalgada no campo e bicicleta na serra ----
const inv48 = () => estacao() === "inverno", chao48 = () => inv48() ? { g: "#E3E6EE", gD: "#C9D0E0", gL: "#F8F6F2", flores: ["#FFFFFF", "#E6EEF2"] } : GRAMAS[estacao()] || GRAMAS.primavera, mata48 = () => estacao() === "outono" ? verdes45("inverno") : verdes43();
function serraBg48(){ serra45([[26, 44, 74], [112, 18, 94], [208, 32, 90], [282, 52, 70]], 134, "#C3D0E4", "#98A9CC", .46); serra45([[0, 84, 70], [84, 74, 82], [176, 86, 76], [262, 78, 80]], 142, "#93B0B4", "#7898A6", 0); R(0, 132, 288, 78, chao48().g); }
function pinhais48(tm, k){ corre45(faixa45("pinhais48", 512, 46, () => { const L = 512, v = mata48(), tom = q => ({ cont: mix(v.cont, "#A9C3D6", q), ramp: v.ramp.map(c => mix(c, "#A9C3D6", q)) }), a = tom(.5), b = tom(.26); for (let x = -4, i = 0; x < L + 6; i++){ const q = hash(i, 1, 680); pinheiro45(x > L - 8 ? x - L + 6 : x, 36 + q % 5, 18 + q % 8, q, inv48(), a); x += 8 + q % 5; } R(0, 36, L, 10, mix(v.ramp[2], "#A9C3D6", .4)); for (let x = 14, i = 0; x < L - 14; i++){ const q = hash(i, 2, 680); pinheiro45(x, 43 + q % 4, 25 + q % 10, q, inv48(), b); x += 13 + q % 11; } }), 98, tm / k); }
function relva48(L, y0, y1, s){ const g = chao48(); R(0, y0, L, y1 - y0, g.g); for (let x = 0; x < L; x++){ const q = hash(x, s, 681) % 3; R(x, y0 - q, 1, q, g.g); if (q === 2) P(x, y0 - 2, g.gL); } for (let i = 0; i < L * (y1 - y0) / 40; i++){ const q = hash(i, s, 682), x = q % (L - 4), y = y0 + 1 + (q >>> 10) % Math.max(1, y1 - y0 - 2); if (i % 3){ P(x, y, g.gL); P(x, y + 1, g.gD); } else R(x, y, 3 + i % 2, 1, g.gD); } }
function cercaRustica48(x0, x1, by){ const m = MAD43; for (const y of [by - 12, by - 6]){ R(x0, y, x1 - x0, 4, m.o); R(x0, y + 1, x1 - x0, 2, m.m); R(x0, y + 1, x1 - x0, 1, m.ll); } for (let x = x0; x < x1; x += 22){ R(x - 1, by - 16, 5, 17, m.o); R(x, by - 15, 3, 15, m.m); R(x, by - 15, 1, 15, m.ll); R(x - 1, by + 1, 6, 1, SOMB43); } }
const capim48 = (tm, k, y) => corre45(faixa45("capim48", 512, 24, () => { const v = mata48(); relva48(512, 10, 24, 9); for (let i = 0; i < 34; i++){ const q = hash(i, 6, 683), x = 8 + q % 496, g = chao48(); if (i % 2) tufo45(x, 16 + q % 5, v, 8); else flor45(x, 13 + (q >>> 9) % 8, g.flores[i % g.flores.length]); } }), y, tm / k);
CENAS.trilha48 = {
  bg: serraBg48,
  anim(tm){
    pinhais48(tm, 70);
    corre45(faixa45("mata48", 640, 128, () => { const L = 640, v = mata48(), g = chao48(); relva48(L, 92, 128, 1); for (const [x, h, s] of [[34, 58, 1], [92, 84, 2], [146, 48, 0], [214, 92, 3], [270, 62, 4], [338, 78, 5], [392, 52, 1], [452, 90, 2], [520, 64, 3], [592, 82, 4]]) pinheiro45(x, 96 + h % 7, h, s, inv48(), v); for (const [x, w, h] of [[62, 18, 9], [180, 24, 12], [306, 20, 10], [424, 26, 12], [556, 20, 10]]) moita43(x, 101, w, h, x); for (const [x, w, h, s] of [[120, 17, 11, 2], [364, 22, 13, 4], [490, 15, 9, 6]]) pedra45(x, 103, w, h, s);
      for (const x of [250, 480, 610]) mapa43(x, 95, ["..ooo..", ".orWro.", "orrrWro", "oWrrrro", ".ooooo.", "..obo..", "..obo..", "..ooo.."], { o: "#5A3B3A", r: "#D2485A", W: "#FFF6EC", b: "#F2E6CF" }); { const m = MAD43; R(200, 78, 4, 26, m.o); R(201, 79, 2, 24, m.m); for (const [y, d] of [[79, 1], [87, -1]]){ R(192, y, 22, 7, m.o); R(193, y + 1, 20, 5, m.l); R(193, y + 1, 20, 1, m.ll); mapa43(d > 0 ? 204 : 196, y + 2, d > 0 ? ["..a.", "aaaa", "..a."] : [".a..", "aaaa", ".a.."], { a: m.o }); } } for (let i = 0; i < 40; i++){ const q = hash(i, 3, 684); flor45(5 + q % (L - 10), 98 + (q >>> 9) % 18, g.flores[i % g.flores.length]); } }), 74, tm / 24);
    corre45(faixa45("terra48", 512, 34, () => { const L = 512, g = chao48(); R(0, 0, L, 34, "#C9A57A"); for (let x = 0; x < L; x++){ const a = 2 + hash(x >> 2, 1, 685) % 3, b = 2 + hash(x >> 2, 2, 685) % 3; R(x, 0, 1, a, g.g); P(x, a, "#8A6A4C"); R(x, a + 1, 1, 1, "#B08C62"); R(x, 34 - b, 1, b, g.g); P(x, 33 - b, "#DDBE92"); } for (let i = 0; i < 170; i++){ const q = hash(i, 3, 685), x = q % (L - 8), y = 7 + (q >>> 10) % 20; if (i % 4 === 0){ R(x, y, 5, 2, "#8F8A92"); R(x, y, 4, 1, "#C9C2C6"); } else R(x, y, 2 + q % 5, 1, i % 2 ? "#B8925F" : "#DDBE92"); } }), 166, tm / 15); relvaPe48(tm, 15);
  },
  frente(tm){ capim48(tm, 9, 190); }
};
function relvaPe48(tm, k){ corre45(faixa45("relvaPe48", 512, 12, () => relva48(512, 0, 12, 4)), 199, tm / k); }
CENAS.campo48 = {
  bg: serraBg48,
  anim(tm){
    pinhais48(tm, 90);
    corre45(faixa45("colina48", 512, 46, () => { const L = 512, g = chao48(), v = mata48(), a = mix(g.g, "#A9CBD2", .24), alt = x => 12 - onda45(x, L, 3) * 6 - onda45(x + 40, L, 5) * 3; for (let x = 0; x < L; x++){ const y = Math.round(alt(x)); R(x, y, 1, 46 - y, a); P(x, y, mix(a, "#FFF6D0", .5)); for (let j = y + 5; j < 46; j += 6) if ((x + j) % 13 < 6) P(x, j, mix(a, "#5A6A80", .14)); } for (const x of [70, 250, 400]){ const y = Math.round(alt(x)) + 8; elipse43(x, y, 9, 7, "#7A5A2A"); elipse43(x, y - 1, 8, 6, "#E3B65A"); elipse43(x - 2, y - 3, 4, 2, "#F8E3A0"); R(x - 8, y + 1, 16, 1, "#B98A3E"); } for (const [x, h] of [[30, 22], [150, 28], [330, 24], [470, 26]]) pinheiro45(x, Math.round(alt(x)) + 5, h, x, inv48(), v); }), 122, tm / 40);
    corre45(faixa45("pasto48", 616, 60, () => { const L = 616; relva48(L, 16, 60, 5); cercaRustica48(0, L, 24); const g = chao48(); for (let i = 0; i < 60; i++){ const q = hash(i, 5, 686); flor45(5 + q % (L - 10), 28 + (q >>> 9) % 28, g.flores[i % g.flores.length]); } for (const x of [64, 230, 410, 560]) moita43(x, 30, 22, 10, x); }), 150, tm / 17);
  },
  frente(tm){ capim48(tm, 9, 190); }
};
CENAS.serra48 = {
  bg: serraBg48,
  anim(tm){
    pinhais48(tm, 80);
    corre45(faixa45("beira48", 640, 70, () => { const L = 640, v = mata48(), g = chao48(); relva48(L, 44, 70, 6); for (const [x, h, s] of [[40, 44, 1], [118, 56, 2], [230, 40, 3], [318, 58, 4], [420, 46, 5], [548, 54, 0]]) pinheiro45(x, 48 + h % 5, h, s, inv48(), v); for (const [x, w, h] of [[76, 22, 11], [270, 20, 10], [470, 26, 12], [600, 18, 9]]) moita43(x, 52, w, h, x); { const p = tons43("#F0C868"); R(176, 30, 2, 24, "#6E6578"); for (let j = 0; j < 9; j++) R(177 - j, 14 + j, j * 2 + 1, 1, j ? p.m : p.o); for (let j = 0; j < 9; j++) R(168 + j, 23 + j, 18 - j * 2, 1, p.m); linha45(168, 23, 177, 14, p.o); linha45(186, 23, 177, 14, p.o); linha45(168, 23, 177, 32, p.o); linha45(186, 23, 177, 32, p.o); linha45(172, 25, 175, 20, p.o); linha45(175, 20, 177, 24, p.o); linha45(177, 24, 180, 19, p.o); linha45(180, 19, 182, 25, p.o); } for (let i = 0; i < 40; i++){ const q = hash(i, 5, 687); flor45(5 + q % (L - 10), 50 + (q >>> 9) % 16, g.flores[i % g.flores.length]); } }), 108, tm / 26);
    corre45(faixa45("asfalto48", 480, 42, () => { const L = 480, s = PEDRA43; R(0, 0, L, 42, "#57505F"); for (let i = 0; i < 240; i++){ const q = hash(i, 13, 688), x = q % (L - 8), y = 3 + (q >>> 11) % 37; if (i % 3 === 0) R(x, y, 3 + q % 5, 1, "#4E4757"); else if (i % 3 === 1) R(x, y, 2 + q % 3, 1, "#625A69"); else P(x, y, "#6C6472"); } R(0, 0, L, 1, s.o); R(0, 1, L, 1, s.l); R(0, 4, L, 1, "#D8D2D6"); for (let x = 5; x < L; x += 32){ R(x, 18, 17, 2, "#E3CB8C"); R(x, 19, 17, 1, "#C0A670"); } }), 166, tm / 11);
  },
  frente(tm){ corre45(faixa45("guarda48", 480, 20, () => { const L = 480, f = tons43("#B9C0CB"); for (let x = 12; x < L; x += 40){ R(x, 0, 5, 20, f.o); R(x + 1, 1, 3, 19, f.d); R(x + 1, 1, 1, 19, f.l); } R(0, 3, L, 9, f.o); R(0, 4, L, 7, f.m); R(0, 4, L, 1, f.ll); R(0, 6, L, 1, f.d); R(0, 8, L, 1, f.l); for (let x = 14; x < L; x += 40){ R(x, 5, 2, 4, "#F0A04C"); } }), 194, tm / 8); }
};
HZ45.trilha48 = HZ45.campo48 = HZ45.serra48 = 126;
// ---- mercadão: galpão alto com vitrais ----
CENAS.mercadao48 = {
  fechada: 1,
  bg(){
    const oy = oyCena(), p = tons43("#E9DCC2"), f = tons43("#4F7F78"), gr = tons43("#C9C2B4"); R(0, -oy, 288, oy + 118, p.m); for (let y = -oy + 5, l = 0; y < 118; y += 8, l++) for (let x = l % 2 * 9 - 6; x < 288; x += 18) if (hash(x, y, 689) % 4 === 0) R(x, y, 12, 1, p.d);
    if (oy > 40){ R(0, -30, 288, 5, f.o); R(0, -29, 288, 3, f.m); R(0, -29, 288, 1, f.ll); for (let x = -10; x < 288; x += 26){ linha45(x, -oy, x + 26, -30, f.d, 2); linha45(x + 26, -oy, x, -30, f.d, 2); } }
    for (const [cx, k] of [[50, 0], [144, 1], [238, 2]]){ // vitral em arco: morro, sol e fruta
      const r = 34, y0 = 40; for (let y = 4; y < 90; y++){ const w = y < y0 ? Math.round(Math.sqrt(Math.max(0, r * r - (y0 - y) * (y0 - y)))) : r; if (!w) continue; R(cx - w - 3, y, w * 2 + 6, 1, f.o); R(cx - w - 2, y, w * 2 + 4, 1, f.m); P(cx - w - 2, y, f.ll); R(cx - w, y, w * 2, 1, f.o); }
      clipRect(cx - r, 8, r * 2, 80, () => { for (let y = 8; y < 88; y++){ const w = y < y0 ? Math.round(Math.sqrt(Math.max(0, (r - 1) * (r - 1) - (y0 - y) * (y0 - y)))) : r - 1; for (let i = -w; i < w; i++){ const a = Math.atan2(y - 60, i), g = Math.floor((a + Math.PI) / (Math.PI / 9)), d2 = i * i + (y - 60) * (y - 60), sol = d2 < 150, morro = y > 66 + Math.round(Math.sin((i + k * 20) / 8) * 5), c = morro ? (((i + 60) >> 3) % 2 ? "#6FA06A" : "#94BE80") : sol ? "#FFE9A8" : [["#8FD0DC", "#B4E2E2"], ["#F6C98A", "#FBE3B4"], ["#F2A9B8", "#FAD0D4"]][k][g % 2]; P(cx + i, y, c); } } for (let g = 0; g < 9; g++){ const a = -Math.PI + g * Math.PI / 9; linha45(cx + Math.round(Math.cos(a) * 13), 60 + Math.round(Math.sin(a) * 13), cx + Math.round(Math.cos(a) * 60), 60 + Math.round(Math.sin(a) * 60), "#4A4A58"); } aro48(cx, 60, 12.5, "#4A4A58"); });
      [["#E9A64E", "#F6D77A"], ["#D2485A", "#F6A0A8"], ["#7C5A9E", "#B490D0"]].slice(k, k + 1).forEach(([a, b]) => { disco(cx, 74, 7, "#4A4A58"); disco(cx, 74, 6, a); disco(cx - 2, 72, 2, b); R(cx, 65, 2, 3, "#4A4A58"); R(cx + 1, 64, 5, 2, "#6FA05A"); }); R(cx - r - 5, 88, r * 2 + 10, 5, f.o); R(cx - r - 4, 89, r * 2 + 8, 3, p.l); R(cx - r - 4, 89, r * 2 + 8, 1, p.ll); }
    for (const x of [92, 186]){ R(x, -oy, 10, oy + 118, f.o); R(x + 1, -oy, 8, oy + 118, f.m); R(x + 1, -oy, 2, oy + 118, f.l); R(x + 7, -oy, 2, oy + 118, f.d); R(x - 3, 96, 16, 5, f.o); R(x - 2, 97, 14, 3, f.l); }
    for (let y = 118; y < 210; y += 11) for (let x = 0; x < 288; x += 22){ const q = ((x / 22) + (y - 118) / 11) % 2; R(x, y, 22, 11, q ? gr.m : gr.l); R(x, y, 22, 1, q ? gr.l : gr.ll); R(x, y + 10, 22, 1, gr.d); } sombraParede44(118);
  },
  anim(tm){
    guarda44("merc48a", () => { for (const [x0, A] of [[8, "#D2645A"], [188, "#4B7F5C"]]){ const m = MAD43; R(x0 - 2, 156, 98, 3, SOMB43); for (const a of [x0 - 1, x0 + 89]){ R(a, 100, 4, 56, m.o); R(a + 1, 100, 2, 56, m.m); R(a + 1, 100, 1, 56, m.ll); } R(x0 + 3, 114, 86, 26, mix(A, "#2E2440", .74)); } });
    blitAvatar(GENTE48.vende, 40, 148, "down", 0, Math.floor(tm / 2100) % 4 ? "stand" : "arms"); blitAvatar(GENTE48.vende2, 236, 148, "down", 0, Math.floor(tm / 2600) % 4 ? "breath" : "arms");
    guarda44("merc48b", () => { [monte44("#E9A64E", 1), monte44("#C4504A", 1), banana44, monte44("#7FA652", 1)].forEach((f, i) => banca44(9 + i * 23, 156, f, "#E9A64E")); [verdura44, monte44("#8C5A9E", 1), monte44("#E07A92", 1), monte44("#E3B65A", 1)].forEach((f, i) => banca44(189 + i * 23, 156, f, "#7FA652")); toldo43(5, 98, 100, "#D2645A", "#F4E8D2"); toldo43(185, 98, 100, "#4B7F5C", "#F4E8D2"); for (const x of [20, 34, 48, 62]){ R(x, 118, 1, 4, "#CDB99C"); elipse43(x, 126, 3, 5, "#7A3A34"); elipse43(x, 126, 2, 4, "#C4604A"); P(x - 1, 124, "#F0A890"); } for (const x of [200, 214, 254, 268]){ R(x, 118, 1, 3, "#CDB99C"); disco(x, 125, 4, "#8A6428"); disco(x, 125, 3, "#F0D28A"); P(x - 1, 123, "#FFF6D0"); } });
  }
};
// ---- salão da vila: bandeirinhas, sanfona e muito arrasta-pé ----
function bandeiras48(x0, y0, x1, y1, b, s){ const L = Math.abs(x1 - x0); for (let i = 0; i <= L; i++){ const f = i / L, x = Math.round(x0 + (x1 - x0) * f), y = Math.round(y0 + (y1 - y0) * f + Math.sin(f * Math.PI) * b); P(x, y, "#5A4456"); if (i % 9 === 4 && i < L - 4){ const t = tons43(["#D2645A", "#E9B64C", "#4F9AA6", "#7FA652", "#C46A9E", "#5F86A8"][(Math.floor(i / 9) + (s || 0)) % 6]); R(x - 2, y + 1, 6, 6, t.m); R(x - 2, y + 1, 1, 6, t.ll); R(x + 3, y + 1, 1, 6, t.d); R(x - 2, y + 7, 2, 1, t.m); R(x + 2, y + 7, 2, 1, t.d); } } }
CENAS.salao48 = {
  fechada: 1,
  bg(){
    const oy = oyCena(), t = tons43("#A9744C"), e = tons43("#6E4636"), v = tons43("#A83A4C"), m = MAD43; for (let y = -oy - (104 + oy) % 11; y < 104; y += 11){ R(0, y, 288, 11, t.m); R(0, y, 288, 1, t.dd); R(0, y + 1, 288, 3, t.l); R(0, y + 1, 288, 1, t.ll); R(0, y + 9, 288, 2, t.d); for (let k = 0; k < 8; k++){ const q = hash(k, y, 690); R(q % 280, y + 5 + q % 3, 6 + q % 9, 1, t.d); } }
    for (const x of [20, 224]){ R(x - 2, 28, 46, 46, e.o); R(x - 1, 29, 44, 44, e.m); R(x - 1, 29, 44, 1, e.ll); clipRect(x + 2, 32, 38, 38, () => { degrade43(["#1F2050", "#33306E", "#4E4488"], x + 2, 38, 32, 62); for (let i = 0; i < 12; i++){ const q = hash(i, x, 691); P(x + 2 + q % 38, 33 + (q >>> 8) % 20, i % 3 ? "#C9C8F0" : "#FFFFFF"); } serra45([[x + 12, 46, 20], [x + 32, 52, 16]], 70, "#8E93C4", "#666BA4", .4); for (let k = 0; k < 6; k++) pinheiro45(x + 5 + k * 7, 72, 14 + k % 3 * 3, k, 1, { cont: "#1E2444", ramp: ["#232B4E", "#2A3558", "#324064", "#3A4A6E", "#465878", "#566A88"] }); }); R(x + 20, 32, 2, 38, e.o); R(x + 2, 50, 38, 2, e.o); R(x - 4, 72, 50, 4, e.o); R(x - 3, 73, 48, 2, e.l); }
    R(78, 14, 132, 90, v.o); for (let i = 0; i < 130; i++){ const u = i % 10; R(79 + i, 15, 1, 88, u < 3 ? v.l : u < 6 ? v.m : v.d); } R(79, 15, 130, 5, v.d); for (let i = 0; i < 130; i++) R(79 + i, 20, 1, 3 + Math.round(Math.abs(Math.sin(i / 130 * Math.PI * 5)) * 5), i % 10 < 4 ? "#F0D28A" : "#C99A4C");
    piso44(0, 0, 104, 288, 208, "#B98A5A", "#AD7E50"); sombraParede44(104); R(72, 92, 144, 22, m.o); R(73, 93, 142, 12, m.l); for (let x = 73; x < 215; x += 12) R(x, 93, 1, 12, m.d); R(73, 93, 142, 1, m.ll); R(73, 105, 142, 8, m.dd); for (let x = 78; x < 212; x += 9) R(x, 106, 1, 7, m.o); R(72, 114, 146, 3, SOMB43);
    for (const [x, d] of [[26, 1], [262, -1]]){ barril48(x, 134); R(x - 6, 116, 12, 2, m.o); mapa43(x - 5, 112, ["oro", "oro", ".o."], { o: "#B8C4CE", r: "#8C3F6E" }); mapa43(x + 2, 112, ["oro", "oro", ".o."], { o: "#B8C4CE", r: "#E9A64E" }); }
  },
  anim(tm){
    const b = Math.floor(tm / 230) % 2; blitAvatar(GENTE48.sanfona, 124, 104, "down", b ? 1 : 3, "stand"); blitAvatar(GENTE48.violino, 164, 104, "down", b ? 3 : 1, "stand");
    { const a = 6 + (Math.floor(tm / 460) % 2 ? 3 : 0), c = tons43("#C4504A"); R(124 - a - 3, 89, 4, 9, c.o); R(124 - a - 2, 90, 2, 7, "#FFF6E4"); R(124 + a, 89, 4, 9, c.o); R(124 + a + 1, 90, 2, 7, c.m); for (let i = -a + 1; i < a; i++) R(124 + i, 89 + (i + 20) % 2, 1, 8, i % 2 ? "#F0E2CC" : "#8A3A44"); }
    mapa43(158, 87, ["....oo..", "oooomrro", ".aa.orro", "....ooo."], { o: "#4A2A24", r: "#C47A46", m: "#E9B07A", a: "#D9C9BE" }); linha45(160, 95 - b * 2, 170, 85 + b * 2, "#F4E8D2"); notas48(144, 74, tm, 30);
    const ph = tm / 700; for (const [cx, by, p, q, s] of [[66, 150, "par1", "par2", 0], [222, 152, "par3", "par4", 2]]){ const x = cx + Math.round(Math.sin(ph + s) * 5), g = Math.floor(tm / 260) % 2 ? 1 : 3; sombra48(x, by, 24); blitAvatar(GENTE48[p], x - 7, by, "right", g, "stand"); blitAvatar(GENTE48[q], x + 7, by, "left", 4 - g, "stand"); }
    bandeiras48(-4, 4, 148, 6, 18, 0); bandeiras48(140, 6, 292, 4, 18, 3); if (oyCena() > 40){ bandeiras48(-4, -54, 148, -50, 20, 2); bandeiras48(140, -50, 292, -54, 20, 5); }
  },
  frente(tm){ varal48(-2, 26, 146, 12, 14, tm, 10); varal48(142, 12, 290, 26, 14, tm + 300, 10); halo45(144, 150, 110, "255,206,140", .2); }
};

// =====================================================================
// PEÇAS DE UMA ATIVIDADE SÓ
// =====================================================================
function barril48(x, by){ const m = tons43("#A9744C"), f = "#5A5F78"; R(x - 9, by, 19, 2, SOMB43); for (let j = 0; j < 17; j++){ const w = 7 + Math.round(Math.sin(j / 16 * Math.PI) * 2); R(x - w - 1, by - 17 + j, w * 2 + 2, 1, m.o); R(x - w, by - 17 + j, w * 2, 1, m.m); R(x - w, by - 17 + j, 2, 1, m.ll); R(x + w - 2, by - 17 + j, 2, 1, m.d); for (const i of [-3, 1, 4]) P(x + i, by - 17 + j, m.d); } for (const y of [-14, -5]){ R(x - 9, by + y, 18, 2, "#3A3444"); R(x - 8, by + y, 16, 1, "#8A8FA8"); } elipse43(x, by - 18, 8, 2, m.o); elipse43(x, by - 18, 7, 1, m.l); }
const bola48 = (x, y, tm) => mapa43(x - 3, y - 3, Math.floor(tm / 160) % 2 ? ["..ooo..", ".oWrro.", "oWWrrro", "obWWyyo", "obbWyyo", ".obbyo.", "..ooo.."] : ["..ooo..", ".orryo.", "orryyyo", "oWWWWWo", "obbbWWo", ".obbWo.", "..ooo.."], { o: "#4A3448", W: "#FFFDF4", r: "#E0605A", y: "#F2CE6A", b: "#4F9AC4" });
function arco48(tm, per, x0, y0, x1, y1, alt){ // vai e volta em arco (bola, peteca)
  const u = tm / per, v = Math.floor(u), f = u - v, vai = v % 2 === 0, a = vai ? f : 1 - f; return [Math.round(x0 + (x1 - x0) * a), Math.round(y0 + (y1 - y0) * a - Math.sin(f * Math.PI) * alt), f, vai];
}
function varanda48(){ // varanda de madeira com telhado de palha, na praia
  const m = MAD43, p = tons43("#D9B36A"); for (let y = 176, l = 0; y < 208; y += 8, l++){ R(84, y, 142, 8, l % 2 ? m.m : mix(m.m, m.l, .35)); R(84, y, 142, 1, m.dd); R(84, y + 1, 142, 1, m.ll); for (let k = 0; k < 3; k++) R(90 + hash(k, l, 692) % 130, y, 1, 8, m.dd); } R(82, 174, 146, 3, m.o); R(83, 175, 144, 1, m.ll);
  for (const x of [92, 212]){ R(x - 1, 84, 8, 104, m.o); R(x, 84, 6, 103, m.m); R(x, 84, 2, 103, m.l); R(x + 5, 84, 1, 103, m.d); R(x - 1, 126, 8, 3, "#E9DCC2"); R(x - 1, 127, 8, 1, "#B9A98A"); }
  R(82, 82, 146, 6, m.o); R(83, 83, 144, 3, m.l); for (let x = 74; x < 236; x++){ const h = 13 + hash(x, 1, 693) % 6; R(x, 66 + (x < 82 ? 82 - x : x > 228 ? x - 228 : 0), 1, h + 6, x % 5 === 0 ? p.d : x % 3 ? p.m : p.l); P(x, 85 + hash(x, 2, 693) % 6 - 5 + 6, p.dd); } for (const y of [70, 77]) for (let x = 78; x < 232; x += 2) P(x + y % 2, y, p.dd); R(80, 64, 150, 3, p.o); R(80, 64, 150, 2, p.ll);
}
function pier48(){ const m = MAD43; for (const x of [6, 46, 86, 126, 158]){ R(x, 124, 6, 17, m.o); R(x + 1, 124, 4, 16, m.d); R(x + 1, 124, 1, 16, m.m); R(x - 2, 139, 10, 1, "#E8F9F2"); R(x - 1, 141, 8, 1, "#5DB4C8"); } R(-4, 116, 174, 9, m.o); R(-4, 117, 173, 3, m.l); R(-4, 117, 173, 1, m.ll); R(-4, 120, 173, 4, m.m); for (let x = 0; x < 168; x += 8) R(x, 117, 1, 7, m.dd); R(-4, 123, 173, 1, m.d); for (const x of [162]){ R(x, 100, 5, 17, m.o); R(x + 1, 101, 3, 16, m.m); R(x + 1, 101, 1, 16, m.ll); } }
function calcadao48(){ // calçadão de pedra portuguesa, em ondas
  const c = tons43("#EFE8DA"); R(0, 148, 288, 6, "#6E6578"); R(0, 149, 288, 4, c.m); R(0, 149, 288, 1, c.ll); R(0, 153, 288, 1, c.d); for (let y = 155; y < 197; y++) for (let x = 0; x < 288; x++){ const w = (y - 155 + Math.sin(x / 11) * 5 + 40) % 14; P(x, y, w < 6 ? ((x * 7 + y * 13) % 11 ? "#4A4656" : "#5A5668") : (x * 5 + y * 11) % 9 ? "#EFE8DA" : "#DCD2C2"); } R(0, 154, 288, 1, SOMB43); R(0, 197, 288, 3, "#6E6578"); R(0, 197, 288, 1, c.ll); R(0, 200, 288, 2, SOMB43);
}
function onda48(cx, y, d, tm){ // onda grande que não para de quebrar
  for (let i = -52; i <= 52; i++){ const u = i * d, h = Math.round(30 * Math.exp(-Math.pow((u + 4) / 25, 2)) + Math.sin(tm / 200 + i / 5)); if (h < 2) continue; for (let j = 0; j < h; j++){ const f = j / h; P(cx + i, y - j, f > .82 ? "#D9F4EE" : f > .55 ? "#8FD6DC" : f > .28 ? "#58B2CA" : "#3C93B4"); } R(cx + i, y - h - 1, 1, 2, "#FFFFFF"); if (u < 2 && u > -34){ const e = Math.round(h * (.25 + .4 * Math.abs(Math.sin(i / 4 + tm / 260)))); R(cx + i, y - h + 1, 1, e, (i + Math.floor(tm / 120)) % 3 ? "#F4FBF6" : "#CDEBE8"); } }
  for (let k = 0; k < 12; k++){ const f = sobe48(tm, 700 + k * 40, k * .27); P(Math.round(cx - d * (6 + k * 3) + Math.sin(k) * 4), Math.round(y - 30 - Math.sin(f * Math.PI) * 12), "#FFFFFF"); } R(cx - 46, y, 92, 2, "#E8F9F2"); R(cx - 40, y + 2, 80, 1, "#5DB4C8");
}
const pranchaDeitada48 = (x, y, cor) => { const t = tons43(cor); mapa43(x - 14, y - 2, ["..oooooooooooooooooooooooo..", "ollllllllWWllllllllllllllmmo", "ommmmmmmmWWmmmmmmmmmmmmmmddo", "..oooooooooooooooooooooooo.."], { o: t.o, l: t.ll, m: t.m, d: t.d, W: "#FFFDF4" }); };
const raquete48 = (x, y, d, cor) => { const t = tons43(cor), l = [".ooo..", "olmmo.", "ommmo.", "ommmo.", ".oooo.", "...obo", "....oo"]; mapa43(x, y, d > 0 ? l.map(s => s.split("").reverse().join("")) : l, { o: t.o, l: t.ll, m: t.m, b: "#F2E6CF" }); };
function carrinho48(x, by, A, B, placa, quem, tm){ // carrinho de rua com guarda-sol
  const a = tons43(A), b = tons43(B); R(x - 2, by, 42, 2, SOMB43); R(x + 17, by - 48, 3, 26, "#6E6578"); R(x + 18, by - 48, 1, 26, "#CFC8D0"); if (quem) blitAvatar(GENTE48[quem], x + 8, by - 18, "down", 0, Math.floor((tm || 0) / 2200) % 4 === 0 ? "arms" : Math.floor((tm || 0) / 800) % 2 ? "breath" : "stand"); guardasol45(x + 18, by - 46, 21, 13, A, B, "car" + A); R(x - 1, by - 24, 38, 19, a.o); R(x, by - 23, 36, 17, a.m); R(x, by - 23, 36, 2, a.ll); R(x, by - 8, 36, 2, a.d); R(x + 3, by - 19, 30, 10, b.o); R(x + 4, by - 18, 28, 8, b.m); R(x + 4, by - 18, 28, 1, b.ll); placa(x + 18, by - 14); R(x + 36, by - 21, 6, 2, "#6E6578"); R(x + 40, by - 21, 2, 6, "#6E6578"); for (const c of [x + 7, x + 29]){ disco(c, by - 4, 4, "#2B2533"); disco(c, by - 4, 2, "#8C8494"); P(c, by - 4, "#FFFFFF"); }
}
function tocha48(x, by, tm){ const m = tons43("#A9805A"), f = Math.floor(tm / 130 + x) % 3; R(x - 3, by, 7, 1, SOMB43); R(x - 1, by - 30, 3, 30, m.o); R(x, by - 30, 1, 30, m.l); for (let j = 4; j < 28; j += 6) R(x - 1, by - j, 3, 1, m.dd); R(x - 3, by - 35, 7, 6, m.o); R(x - 2, by - 34, 5, 4, m.m); R(x - 2, by - 34, 1, 4, m.ll); mapa43(x - 2, by - 43, [["..r..", ".rY..", ".rYr.", "rYWYr", "rYWYr", "rYWWY", ".rYYr", "..rr."], ["...r.", "..Yr.", ".rYr.", "rYYYr", "rYWYr", "YWWYr", "rYYr.", ".rr.."], [".r...", ".rY.r", ".rYYr", "rYYYr", "rYWYr", "rYWWr", ".rYYr", "..rr."]][f], { r: "#E0703A", Y: "#F6B24A", W: "#FFF0B0" }); }
const violao48 = (x, y) => mapa43(x, y, ["........ooooooo", ".ooo..ooohhhhho", "ollmooooooooooo", "olmkkmo........", "ommkkmo........", "ollmmooo.......", ".ooo..........."], { o: "#4A2A24", l: "#E9B07A", m: "#C47A46", k: "#3A2430", h: "#8A5A40" });
const barcoG48 = tm => [Math.round(146 + Math.sin(tm / 4200) * 36), 122 + Math.round(Math.sin(tm / 520) * 1.4), Math.cos(tm / 4200) >= 0 ? 1 : -1];
function velas48(x, y, d){ vira48(peca45("velas48", 66, 66, () => { R(31, 0, 3, 62, "#8A6246"); R(31, 0, 1, 62, "#C99A6A"); for (let j = 0; j < 50; j++){ const w = Math.round(j * .56), s = (j >> 3) % 2; R(29 - w, 4 + j, w, 1, s ? "#F6EFE0" : "#E0705E"); if (w > 3) R(29 - w, 4 + j, 2, 1, s ? "#FFFFFF" : "#F6A898"); R(27, 4 + j, 2, 1, s ? "#D9CDBE" : "#B8504A"); } for (let j = 0; j < 44; j++){ const w = Math.round(j * .5); R(35, 10 + j, w, 1, "#F6EFE0"); if (w > 3) R(35 + w - 2, 10 + j, 2, 1, "#CFC3B8"); } mapa43(33, 0, ["rrrr..", "rrrrrr", "rrrr.."], { r: "#E9B64C" }); }), x - 33, y - 64, d); }
function casco48(x, y, d, tm){ vira48(peca45("casco48", 82, 20, () => { const c = tons43("#4F7FA6"), b = tons43("#F4EADB"); for (let j = 0; j < 15; j++){ const a = Math.round(j * .7), w = 80 - a - Math.round(j * j * .06) - 4; R(a + 2, 3 + j, w, 1, j < 4 ? b.m : j === 4 ? "#E9B64C" : j > 11 ? c.dd : c.m); if (j > 4) R(a + 2, 3 + j, 4, 1, c.l); if (j > 4) R(a + w - 6, 3 + j, 6, 1, c.d); } R(0, 1, 80, 3, b.m); R(0, 1, 80, 1, "#FFFFFF"); R(0, 3, 80, 1, b.d); }), x - 41, y - 12, d); for (let i = 0; i < 9; i++) R(x - 40 + i * 9 + Math.round(Math.sin(tm / 260 + i) * 2), y + 5 + i % 2, 6, 2, i % 2 ? "#F4FBF6" : "#BEE8E4"); }
function uva48(x, y, s){ const t = tons43(s ? "#7C5A9E" : "#8FB05A"); R(x + 3, y - 2, 1, 3, "#6A4934"); for (const [a, b] of [[0, 0], [3, 0], [6, 0], [1, 3], [5, 3], [3, 4], [2, 6], [4, 7], [3, 9]]){ R(x + a, y + b, 3, 3, t.o); R(x + a, y + b, 2, 2, t.m); P(x + a, y + b, t.ll); } }
function parreira48(){ const m = MAD43, v = mata48(); for (const x of [84, 144, 204]){ R(x - 2, 104, 7, 72, m.o); R(x - 1, 104, 5, 71, m.m); R(x - 1, 104, 2, 71, m.l); } for (const y of [104, 112]){ R(74, y, 144, 5, m.o); R(75, y + 1, 142, 3, m.m); R(75, y + 1, 142, 1, m.ll); } for (let i = 0; i < 6; i++) moita43(70 + i * 25, 114 + i % 2 * 2, 32, 16, i); for (let i = 0; i < 13; i++) uva48(78 + i * 10 + hash(i, 1, 694) % 4, 112 + hash(i, 2, 694) % 5, hash(i, 3, 694) % 4); }
function moranguinho48(x, by, i){ const v = verdes45("primavera"), r = v.ramp; R(x - 8, by, 18, 1, SOMB43); for (let k = 0; k < 9; k++){ const q = hash(i, k, 695), a = x - 7 + k * 2, h = 5 + q % 4; R(a, by - h, 3, h, r[1 + q % 3]); P(a + 1, by - h, r[4]); P(a, by - h + 1, r[3]); } for (let k = 0; k < 4; k++){ const q = hash(i, k, 696), a = x - 6 + k * 4, b = by - 2 - q % 4; if (q % 5 === 0){ P(a, b, "#FFFFFF"); P(a + 1, b - 1, "#FFFFFF"); P(a + 1, b, "#F6D77A"); continue; } R(a, b - 1, 3, 1, "#6FA05A"); R(a, b, 3, 2, "#D2384A"); P(a, b, "#F58A90"); P(a + 1, b + 2, "#A82A40"); } }
const cestaMorango48 = (x, y) => mapa43(x, y, ["..ooooo..", ".o.....o.", "orRrRrRro", "orrrrrrro", "ooooooooo", "olmlmlmlo", ".omlmlmo.", "..ooooo.."], { o: "#6A4934", l: "#EBCB92", m: "#C99A5C", r: "#D2384A", R: "#F58A90" });
function caldeirao48(x, by, tm){ const m = MAD43; for (const d of [-1, 1]){ linha45(x, by - 47, x + d * 19, by, m.o, 4); linha45(x + 1, by - 46, x + d * 19 + 1, by - 1, m.l, 2); } R(x, by - 44, 2, 16, "#3A3444"); fogueira45(x, by, tm); elipse43(x, by - 21, 14, 9, "#231E2C"); elipse43(x, by - 21, 13, 8, "#3F3A4A"); elipse43(x - 4, by - 24, 6, 4, "#5C566A"); R(x - 14, by - 30, 28, 4, "#231E2C"); R(x - 13, by - 29, 26, 2, "#6E677C"); elipse43(x, by - 30, 12, 2, "#E9A64E"); R(x - 7 + Math.round(Math.sin(tm / 500) * 3), by - 31, 4, 1, "#F6D77A"); R(x + 3, by - 30, 3, 1, "#7FA652"); const c = Math.round(Math.sin(tm / 420) * 5); linha45(x + c, by - 31, x + c + 6, by - 45, "#8A6246", 2); vapor48(x - 5, by - 34, tm); vapor48(x + 5, by - 35, tm + 700); }
const gorro48 = (x, by, cor) => { const t = tons43(cor); mapa43(x - 7, by - 26, ["......WW......", ".....WWWW.....", "....oooooo....", "..oolmlmlmoo..", ".olmlmlmlmldo.", "olmlmlmlmlmldo", "olmlmlmlmlmldo", "oWWwWWwWWwWWwo", ".oooooooooooo."], { o: t.o, l: t.ll, m: t.m, d: t.d, W: "#FFF6EC", w: "#E0D2CC" }); }, cachecol48 = (x, by, cor) => { const t = tons43(cor); R(x - 6, by - 9, 12, 4, t.o); R(x - 5, by - 9, 10, 3, t.m); for (let i = -5; i < 5; i += 2) R(x + i, by - 9, 1, 3, t.ll); R(x + 1, by - 6, 4, 6, t.o); R(x + 2, by - 6, 2, 5, t.m); R(x + 2, by - 4, 2, 1, t.ll); R(x + 2, by - 2, 2, 1, "#FFF6EC"); };
const mochila48 = (x, by, cor) => { const t = tons43(cor); R(x - 12, by - 11, 9, 10, t.o); R(x - 11, by - 10, 8, 8, t.m); R(x - 11, by - 10, 2, 8, t.l); R(x - 11, by - 6, 5, 3, t.d); R(x - 12, by - 14, 8, 4, "#5A4A3A"); R(x - 11, by - 13, 6, 2, "#D9C08A"); }, cajado48 = (x, by, tm) => { const s = Math.floor(tm / 230) % 2 * 2; linha45(x + 7, by - 14 + s, x + 9 - s, by, "#4A2F2A", 2); linha45(x + 7, by - 14 + s, x + 9 - s, by, "#C99A6A"); };
const lanterna48 = (x, y) => mapa43(x, y, ["..o..", ".ooo.", "oYWYo", "oWWWo", "oYWYo", "ooooo"], { o: "#3A3444", Y: "#F6B24A", W: "#FFF0B0" });
function cervo48(x, by, tm){ const olha = Math.floor(tm / 1900) % 3 === 0; ctx.drawImage(peca45("cervo" + (olha ? 1 : 0), 24, 30, () => { const c = { a: "#C9A071", A: "#F0D4AC", d: "#9A7450", c: "#EBDDC4", k: "#2A1F2A", w: "#FFF9EC" }; mapa43(0, 0, (olha ? ["..............c...c.....", "............c.c...c.c...", "............ccc...ccc...", "..............c...c.....", "..............cc.cc.....", ".............aaaaaaa....", "...........aaaaaaaaaaa..", ".............akaaaka....", ".............aaaaaaa....", "..............aAAAa.....", "...............kk......."] : ["..............c..c......", "............c.c..c.c....", "............ccc..ccc....", "..............c..c......", "..............cccc......", ".............aaaaaa.....", "...........aaaaaaaaa....", ".............aaakaaaa...", ".............aaaaaaAAk..", ".............aaaaaAAA...", ".............aaaa......."]).concat([".............AaaA.......", ".............AaaA.......", ".wwaaaaaaaaaaAaaa.......", "wwwaAaaAaaAaaaaad.......", "wwaaaaaaaaaaaaaad.......", ".aaaAaaAaaaaaaaad.......", ".aaaaaaaaaaaaaaad.......", ".aadAAAAAAAAaaadd.......", ".aad.........aad........", ".aad.........aad........", "..ad..........ad........", "..ad..........ad........", "..ad..........ad........", "..ad..........ad........", "..kk..........kk........"]), c); }), x - 12, by - 27); }
function nevoa48(tm){ for (const [y, v, o, w, h, c, a] of [[118, 46, 0, 78, 7, "#D9D2EE", .3], [132, 60, 160, 92, 8, "#CFC8EA", .3], [148, 40, 60, 84, 8, "#D9D2EE", .26], [166, 54, 220, 96, 7, "#C6CFEA", .22], [203, 46, 260, 110, 7, "#D9D2EE", .24]]) for (const d of [0, 1]){ const x = Math.round((tm / v + o + d * 270) % 540 - 120); ctx.globalAlpha = a; elipse43(x, y, w, h, c); elipse43(x + 14, y - 3, Math.round(w * .6), h, c); } ctx.globalAlpha = 1; }
function neve48(tm){ for (let i = 0; i < 60; i++){ const q = hash(i, 4, 697), v = 26 + q % 30, y = (tm / 1000 * v + (q >>> 7) % 208) % 214 - 4, x = (q % 300 + Math.sin(tm / 900 + i) * 6 + 300) % 296 - 4; R(Math.round(x), Math.round(y), i % 4 ? 1 : 2, i % 4 ? 1 : 2, i % 3 ? "#FFFFFF" : "#DDE6F6"); } }
function viaLactea48(tm){ // faixa de estrelas atrás das montanhas, com cadentes
  const oy = oyCena(), livre = (x, y) => x >= 0 && x < 288 && topo45 && y + oy < topo45[x] - 1; for (let i = 0; i < 420; i++){ const q = hash(i, 5, 698), f = (q % 1000) / 1000, x = Math.round(f * 320 - 16), y = Math.round(-oy + 4 + (1 - f) * (92 + oy * .8) + ((q >>> 10) % 60 - 30) * (.4 + ((q >>> 16) % 10) / 14)); if (!livre(x, y) || y < -oy) continue; ctx.globalAlpha = i % 6 ? .34 : (Math.floor(tm / 380) + i) % 9 ? .85 : .3; P(x, y, i % 6 ? ["#8E8AD8", "#A89AE4", "#C8A6E0", "#7FA0DC"][i % 4] : i % 4 ? "#FFFFFF" : "#FFEFC4"); } ctx.globalAlpha = 1;
  for (let k = 0; k < 3; k++){ const u = tm / (2100 + k * 460) + k * .4, v = Math.floor(u), f = (u - v) / .34; if (f > 1) continue; const q = hash(v, k, 699), x0 = 60 + q % 210, y0 = -oy + 4 + (q >>> 8) % 34; for (let i = 0; i < 26; i++){ const x = Math.round(x0 - f * 86 + i * 1.5), y = Math.round(y0 + f * 34 - i * .6); if (!livre(x, y)) continue; ctx.globalAlpha = (1 - i / 26) * Math.sin(f * Math.PI); P(x, y, i < 4 ? "#FFFFFF" : "#CFE0FF"); if (i < 3) P(x, y + 1, "#FFFFFF"); } } ctx.globalAlpha = 1;
}
function mirante48(){ const m = MAD43; for (let y = 172, l = 0; y < 208; y += 9, l++){ R(0, y, 288, 9, l % 2 ? m.m : mix(m.m, m.l, .35)); R(0, y, 288, 1, m.dd); R(0, y + 1, 288, 1, m.ll); for (let k = 0; k < 4; k++) R(hash(k, l, 700) % 286, y, 1, 9, m.dd); } for (let x = 8; x < 288; x += 45){ R(x - 1, 144, 7, 32, m.o); R(x, 145, 5, 30, m.m); R(x, 145, 2, 30, m.l); R(x - 2, 142, 9, 4, m.o); R(x - 1, 143, 7, 2, m.ll); } for (const y of [149, 161]){ R(0, y, 288, 6, m.o); R(0, y + 1, 288, 4, m.m); R(0, y + 1, 288, 1, m.ll); R(0, y + 4, 288, 1, m.d); } for (let x = 8; x < 288; x += 45){ R(x - 1, 148, 7, 21, m.o); R(x, 148, 5, 20, m.m); R(x, 148, 2, 20, m.l); } R(0, 176, 288, 3, SOMB43); }
const ELETRAS48 = { E: ["####", "#...", "###.", "#...", "####"], U: ["#..#", "#..#", "#..#", "#..#", ".##."], N: ["#..#", "##.#", "#.##", "#..#", "#..#"], O: [".##.", "#..#", "#..#", "#..#", ".##."], S: [".###", "#...", ".##.", "...#", "###."] };
function calcada48(){ // fim de semana: a avenida vira rua de pedestre
  const s = tons43("#BDB0A8"), v = tons43("#A9705E"); R(0, 182, 288, 26, mix(s.m, "#5A4268", .3)); for (let l = 0, y = 182; y < 208; l++, y += 7) for (let x = -((l % 2) * 9); x < 288; x += 18){ const q = hash(x + 40, l, 530) % 5, c = (l === 1 || l === 2) && ((x + 180) / 18 | 0) % 4 === l % 2 ? v.m : [s.m, mix(s.m, s.l, .3), mix(s.m, s.d, .16), s.m, mix(s.m, s.l, .15)][q]; R(x, y, 17, 6, c); R(x, y, 17, 1, mix(c, "#FFF6DC", .32)); }
  for (const x of [3, 279]){ R(x - 1, 187, 8, 14, "#2E2A3A"); R(x, 188, 6, 12, "#5A5366"); R(x, 188, 2, 12, "#8C8494"); R(x, 190, 6, 3, "#F2CE6A"); R(x - 1, 201, 9, 1, SOMB43); }
}
function letrao48(){ for (let i = 0; i < 9; i++) moita43(78 + i * 15, 170, 21, 32, i * 5 + 3); for (let i = 0; i < 26; i++){ const q = hash(i, 9, 705); flor45(80 + q % 130, 140 + (q >>> 9) % 26, ["#FFFFFF", "#F2A9BC", "#F6D77A"][i % 3]); }
  const z = 4, põe = (ch, x, y, c) => { const t = tons43(c); ELETRAS48[ch].forEach((l, j) => { for (let i = 0; i < 4; i++) if (l[i] === "#") R(x + i * z + 1, y + j * z + 1, z + 2, z + 2, t.o); }); ELETRAS48[ch].forEach((l, j) => { for (let i = 0; i < 4; i++) if (l[i] === "#"){ R(x + i * z + 1, y + j * z + 1, z, z, t.m); if (j === 0 || ELETRAS48[ch][j - 1][i] !== "#") R(x + i * z + 1, y + j * z + 1, z, 1, t.ll); if (i === 0 || l[i - 1] !== "#") R(x + i * z + 1, y + j * z + 1, 1, z, t.l); } }); };
  R(82, 167, 126, 9, "#4A4456"); R(83, 168, 124, 7, "#C9C2C6"); R(83, 168, 124, 1, "#FFFFFF"); R(83, 173, 124, 2, "#9A93A0"); R(84, 176, 126, 2, SOMB43); põe("E", 85, 145, "#4F9AC4"); põe("U", 104, 145, "#E9B64C"); { const h = tons43("#E0506A"); mapa43(126, 146, ["..oooo...oooo..", ".ollmmo.ommmmo.", "olWlmmmommmmmmo", "olWmmmmmmmmmmmo", "olmmmmmmmmmmmdo", "ommmmmmmmmmmmdo", ".ommmmmmmmmmdo.", ".ommmmmmmmmmdo.", "..ommmmmmmmdo..", "...ommmmmmdo...", "....ommmmdo....", ".....ommdo.....", "......odo......", ".......o......."], { o: h.o, l: h.ll, W: "#FFFFFF", m: h.m, d: h.d }); R(131, 160, 5, 8, h.o); } põe("N", 146, 145, "#6FA05A"); põe("O", 166, 145, "#E07A92"); R(174, 139, 6, 4, "#3A2F44"); R(175, 139, 4, 3, "#F6A0B4"); põe("S", 186, 145, "#8C7ACA"); }
function arcoLuz48(cx, by, r, tm, k){ const l = []; for (let i = 0; i <= 26; i++){ const a = Math.PI * (1 - i / 26); l.push([Math.round(cx + Math.cos(a) * r), Math.round(by - 26 - Math.sin(a) * r), CORFOGO48[(i >> 1) % 6]]); } for (let j = 0; j < 26; j += 4) for (const s of [-1, 1]) l.push([cx + s * r, by - j, CORFOGO48[((j >> 2) + k) % 6]]); luzinhas45(l, tm + k * 200, 1, 360); }
function ciclovia48(){ const v = tons43("#B8504A"); R(0, 172, 288, 15, "#4A4456"); R(0, 173, 288, 13, v.m); for (let i = 0; i < 90; i++){ const q = hash(i, 3, 701); R(q % 286, 174 + (q >>> 9) % 11, 2 + q % 3, 1, i % 2 ? v.l : v.d); } R(0, 173, 288, 1, "#F4E8D2"); R(0, 185, 288, 1, "#F4E8D2"); for (let x = 10; x < 288; x += 30) R(x, 179, 12, 1, "#F4E8D2"); for (const x of [40, 226]) mapa43(x, 176, ["...oo....o..", "....ooooo...", ".oo.o..oo.oo", "o..oo.o.o..o", "o..o.o..o..o", ".oo......oo."], { o: "#FBF1DA" }); }
function banheira48(x, by, tm, i){ const b = tons43("#F2EEF4"); R(x - 20, by, 41, 2, SOMB43); for (const a of [-15, 11]){ R(x + a, by - 4, 5, 5, "#8A6428"); R(x + a + 1, by - 4, 2, 4, "#F0D28A"); } for (let j = 0; j < 17; j++){ const w = 20 - Math.round(Math.pow(j / 17, 2) * 6); R(x - w - 1, by - 20 + j, w * 2 + 2, 1, b.o); R(x - w, by - 20 + j, w * 2, 1, j < 2 ? "#FFFFFF" : b.m); R(x - w, by - 20 + j, 3, 1, "#FFFFFF"); R(x + w - 4, by - 20 + j, 4, 1, b.d); } R(x - 22, by - 22, 45, 4, b.o); R(x - 21, by - 21, 43, 2, "#FFFFFF"); R(x - 21, by - 20, 43, 1, b.l);
  for (let k = 0; k < 11; k++){ const q = hash(k, i, 702), r = 2 + q % 3, a = x - 17 + k * 3.4; disco(Math.round(a), by - 23 - (q >>> 5) % 2 + (Math.floor(tm / 700 + k) % 3 === 0 ? 1 : 0), r, "#DCEBF6"); disco(Math.round(a) - 1, by - 24 - (q >>> 5) % 2, Math.max(1, r - 1), "#FFFFFF"); } mapa43(x + 10, by - 31, ["..oo...", ".oyko..", ".oyyorr", "oyyyyo.", "oyyyyo.", ".oooo.."], { o: "#8A6428", y: "#F6D24A", k: "#2A1F2A", r: "#E9803C" }); bolhas48(x - 14, by - 24, tm, 40, i); }
function mesaRed48(x, by, fn){ const m = MAD43; elipse43(x, by, 10, 2, SOMB43); R(x - 6, by - 3, 12, 4, m.o); R(x - 5, by - 2, 10, 2, m.m); R(x - 5, by - 2, 10, 1, m.l); R(x - 2, by - 10, 4, 9, m.o); R(x - 1, by - 10, 2, 8, m.m); R(x - 1, by - 10, 1, 8, m.l); elipse43(x, by - 11, 11, 5, m.o); elipse43(x, by - 12, 11, 5, m.o); elipse43(x, by - 11, 10, 4, m.d); elipse43(x, by - 13, 10, 4, m.m); elipse43(x - 1, by - 14, 8, 2, mix(m.m, m.l, .55)); R(x - 6, by - 16, 8, 1, m.ll); fn(x, by - 12); }
function pano48(tm, frente){ // pano listrado da rede: a beirada de trás e, depois das pessoas, a da frente
  const s = Math.sin(tm / 900) * 4, cs = ["#D2645A", "#F4E8D2", "#4F9AA6", "#F4E8D2", "#E9B64C", "#F4E8D2"]; if (!frente){ linha45(97, 118, Math.round(112 + s), 134, "#E9DCC2"); linha45(97, 122, Math.round(112 + s), 134, "#E9DCC2"); linha45(212, 118, Math.round(196 + s), 134, "#E9DCC2"); linha45(212, 122, Math.round(196 + s), 134, "#E9DCC2"); }
  for (let i = 0; i <= 84; i++){ const f = i / 84, g = Math.sin(f * Math.PI), x = Math.round(112 + i + s), t = tons43(cs[(i >> 2) % 6]); if (!frente){ const y = Math.round(133 + g * 17); R(x, y, 1, Math.round(4 + g * 12), t.d); P(x, y, t.o); continue; } const y = Math.round(133 + g * 25), h = Math.round(3 + g * 15); R(x, y, 1, h, t.m); P(x, y, t.ll); R(x, y + h - 2, 1, 2, t.d); P(x, y + h, t.o); if (i % 3 === 0) R(x, y + h + 1, 1, 3, "#F4E8D2"); }
}
const surf48 = tm => [Math.round(140 + Math.sin(tm / 2600) * 50), Math.cos(tm / 2600) >= 0 ? 1 : -1];
const roda48 = (cx, by, r, o) => (i, n, tm) => { const s = i % 2 ? 1 : -1; return { x: cx + s * (r + (i > 1 ? 21 : 0)), by: by + (i > 1 ? 3 : 0), dir: s > 0 ? "left" : "right", ...(typeof o === "function" ? o(i, tm, n) : o || sentado48(i, tm)) }; }; // em volta de uma coisa, um de cada lado
const pedalando48 = (cx, by, esp, cores) => (av, i, n, tm) => { const x = Math.round(cx + ((n - 1) / 2 - i) * esp + Math.sin(tm / 1300 + i * 2) * 4), y = by - (Math.floor(tm / 180 + i) % 7 === 0 ? 1 : 0); bike48(x, y, 1, tm, cores[i % cores.length]); blitAvatar(av, x - 3, y - 11, "right", Math.floor(tm / 220) % 2, "sit"); return [x - 3, y - 34]; };
const olhaCima48 = (per, k) => (i, tm) => ({ dir: "up", pose: Math.floor((tm + i * 430) / per) % (k || 3) ? "stand" : "arms" });
const maoLivro48 = (x, by) => mao48("livro", x - 5, by - 8), foraPiso48 = { semSombra: 1 };

// =====================================================================
// A TABELA. gente(i, n, tm, p) diz onde cada um fica; boneco(av, i, n, tm, p) desenha tudo e devolve o lugar do nome.
// Ordem: fundo, pessoas (sob, boneco, mao), frente, luz da hora e, por cima da noite, luz. p = quanto da atividade já passou.
// =====================================================================
const ATIV48 = {
  praia: {
    mar: {
      boneco(av, i, n, tm){ const x = Math.round(144 + (i - (n - 1) / 2) * 44 + Math.sin(tm / 900 + i * 2) * 3), y = 121 + (i % 2) * 4; naAgua48(av, x, y, 5, tm, i, { pose: Math.floor((tm + i * 900) / 900) % 3 === 0 ? "arms" : "stand", dir: n > 1 ? i % 2 ? "left" : "right" : "down" }); return [x, y - 19]; },
      frente(tm, n){ const b = n > 1 ? arco48(tm, 1100, 130, 108, 158, 111, 22) : arco48(tm, 1200, 144, 98, 144, 98, 18); bola48(b[0], b[1], tm); }
    },
    castelo: {
      fundo(tm, n, p){ const x = n > 1 ? 144 : 154, h = Math.round(8 + 17 * Math.min(1, p * 1.3)); elipse43(x, 188, 20, 3, "#D3AE7C"); clipRect(x - 15, 189 - h, 31, h + 1, () => castelo45(x - 14, 188)); if (h < 25) for (let k = 0; k < 5; k++) P(x - 9 + (Math.floor(tm / 90) * 7 + k * 5) % 19, 187 - h - k % 3, "#EACD9C"); else brilhos48(x - 14, 162, 28, 26, tm, 5, 2); },
      gente: (i, n, tm) => ({ x: n > 1 ? 144 + (i % 2 ? 1 : -1) * (27 + (i > 1 ? 21 : 0)) : 127, by: 189, dir: i % 2 ? "left" : "right", ...sentado48(i, tm, "arms") }),
      mao(x, by, i, tm, g){ const d = g.dir === "right" ? 1 : -1, b = Math.floor((tm + i * 400) / 380) % 2 * 2; R(x + d * 8, by - 11 + b, 2, 6, "#8A6246"); R(x + d * 8 - 1, by - 5 + b, 4, 4, "#8A6428"); R(x + d * 8, by - 5 + b, 2, 3, "#F2CE6A"); }
    },
    coco: { fundo: tm => barraca48(158, 178, 48, "#6B9A6A", "#F4E8D2", ITENS48.coco, "vende", tm), gente: lado48(120, 188, 30), mao: (x, by) => mao48("coco", x - 2, by - 9) },
    por: {
      hora: 18.75, gente: lado48(144, 184, 17, { dir: "up", pose: "sit" }),
      fundo(tm, n, p){ solAtras48(144, 83 + Math.round(p * 9), 17, [[21, "#FFB46A"], [17, "#FFDC94"], [12, "#FFF2C8"]]); for (let j = 0; j < 46; j += 2){ const w = 8 + Math.abs(Math.sin(j * 1.7 + tm / 500)) * (9 + j * .5); ctx.globalAlpha = .85 - j * .014; R(Math.round(144 - w / 2 + Math.sin(j + tm / 300) * 3), 94 + j, Math.round(w), 1, "#FFE6A8"); } ctx.globalAlpha = 1; toalhaXadrez48(112, 177, 64, 12); },
      luz(tm, n, p){ halo45(144, 84 + p * 9, 56, "255,180,96", .55); if (n > 1) coracoes48(144, 152, tm); }
    },
    surfe: {
      fundo(tm){ const [x, d] = surf48(tm); onda48(x, 134, d, tm); },
      gente(i, n, tm){ const [x, d] = surf48(tm); return { x: x + d * (8 + (n > 1 ? (i ? 30 : 0) : 6) + (i > 1 ? 24 : 0)), by: 121 + i % 2 * 6 + Math.round(Math.sin(tm / 260 + i * 2) * 2), dir: d > 0 ? "right" : "left", pose: "arms", semSombra: 1 }; },
      sob: (x, by, i) => pranchaDeitada48(x, by + 1, ["#E9B64C", "#E07A92", "#6FA05A", "#8C7ACA"][i % 4]),
      frente(tm){ const [x, d] = surf48(tm); for (let k = 0; k < 7; k++){ const f = sobe48(tm, 640, k / 7); ctx.globalAlpha = 1 - f; R(Math.round(x + d * (2 - f * 20) + k * 3), Math.round(128 - Math.sin(f * 3) * 8 + k % 3 * 3), 2, 2, "#FFFFFF"); } ctx.globalAlpha = 1; }
    },
    frescobol: {
      gente(i, n, tm){ const s = i % 2 ? 1 : -1, b = arco48(tm, 640, 0, 0, 1, 0, 0), saindo = b[3] ? -1 : 1, bate = n < 2 ? b[2] < .25 : s === saindo ? b[2] < .22 : b[2] > .86; return { x: n < 2 ? 144 : 144 + s * (46 + (i > 1 ? 22 : 0)), by: 187, dir: n < 2 ? "down" : s < 0 ? "right" : "left", pose: bate ? "arms" : "stand", frame: Math.floor((tm + i * 160) / 320) % 2 ? 1 : 0 }; },
      mao(x, by, i, tm, g){ const d = g.dir === "left" ? -1 : 1; raquete48(x + (d > 0 ? 5 : -10), by - (g.pose === "arms" ? 17 : 11), d, i % 2 ? "#4F9AC4" : "#E0605A"); },
      frente(tm, n){ const b = n > 1 ? arco48(tm, 640, 108, 173, 180, 173, 22) : arco48(tm, 700, 152, 170, 152, 170, 34); R(b[0] - 2, 188, 5, 1, SOMB43); mapa43(b[0] - 2, b[1] - 2, [".oo.", "oWro", "orro", ".oo."], { o: "#8A2A36", W: "#FFC2C6", r: "#E9606E" }); }
    },
    picole: { fundo: tm => carrinho48(160, 184, "#4F9AC4", "#F4F0E6", (x, y) => sorvete45(x - 2, y - 5, 1), "vende", tm), gente: lado48(122, 188, 30), mao: (x, by, i, tm) => sorvete45(x + 4, by - (Math.floor((tm + i * 500) / 800) % 3 === 2 ? 14 : 11), 1) },
    luau: {
      hora: 20.6, luzes: [[144, 180, 66, "255,180,104", .75], [92, 150, 34, "255,190,110", .8], [198, 150, 34, "255,190,110", .8]],
      fundo(tm){ guarda44("fe-roda", () => { for (let a = 0; a < 6.3; a += .7) pedra45(Math.round(144 + Math.cos(a) * 12) - 3, Math.round(189 + Math.sin(a) * 4) + 2, 7, 5, Math.round(a * 3)); }); fogueira45(144, 190, tm); tocha48(92, 184, tm); tocha48(198, 184, tm); },
      gente: roda48(144, 193, 29, (i, tm) => i ? sentado48(i, tm, "arms") : { pose: "sit" }), mao(x, by, i){ if (!i) violao48(x - 4, by - 8); },
      luz(tm){ varal48(40, 104, 246, 118, 26, tm, 11); halo45(144, 178, 36, "255,150,70", .26 + Math.sin(tm / 150) * .05); notas48(116, 158, tm, 12); }
    },
    barco: {
      fundo(tm){ const [x, y, d] = barcoG48(tm); velas48(x, y, d); },
      gente(i, n, tm){ const [x, y, d] = barcoG48(tm); return { x: x + (n > 1 ? (i % 2 ? 1 : -1) * (14 + (i > 1 ? 13 : 0)) : -d * 13), by: y - 5, dir: n > 1 ? "down" : d > 0 ? "right" : "left", pose: Math.floor((tm + i * 800) / 1500) % 4 ? "stand" : "arms", semSombra: 1 }; },
      frente(tm){ const [x, y, d] = barcoG48(tm); casco48(x, y, d, tm); }
    },
    mergulho: {
      cena: "recife48",
      boneco(av, i, n, tm){
        const x = Math.round(144 + (i - (n - 1) / 2) * 52 + Math.sin(tm / 1400 + i * 2) * 8), by = 134 + Math.round(Math.sin(tm / 900 + i * 1.4) * 6), k = Math.floor((tm + i * 200) / 320) % 2; for (const s of [-1, 1]){ const f = (s > 0) === !!k ? 2 : 0; R(x + (s < 0 ? -7 : 1), by - 2 + f, 6, 4, "#6A4420"); R(x + (s < 0 ? -6 : 2), by - 2 + f, 4, 3, "#F2B84A"); P(x + (s < 0 ? -5 : 3), by - 1 + f, "#FBE3A0"); }
        blitAvatar(av, x, by, "down", k ? 1 : 3, k ? "arms" : "stand"); R(x - 7, by - 14, 14, 6, "#2B2533"); R(x - 5, by - 13, 10, 4, "rgba(190,236,244,.62)"); R(x - 5, by - 13, 4, 1, "#FFFFFF"); R(x - 4, by - 12, 1, 1, "#FFFFFF"); R(x + 7, by - 24, 2, 15, "#8A3A2C"); R(x + 7, by - 24, 1, 15, "#F0705A"); R(x + 7, by - 24, 2, 3, "#F6D77A"); R(x + 4, by - 9, 4, 2, "#8A3A2C"); bolhas48(x + 7, by - 27, tm, 74, i); return [x, by - 27];
      }
    },
    rede: {
      fundo(tm){ guarda44("fe-varanda", varanda48); vasoFlor43(100, 188, "#E2606A"); vasoFlor43(194, 188, "#F0C868"); pano48(tm, 0); },
      boneco(av, i, n, tm){ const x = Math.round(154 + Math.sin(tm / 900) * 4 + (i - (n - 1) / 2) * 17), by = 163; blitAvatar(av, x, by, "down", 0, Math.floor((tm + i * 1300) / 1700) % 3 ? "sitblink" : "sit"); return [x, by - 23]; },
      frente(tm, n){ pano48(tm, 1); if (n > 1) coracoes48(154, 142, tm); else notas48(154, 142, tm, 8); }
    },
    golfinho: { fundo: tm => golfinhos48(tm, 124), gente: lado48(144, 180, 30, olhaCima48(700)), frente(tm, n){ if (n > 1) coracoes48(144, 158, tm); } },
    feira: {
      fundo(tm){ barraca48(56, 172, 48, "#D2645A", "#F4E8D2", ITENS48.arte, "vende", tm); barraca48(122, 172, 48, "#4F9AA6", "#F4E8D2", ITENS48.malha, "vende2", tm); barraca48(188, 172, 48, "#E9B64C", "#F4E8D2", ITENS48.arte, "vende3", tm); bandeiras48(38, 104, 248, 106, 10, 0); },
      gente: vaivem48(66, 224, 194, 22, 22), mao: (x, by, i, tm, g) => mao48(i % 2 ? "sacola" : "sacola2", x + (g.dir === "right" ? -10 : 5), by - 7)
    },
    orla: { fundo(){ guarda44("fe-orla", () => { calcadao48(); lampiaoPraca44(112, 162); lampiaoPraca44(212, 162); }); palmeira45(20, 199, 92, 20, "p1"); }, gente: vaivem48(40, 252, 190, 34, 24), luzes: [[112, 122, 40, "255,214,150", 1], [212, 122, 40, "255,214,150", 1]] },
    acai: { fundo(tm){ barraca48(166, 176, 54, "#7A5596", "#F4E8D2", ITENS48.acai, "vende3", tm); cadeiras48(116, 192, "#7A5596"); }, gente: mesaPra2(116, 192), frente: () => mesaRed48(116, 192, (x, y) => { mao48("acai", x - 9, y - 7); mao48("acai", x + 3, y - 6); }) },
    fogos: { hora: 21, gente: lado48(144, 184, 28, olhaCima48(900)), luz: tm => fogos48(tm, 1) },
    massagem: {
      cena: "spa48",
      boneco(av, i, n, tm){
        const x = i % 2 ? 174 : 114, by = 140, d = i % 2 ? 1 : -1, k = Math.floor((tm + i * 300) / 460) % 2; blitAvatar(av, x, by, "down", 0, "lie"); { const t = tons43(i % 2 ? "#B9D2C4" : "#E9C9CE"); R(x - 12, 139, 24, 31, t.o); R(x - 11, 140, 22, 29, t.m); R(x - 11, 140, 22, 3, "#FFFDF6"); R(x - 11, 143, 22, 1, t.d); for (const [a, b, h] of [[-7, 147, 17], [2, 146, 20], [7, 150, 14]]) R(x + a, b, 1, h, t.d); R(x - 10, 145, 1, 22, t.ll); }
        if (i < 2){ sombra48(x + d * 25, 164, 10); blitAvatar(GENTE48[i % 2 ? "massa2" : "massa"], x + d * 25, 164, d > 0 ? "left" : "right", k ? 1 : 3, k ? "arms" : "stand"); } return [x, 125];
      },
      frente(tm, n){ notas48(144, 108, tm, 14); }
    },
    pesca: {
      fundo(){ guarda44("fe-pier", pier48); palmeira45(20, 199, 92, 20, "p1"); const m = tons43("#5F86A8"); R(100, 108, 12, 9, m.o); R(101, 110, 10, 6, m.m); R(101, 109, 10, 2, "#F4F0E6"); },
      gente: (i, n, tm) => i ? { x: 150 - i * 23, by: 117, dir: "down", pose: "sit", semSombra: 1 } : { x: 154, by: 117, dir: "right", pose: "sit", semSombra: 1 },
      mao(x, by, i, tm){ if (i) vara48(x - 6, by - 5, -1, x - 26, 133, tm, i); else vara48(x + 7, by - 5, 1, 204, 126, tm, 0); }
    },
    pier: {
      fundo(){ guarda44("fe-pier", pier48); palmeira45(20, 199, 92, 20, "p1"); }, gente: lado48(110, 117, 21, poseFoto48),
      frente(tm){ tripe48(146, 190, tm); for (const [x, y, a, b] of [[80, 74, 1, 1], [141, 74, -1, 1], [80, 124, 1, -1], [141, 124, -1, -1]]){ R(a > 0 ? x : x - 5, y, 6, 1, "#FFFFFF"); R(x, b > 0 ? y : y - 5, 1, 6, "#FFFFFF"); } }, luz: tm => flash48(146, 168, tm)
    },
    jantar: {
      hora: 19.9, luzes: [[144, 172, 54, "255,204,136", .75], [94, 150, 34, "255,190,110", .8], [196, 150, 34, "255,190,110", .8]], fundo(tm){ tocha48(94, 186, tm); tocha48(196, 186, tm); cadeiras48(144, 193); }, gente: mesaPra2(144, 193), frente: tm => mesaVela48(144, 193, tm),
      luz(tm, n){ varal48(40, 104, 246, 118, 22, tm, 11); halo45(144, 171, 14, "255,196,120", .35); if (n > 1) coracoes48(144, 158, tm); }
    }
  },
  montanha: {
    trilha: { cena: "trilha48", gente: (i, n, tm) => ({ x: Math.round(144 + ((n - 1) / 2 - i) * 32), by: 188, dir: "right", frame: Math.floor((tm + i * 90) / 125) % 4, pose: "stand" }), sob: (x, by, i) => mochila48(x, by, i % 2 ? "#5F86A8" : "#D2645A"), mao: (x, by, i, tm) => cajado48(x, by, tm + i * 150) },
    fondue: { hora: 19.5, luzes: [[140, 174, 56, "255,204,136", .8]], fundo: () => cadeiras48(140, 194), gente: mesaPra2(140, 194), frente: tm => mesaVela48(140, 194, tm, "fondue"), luz(tm){ varal48(26, 128, 186, 122, 18, tm, 10); halo45(140, 172, 16, "255,190,110", .32); } },
    lareira: {
      cena: "quartoMontanha", hora: 20.4, gente: roda48(241, 143, 23, (i, tm) => sentado48(i, tm, "arms")), fundo(){ const t = tons43("#A8435A"); elipse43(241, 138, 38, 8, t.o); elipse43(241, 137, 37, 7, t.m); elipse43(241, 137, 32, 6, t.l); elipse43(241, 137, 29, 5, t.m); for (let i = -34; i <= 34; i += 4) P(241 + i, 138 + Math.round(Math.sqrt(1 - i * i / 1444) * 8), "#F4E8D2"); xicara44(235, 142, "#EFE6D6"); xicara44(244, 143, "#E9B64C"); },
      frente(tm){ vapor48(237, 135, tm); }, luz(tm, n){ halo45(241, 118, 60, "255,150,70", .16 + Math.sin(tm / 170) * .04); for (let k = 0; k < 5; k++){ const f = sobe48(tm, 1400, k / 5); P(Math.round(241 + Math.sin(f * 8 + k * 2) * 6), Math.round(110 - f * 14), f < .5 ? "#F6B24A" : "#E0703A"); } if (n > 1) coracoes48(241, 122, tm); }
    },
    neblina: {
      hora: 19.3, luzes: [[134, 184, 40, "255,206,130", .5], [166, 184, 40, "255,206,130", .5], [178, 158, 34, "190,186,255", .4]], fundo: tm => cervo48(176, 168, tm), gente: lado48(142, 196, 32, { dir: "up", pose: "stand" }), mao: (x, by) => lanterna48(x + 5, by - 5), frente: nevoa48,
      luz(tm, n){ for (let i = 0; i < n; i++) halo45(142 + (i - (n - 1) / 2) * 32 + 7, 194, 15, "255,200,110", .45); for (let i = 0; i < 16; i++){ const q = hash(i, 1, 703), x = Math.round(20 + q % 250 + Math.sin(tm / 1500 + i) * 9), y = Math.round(122 + (q >>> 9) % 70 + Math.sin(tm / 1100 + i * 2) * 6), a = .4 + Math.sin(tm / 420 + i * 1.7) * .4, c = [["255,214,140", "#FFE9AE"], ["190,220,255", "#E4F0FF"], ["236,190,255", "#F8E4FF"]][i % 3]; if (a < .1) continue; halo45(x, y, 8, c[0], a * .7); P(x, y, c[1]); if (i % 3 === 0) R(x, y, 2, 2, c[1]); } }
    },
    cachoeira: {
      cena: "cachoeira",
      boneco(av, i, n, tm){ const x = Math.round(144 + (i - (n - 1) / 2) * 24), y = 163; clipRect(x - 14, 120, 28, y - 120, () => blitAvatar(av, x, y + 4, "down", 0, Math.floor((tm + i * 500) / 420) % 3 ? "arms" : "stand")); R(x - 9, y - 1, 18, 2, "#F4FBF6"); R(x - 7, y + 1, 14, 1, "#AEDFE2"); for (let k = 0; k < 9; k++){ const f = sobe48(tm, 460, k * .27 + i * .4), s = k - 4; P(Math.round(x + s * (1.4 + f * 1.8)), Math.round(y - 21 + f * f * 15), "#FFFFFF"); if (k % 2) P(Math.round(x + s * (1.4 + f * 1.8)) + 1, Math.round(y - 21 + f * f * 15), "#D9F4F2"); } return [x, y - 25]; },
      frente(tm){ brilhos48(100, 150, 90, 24, tm, 7, 3); }
    },
    chocolate: {
      fundo(){ ctx.save(); ctx.translate(0, 74); bancoPraca44(144); ctx.restore(); }, gente: (i, n, tm) => i < 2 ? { x: n > 1 ? 144 + (i ? 9 : -9) : 144, by: 190, semSombra: 1, ...sentado48(i, tm, "drink"), dir: "down" } : { x: 144 + (i % 2 ? 34 : -34), by: 192, ...vivo48(i, tm) },
      frente(tm, n){ const t = tons43("#C4504A"), w = n > 1 ? 34 : 20; R(144 - w / 2 - 1, 184, w + 2, 9, t.o); for (let i = 0; i < w; i++) for (let j = 0; j < 7; j++) P(144 - w / 2 + i, 185 + j, (i % 6 < 2) !== (j % 4 < 1) ? t.ll : i % 6 < 2 ? "#F4E8D2" : t.m); for (let i = 0; i < Math.min(n, 2); i++){ const x = n > 1 ? 144 + (i ? 9 : -9) : 144; xicara44(x - 3, 188, i ? "#4F9AA6" : "#F2D9A8"); vapor48(x - 1, 181, tm + i * 600); } }
    },
    cavalo: {
      cena: "campo48", boneco(av, i, n, tm){ const x = Math.round(144 + ((n - 1) / 2 - i) * 62), by = 194 - i % 2 * 3, u = tm + i * 170, s = Math.floor(u / 130) % 2; cavalo48(x, by, 1, u, ["#A9704A", "#E3D3BE", "#5E4236", "#C99A5C"][i % 4]); blitAvatar(av, x - 1, by - 17 - s, "right", 0, "sit"); return [x - 1, by - 40]; }
    },
    estrelas: {
      hora: 22.5, fundo(){ toalhaXadrez48(108, 184, 60, 14); movel44("telescopio", 0, 184, 196); }, gente: lado48(138, 194, 20, { dir: "up", pose: "sit", semSombra: 1 }), luz(tm, n){ viaLactea48(tm); if (n > 1) coracoes48(138, 162, tm); }
    },
    morango: {
      fundo(){ guarda44("fe-morango", () => { for (const [y, k] of [[172, 0], [186, 1]]) { elipse43(146, y + 1, 66, 3, "#8A6246"); elipse43(146, y, 66, 2, "#A97A58"); for (let i = 0; i < 7; i++) moranguinho48(92 + i * 18, y, i + k * 9); } }); },
      gente: (i, n, tm) => { const u = (tm + i * 1900) / 3800 % 1, colhe = u > .5; return { x: Math.round(126 + (i - (n - 1) / 2) * 44 + Math.sin(tm / 3000) * 14 + (n > 1 ? 18 : 18)), by: 200, dir: colhe ? "down" : "right", pose: colhe ? "sitarms" : "stand", frame: colhe ? 0 : Math.floor(tm / 160) % 4 }; },
      mao: (x, by) => cestaMorango48(x + 4, by - 8), frente(){ guarda44("fe-morango2", () => { elipse43(146, 207, 66, 2, "#A97A58"); for (let i = 0; i < 7; i++) moranguinho48(92 + i * 18, 208, i + 20); }); }
    },
    bike: { cena: "serra48", boneco: pedalando48(144, 194, 46, ["#D2485A", "#4F9AA6", "#E9B64C", "#8C7ACA"]) },
    vinho: { fundo(tm){ guarda44("fe-uva", () => { parreira48(); barril48(116, 178); barril48(172, 178); }); }, gente: (i, n, tm) => ({ x: Math.round(144 + (i - (n - 1) / 2) * 24), by: 192, dir: n > 1 ? i % 2 ? "left" : "right" : "down", pose: Math.floor((tm + i * 100) / 1400) % 3 ? "stand" : "arms" }), mao: (x, by, i, tm, g) => mao48("taca", x + (g.dir === "left" ? -9 : 5), by - (g.pose === "arms" ? 16 : 9)), frente(tm){ for (const x of [116, 172]) for (const [a, k] of [[-5, "taca"], [2, "taca"]]) mao48(k, x + a, 155); if (Math.floor(tm / 1400) % 3 === 0) brilhos48(136, 164, 16, 12, tm, 4, 4); } },
    festival: { hora: 19.6, luzes: [[98, 146, 46, "255,200,130", 1], [166, 146, 46, "255,200,130", 1], [138, 190, 54, "255,206,150", .7]], fundo(tm){ barraca48(76, 176, 46, "#C4504A", "#F4E8D2", ITENS48.festa, "vende", tm); barraca48(142, 176, 46, "#4F7FA6", "#F4E8D2", ITENS48.comida, "vende2", tm); bandeiras48(20, 122, 192, 118, 8, 2); }, gente: lado48(134, 198, 30, danca48), alto: 28, mao: (x, by, i) => gorro48(x, by, i % 2 ? "#4F7FA6" : "#C4504A"), luz(tm){ varal48(18, 118, 194, 112, 12, tm, 9); neve48(tm); notas48(134, 164, tm, 20); } },
    tirolesa: {
      fundo(){ guarda44("fe-tirolesa", () => { const m = MAD43; R(-6, 44, 26, 5, m.o); R(-6, 45, 25, 3, m.l); for (const x of [0, 13]){ R(x, 49, 5, 96, m.o); R(x + 1, 49, 3, 95, m.m); R(x + 1, 49, 1, 95, m.ll); } for (let y = 56; y < 140; y += 12) linha45(2, y, 15, y + 10, m.o, 2); R(-6, 34, 26, 2, m.o); R(-6, 34, 25, 1, m.ll); R(17, 34, 2, 12, m.o); }); for (let x = 8; x < 288; x++){ const f = x / 288, y = Math.round(38 + f * 74 + Math.sin(f * Math.PI) * 10); P(x, y, "#3A3444"); P(x, y - 1, "#A9A3B4"); } },
      boneco(av, i, n, tm){ const f = sobe48(tm, 4600, -i * .36), x = Math.round(12 + f * 270), g = x / 288, y = Math.round(38 + g * 74 + Math.sin(g * Math.PI) * 10), by = y + 29 + Math.round(Math.sin(tm / 200 + i) * 1), c = tons43(["#E0605A", "#4F9AC4", "#E9B64C", "#6FA05A"][i % 4]); R(x - 3, y - 2, 7, 4, "#2B2533"); R(x - 2, y - 1, 5, 1, "#CFC8D0"); linha45(x, y + 2, x - 7, by - 12, "#F4E8D2"); linha45(x, y + 2, x + 7, by - 12, "#F4E8D2"); blitAvatar(av, x, by, "right", Math.floor(tm / 200) % 2 ? 1 : 3, "arms"); R(x - 6, by - 23, 12, 2, c.o); R(x - 8, by - 21, 16, 7, c.o); R(x - 5, by - 22, 10, 2, c.m); R(x - 7, by - 20, 14, 5, c.m); R(x - 5, by - 22, 6, 1, c.ll); R(x - 6, by - 20, 2, 3, c.ll); R(x - 1, by - 22, 2, 7, "#FFF6EC"); R(x - 5, by - 5, 10, 1, "#3A3444"); for (let k = 0; k < 4; k++){ ctx.globalAlpha = .6; R(x - 16 - k * 5, by - 20 + k * 5, 7, 1, "#FFFFFF"); } ctx.globalAlpha = 1; return [x + 24, by - 12]; }
    },
    pinhao: {
      hora: 18.9, luzes: [[62, 178, 40, "255,180,104", .8]], gente: roda48(62, 191, 27, { pose: "sit", semSombra: 1 }), mao(x, by, i, tm, g){ const d = g.dir === "right" ? 1 : -1; linha45(x + d * 6, by - 5, x + d * 16, by - 10, "#8A6246"); R(x + d * 16 - 1, by - 13, 3, 4, "#6A2F22"); R(x + d * 16 - 1, by - 13, 2, 3, "#C4703C"); P(x + d * 16 - 1, by - 13, "#F2B87A"); },
      frente(tm){ R(50, 175, 25, 4, "#231E2C"); R(51, 175, 23, 1, "#6E677C"); for (let i = 0; i < 8; i++){ const p = Math.floor(tm / 200 + i * 3) % 9 === 0 ? 2 : 0; R(52 + i * 3, 172 - i % 2 - p, 3, 3, "#6A2F22"); R(52 + i * 3, 172 - i % 2 - p, 2, 2, "#C4703C"); P(52 + i * 3, 172 - i % 2 - p, "#F2B87A"); } mapa43(105, 188, [".rRrRrRr.", "ooooooooo", "olmmmmmdo", ".ommmmdo.", "..ooooo.."], { o: "#4A2F2A", l: "#D9A874", m: "#A9744C", d: "#7A4F38", r: "#8A3F28", R: "#C4703C" }); }, luz: tm => { halo45(62, 180, 34, "255,160,80", .4 + Math.sin(tm / 150) * .05); vapor48(62, 168, tm); }
    },
    leitura: {
      fundo(tm, n){ const t = tons43("#7A5596"); elipse43(144, 196, 46, 9, t.o); elipse43(144, 195, 45, 8, t.m); elipse43(144, 195, 40, 6, t.l); elipse43(144, 195, 37, 5, t.m); for (let i = 0; i < Math.max(1, Math.min(n, 2)); i++) movel44("poltrona", i ? 3 : 1, (n > 1 ? (i ? 167 : 121) : 144) - 9, 192); },
      gente: (i, n, tm) => i < 2 ? { x: n > 1 ? (i ? 167 : 121) : 144, by: 189, semSombra: 1, dir: "down", pose: Math.floor((tm + i * 900) / 2400) % 5 === 0 ? "sitblink" : "sit" } : { x: 144 + (i % 2 ? 50 : -50), by: 196, ...vivo48(i, tm) }, mao: maoLivro48, frente(tm, n){ if (n > 1) mesaRed48(144, 198, (x, y) => { xicara44(x - 7, y, "#C4504A"); xicara44(x + 2, y, "#EFE6D6"); vapor48(x - 5, y - 7, tm); vapor48(x + 4, y - 7, tm + 500); }); }
    },
    sol: {
      semFogo: 1, hora: 6.35, fundo(tm, n, p){ solAtras48(141, 88 - Math.round(Math.min(1, p * 1.2) * 34), 15, [[19, "#FFC98A"], [15, "#FFE3A4"], [11, "#FFF6D6"]]); guarda44("fe-mirante", mirante48); }, gente: lado48(144, 186, 24, olhaCima48(1100, 4)),
      luz(tm, n, p){ const q = Math.min(1, p * 1.2), y = 88 - q * 34; halo45(141, y, 50 + q * 40, "255,190,120", .25 + q * .3); ctx.globalCompositeOperation = "lighter"; for (let k = 0; k < 9; k++){ const a = -Math.PI * (.08 + k * .105) + Math.sin(tm / 3000) * .03; ctx.globalAlpha = .1 * q; for (let j = 22; j < 130; j += 2){ const w = 2 + j * .1; R(Math.round(141 + Math.cos(a) * j - w / 2), Math.round(y + Math.sin(a) * j), Math.round(w), 2, "#FFD9A0"); } } ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over"; if (n > 1) coracoes48(144, 158, tm); }
    },
    pesca: {
      gente: (i, n, tm) => i ? { x: 109 + (i - 1) * 16, by: 158, dir: "down", pose: "sit", semSombra: 1 } : { x: 93, by: 158, dir: "left", pose: "sit", semSombra: 1 }, mao(x, by, i, tm){ if (i) vara48(x + 6, by - 5, 1, x + 18, 163, tm, i); else vara48(x - 7, by - 5, -1, 44, 160, tm, 0); }
    },
    artesanato: { fundo(tm){ barraca48(74, 176, 48, "#A8435A", "#F4E8D2", ITENS48.malha, "vende3", tm); barraca48(142, 176, 48, "#5F86A8", "#F4E8D2", ITENS48.arte, "vende2", tm); bandeiras48(22, 122, 194, 118, 8, 4); }, gente: lado48(134, 196, 32), alto: 28, mao(x, by, i){ cachecol48(x, by, i % 2 ? "#E9B64C" : "#C4504A"); gorro48(x, by, i % 2 ? "#6B9A6A" : "#5F86A8"); }, frente(tm){ brilhos48(110, 162, 50, 20, tm, 4, 5); } },
    sopa: { hora: 18.9, luzes: [[144, 184, 60, "255,180,104", 1]], fundo: tm => caldeirao48(144, 194, tm), gente: roda48(144, 197, 34, (i, tm) => sentado48(i, tm, "eat")), mao: (x, by, i, tm, g) => { mao48("tigela", x + (g.dir === "right" ? 3 : -10), by - 9); }, luz: tm => { halo45(144, 184, 40, "255,160,80", .42 + Math.sin(tm / 150) * .05); vapor48(140, 158, tm); } },
    baile: { cena: "salao48", gente: (i, n, tm) => { const ph = tm / 640, g = Math.floor(tm / 230) % 2; if (n < 2) return { x: Math.round(144 + Math.sin(ph) * 14), by: 180, dir: ["down", "right", "up", "left"][Math.floor(tm / 460) % 4], frame: g ? 1 : 3, pose: "arms" }; const par = i >> 1, s = i % 2 ? 1 : -1, troca = Math.floor(tm / 1840) % 2 ? -1 : 1; return { x: Math.round(144 + (par ? 34 : 0) + Math.sin(ph + par) * 12 + s * troca * 8), by: 178 + Math.round(Math.cos(ph) * 3), dir: s * troca > 0 ? "left" : "right", frame: g ? 1 : 3, pose: "stand" }; }, luz(tm, n){ if (n > 1) coracoes48(144, 150, tm); notas48(144, 140, tm, 30); } }
  },
  cidade: {
    museu: { cena: "museu48", gente: (i, n, tm) => { const c = tm / 11000 + i * .04, k = Math.floor(c) % 2, f = c % 1, pts = [[72, 144], [144, 216]][k], anda = f > .72, u = anda ? (f - .72) / .28 : 0, x0 = k ? 144 : 66, x1 = k ? 66 : 144; return { x: Math.round(x0 + (x1 - x0) * u + (i - (n - 1) / 2) * 25), by: 158 + i % 2 * 2, dir: anda ? x1 > x0 ? "right" : "left" : "up", frame: anda ? Math.floor(tm / 130) % 4 : 0, pose: "stand" }; }, frente(tm, n){ if (n > 1 && Math.floor(tm / 2600) % 2) coracoes48(tm / 11000 % 2 < 1 ? 66 : 144, 132, tm); } },
    compras: {
      fundo(tm){ for (const [x, y, c] of [[30, 126, "#D2485A"], [226, 126, "#D2485A"]]){ const s = Math.round(Math.sin(tm / 500 + x) * 1.5); R(x + 9, y - 4, 1, 5, "#3A2F44"); R(x + s, y, 20, 12, "#6A1F30"); R(x + 1 + s, y + 1, 18, 10, c); R(x + 1 + s, y + 1, 18, 1, "#F6A0A8"); R(x + 4 + s, y + 3, 2, 2, "#FFF6E4"); R(x + 13 + s, y + 7, 2, 2, "#FFF6E4"); linha45(x + 13 + s, y + 3, x + 5 + s, y + 8, "#FFF6E4"); } },
      gente: vaivem48(30, 258, 186, 30, 24), mao(x, by, i, tm, g){ mao48(i % 2 ? "sacola" : "sacola2", x + 5, by - 7); mao48(i % 2 ? "sacola2" : "sacola", x - 11, by - 7); }, frente(tm){ brilhos48(0, 140, 288, 24, tm, 7, 6); }
    },
    lanche: { aPe: 1, fundo: tm => carrinho48(152, 184, "#D2485A", "#F6D77A", (x, y) => mao48("quente", x - 4, y - 3), "vende2", tm), gente: lado48(118, 188, 30), mao: (x, by, i, tm) => mao48("quente", x - 4, by - (Math.floor((tm + i * 400) / 700) % 3 === 2 ? 11 : 7)), frente(tm){ vapor48(178, 158, tm); } },
    terraco: { cena: "terraco48", hora: 21, gente: lado48(144, 160, 24, olhaCima48(1300, 5)), luz(tm, n){ varal48(-4, 74, 146, 70, 20, tm, 10); varal48(142, 70, 292, 74, 20, tm + 200, 10); if (n > 1) coracoes48(144, 132, tm); } },
    parque: {
      cena: "parque48", fundo(tm, n){ const w = 62 + Math.max(0, n - 2) * 20; toalhaXadrez48(146 - w / 2, 178, w, 24); mapa43(142, 170, ["...oooooo...", "..o......o..", ".oooooooooo.", "olllllllllmo", "omdmdmdmdmdo", "odmdmdmdmdmo", "omdmdmdmdmdo", ".oooooooooo."], { o: "#5A3B28", l: "#DDB47C", m: "#B9875A", d: "#94683F" }); },
      gente: (i, n, tm) => ({ x: Math.round(146 + (i - (n - 1) / 2) * 34), by: 196, dir: "down", semSombra: 1, ...sentado48(i, tm, "eat") }), frente(tm){ mao48("maca", 132, 193); mao48("maca", 153, 194); R(141, 194, 9, 4, "#8A6428"); R(142, 194, 7, 2, "#F2CE6A"); R(142, 193, 5, 1, "#FFF1C4"); borboleta45(Math.round(146 + Math.sin(tm / 800) * 26), Math.round(166 + Math.sin(tm / 420) * 7), tm, 3); }
    },
    metro: {
      cena: "metro48", fundo(tm){ const b = Math.floor(tm / 140) % 9 === 0 ? 1 : 0; blitAvatar(GENTE48.par4, 42, 134 - b, "down", 0, "sit"); R(34, 125 - b, 17, 10, "#5A5366"); R(35, 126 - b, 7, 8, "#FFFDF4"); R(43, 126 - b, 7, 8, "#EDE6DA"); for (let k = 0; k < 3; k++){ R(36, 127 + k * 2 - b, 5, 1, "#8C8494"); R(44, 127 + k * 2 - b, 5, 1, "#8C8494"); } sombra48(206, 168, 10); blitAvatar(GENTE48.guita, 206, 168 - b, "left", 0, "arms"); },
      gente: (i, n, tm) => ({ x: n > 1 ? 134 + i * 23 - (n > 2 ? 23 : 0) : 134, by: 134 - (Math.floor(tm / 140) % 9 === 0 ? 1 : 0), dir: "down", semSombra: 1, pose: Math.floor((tm + i * 900) / 1900) % 5 === 0 ? "sitblink" : "sit" }), frente(tm, n){ if (n > 1) coracoes48(145, 108, tm); }
    },
    sorvete: { aPe: 1, fundo: () => cadeiras48(46, 194, "#E07A92"), gente: mesaPra2(46, 194), frente(tm){ mesaRed48(46, 194, (x, y) => { mapa43(x - 6, y - 17, ["......rr.....", ".....orro....", "....oWWWo....", "...oWWWWWo...", "..oppoWocco..", ".oPppmocccmo.", ".oppmmoccmmo.", ".ooooooooooo.", "..oGggggggo..", "...oGggggo...", "....ooooo....", ".....ogo.....", "....ooooo...."], { o: "#6A3A56", r: "#D2384A", W: "#FFFDF6", P: "#FFE2E6", p: "#F2A9BC", m: "#C98A9A", c: "#A9744C", G: "#FFFFFF", g: "#BFE0EA" }); }); for (const s of [-1, 1]) linha45(46 + s * 8, 172, 46 + s * 3, 166 + Math.floor(tm / 400 + s) % 2, "#CFD6DE"); } },
    teatro: { cena: "palco48", boneco(av, i, n, tm){ const x = 131 + (i % 2) * 24 + (i > 1 ? (i % 2 ? 24 : -24) : 0), k = Math.floor((tm + i * 700) / 340) % 14 < 5; blitAvatar(av, x, 199, "up", 0, k ? "arms" : "stand"); return [x, 176]; } },
    aquario: { cena: "aquario48", gente: (i, n, tm) => ({ x: Math.round(144 + (i - (n - 1) / 2) * 27), by: 178, ...olhaCima48(1200, 4)(i, tm) }), frente(tm, n){ if (n > 1) coracoes48(144, 150, tm); } },
    livraria: { cena: "livraria48", gente: (i, n, tm) => i < 2 ? { x: i ? 173 : 117, by: 161, semSombra: 1, dir: "down", pose: Math.floor((tm + i * 900) / 2400) % 5 === 0 ? "sitblink" : "sit" } : { x: i % 2 ? 206 : 82, by: 136, dir: "up", pose: "stand" }, mao(x, by, i, tm, g){ if (g.dir === "down") maoLivro48(x, by); }, frente(tm, n){ if (n > 1) coracoes48(144, 128, tm); } },
    cafe: {
      aPe: 1,
      fundo(tm){ guarda44("fe-cafe", () => { for (const x of [84, 178]){ const t = tons43("#4B5F6E"); moita43(x + 1, 182, 24, 11, x); R(x, 179, 26, 10, t.o); R(x + 1, 180, 24, 8, t.m); R(x + 1, 180, 24, 1, t.ll); R(x + 1, 189, 26, 1, SOMB43); for (let i = 0; i < 6; i++) flor45(x + 3 + i * 4, 175 - i % 3, ["#FFFFFF", "#F2A9BC"][i % 2]); } }); R(143, 142, 3, 44, "#6E6578"); R(143, 142, 1, 44, "#CFC8D0"); cadeiras48(144, 194, "#5E8A7A"); sombra48(222, 190, 10); blitAvatar(GENTE48.garcom, 222, 190, "left", 0, Math.floor(tm / 900) % 3 ? "stand" : "arms"); R(207, 176, 13, 2, "#8C8494"); R(207, 176, 13, 1, "#FFFFFF"); xicara44(209, 176, "#EFE6D6"); vapor48(211, 169, tm); },
      gente: mesaPra2(144, 194, "drink"), frente(tm){ mesaVela48(144, 194, tm, "cafe"); xicara44(133, 184, "#EFE6D6"); xicara44(151, 184, "#EFE6D6"); vapor48(135, 176, tm); vapor48(153, 176, tm + 600); guardasol45(144, 146, 34, 18, "#5E8A7A", "#F4E8D2", "cafe48"); }
    },
    show: { cena: "show48", gente: lado48(144, 186, 26, (i, tm) => ({ dir: "up", pose: Math.floor((tm + i * 230) / 460) % 2 ? "arms" : "stand", frame: Math.floor(tm / 230) % 2 ? 1 : 3 })), mao(x, by, i, tm, g){ const c = CORFOGO48[(i * 2 + 1) % 6], y = by - (g.pose === "arms" ? 11 : 5); for (const s of [-1, 1]){ const a = x + (s > 0 ? 6 : -8); R(a, y - 8, 2, 8, c); P(a, y - 7, "#FFFFFF"); halo45(a + 1, y - 4, 8, rgb45(c), .5); } } },
    roda: { cena: "parque", hora: 19, boneco: (av, i, n, tm) => naRoda45(av, i, n, tm, Math.floor((tm + i * 700) / 2200) % 6 === 0 ? "blink" : "stand"), luz(tm, n){ if (n > 1){ const a = tm / 5000 + Math.PI / 8; coracoes48(Math.round(200 + Math.cos(a) * 52), Math.round(80 + Math.sin(a) * 52), tm); } } },
    feira: { aPe: 1, hora: 19.7, luzes: [[76, 150, 46, "255,190,120", 1], [144, 150, 46, "255,190,120", 1], [212, 150, 46, "255,190,120", 1]], fundo(tm){ barraca48(52, 176, 48, "#C4504A", "#F4E8D2", ITENS48.comida, "vende", tm); barraca48(120, 176, 48, "#E9A64E", "#F4E8D2", ITENS48.comida, "vende2", tm); barraca48(188, 176, 48, "#4F7F78", "#F4E8D2", ITENS48.comida, "vende3", tm); }, gente: lado48(144, 198, 34), mao: (x, by, i, tm) => { mao48("tigela", x - 3, by - 8); linha45(x + 2, by - 5, x + 6, by - 11 + Math.floor((tm + i * 300) / 350) % 2 * 2, "#8A6246"); }, luz(tm){ for (let i = 0; i < 9; i++){ const x = 24 + i * 30, y = 108 + Math.round(Math.sin(i / 8 * Math.PI) * 8 + Math.sin(tm / 700 + i) * 1), c = i % 2 ? "#E0503A" : "#F2A03C", t = tons43(c); R(x + 4, 100, 1, y - 100, "#3A2F44"); R(x + 1, y, 7, 1, "#3A2F44"); for (let j = 0; j < 8; j++){ const w = [3, 4, 5, 5, 5, 5, 4, 3][j]; R(x + 4 - w + 1, y + 1 + j, w * 2 - 1, 1, j < 5 && j > 1 ? "#FFD98A" : t.l); P(x + 4 - w + 1, y + 1 + j, t.m); P(x + 3 + w - 1, y + 1 + j, t.m); } R(x + 1, y + 9, 7, 1, "#3A2F44"); R(x + 4, y + 10, 1, 3, "#F6D77A"); halo45(x + 4, y + 5, 15, "255,160,80", .5); } R(0, 100, 288, 1, "#3A2F44"); } },
    bike: { fundo: () => guarda44("fe-ciclovia", ciclovia48), boneco(av, i, n, tm){ const L = 236, u = (tm / 1000 * 42 + 9999 - i * 48) % (2 * L), vai = u < L, x = Math.round(vai ? 26 + u : 26 + 2 * L - u), d = vai ? 1 : -1; bike48(x, 184, d, tm, ["#4F9AA6", "#E9B64C", "#D2485A", "#8C7ACA"][i % 4]); blitAvatar(av, x - 3 * d, 173, d > 0 ? "right" : "left", Math.floor(tm / 220) % 2, "sit"); return [x - 3 * d, 150]; } },
    luzes: {
      aPe: 1, hora: 20.8, gente: vaivem48(60, 228, 190, 16, 24),
      luz(tm, n){ for (const [x, k] of [[48, 0], [144, 2], [240, 4]]) arcoLuz48(x, 184, 36, tm, k); const l = []; for (let a = 0; a < 6.28; a += .2){ const x = 16 * Math.pow(Math.sin(a), 3), y = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)); l.push([Math.round(144 + x * 1.3), Math.round(142 + y * 1.1), "#FF9AB8"]); } luzinhas45(l, tm, 1, 300); halo45(144, 142, 34, "255,110,160", .5); for (const x of [96, 192]){ const s = []; for (let k = 0; k < 10; k++){ const a = -Math.PI / 2 + k * Math.PI / 5, r = k % 2 ? 4 : 10; s.push([Math.round(x + Math.cos(a) * r), Math.round(122 + Math.sin(a) * r), "#FFE08A"]); } luzinhas45(s, tm, 1, 260); halo45(x, 122, 20, "255,214,120", .55); } for (let i = 0; i < 12; i++){ const q = hash(i, 6, 704), y = -(tm / 60 + q % 200) % 200 + 196, x = 10 + (q >>> 8) % 268 + Math.sin(tm / 900 + i) * 6; halo45(x, y, 7, "255,206,130", .5); P(Math.round(x), Math.round(y), "#FFF0C0"); } }
    },
    mercadao: { cena: "mercadao48", gente: lado48(144, 186, 30), mao(x, by, i){ mao48("manga", x - 3, by - 8); mao48(i % 2 ? "sacola2" : "sacola", x + 6, by - 7); }, frente(tm){ brilhos48(10, 128, 90, 26, tm, 5, 7); brilhos48(190, 128, 90, 26, tm, 5, 8); } },
    fotos: { aPe: 1, fundo: () => guarda44("fe-letras", letrao48), gente: lado48(144, 197, 28, poseFoto48), frente: tm => tripe48(228, 200, tm), luz: tm => flash48(228, 180, tm) },
    spa: {
      cena: "spa48", fundo(){ for (const x of [122, 166]){ const m = MAD43; R(x - 9, 186, 18, 6, m.o); R(x - 8, 187, 16, 3, m.l); } }, gente: (i, n, tm) => ({ x: n > 1 ? (i % 2 ? 166 : 122) + (i > 1 ? (i % 2 ? 40 : -40) : 0) : 122, by: 192, semSombra: 1, dir: "down", pose: "sitblink" }), alto: 27,
      mao(x, by, i, tm){ const t = tons43(i % 2 ? "#B9D2C4" : "#F2C4CE"); mapa43(x - 8, by - 24, ["....oooooo......", "..ooollllmoo....", ".ollllmmmmmdoo..", "ollmmmddmmmmddo.", "olmmmmmmmmmmmddo", "olmmmmmmmmmmmddo", "ommlllllllllmddo", "ommmmmmmmmmmmddo", "oddddddddddddddo", ".oooooooooooooo."], { o: t.o, l: t.ll, m: t.m, d: t.d }); for (const s of [-5, 1]){ R(x + s, by - 12, 4, 4, "#3F6A3C"); R(x + s, by - 12, 4, 3, "#A9CE7A"); R(x + s + 1, by - 11, 2, 1, "#F2FAD8"); } const b = tons43("#4F9AA6"); elipse43(x, by + 1, 13, 4, b.o); elipse43(x, by, 12, 3, "#BFE8EC"); for (let k = 0; k < 6; k++) disco(x - 9 + k * 4, by - 1 + (Math.floor(tm / 500 + k) % 2), 1 + k % 2, "#FFFFFF"); R(x - 12, by + 2, 24, 4, b.o); R(x - 11, by + 2, 22, 3, b.m); R(x - 11, by + 2, 22, 1, b.ll); bolhas48(x - 6, by - 4, tm, 26, i); }
    },
    jantar: {
      cena: "giratorio48", fundo(tm){ for (const [x, a, b] of [[54, "par1", "par2"], [234, "par3", "par4"]]){ cadeiras48(x, 168, "#7A3A56"); blitAvatar(GENTE48[a], x - 15, 165, "right", 0, Math.floor((tm + x * 9) / 800) % 3 ? "sit" : "siteat"); blitAvatar(GENTE48[b], x + 15, 165, "left", 0, Math.floor(tm / 900) % 3 ? "sit" : "sitdrink"); mesaVela48(x, 168, tm + x * 7); } cadeiras48(144, 198, "#7A3A56"); sombra48(202, 188, 10); blitAvatar(GENTE48.garcom, 202, 188, "left", 0, "stand"); R(187, 173, 13, 2, "#8C8494"); R(187, 173, 13, 1, "#FFFFFF"); mapa43(189, 167, ["...oo....", "..ollmo..", ".ollmmmo.", "olmmmmmdo", "ooooooooo"], { o: "#6E6578", l: "#FFFFFF", m: "#CFD6DE", d: "#A9A3B4" }); },
      gente: mesaPra2(144, 198), frente(tm, n){ mesaVela48(144, 198, tm); halo45(144, 176, 26, "255,200,120", .4); for (const x of [54, 234]) halo45(x, 146, 20, "255,200,120", .32); if (n > 1) coracoes48(144, 164, tm); }
    }
  },
  quarto: {
    dormir: { boneco(av, i, n, tm){ const x = 35 + (i % 2) * 14, by = 129; blitAvatar(av, x, by, "down", 0, "lie"); R(x - 7, by - 2, 14, 2, C.cream); R(x - 6, by - 3, 12, 1, "#FFFFFF"); return [x, by - 12]; }, luz(tm, n){ for (let k = 0; k < 3; k++){ const f = sobe48(tm, 2700, k / 3), x = Math.round(58 + f * 9 + Math.sin(f * 6) * 2), y = Math.round(108 - f * 24), z = 2 + Math.round(f * 2); ctx.globalAlpha = f < .15 ? f / .15 : 1 - f; R(x, y, z + 1, 1, "#FFF6DC"); for (let j = 1; j < z; j++) P(x + z - j, y + j, "#FFF6DC"); R(x, y + z, z + 1, 1, "#FFF6DC"); } ctx.globalAlpha = 1; } },
    cafeManha: { gente: (i, n, tm) => i < 2 ? { x: i ? 250 : 222, by: 172, dir: i ? "left" : "right", ...sentado48(i, tm, i ? "drink" : "eat") } : { x: 236 + (i - 2) * 16, by: 162, dir: "down", ...sentado48(i, tm, "eat") } },
    banho: {
      boneco(av, i, n, tm){ const x = Math.round(144 + (i - (n - 1) / 2) * 52), by = 192; blitAvatar(av, x, by - 19, "down", 0, Math.floor((tm + i * 700) / 1900) % 4 ? "stand" : "blink"); for (const [a, b, r] of [[-4, -40, 2], [0, -41, 3], [4, -39, 2]]){ disco(x + a, by + b, r, "#DCEBF6"); disco(x + a - 1, by + b - 1, r - 1, "#FFFFFF"); } banheira48(x, by, tm, i); return [x, by - 46]; }, frente(tm){ vapor48(144, 144, tm); }
    }
  }
};
Object.assign(MAO48, { manga: [["...kg.", "..oogg", ".oYyo.", "oYyyro", "oyyrro", ".orro.", "..oo.."], { o: "#7A3F22", k: "#5A3B2A", g: "#6FA05A", Y: "#FBE08A", y: "#F2B24A", r: "#E0705A" }] });

// =====================================================================
// A CENA
// =====================================================================
let roda48on = false, chaveFe48 = "", trocaFe48 = 0;
{ const f0 = rodaAgora; rodaAgora = function(){ return roda48on || f0(); }; } // a cabine de vocês não aparece duas vezes na roda-gigante
const emojiDe48 = (dest, aid) => { const l = FERIAS_DEST[dest].dias.flat().concat(QUARTO_ATIV).find(a => a[0] === aid); return l ? l[1] : ""; };
// o que a pessoa está fazendo agora: [atividade, quanto já passou (0 a 1)]
function ativDe48(id){
  const eu = id === pid, a = eu ? me.acao : (jogadores[id] || {}).acao; if (!a || !/^fe-/.test(a.id || "")) return null; const aid = a.id.slice(3), dur = a.dur || 10000;
  if (eu){ const u = (Date.now() - (a.ini || 0)) / dur; return u > -1 && u < 1.2 ? [aid, clamp(u, 0, 1)] : null; }
  const s = ((ferias15.ativ || {})[id]) || {}, ini = s.id === aid && s.at ? srvNow() - s.at : Date.now() - (a.ini || 0), u = ini / dur; return u > -1 && u < 1.2 ? [aid, clamp(u, 0, 1)] : null; // o relógio do servidor vale mais que o do outro celular
}
drawFerias = function(now){
  if (!feriasEu()) return false;
  const f = ferias15, d = FERIAS_DEST[f.destino], area = feArea(pid), quarto = area === "quarto", base = quarto ? d.quarto : d.cena, tab = (quarto ? ATIV48.quarto : ATIV48[f.destino]) || {}, tm = Date.now();
  const mctx = canvas.getContext("2d"), oy = lo.height - 208, todos = feIds().filter(id => feArea(id) === area && (id === pid || jogadores[id].online)), faz = {}; for (const id of todos){ const a = ativDe48(id); if (a && tab[a[0]]) faz[id] = a; }
  // manda na cena o que eu estou fazendo; parado, acompanho quem está fazendo alguma coisa aqui mesmo
  const guia = faz[pid] ? pid : todos.find(id => faz[id] && !tab[faz[id][0]].cena), aid = guia && faz[guia][0], AT = aid ? tab[aid] : null, cena = AT && AT.cena || base, p = guia ? faz[guia][1] : 0;
  const grupo = aid ? todos.filter(id => faz[id] && faz[id][0] === aid) : [], longe = todos.filter(id => !grupo.includes(id) && (AT && AT.cena || faz[id] && tab[faz[id][0]].cena)), soltos = todos.filter(id => !grupo.includes(id) && !longe.includes(id)), n = grupo.length, nomes = {};
  horaFe45 = AT && AT.hora != null ? AT.hora : null; luzesFe45 = AT && AT.luzes || []; roda48on = !!AT && aid === "roda"; semCarro45 = !!(AT && AT.aPe); semFogo45 = !!(AT && AT.semFogo);
  ctx = lo.getContext("2d"); S = 1; ctx.imageSmoothingEnabled = false; ctx.save();
  try {
    ctx.drawImage(cenaBg(cena), 0, 0); ctx.translate(0, oy); CENAS[cena].anim(tm); if (semCarro45) guarda44("fe-aPe", calcada48); if (AT && AT.fundo) AT.fundo(tm, n, p);
    const chao = quarto ? 180 : { praia: 182, cidade: 178, montanha: 186 }[base] || 182, fila = grupo.map((id, i) => ({ id, i, g: AT.gente ? AT.gente(i, n, tm, p) : null }));
    soltos.forEach((id, i) => { const x = AT ? (i % 2 ? 78 - (i >> 1) * 24 : 212 + (i >> 1) * 24) : Math.round(144 + (i - (soltos.length - 1) / 2) * 26); fila.push({ id, i, solto: 1, g: { x, by: chao + (AT ? 14 : 0), ...vivo48(i, tm) } }); });
    fila.sort((a, b) => (a.g ? a.g.by : 999) - (b.g ? b.g.by : 999));
    for (const { id, i, g, solto } of fila){
      const av = avDe(id, jogadores[id]); if (!g){ nomes[id] = AT.boneco(av, i, n, tm, p); continue; }
      if (!g.semSombra) sombra48(g.x, g.by, 10); if (!solto && AT.sob) AT.sob(g.x, g.by, i, tm, g); blitAvatar(av, g.x, g.by, g.dir || "down", g.frame || 0, g.pose || "stand"); if (!solto && AT.mao) AT.mao(g.x, g.by, i, tm, g); nomes[id] = [g.x, g.by - (AT && AT.alto || 23)];
    }
    if (AT && AT.frente) AT.frente(tm, n, p); acabamento45(cena, tm); if (AT && AT.luz) AT.luz(tm, n, p); particulasCena(tm);
  } finally { ctx.restore(); horaFe45 = null; luzesFe45 = []; roda48on = semCarro45 = semFogo45 = false; ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over"; }
  const chave = cena + "|" + (AT && AT.hora || ""); if (chave !== chaveFe48){ if (chaveFe48) trocaFe48 = tm; chaveFe48 = chave; } const fd = 1 - (tm - trocaFe48) / 420; if (fd > 0){ ctx.globalAlpha = Math.min(1, fd); ctx.fillStyle = "#17111F"; ctx.fillRect(0, 0, lo.width, lo.height); ctx.globalAlpha = 1; } // troca de lugar com um piscar suave
  ctx.drawImage(vig, 0, 0); mctx.imageSmoothingEnabled = false; mctx.drawImage(lo, 0, 0, canvas.width, canvas.height);
  const K = canvas.width / (W * T), dpr = Math.min(window.devicePixelRatio || 1, 3), fs = Math.round(clamp(4.6 * K, 12 * dpr, 17 * dpr));
  mctx.font = fonteJogo(fs); mctx.textAlign = "center"; mctx.textBaseline = "bottom"; mctx.lineJoin = "round"; mctx.lineWidth = Math.max(3, K * 1.1);
  for (const [id, [x, y]] of Object.entries(nomes)){ const nm = nomeDe(id) + (faz[id] && !grupo.includes(id) ? " " + (emojiDe48(f.destino, faz[id][0]).match(/\S+$/) || [""])[0] : ""), lw = mctx.measureText(nm).width / 2 + 4 * dpr, px = clamp(x * K, lw, canvas.width - lw), py = Math.max((y + oy) * K, fs * (longe.length ? 5.4 : 3.2) + 6 * K); mctx.strokeStyle = "rgba(18,14,28,.9)"; mctx.strokeText(nm, px, py); mctx.fillStyle = id === pid ? "#FFFFFF" : "#E6DEFF"; mctx.fillText(nm, px, py); }
  letreiro47(mctx, fs, canvas.width / 2, 6 * K, d.em + " " + d.lugar + " · dia " + (feDia() + 1) + " de " + f.dias);
  if (longe.length){ const id = longe.find(q => faz[q]) || longe[0]; letreiro47(mctx, fs, canvas.width / 2, 6 * K + fs * 2.1, nomeDe(id) + ": " + (faz[id] ? emojiDe48(f.destino, faz[id][0]) : "esperando você 💛")); }
  return true;
};
