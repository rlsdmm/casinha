"use strict";
// Casinha · v59: móveis que o pacote não tem, redesenhados no mesmo acabamento
// (volume, luz de cima/esquerda, sombra puxando pro roxo). Tamanho, lugar de sentar, cor, giro e preço não mudam.
// ARTE46[tipo](x, y, f): x, y = canto do quadrado do móvel, f = quadro da animação (igual ao drawFurn).
// FOLGA46: o desenho passa do quadrado dos dois lados (guarda-sol).
const ARTE46 = {}, FOLGA46 = { guardasol: 12 };
Object.assign(TOP, { guardasol: 24, ducha: 16, andon: 12, macaron: 3, barco15: 5, lampiao15: 7, pinhas15: 6, globo15: 4, torre15: 14, berco: 17, concha15: 2 });
{ const d0 = drawFurn; drawFurn = function(t, x, y, f){ const a = ARTE46[t]; if (!a) return d0(t, x, y, f); a(x, y, f | 0); }; }
{ const f0 = furnSprite; furnSprite = function(t, f, cor){
  const g = FOLGA46[t]; if (!g) return f0(t, f, cor);
  const c = CAT[t], top = TOP[t] || 0, s = sprite("f:" + t + ":" + f + ":larga", c.w * T + g * 2, c.h * T + top, (ox, oy) => drawFurn(t, ox + g, oy + top, f)); s.ox = g; s.oy = top; return s;
}; }

const SOBE46 = { casal: 6, dossel: 6, solteiro: 5, colchao: 4 }; // quem dorme fica com a cabeça no travesseiro, e não no meio da coberta

// ---- volumes ----
function torno46(cx, linhas, t){ for (const [y, w] of linhas) for (let i = -w; i < w; i++){ const u = (i + .5) / w; P(cx + i, y, u < -.84 ? t.m : u < -.5 ? t.ll : u < -.12 ? t.l : u < .45 ? t.m : u < .8 ? t.d : t.dd); } }
function bola46(cx, cy, rx, ry, t, pinta, corte){
  for (let j = -ry; j < ry; j++) for (let i = -rx; i < rx; i++){
    const a = (i + .5) / rx, b = (j + .5) / ry, q = a * a + b * b; if (q > 1 || (corte != null && cy + j > corte)) continue;
    const l = -a * .5 - b * .62 + Math.sqrt(1 - q) * .6 + ((i + j) & 1 ? .03 : -.03), r = (pinta && pinta(i, j)) || t; P(cx + i, cy + j, l > .88 ? r.ll : l > .62 ? r.l : l > .2 ? r.m : l > -.16 ? r.d : r.dd);
  }
}
function rosca46(cx, cy, rx, ry, ix, iy, cor){ // anel cheio (boia, borda de piscina): cor(ângulo 0..1, altura) → tons
  for (let j = -Math.ceil(ry); j < Math.ceil(ry); j++) for (let i = -Math.ceil(rx); i < Math.ceil(rx); i++){
    const a = i + .5, b = j + .5, fo = Math.hypot(a / rx, b / ry), fi = Math.hypot(a / ix, b / iy); if (fo > 1 || fi < 1) continue;
    const u = clamp((fi - 1) / ((fi - 1) + (1 - fo) * fi / Math.max(.001, fo) + .0001), 0, 1), n = u * 2 - 1, an = Math.atan2(b / ry, a / rx), z = Math.sqrt(Math.max(0, 1 - n * n)), l = (-Math.cos(an) * .45 - Math.sin(an) * .7) * n + z * .62, t = cor((an / Math.PI + 1) / 2, n, i, j);
    P(cx + i, cy + j, l > .82 ? t.ll : l > .55 ? t.l : l > .1 ? t.m : l > -.25 ? t.d : t.dd);
  }
}
const CZ46 = { mad: tons43("#946C48"), esc: tons43("#6E4E38"), creme: tons43("#E6DCCB"), metal: tons43("#A9A6B4"), ferro: tons43("#4E4A58"), ouro: tons43("#CC9B45"), pedra: tons43("#C9C1C4"), verm: tons43("#B9554E"), azul: tons43("#5A86A6"), agua: tons43("#7DBCC6") };
function pes46(x, y, w){ R(x + 2, y + 15, 2, 1, CZ46.esc.dd); R(x + w - 4, y + 15, 2, 1, CZ46.esc.dd); }
function tampo46(x, y, w, h, t){ R(x, y, w, h, t.l); R(x, y, w, 1, t.ll); R(x, y + h - 1, w, 1, t.d); }
function frente46(x, y, w, h, t){ R(x, y, w, h, t.m); R(x, y, 1, h, t.l); R(x + w - 1, y, 1, h, t.d); R(x, y + h - 1, w, 1, t.dd); for (let i = 0; i < w * h / 26; i++){ const q = hash(i, w, h); R(x + 2 + q % Math.max(1, w - 6), y + 1 + (q >>> 7) % Math.max(1, h - 2), 3, 1, t.d); } }

Object.assign(ARTE46, {
  guardasol(x, y){
    const p = CZ46.creme, r = 18, h = 14, cx = x + 8, cy = y - 23, a = tons43("#C75B54"), b = tons43("#F1E7D6");
    torno46(cx, [[y + 11, 4], [y + 12, 6], [y + 13, 6], [y + 14, 6]], CZ46.pedra); R(cx - 4, y + 11, 6, 1, CZ46.pedra.ll);
    R(cx - 1, y - 12, 2, 24, p.m); R(cx - 1, y - 12, 1, 24, p.ll); R(cx, y - 7, 1, 3, p.dd); R(cx - 1, y - 6, 2, 3, "rgba(58,34,78,.3)");
    for (let dy = 0; dy < h; dy++){ const w = Math.round(r * Math.sqrt(1 - Math.pow((h - dy) / (h + .6), 2))); for (let i = -w; i < w; i++){ const u = Math.asin(clamp((i + .5) / (w + .5), -1, 1)) / Math.PI + .5, g = Math.floor(u * 7), t = g % 2 ? b : a, bo = (u * 7) % 1; P(cx + i, cy + 2 + dy, dy < 2 ? t.ll : bo < .1 && dy > 3 ? t.d : u < .32 ? (bo < .55 ? t.ll : t.l) : u > .74 ? t.d : bo < .4 ? t.l : t.m); } }
    for (let g = 0; g < 7; g++){ const t = g % 2 ? b : a, x0 = cx + Math.round(-Math.cos(g / 7 * Math.PI) * r), x1 = cx + Math.round(-Math.cos((g + 1) / 7 * Math.PI) * r); R(x0, cy + h + 2, x1 - x0, 1, t.d); if (x1 - x0 > 3) R(x0 + 1, cy + h + 3, x1 - x0 - 2, 1, t.dd); }
    R(cx - 1, cy, 2, 2, p.l);
  },
  boia(x, y){
    const r = tons43("#E08FA6"), m = tons43("#C98F58"); rosca46(x + 8, y + 9, 8, 6, 3, 1.8, () => m); rosca46(x + 8, y + 7, 8, 5.6, 3, 1.7, (a, n, i, j) => j > 3 && ((i * 5 + 40) % 7 < 3) ? m : r);
    [[2, 5, "#F6EFE2"], [5, 3, "#7FB2C4"], [10, 3, "#F0C868"], [13, 6, "#F6EFE2"], [12, 9, "#7FB2C4"], [3, 9, "#F0C868"], [7, 11, "#F6EFE2"], [10, 10, "#8DB97E"], [1, 7, "#8DB97E"]].forEach(([a, b, c], i) => { P(x + a, y + b, c); P(x + a + (i % 2 ? 1 : 0), y + b + (i % 2 ? 0 : 1), c); });
  },
  andon(x, y){ // luminária de papel: armação de madeira, papel aceso e ramo de cerejeira
    const m = CZ46.esc; for (let j = -8; j < 9; j++) for (let i = 0; i < 10; i++){ const d = Math.hypot((i - 4.5) / 6, (j - 1) / 10); P(x + 3 + i, y + j, d < .42 ? "#FFF9E2" : d < .72 ? "#FCEBBE" : d < .95 ? "#F2D596" : "#E2BC7A"); }
    for (const j of [-3, 3]) R(x + 3, y + j, 10, 1, "#C99A5C"); R(x + 8, y - 8, 1, 17, "#D9B074");
    for (const px of [x + 1, x + 13]){ R(px, y - 10, 2, 25, m.m); R(px, y - 10, 1, 25, m.ll); R(px + 1, y + 10, 1, 5, m.dd); } R(x, y - 11, 16, 3, m.m); R(x, y - 11, 16, 1, m.ll); R(x, y - 9, 16, 1, m.dd); R(x + 1, y + 9, 14, 2, m.m); R(x + 1, y + 9, 14, 1, m.l); R(x + 3, y + 11, 10, 1, "rgba(255,226,150,.35)");
    for (const [a, b] of [[12, 1], [11, 0], [10, -1], [9, -1], [8, -2], [7, -2]]) P(x + a, y + b, "#7A5640"); for (const [a, b] of [[9, -2], [7, -3], [11, -1], [6, -1], [10, 1]]){ P(x + a, y + b, "#E68FA4"); P(x + a + 1, y + b, "#F6C3CC"); }
  },
  macaron(x, y){
    const r = tons43("#DE8CA4"), c = CZ46.creme; torno46(x + 8, [[y - 3, 4], [y - 2, 6], [y - 1, 7], [y, 7], [y + 1, 8], [y + 2, 8], [y + 3, 8], [y + 4, 8]], r); R(x + 4, y - 3, 6, 1, r.ll); R(x + 3, y - 2, 6, 1, r.ll); R(x + 9, y - 2, 4, 1, r.l); R(x + 2, y - 1, 3, 1, r.ll);
    for (let i = 0; i < 16; i++){ P(x + i, y + 5, i % 3 ? r.l : r.dd); P(x + i, y + 9, i % 3 === 1 ? r.dd : r.l); } R(x + 1, y + 6, 14, 3, c.l); R(x + 1, y + 6, 14, 1, c.d); R(x + 2, y + 7, 8, 1, c.ll); R(x + 12, y + 7, 3, 2, c.d); for (const a of [3, 7, 11]) P(x + a, y + 9, c.l);
    torno46(x + 8, [[y + 10, 8], [y + 11, 8], [y + 12, 8], [y + 13, 7], [y + 14, 6]], { ll: r.m, l: r.m, m: r.d, d: r.d, dd: r.dd });
  },
  pufePlaneta(x, y){
    const a = tons43("#4F86AE"), v = tons43("#6F9C5C"), b = tons43("#F1EDE4"), terra = [[-4, -4, 3], [-2, -2, 2.4], [-5, -1, 1.6], [4, 0, 2.7], [5, -3, 1.6], [3, 4, 2.2], [-3, 5, 2]];
    bola46(x + 8, y + 6, 8, 8, a, (i, j) => (j === 1 && i < 0 && i > -6) || (j === -5 && i > 0 && i < 4) || (j === 6 && i > -1 && i < 3) ? b : terra.some(([p, q, r]) => Math.hypot(i - p, (j - q) * 1.1) < r) ? v : null); R(x + 3, y + 14, 10, 1, a.dd);
  },
  toco(x, y){
    const m = tons43("#8A5F40"), t = tons43("#D0A46C"); torno46(x + 8, [[y + 3, 7], [y + 4, 7], [y + 5, 7], [y + 6, 7], [y + 7, 7], [y + 8, 7], [y + 9, 7], [y + 10, 7], [y + 11, 7], [y + 12, 8], [y + 13, 8], [y + 14, 8]], m); for (const [a, b, h] of [[2, 6, 6], [4, 7, 4], [6, 5, 7], [9, 7, 6], [11, 5, 5], [13, 6, 7]]){ R(x + a, y + b, 1, h, m.dd); P(x + a - 1, y + b + 1, m.ll); } R(x + 4, y + 13, 2, 2, m.o); R(x + 10, y + 13, 1, 2, m.o);
    elipse43(x + 8, y + 2, 7, 4, m.dd); elipse43(x + 8, y + 1, 7, 4, m.l); elipse43(x + 8, y + 1, 6, 3, t.m); elipse43(x + 7, y + 1, 5, 2, t.l); elipse43(x + 7, y + 1, 3, 1, t.d); elipse43(x + 7, y + 1, 1, 0, t.dd); R(x + 4, y - 1, 5, 1, t.ll);
    mapa43(x + 11, y + 8, [".rr.", "rWrr", ".ww.", ".ww."], { r: "#C75B54", W: "#F6EFE2", w: "#E6DCCB" }); for (const [a, b] of [[1, 14], [2, 13], [0, 13], [14, 13]]) P(x + a, y + b, "#7FA65C");
  },
  cogumelo(x, y){
    const r = tons43("#C2544C"), c = tons43("#EADFCB"); torno46(x + 8, [[y + 1, 3], [y + 2, 3], [y + 3, 3], [y + 4, 3], [y + 5, 3], [y + 6, 3], [y + 7, 3], [y + 8, 3], [y + 9, 4], [y + 10, 4], [y + 11, 4], [y + 12, 5], [y + 13, 5], [y + 14, 4]], c); R(x + 6, y + 6, 5, 1, c.d); R(x + 5, y + 5, 7, 1, c.ll);
    elipse43(x + 8, y + 1, 6, 2, c.dd); elipse43(x + 8, y + 1, 5, 1, "#FCE6A8"); bola46(x + 8, y + 1, 8, 9, r, null, y + 1); for (let i = 0; i < 16; i++) if (i > 0 && i < 15) P(x + i, y + 2, i < 5 ? r.d : r.dd);
    for (const [a, b, w, h] of [[3, -4, 3, 3], [8, -7, 3, 2], [11, -3, 3, 3], [6, -1, 2, 2], [1, 0, 2, 1]]){ R(x + a, y + b, w, h, c.l); R(x + a, y + b, w - 1, 1, "#FFFDF4"); P(x + a + w - 1, y + b + h - 1, c.d); }
  },
  estatua(x, y){
    const p = CZ46.pedra, g = CZ46.ouro; R(x + 3, y + 3, 10, 9, p.m); R(x + 3, y + 3, 3, 9, p.l); R(x + 4, y + 4, 1, 7, p.ll); R(x + 11, y + 3, 2, 9, p.d); R(x + 2, y + 1, 12, 2, p.l); R(x + 2, y + 1, 12, 1, p.ll); R(x + 3, y + 3, 10, 1, p.dd); R(x + 1, y + 12, 14, 3, p.m); R(x + 1, y + 12, 14, 1, p.ll); R(x + 1, y + 14, 14, 1, p.dd); R(x + 6, y + 6, 5, 3, g.m); R(x + 6, y + 6, 5, 1, g.ll); R(x + 6, y + 8, 5, 1, g.d);
    mapa43(x + 1, y - 13, ["..LLl....mmm..", ".LWWlm..lmmmd.", "LWWlmmmlmmmmdd", "LWlmmmmmmmmmdd", "LlmmmmmmmmmmdD", "lmmmmmmmmmmddD", ".mmmmmmmmmddD.", "..mmmmmmmddD..", "...mmmmmddD...", "....mmmddD....", ".....mddD.....", "......dD......", ".....dddD.....", "....lmmmdD...."], { W: "#FFFBE6", L: g.ll, l: g.l, m: g.m, d: g.d, D: g.dd });
  },
  canteiro(x, y){
    const m = CZ46.mad, t = tons43("#5E3F2E"); R(x, y + 1, 16, 7, m.d); R(x, y + 1, 16, 1, m.ll); R(x, y + 1, 1, 7, m.l); R(x + 2, y + 2, 12, 5, t.m); R(x + 2, y + 2, 12, 1, t.dd); for (const [a, b] of [[3, 4], [6, 3], [9, 5], [12, 4], [5, 6], [10, 3]]){ P(x + a, y + b, t.l); P(x + a + 1, y + b, t.d); } P(x + 8, y + 4, "#A79FA3"); P(x + 4, y + 5, "#C9C1C4");
    for (const j of [8, 11]){ R(x + 1, y + j, 14, 3, m.m); R(x + 1, y + j, 14, 1, m.l); R(x + 1, y + j + 2, 14, 1, m.d); R(x + 4 + j % 3, y + j + 1, 4, 1, m.d); } for (const a of [0, 13]){ R(x + a, y + 7, 3, 8, m.m); R(x + a, y + 7, 1, 8, m.ll); R(x + a + 2, y + 7, 1, 8, m.dd); P(x + a + 1, y + 9, m.o); P(x + a + 1, y + 12, m.o); } mapa43(x + 6, y + 9, [".Gg.", "GgGg", ".gg."], { G: "#A9C98A", g: "#6F9C5C" }); pes46(x, y, 16);
  },
  game(x, y, f){ // rack baixinho com o videogame, o controle e os jogos
    const m = CZ46.mad, k = CZ46.ferro, e = CZ46.esc; tampo46(x, y + 4, 16, 4, m); R(x + 1, y + 8, 14, 7, m.m); R(x + 1, y + 8, 1, 7, m.l); R(x + 14, y + 8, 1, 7, m.d); R(x + 2, y + 9, 12, 5, e.dd); R(x + 2, y + 9, 12, 1, e.o);
    ["#B9554E", "#5A86A6", "#CC9B45", "#6F9C5C", "#8C7296"].forEach((c, i) => { const t = tons43(c); R(x + 3 + i, y + 10 + (i === 3 ? 1 : 0), 1, 4 - (i === 3 ? 1 : 0), i % 2 ? t.m : t.l); }); mapa43(x + 9, y + 11, ["wwww", "wrwb", "w..w"], { w: "#D9D2D6", r: "#B9554E", b: "#5A86A6" });
    R(x + 2, y + 1, 9, 5, k.m); R(x + 2, y + 1, 9, 2, k.l); R(x + 2, y + 1, 9, 1, k.ll); R(x + 2, y + 5, 9, 1, k.dd); R(x + 4, y + 4, 4, 1, k.o); P(x + 9, y + 4, f ? "#8DF0B0" : "#7A7488"); R(x + 4, y - 1, 5, 2, "#8C7296"); R(x + 4, y - 1, 5, 1, "#B49CC0"); mapa43(x + 11, y + 4, ["wwww", "wrbw"], { w: "#EDE6E8", r: "#B9554E", b: "#5A86A6" }); pes46(x, y, 16);
  },
  som(x, y, f){ // toca-discos em cima do móvel, com a caixa de som
    const m = CZ46.mad, e = CZ46.esc, k = CZ46.ferro, g = f === 1 ? 1 : 0; tampo46(x, y - 7, 16, 8, m); R(x, y, 16, 1, m.dd); elipse43(x + 7, y - 4, 6, 3, "#1F1A26"); elipse43(x + 7, y - 4, 4, 1, "#3A3346"); elipse43(x + 7, y - 4, 2, 1, f === 2 ? "#CC9B45" : "#B9554E"); P(x + 7, y - 4, "#F6EFE2"); P(x + (f === 2 ? 3 : 10), y - 5, "#6E667C"); P(x + (f === 2 ? 4 : 9), y - 6, "#6E667C"); R(x + 14, y - 6, 1, 3, "#D9D2D6"); P(x + 13, y - 3, "#D9D2D6"); P(x + 12, y - 2, "#A9A6B4");
    R(x + 1, y + 1, 14, 14, m.m); R(x + 1, y + 1, 1, 14, m.l); R(x + 14, y + 1, 1, 14, m.d); R(x + 1, y + 14, 14, 1, m.dd); R(x + 3, y + 2, 10, 9, e.dd); for (let j = 0; j < 9; j++) for (let i = 0; i < 10; i++) if ((i + j) % 2) P(x + 3 + i, y + 2 + j, e.d); elipse43(x + 8, y + 6, 3 + g, 3 + g, k.dd); elipse43(x + 8, y + 6, 2 + g, 2 + g, k.m); elipse43(x + 8, y + 6, 1, 1, f ? "#CC9B45" : k.ll); P(x + 7, y + 5, "#F6EFE2");
    for (const [a, c] of [[3, "#CC9B45"], [6, "#B9554E"]]){ R(x + a, y + 12, 2, 2, c); P(x + a, y + 12, "#F6EFE2"); } P(x + 11, y + 12, f ? "#8DF0B0" : e.dd); P(x + 12, y + 12, f ? "#8DF0B0" : e.dd); pes46(x, y, 16);
  },
  berco(x, y){
    const b = tons43("#E9DECC"), a = tons43("#8FB0C4"), e = CZ46.ouro; R(x + 2, y - 7, 12, 9, b.d); R(x + 3, y - 8, 10, 1, b.ll); R(x + 2, y - 7, 12, 2, b.l); for (let i = 3; i < 14; i += 2) R(x + i, y - 5, 1, 6, b.dd); R(x + 5, y - 6, 6, 5, b.l); R(x + 5, y - 6, 6, 1, b.ll); mapa43(x + 6, y - 5, ["r.r.", "rrr.", ".r.."], { r: "#D98A96" });
    R(x + 2, y + 1, 12, 8, "#F6F1E8"); R(x + 2, y + 1, 12, 1, "#CFC4BE"); R(x + 4, y + 2, 8, 3, "#FFFDF8"); R(x + 4, y + 4, 8, 1, "#DDD2CC"); R(x + 2, y + 5, 12, 5, a.m); R(x + 2, y + 5, 12, 1, a.ll); R(x + 2, y + 6, 12, 1, a.l); for (const [p, q] of [[4, 7], [8, 7], [12, 7], [6, 8], [10, 8]]) P(x + p, y + q, "#F6EFE2");
    R(x + 1, y + 8, 14, 2, b.m); R(x + 1, y + 8, 14, 1, b.ll); R(x + 2, y + 10, 12, 4, a.d); for (let i = 2; i < 14; i += 2){ R(x + i, y + 10, 1, 4, b.l); } R(x + 1, y + 13, 14, 2, b.m); R(x + 1, y + 13, 14, 1, b.l); R(x + 1, y + 14, 14, 1, b.dd);
    for (const p of [x, x + 14]){ R(p, y - 7, 2, 22, b.m); R(p, y - 7, 1, 22, b.ll); R(p + 1, y + 1, 1, 14, b.d); R(p, y - 8, 2, 2, e.m); P(p, y - 8, e.ll); }
    R(x + 14, y - 15, 1, 7, b.l); R(x + 4, y - 16, 10, 1, b.l); P(x + 13, y - 15, b.l); R(x + 5, y - 15, 1, 2, b.dd); R(x + 10, y - 15, 1, 1, b.dd); mapa43(x + 3, y - 13, ["..y..", "yyYyy", ".yyy.", ".y.y."], { y: "#E9B64C", Y: "#FCE6A8" }); mapa43(x + 9, y - 14, [".aa.", "aA..", "aA..", ".aa."], { a: "#8FB0C4", A: "#CFE2EA" });
  },
  colchao(x, y){ // no chão: colchão listrado, travesseiro fofo e coberta (a cor da coberta é a que o jogo troca)
    const c = tons43("#E3D8D0"), q = { ll: "#F7B9A4", l: "#EF8F7A", m: "#E07060", d: "#C8584B", dd: "#A9443A" }; R(x + 1, y - 1, 30, 48, c.m); R(x + 1, y - 1, 30, 1, c.ll); R(x + 1, y - 1, 1, 46, c.ll); R(x + 29, y, 2, 46, c.d); R(x + 1, y + 43, 30, 4, c.d); R(x + 1, y + 43, 30, 1, c.l); R(x + 1, y + 46, 30, 1, c.dd); for (let i = 3; i < 30; i += 4) R(x + i, y + 44, 1, 2, "#A9A0B8"); for (let j = 1; j < 16; j += 5) for (let i = 4; i < 29; i += 6){ P(x + i, y + j, c.d); P(x + i + 1, y + j + 1, c.l); }
    R(x + 5, y + 2, 22, 9, "#F8F3EA"); R(x + 4, y + 3, 24, 7, "#F8F3EA"); R(x + 6, y + 1, 20, 1, "#FFFDF8"); R(x + 5, y + 3, 9, 2, "#FFFFFF"); R(x + 5, y + 10, 22, 1, "#CFC2BE"); R(x + 25, y + 4, 2, 6, "#E2D8D0"); R(x + 10, y + 7, 12, 1, "#E6DDD4"); R(x + 12, y + 8, 7, 1, "#DDD2CA"); R(x + 4, y + 11, 24, 1, "rgba(58,34,78,.3)");
    R(x + 1, y + 16, 30, 26, q.m); R(x + 1, y + 15, 30, 4, "#F6EDE2"); R(x + 1, y + 15, 30, 1, "#FFFDF8"); R(x + 1, y + 18, 30, 1, "#D8CABF"); R(x + 1, y + 19, 30, 1, q.dd); R(x + 1, y + 20, 2, 22, q.l); R(x + 28, y + 20, 3, 22, q.d); R(x + 1, y + 41, 30, 2, q.d); R(x + 1, y + 42, 30, 1, q.dd);
    for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++){ const a = x + 4 + i * 6, b = y + 21 + j * 7, u = (i + j) % 2; R(a, b, 5, 6, u ? q.l : q.m); R(a, b, 5, 1, u ? q.ll : q.l); R(a + 4, b, 1, 6, q.d); R(a, b + 5, 5, 1, q.d); if (u){ P(a + 1, b + 2, q.ll); P(a + 3, b + 2, q.ll); R(a + 1, b + 3, 3, 1, q.ll); P(a + 2, b + 4, q.ll); } else P(a + 2, b + 3, q.l); }
  },
  ducha(x, y){
    const b = tons43("#DDE3E4"), m = CZ46.metal; R(x, y + 3, 16, 12, b.m); R(x, y + 3, 16, 1, b.ll); R(x, y + 3, 1, 12, b.ll); R(x + 15, y + 4, 1, 11, b.d); R(x, y + 14, 16, 1, b.dd); R(x + 2, y + 5, 12, 8, "#B9CCD2"); R(x + 2, y + 5, 12, 1, "#8FA6B0"); for (let j = 6; j < 13; j += 3) for (let i = 2; i < 14; i += 3) R(x + i + 1, y + j, 2, 2, "#CADBDF"); elipse43(x + 8, y + 9, 2, 1, "#7E8E9C"); R(x + 7, y + 9, 3, 1, "#4E5A6A");
    R(x + 12, y - 14, 2, 19, m.m); R(x + 12, y - 14, 1, 19, m.ll); R(x + 6, y - 15, 7, 2, m.m); R(x + 6, y - 15, 7, 1, m.ll); R(x + 5, y - 14, 2, 2, m.d); elipse43(x + 5, y - 11, 4, 1, m.m); R(x + 2, y - 12, 6, 1, m.ll); R(x + 1, y - 10, 9, 1, m.dd); for (const a of [2, 4, 6, 8]) P(x + a, y - 9, "#BFE0E4"); P(x + 3, y - 7, "#BFE0E4"); P(x + 7, y - 6, "#BFE0E4");
    disco(x + 13, y - 3, 1, "#B9554E"); P(x + 12, y - 4, "#F2A89A"); disco(x + 13, y + 1, 1, "#5A86A6"); P(x + 12, y, "#A9CDD8"); R(x + 9, y - 7, 3, 1, m.d); R(x + 9, y - 9, 2, 2, "#D98A96"); P(x + 9, y - 9, "#F6C3CC");
  },
  gaiola(x, y){
    const g = CZ46.ouro, m = CZ46.mad; R(x + 7, y + 3, 2, 9, g.m); R(x + 7, y + 3, 1, 9, g.ll); torno46(x + 8, [[y + 12, 3], [y + 13, 5], [y + 14, 6]], g); for (let j = -16; j < 1; j++){ const w = j < -9 ? Math.round(7 * Math.sqrt(1 - Math.pow((-9 - j) / 8, 2))) : 7; for (let i = -w; i < w; i++) if (i === -w || i === w - 1 || j === -16) P(x + 8 + i, y + j, i < 0 ? g.l : g.d); else P(x + 8 + i, y + j, "rgba(255,246,222,.22)"); }
    R(x + 1, y - 1, 14, 3, g.m); R(x + 1, y - 1, 14, 1, g.ll); R(x + 1, y + 1, 14, 1, g.dd); R(x + 2, y - 5, 12, 1, m.d); R(x + 2, y - 5, 12, 1, m.m); mapa43(x + 6, y - 18, [".gg.", "g..g"], { g: g.m }); gradeGaiola46(x, y);
  },
  concha15(x, y){ // leque de gomos saindo da base
    const r = tons43("#DE9AA0"), hx = x + 8, hy = y + 13; for (let j = -2; j < 13; j++) for (let i = 0; i < 16; i++){
      const dx = i + .5 - 8, dy = 13.5 - j, a = Math.atan2(dx, dy + 2), g = (a / 1.9 + .5) * 7, u = g % 1, f = Math.hypot(dx * 1.15, dy) / 14.6, borda = .93 + Math.sin(u * Math.PI) * .07; if (f > borda || dy < 1.5 || Math.abs(a) > .92) continue;
      const t = tons43(mix("#D98A96", "#F4E2D2", clamp(f * 1.25 - .2, 0, 1))); P(x + i, y + j, u < .16 ? t.dd : u < .5 ? t.ll : u < .8 ? t.l : dx > 3 ? t.d : t.m); }
    R(hx - 5, hy - 1, 10, 2, r.m); R(hx - 5, hy - 1, 7, 1, r.ll); R(hx - 4, hy + 1, 8, 1, r.dd); mapa43(x + 6, y + 10, [".ww.", "wWWw", ".ww."], { w: "#E9E0DC", W: "#FFFFFF" });
  },
  barco15(x, y){ // barquinho na garrafa deitada, em cima do suporte
    const m = CZ46.esc; R(x + 2, y + 9, 2, 4, m.m); R(x + 10, y + 9, 2, 4, m.m); R(x, y + 12, 16, 3, m.m); R(x, y + 12, 16, 1, m.ll); R(x, y + 14, 16, 1, m.dd); R(x + 5, y + 13, 5, 1, "#CC9B45");
    for (let j = 0; j < 14; j++){ const w = [3, 5, 6, 6, 7, 7, 7, 7, 7, 7, 6, 6, 5, 3][j]; for (let i = 0; i < 13; i++){ if (Math.abs(i + .5 - 6.5) > w) continue; P(x + i, y - 4 + j, j > 9 ? (j === 10 ? (i % 4 < 2 ? "#EAF6F4" : "#7DBCC6") : j === 11 ? "#5A9AAA" : "#43788C") : j < 2 ? "#E6F1F0" : i < 2 ? "#D9EAEA" : "#BFDADC"); } } R(x + 13, y + 1, 2, 5, "#BFDADC"); R(x + 13, y + 1, 2, 1, "#EAF6F4"); R(x + 13, y + 5, 2, 1, "#8FB2B8"); R(x + 15, y + 1, 1, 5, "#B07C4E"); P(x + 15, y + 1, "#DDB07C");
    mapa43(x + 2, y - 2, ["....r.....", "....mrr...", "...wmW....", "..wwmWW...", "..wwmWWW..", ".wwwmWWWW.", "....m.....", "hhhhhhhhhh", ".dhhhhhhd."], { r: "#C75B54", m: "#5E4030", w: "#F6EFE2", W: "#E0D2BE", h: "#A8693F", d: "#7A4830" }); R(x + 2, y - 3, 4, 1, "#FFFFFF"); P(x + 1, y - 1, "#FFFFFF"); P(x + 1, y, "#FFFFFF"); P(x + 11, y + 4, "#FFFFFF");
  },
  lampiao15(x, y){
    const k = CZ46.ferro, g = CZ46.ouro; mapa43(x + 4, y - 7, ["..kkkk..", ".k....k.", ".k....k.", "..k..k.."], { k: k.l }); torno46(x + 8, [[y - 4, 2], [y - 3, 4], [y - 2, 5]], k); for (let j = -1; j < 9; j++) for (let i = 0; i < 8; i++){ const d = Math.hypot((i - 3.5) / 3.4, (j - 5) / 5.4); P(x + 4 + i, y + j, d < .45 ? "#FFF6CE" : d < .8 ? "#FBDD8C" : "#E9B65E"); } R(x + 4, y - 1, 1, 10, k.l); R(x + 11, y - 1, 1, 10, k.d); R(x + 5, y, 1, 7, "#FFFBEA");
    mapa43(x + 6, y + 1, [".r..", ".Yr.", "rYYr", "rWYr", "rWWr", ".rr."], { r: "#E07B3A", Y: "#FBC34C", W: "#FFFFFF" }); torno46(x + 8, [[y + 9, 5], [y + 10, 5], [y + 11, 4], [y + 12, 6], [y + 13, 6], [y + 14, 6]], k); R(x + 3, y + 10, 10, 1, g.m); P(x + 4, y + 10, g.ll); P(x + 13, y + 10, g.m); P(x + 14, y + 10, g.m);
  },
  pinhas15(x, y){
    const c = tons43("#B98D5C"), p = tons43("#8A5C3C"), pal = { o: p.o, d: p.dd, m: p.m, l: p.l, L: p.ll }, pinha = ["...oo...", "..oLlo..", ".oLmldo.", ".olLmLo.", "oLmlLmdo", "olLmmLdo", "oLmlLmdo", "olLmmLdo", ".oLmldo.", ".olLmdo.", "..olmo..", "...oo..."];
    for (const [a, b, s] of [[1, -1, -1], [14, -2, 1], [6, -6, -1]]) for (let k = 0; k < 6; k++){ const px = x + a + (k >> 1) * -s, py = y + b + k; P(px, py, "#4F7A48"); P(px - 1, py - 1, "#7FA65C"); P(px + 1, py - 1, "#3E6640"); }
    mapa43(x + 4, y - 6, pinha, pal); mapa43(x, y - 2, pinha, pal); mapa43(x + 8, y - 1, pinha, pal);
    for (let j = 7; j < 15; j++){ const w = j < 9 ? 8 : j < 13 ? 7 : 6; for (let i = -w; i < w; i++){ const u = (Math.floor((i + 20) / 3) + (j >> 1)) % 2; P(x + 8 + i, y + j, j === 7 ? c.ll : j === 8 ? c.dd : u ? (i < -2 ? c.ll : i > 4 ? c.m : c.l) : i > 3 ? c.dd : c.d); } } mapa43(x + 5, y + 9, ["rr..rr", "rRrrRr", ".r..r."], { r: "#B9554E", R: "#E89A8A" });
  },
  globo15(x, y){
    const m = CZ46.esc; for (let j = -7; j < 7; j++) for (let i = -7; i < 7; i++){ const a = i + .5, b = j + .5, d = Math.hypot(a, b); if (d > 7) continue; P(x + 8 + i, y + 3 + j, b > 3.4 ? (b > 5 ? "#D3DCEA" : "#F6F8F8") : d > 6.1 ? (a + b < 0 ? "#EAF6F6" : "#9FB9CC") : b < -2 ? "#8FB6D0" : "#A9CBDA"); }
    mapa43(x + 3, y, ["...ww.....", "..rrrr..g.", ".rrrrrrgGg", "..cccc..g.", "..cYdc.ggg", "..ccdc..t."], { w: "#FFFFFF", r: "#B9554E", c: "#EADFCB", Y: "#F6C95C", d: "#7A5238", g: "#4F7A48", G: "#7FA65C", t: "#5E4030" }); for (const [a, b] of [[4, -1], [10, -2], [7, -3], [12, 1], [2, 2], [13, 4]]) P(x + a, y + b, "#FFFFFF"); R(x + 4, y - 2, 2, 1, "#FFFFFF"); P(x + 3, y - 1, "#FFFFFF");
    torno46(x + 8, [[y + 9, 5], [y + 10, 6], [y + 11, 6], [y + 12, 7], [y + 13, 7], [y + 14, 7]], m); R(x + 5, y + 11, 6, 2, "#CC9B45"); R(x + 5, y + 11, 6, 1, "#F0D08A");
  },
  torre15(x, y){
    const g = tons43("#B08A5A"), m = CZ46.esc; mapa43(x + 2, y - 14, ["......r.....", "......m.....", ".....lm.....", ".....lmd....", ".....lmd....", ".....l.d....", ".....lmd....", ".....l.d....", "....llmdd...", "...LLLLLLL..", "....l.m.d...", "....lm.md...", "....l.m.d...", "...lmm.md...", "...l.m.mdd..", "...lm.m.md..", "..LLLLLLLLL.", "..lm.....md.", "..l.mlmmm.d.", ".lm.l...m.md", ".l.ml...md.d", ".lml.....mmd", "lm.l.....m.md", "l.ml.....md.d", "lmml.....mmdd"], { r: "#C75B54", L: g.ll, l: g.l, m: g.m, d: g.d }); R(x, y + 11, 16, 4, m.m); R(x, y + 11, 16, 1, m.ll); R(x, y + 14, 16, 1, m.dd); R(x + 5, y + 12, 6, 2, "#CC9B45"); R(x + 5, y + 12, 6, 1, "#F0D08A");
  }
});
// barras da frente da gaiola (também desenhadas por cima do passarinho, que assim fica dentro)
function gradeGaiola46(x, y){ const g = CZ46.ouro; for (const [i, h] of [[4, 14], [8, 16], [11, 14]]) R(x + i, y - h, 1, h - 1, i === 8 ? g.l : g.m); R(x + 1, y - 9, 14, 1, g.m); R(x + 2, y - 9, 6, 1, g.ll); }
{ const p0 = passaroCozy; passaroCozy = function(x, y, tm, triste){ const r = p0(x, y, tm, triste); if (r) gradeGaiola46(x, y); return r; }; }

// ---- água: piscininha, jacuzzi e fonte ----
function agua46(cx, cy, rx, ry, f, c){ // espelho d'água redondo com reflexos que andam
  for (let j = -ry; j < ry; j++){ const w = Math.round(rx * Math.sqrt(1 - Math.pow((j + .5) / ry, 2))); for (let i = -w; i < w; i++){ const e = (j + ry) / (ry * 2); P(cx + i, cy + j, j < -ry + 2 || (j < -ry * .3 && Math.abs(i) > w - 2) ? c.d : e < .35 && (i + j) % 2 ? mix(c.m, c.d, .35) : c.m); } }
  for (let k = 0; k < 7; k++){ const q = hash(k, 3, 610), j = -ry + 3 + q % Math.max(1, ry * 2 - 5), w = Math.round(rx * Math.sqrt(Math.max(0, 1 - Math.pow((j + .5) / ry, 2)))) - 4; if (w < 3) continue; const l = 2 + (q >>> 6) % 3, i = -w + ((q >>> 9) + f * (k % 2 ? 1 : 2)) % Math.max(1, w * 2 - l); R(cx + i, cy + j, l, 1, k % 3 ? c.ll : c.l); }
}
Object.assign(ARTE46, {
  piscina(x, y, f){
    const cs = [tons43("#6C9CBC"), tons43("#EFE5D4"), tons43("#D98A96"), tons43("#EFE5D4")], cx = x + 16, seg = a => cs[Math.floor(a * 12) % 4];
    for (let k = 5; k > 0; k--) for (let i = -16; i < 16; i++){ const e = Math.sqrt(1 - Math.pow((i + .5) / 16, 2)), yy = Math.round(y + 12 + 13.4 * e) + k - 1, a = (Math.atan2(e, (i + .5) / 16) / Math.PI + 1) / 2, t = seg(a); P(cx + i, yy, k === 3 ? t.o : k > 3 ? t.dd : t.d); }
    rosca46(cx, y + 12, 16, 14, 11.6, 9.6, a => seg(a)); agua46(cx, y + 13, 12, 10, f, tons43("#7FC4CE"));
    const dx = x + 19 + (f === 1 ? 1 : 0), dy = y + 14; mapa43(dx, dy - 3, ["....yy.", "....ykO", "y..yyy.", "yyyyyY.", ".yyyyY.", "..wwww."], { y: "#F0C24C", Y: "#CC9B45", k: "#3A2F44", O: "#E07B3A", w: "#CDEBEC" });
  },
  jacuzzi(x, y, f){
    const m = CZ46.mad, b = CZ46.pedra, cx = x + 16; for (let i = -16; i < 16; i++){ const e = Math.sqrt(1 - Math.pow((i + .5) / 16, 2)), y0 = Math.round(y + 11 + 12.6 * e), p = (i + 16) % 4, u = (i + .5) / 16; for (let k = 0; k < 8; k++) P(cx + i, y0 + k, k === 2 || k === 6 ? (u < 0 ? "#B9B2C0" : "#7E7888") : p === 3 ? m.dd : u < -.5 ? m.ll : u < 0 ? m.l : u < .6 ? m.m : m.d); }
    rosca46(cx, y + 11, 16, 13.4, 12.6, 10, () => b); agua46(cx, y + 12, 12, 10, f, tons43("#6FB6C4")); for (let k = 0; k < 11; k++){ const q = hash(k, f, 611), a = (q % 100) / 100 * 6.28, r = .35 + ((q >>> 8) % 50) / 100, px = Math.round(cx + Math.cos(a) * 10 * r), py = Math.round(y + 12 + Math.sin(a) * 8 * r); if (k % 3){ R(px, py, 2, 2, "#DDF3F2"); P(px, py, "#FFFFFF"); } else P(px, py, "#FFFFFF"); }
    R(cx - 7, y + 27, 14, 4, m.m); R(cx - 7, y + 27, 14, 2, m.l); R(cx - 7, y + 27, 14, 1, m.ll); R(cx - 7, y + 30, 14, 1, m.dd); mapa43(x + 25, y - 1, [".tt.", "tTTt", "ttt."], { t: "#D98A96", T: "#F6C3CC" });
  },
  fonte(x, y, f){
    const p = CZ46.pedra, cx = x + 16, q = tons43("#7FC4CE"); for (let i = -16; i < 16; i++){ const e = Math.sqrt(1 - Math.pow((i + .5) / 16, 2)), y0 = Math.round(y + 14 + 8.4 * e), u = (i + .5) / 16; for (let k = 0; k < 9; k++) P(cx + i, y0 + k, k === 8 ? p.dd : (k === 4 && i % 7) || (k < 4 ? (i + 16) % 7 === 0 : k > 4 && (i + 20) % 7 === 0) ? p.d : u < -.45 ? p.ll : u < .1 ? p.l : u < .6 ? p.m : p.d); }
    rosca46(cx, y + 14, 16, 9.4, 12.6, 6.4, () => p); agua46(cx, y + 15, 12, 6, f, q); P(x + 9, y + 17, "#E9C46A"); P(x + 22, y + 13, "#E9C46A"); P(x + 13, y + 19, "#E9C46A");
    torno46(cx, [[y - 4, 2], [y - 3, 2], [y - 2, 3], [y - 1, 2], [y, 2], [y + 1, 2], [y + 2, 2], [y + 3, 2], [y + 4, 2], [y + 5, 2], [y + 6, 2], [y + 7, 2], [y + 8, 3], [y + 9, 3], [y + 10, 4], [y + 11, 5], [y + 12, 5], [y + 13, 5]], p); R(cx - 6, y + 14, 12, 1, q.ll);
    for (const s of [-1, 1]) for (let j = 0; j < 17; j++){ const w = Math.round(7 + Math.sqrt(j) * 1.1), px = cx + (s < 0 ? -w - 1 : w); if ((j + f * 2) % 5 !== 0) P(px, y - 4 + j, (j + f) % 3 ? "#EAF6F4" : q.l); if (j < 13 && (j + f) % 4 < 2) P(px - s, y - 4 + j, q.l); } for (const s of [-1, 1]) R(cx + s * 11 - 2, y + 13, 4, 1, "#FFFFFF");
    torno46(cx, [[y - 6, 8], [y - 5, 7], [y - 4, 4]], p); elipse43(cx, y - 7, 8, 2, p.d); elipse43(cx, y - 8, 8, 2, p.ll); elipse43(cx, y - 8, 6, 1, q.m); R(cx - 4, y - 8, 3, 1, q.ll); torno46(cx, [[y - 12, 1], [y - 11, 2], [y - 10, 2], [y - 9, 1]], p); for (let k = 0; k < 3; k++){ const h = (k + f) % 3; P(cx - 2 - h, y - 13 + h * 2, "#EAF6F4"); P(cx + 1 + h, y - 13 + h * 2, "#EAF6F4"); } P(cx - 1, y - 14, "#FFFFFF"); P(cx, y - 13, "#FFFFFF");
  }
});

// =====================================================================
// HORTA: as quatro plantas em cada fase (0 semente, 1 broto, 2 crescida, 3 pronta), com plaquinha até dar pra reconhecer
// =====================================================================
const PLANTA46 = {
  0: ["...........nnnnn", "...........nvVvn", "...........nvvvn", ".4....4....nnnnn", "433..433.....n..", ".2.4..2..4...n..", ".2433.2.433..n..", "tuttuutttuuttnt."],
  1: ["...........nnnnn", ".....44....nvVvn", ".44.4334...nvvvn", "4334.32....nnnnn", ".332.2..44...n..", "..2..2.4334..n..", "..2..2..32...n..", "..2..2..2....n..", "tut.tuttuut.tnt."],
  flor2: [".......rr.......", "......rqqr......", "..rr..pqqp..rr..", ".rqqr..22..rqqr.", ".pqqp..2...pqqp.", "..22...2....22..", "..2.44.2.44.2...", ".42433423343234.", ".34333323333233.", ".23333223322332.", "..223322332232..", "...22.222.222...", "....2..2...2....", "....2..2...2...."],
  flor3: [".....rr.rr......", "....rqqrqqr.....", "....qqyyyqq.....", ".rr.rqyyyqr.....", "rqqrqqyyyqq.rr..", "qqyyqqqrqqprqqr.", "rqyyqpp2ppqqyyqq", "qqqqqp.2..rqyyqr", ".pp.p..2..qqqqqq", "..2....2...ppqp.", "..2.44.2.44.2...", ".42433423343234.", ".34333323333233.", ".23333223322332.", "..223322332232..", "...22.222.222...", "....2..2...2....", "....2..2...2...."],
  tomate2: [".......W........", ".......w........", ".....4.w.44.....", "....433w4334....", "...43322w2333...", "...3332w2.333...", "..43gG3w.33333..", "..33gg2w23gG32..", "...22.2w233gg2..", ".44.22.w2..22...", "4333222w233.44..", ".33y322w23y4334.", ".3yYy2.w2yYy333.", ".23y332w.3y3332.", "..22gG2w2333222.", "....gg2w233gG...", ".....22w2222gg..", "......2w2.......", "......2w2......."],
  tomate3: [".......W........", ".......w........", ".....4.w.44.....", "....433w4334....", "...43222w2233...", "...bbb2w2.bbb...", "..bcCbbw2bcCbb..", "..bCbba2.bCbba..", "..abba.w2abba...", ".44aa.2w2.aa44..", "4333222w233.334.", ".3bbb22w22bbb33.", ".bcCbb.w.bcCbb3.", ".bCbba2w2bCbba..", ".abba32w23abba..", "..aa322w2322aa..", ".....22w222.....", "......2w2.......", "......2w2......."],
  morango2: [".....44..44.....", "..443334.3334...", ".43332334333344.", "433x332333x3333.", ".3xyx2332xyx233.", "4332x3333.x23334", "33323333323x3233", "2333223233xyx332", ".232333233.x232.", "..22.2222.2222..", "...2...2...2...."],
  morango3: [".....44..44.....", "..443334.3334...", ".43332334333344.", "433x332333x3333.", ".3xyx2332xyx233.", "4343x3434.x34343", "3bbb3bbb33bbb343", "2bCsbbCsb3bCsbb3", ".bsbbbsba2bsbb2.", ".abba.ab..abbba.", "..aa...a...aba..", "............a..."],
  girassol2: ["......44........", ".....4yy4.......", "....4yYYy4......", "...43yzzy34.....", "....333333......", ".....2332.......", "......22........", "......22........", ".44...22...44...", "4334..22..4334..", ".3333.22.3333...", "..2233223322....", "....222222......", "......22........", "..44..22..44....", ".4333.22.3334...", ".23333223333....", "...222222.......", "......22........", "......22........"],
  girassol3: ["....y.yy.y......", "...yYyYYyYy.....", "..yYYzzzzYYy....", "..YyzKKKKzyY....", ".yYzKkkkkKzYy...", ".yYzKkKkkKzYy...", ".yYzKkkKkKzYy...", "..YyzKKKKzyY....", "..yYYzzzzYYy....", "...yYyYYyYy.y...", "....y.22.y.yYy..", "......22..yzKzy.", ".44...22..YKkKY.", "4334..22..yzKzy.", ".3333.22...yYy..", "..223332..42y...", "....2222.4322...", "......22433.2...", "..44..2233322...", ".4333.22.2222...", ".23333222.2.....", "...222222.2.....", "......22..2.....", "......22..2....."]
};
const COR_PLANTA46 = { flor: ["#EE9AB2", "#F9C9D6"], tomate: ["#E04A3A", "#F4806E"], morango: ["#D2384A", "#F58A90"], girassol: ["#F2B83A", "#FCE08A"] };
plantaSprite = function(tipo, est, murcha){
  const l = PLANTA46[tipo + est] || PLANTA46[est] || PLANTA46[1], v = COR_PLANTA46[tipo] || COR_PLANTA46.flor, seca = c => murcha ? mix(c, "#A8946A", .55) : c, f = murcha ? ["#7A6230", "#8F7A35", "#B7A24E", "#D2C070"] : ["#2F6B4A", "#3F8A56", "#5DAA5E", "#9BD27C"];
  return sprite(["pl46", tipo, est, murcha ? 1 : 0].join(":"), 16, l.length, (ox, oy) => mapa43(ox, oy, l, { 2: f[1], 3: f[2], 4: f[3], r: seca("#FBD3DE"), q: seca("#EE9AB2"), p: seca("#C96A8C"), y: seca("#F2C23E"), Y: seca("#FCE08A"), z: seca("#D9922E"), k: "#5A3422", K: "#8A5430", a: seca("#A82E34"), b: seca("#E04A3A"), c: seca("#F4806E"), C: seca("#FFC2AE"), s: seca("#FCE9A0"), g: seca("#8FBF4E"), G: seca("#CDE88A"), x: seca("#FFFFFF"), w: "#A9744C", W: "#D9A874", n: "#A9744C", v: v[0], V: v[1], t: "#6E4A33", u: "#8E6345" }));
};
