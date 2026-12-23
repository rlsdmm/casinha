"use strict";
// Casinha · v59: passeio de carro e férias redesenhados, no acabamento da rua nova (43-rua) e com peças do pacote
//  - CENAS[...]: fundo novo, guardado em canvas por cenaBg e transparente no céu; anim(tm) é o que se mexe atrás das
//    pessoas, frente(tm) o que passa na frente delas e brilho(tm, k) o que acende depois da luz da noite.
//  - ceu45: céu, sol e nuvens pela hora da cena (hora45: fixa no passeio de carro, a de verdade nas férias).
//  - luz45: a mesma conta de fim de tarde e noite da rua.
//  - bonecosViagem e drawFerias: as mesmas atividades e posições, com os objetos no acabamento novo.
const HORA45 = { estrada: 15, praia: 15, cachoeira: 14, cidade: 21.5, girassois: 15, parque: 18.7 };
const HZ45 = { estrada: 128, praia: 92, cachoeira: 70, cidade: 150, girassois: 108, parque: 160, montanha: 120 }; // altura do horizonte
const hora45 = d => viagemOn() && HORA45[d] != null ? HORA45[d] : hourNow();

// ---- ajudas ----
// folhinha com contorno na cor escura do próprio desenho (igual às peças do pacote)
function peca45(k, w, h, fn, semContorno){
  k = "p45" + k; const c0 = cache43.get(k); if (c0) return c0;
  const c = document.createElement("canvas"); c.width = w + 2; c.height = h + 2; const g = c.getContext("2d"); withCtx(g, 1, () => { ctx.save(); ctx.translate(1, 1); fn(); ctx.restore(); });
  if (!semContorno){
    const d = g.getImageData(0, 0, w + 2, h + 2), a = d.data, L = w + 2, A = h + 2, m = [], op = (i, j) => i >= 0 && j >= 0 && i < L && j < A && a[(j * L + i) * 4 + 3] > 120;
    for (let j = 0; j < A; j++) for (let i = 0; i < L; i++){ if (op(i, j)) continue; const v = op(i, j - 1) ? [i, j - 1] : op(i - 1, j) ? [i - 1, j] : op(i + 1, j) ? [i + 1, j] : op(i, j + 1) ? [i, j + 1] : null; if (v) m.push([(j * L + i) * 4, (v[1] * L + v[0]) * 4]); }
    const cor = m.map(([, q]) => [a[q], a[q + 1], a[q + 2]]);
    m.forEach(([p], i) => { a[p] = Math.round(cor[i][0] * .26 + 42 * .74); a[p + 1] = Math.round(cor[i][1] * .26 + 31 * .74); a[p + 2] = Math.round(cor[i][2] * .26 + 51 * .74); a[p + 3] = 255; });
    g.putImageData(d, 0, 0);
  }
  cache43.set(k, c); return c;
}
const poe45 = (c, x, y) => ctx.drawImage(c, x - 1, y - 1);
function verdes45(e){ const a = GRAMAS[e].arb; return { cont: mix(a[2], "#231B36", .62), ramp: [mix(a[2], "#2B2A4E", .38), mix(a[2], "#2B2A4E", .08), mix(a[0], a[2], .25), mix(a[0], a[1], .45), mix(a[1], "#E9E58C", .22), mix(a[3], "#F4EDA0", .3)] }; }
const ROCHA45 = ["#4A3F52", "#665A68", "#81747C", "#9A8C8E", "#B5A6A0", "#D0C2B2"];
function pedra45(x, by, w, h, s, ramp){ const b = [[w * .5, h * .62, h * .6, 0], [w * .24, h * .72, h * .42, 1], [w * .78, h * .74, h * .4, 0]]; R(x + 1, by, w, 1, SOMB43); ctx.drawImage(massa43("ped" + w + "x" + h + ":" + s + (ramp ? ramp[2] : ""), w, h, b, ramp || ROCHA45, { s, cont: "#3A2F44", base: h - 1, grad: .7 }), x - 1, by - h - 1); }
function tufo45(x, by, v, a){ const r = v.ramp; for (const [dx, h, c] of [[-2, a - 2, 1], [-1, a, 3], [0, a - 1, 2], [1, a + 1, 4], [2, a - 1, 2], [3, a - 3, 1]]) if (h > 0) R(x + dx, by - h, 1, h, r[c]); }
function flor45(x, y, c){ P(x, y - 1, c); P(x - 1, y, c); P(x + 1, y, mix(c, "#5A4268", .2)); P(x, y + 1, mix(c, "#5A4268", .25)); P(x, y, "#FFE7A0"); }
// paredão de pedra em facetas (células irregulares, luz de cima e da esquerda)
function rocha45(k, w, h, px, py, dentro){
  k = "roc" + k; const c0 = cache43.get(k); if (c0) return c0; const c = document.createElement("canvas"); c.width = w; c.height = h;
  const perto = (i, j, px, py, s) => { const a0 = Math.floor(i / px), b0 = Math.floor(j / py); let d1 = 1e9, d2 = 1e9, m = null; for (let b = b0 - 1; b <= b0 + 1; b++) for (let a = a0 - 1; a <= a0 + 1; a++){ const q = hash(a + 31, b + 17, s), x = (a + .5 + ((q % 100) / 100 - .5) * .85) * px, y = (b + .5 + (((q >>> 8) % 100) / 100 - .5) * .85) * py, d = Math.hypot((i - x) / px, (j - y) / py); if (d < d1){ d2 = d1; d1 = d; m = [x, y, q]; } else if (d < d2) d2 = d; } return [d2 - d1, m]; };
  withCtx(c.getContext("2d"), 1, () => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++){
    if (!dentro(i, j)) continue; const u = i + Math.sin(j / 5) * 1.6, [f1, m1] = perto(u, j, px, py, 481), [f2, m2] = perto(u + j * .35, j, px * .38, py * .42, 482);
    const L = -.45 * (u - m1[0]) / px - 1.05 * (j - m1[1]) / py; let t = 2.5 + (m1[2] >>> 16) % 3 * .45 + L * 2.1 + ((m2[2] >>> 12) % 5 - 2) * .34 - j / h * .8; if (f2 < .07) t -= .55;
    P(i, j, f1 < .045 ? ROCHA45[0] : f1 < .1 && L < 0 ? ROCHA45[1] : ROCHA45[clamp(Math.floor(t), 1, 5)]);
  } }); cache43.set(k, c); return c;
}
// serra: picos com um lado na luz e outro na sombra. picos = [x, topo, meia largura na base], do fundo pra frente
function serra45(picos, base, luz, somb, neve, s){
  for (const [px, ty, mw] of picos) for (let y = ty; y < base; y++){
    const f = (y - ty) / (base - ty), w = f * mw, q = hash(px, y >> 2, 482), a = Math.round(px - w - (q % 3)), b = Math.round(px + w + ((q >>> 4) % 3)), c = Math.round(px + Math.sin((y - ty) / 7 + px) * w * .22 + w * .06);
    R(a, y, c - a, 1, luz); R(c, y, b - c, 1, somb); if (y % 5 === 0 && w > 6){ R(Math.round(px - w * .55 + (q >>> 6) % 6), y, 3 + (q >>> 9) % 4, 1, mix(luz, somb, .5)); R(Math.round(px + w * .5 + (q >>> 7) % 6), y, 3 + (q >>> 10) % 4, 1, mix(somb, "#43304F", .14)); }
    if (neve){ const lim = (base - ty) * neve, zz = (u, p) => Math.abs(((u % p) + p) % p - p / 2) / (p / 2) - .5, nx = x => y - ty < lim * (1 + zz(x + px * 3, 17) * .42 + zz(x + px, 7) * .2) + hash(x, px, s || 483) % 2; for (let x = a; x < b; x++) if (nx(x)) P(x, y, x < c ? "#FBF7F0" : "#C3CCE2"); }
  }
}
function pinheiro45(x, by, h, s, neve, v){ // pinheiro em camadas, luz da esquerda
  const w = Math.round(h * .62) | 1, r = v.ramp, c = peca45(["pin", h, s % 3, neve ? 1 : 0, r[2]].join(":"), w, h, () => {
    const m = w >> 1, n = h > 34 ? 6 : h > 22 ? 5 : 4, tr = Math.max(3, Math.round(h * .12)); R(m - 1, h - tr - 2, 3, tr + 2, MAD43.d); R(m - 1, h - tr - 2, 1, tr + 2, MAD43.m);
    for (let k = n - 1; k >= 0; k--){ const y0 = Math.round(k * (h - tr) / (n + .6)), hh = Math.round((h - tr) / n * 1.55), ww = (.3 + .7 * (k + 1) / n) * w / 2;
      for (let j = 0; j < hh; j++){ const f = j / (hh - 1), mw = Math.max(0, f * ww - ((j + s) % 3 === 0 ? 1 : 0)), a = Math.round(m - mw), b = Math.round(m + mw);
        for (let i = a; i <= b; i++){ const u = (i - m) / (ww + .1), q = hash(i, j + k * 31, s + 484) % 6; let t = u < -.35 ? 4 : u < .12 ? 3 : u < .5 ? 2 : 1; if (f > .82) t--; if (q === 0) t--; if (q === 1 && u < .2) t++; let cc = r[clamp(t, 0, 5)]; if (neve && f < .5 + (q % 3) * .12) cc = u < .1 ? "#FBF7F0" : "#C9D2E4"; P(i, y0 + j, cc); } } }
  });
  R(x - Math.round(w * .32), by, Math.round(w * .7), 1, SOMB43); ctx.drawImage(c, x - (w >> 1) - 1, by - h - 1);
}
// ---- céu, sol e nuvens da cena ----
let ceuC45 = null, ceuS45 = "";
function ceu45(d, h, tm){
  const oy = oyCena(), hz = HZ45[d], alt = oy + hz + 6, sig = [d, Math.round(h * 10), oy].join("|");
  if (sig !== ceuS45 || !ceuC45){
    ceuS45 = sig; ceuC45 = ceuC45 || document.createElement("canvas"); ceuC45.width = W * T; ceuC45.height = lo.height;
    withCtx(ceuC45.getContext("2d"), 1, () => {
      const cs = coresCeu43(h, null); degrade43(cs, 0, W * T, 0, alt); R(0, alt, W * T, lo.height - alt, cs[5]);
      const f = (h - 6) / 12.9; if (f > 0 && f < 1 && d !== "cachoeira"){ const x = Math.round(30 + f * 222), y = Math.round(oy + hz - 4 - Math.sin(f * Math.PI) * (hz - 30)), baixo = f > .84 || f < .14;
        ctx.globalAlpha = .55; ctx.drawImage(luzSpr(baixo ? "255,190,120" : "255,240,200", 40, 1), x - 34, y - 34, 68, 68); ctx.globalAlpha = 1; disco(x, y, 11, baixo ? "#FFC98A" : "#FFE9AE"); disco(x, y, 9, baixo ? "#FFDDA0" : "#FFF3CC"); disco(x - 1, y - 1, 6, baixo ? "#FFF0C4" : "#FFFBEA"); }
    });
  }
  ctx.drawImage(ceuC45, 0, 0); nuv43.length = 0; const quente = h > 16.6 && h < 19.6 || h > 5 && h < 7.4;
  for (let i = 0; i < 6; i++){ const w = 28 + (hash(i, 3, 485) % 4) * 9, per = W * T + 110, x = Math.round(((hash(i, 1, 485) + tm / (210 + i * 34)) % per + per) % per - 64), y = Math.round(4 + hash(i, 2, 485) % Math.max(16, hz * .42 + oy * .8)); nuvem43(x, y, w, quente ? 1 : 0); nuv43.push([x + w / 2, y + w * .26, w * .5, w * .24]); }
}
let topo45 = null; // silhueta do fundo atual: a lua e as estrelas ficam atrás dele
cenaBg = function(d){ // fundo guardado (refeito quando muda a estação, a altura da cena ou chega a arte do pacote); o céu vai por baixo
  const h = hora45(d), dentro = d.indexOf("quarto") === 0; if (dentro) vista45(d, h); else ceu45(d, h, Date.now());
  const k = [d, lo.height, estacao(), COZY.ok ? 1 : 0, PISOS_CZ.ok ? 1 : 0].join("|"); let c = cenaCache.get(k); if (c){ topo45 = c.topo; return c; }
  c = document.createElement("canvas"); c.width = W * T; c.height = lo.height; const g = c.getContext("2d"); g.imageSmoothingEnabled = false;
  withCtx(g, 1, () => { ctx.save(); ctx.translate(0, oyCena()); CENAS[d].bg(); ctx.restore(); });
  if (!dentro) c.topo = medirTopo43(c); topo45 = c.topo;
  if (cenaCache.size > 12) cenaCache.clear(); cenaCache.set(k, c); return c;
};
// ---- luz de fim de tarde e de noite. luzes = [x, y, raio, "r,g,b", força] na coordenada da cena. devolve quanto escureceu (0 a 1) ----
let luzC45 = null, luzS45 = "";
function luz45(h, luzes, quanto){
  const k = darkness(h) * 2 * (quanto == null ? 1 : quanto); if (k <= 0) return 0;
  const warm = h < 12 ? [255, 214, 214] : [255, 198, 156], night = [116, 110, 182], A = k < .5 ? [255, 255, 255] : warm, B = k < .5 ? warm : night, f = k < .5 ? k * 2 : (k - .5) * 2, base = "rgb(" + A.map((v, i) => Math.round(v + (B[i] - v) * f)).join(",") + ")", oy = oyCena(), acesas = k > .3 ? luzes : [];
  const sig = base + lo.height + acesas.join("|");
  if (sig !== luzS45 || !luzC45){ luzS45 = sig; luzC45 = luzC45 || document.createElement("canvas"); luzC45.width = W * T; luzC45.height = lo.height; const l = luzC45.getContext("2d"); l.fillStyle = base; l.fillRect(0, 0, W * T, lo.height); l.globalCompositeOperation = "lighter"; for (const [x, y, r, cc, pw] of acesas){ l.globalAlpha = clamp(pw * k, 0, 1); l.drawImage(luzSpr(cc, r, 0), x - r, y + oy - r, r * 2, r * 2); } l.globalAlpha = 1; l.globalCompositeOperation = "source-over"; }
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = "multiply"; ctx.drawImage(luzC45, 0, 0); ctx.globalCompositeOperation = "lighter";
  for (const [x, y, r, cc, pw] of acesas){ if (r < 24) continue; const q = r * .6; ctx.globalAlpha = clamp(.18 * k * pw, 0, 1); ctx.drawImage(luzSpr(cc, r, 1), x - q, y + oy - q, q * 2, q * 2); }
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over"; ctx.restore(); return k;
}

// =====================================================================
// O CARRINHO DO CASAL (na frente de casa) E A ESTRADA
// =====================================================================
const ROSA45 = "#EC90A6";
carroSpr = function(roda){ // 30x16, na frente da casa ou no quintal (as janelas ficam onde cabecinhas desenha quem está dentro)
  return { c: peca45("carro" + roda, 30, 16, () => {
    const t = tons43(ROSA45);
    R(8, 1, 13, 1, t.ll); R(7, 2, 15, 1, t.l); R(7, 3, 15, 5, t.m); P(6, 6, t.m); R(6, 7, 17, 1, t.m); R(22, 5, 1, 3, t.m); P(23, 7, t.m);
    R(9, 3, 5, 4, "#5F8AA0"); R(15, 3, 6, 4, "#5F8AA0"); R(9, 3, 5, 1, "#46697E"); R(15, 3, 6, 1, "#46697E"); P(11, 4, "#A9CDD2"); P(10, 5, "#A9CDD2"); P(18, 4, "#A9CDD2"); P(17, 5, "#A9CDD2"); P(16, 6, "#A9CDD2"); R(14, 3, 1, 5, t.d);
    R(2, 8, 26, 5, t.m); R(1, 9, 28, 3, t.m); R(3, 8, 24, 1, t.ll); R(1, 11, 28, 1, t.d); R(2, 12, 26, 1, t.dd); R(0, 11, 30, 1, "#D9D2D6"); R(0, 12, 30, 1, "#8C8494");
    R(14, 8, 1, 4, t.d); R(16, 9, 2, 1, t.dd); R(27, 9, 2, 2, "#FFF0B0"); P(28, 9, "#FFFFFF"); R(1, 9, 1, 2, "#C4504A"); mapa43(19, 8, ["a.a", "aaa", ".a."], { a: "#FFF6F2" });
    for (const x of [7, 22]){ R(x - 3, 11, 7, 1, t.dd); disco(x, 13, 3, "#2B2533"); R(x - 2, 16, 5, 1, "rgba(0,0,0,0)"); disco(x, 13, 1, "#CFC9D2"); P(x - (roda ? 1 : 0), 13 - (roda ? 0 : 1), "#8C8494"); P(x, 13, "#F4F0EE"); }
  }) };
};
// carrão da estrada: 66x40, com bagagem no teto e os dois de verdade na janela
function carrao45(x, y, roda, ids, tm){
  const t = tons43(ROSA45), jan = [[17, 13, 13, 10], [33, 13, 15, 10]];
  poe45(peca45("carraoF", 66, 40, () => { // vidro e bancos, atrás das pessoas
    R(16, 12, 34, 12, "#6E9AAC"); R(16, 12, 34, 3, "#557E93"); R(18, 19, 8, 5, "#5B4A62"); R(35, 19, 8, 5, "#5B4A62"); R(18, 19, 8, 1, "#7A6684"); R(35, 19, 8, 1, "#7A6684");
  }, 1), x, y);
  ids.slice(0, 2).forEach((id, i) => { const j = jogadores[id]; if (!j) return; const [jx, jy, jw, jh] = jan[1 - i]; ctx.save(); ctx.beginPath(); ctx.rect(x + jx, y + jy, jw + (i ? 0 : 1), jh); ctx.clip(); blitAvatar(avDe(id, j), x + jx + 6, y + jy + 16, "right", 0, Math.floor((tm + i * 900) / 1700) % 5 === 0 ? "blink" : "stand"); ctx.restore(); });
  poe45(peca45("carraoL", 66, 40, () => {
    // bagageiro: mala, bolsa e prancha
    R(16, 8, 30, 1, "#8C8494"); for (const a of [18, 30, 43]) R(a, 8, 1, 3, "#8C8494"); const m1 = tons43("#B0703F"), m2 = tons43("#4F8A86"); R(19, 1, 13, 7, m1.m); R(19, 1, 13, 1, m1.ll); R(19, 6, 13, 2, m1.d); R(22, 1, 1, 7, "#E9C46A"); R(28, 1, 1, 7, "#E9C46A"); R(24, 0, 3, 1, m1.dd);
    R(33, 3, 10, 5, m2.m); R(33, 3, 10, 1, m2.ll); R(33, 7, 10, 1, m2.d); R(37, 4, 2, 2, "#F2E6CE");
    // capota e colunas
    R(19, 10, 26, 1, t.ll); R(17, 11, 30, 1, t.l); R(16, 12, 32, 1, t.m); for (let j = 0; j < 11; j++){ const a = 15 - Math.floor(j / 4), b = 49 + Math.floor(j * .55); R(a, 12 + j, 2, 1, t.m); P(a, 12 + j, t.l); R(b - 1, 12 + j, 2, 1, t.d); } R(30, 12, 3, 12, t.m); R(30, 12, 1, 12, t.l); R(32, 12, 1, 12, t.d);
    for (const [a, w] of [[17, 13], [33, 16]]) for (let k = 0; k < 9; k++){ P(a + w - 3 - k, 14 + k, "rgba(255,250,235,.3)"); if (k < 6) P(a + w - 7 - k, 14 + k, "rgba(255,250,235,.16)"); }
    // lataria
    R(5, 23, 56, 1, t.ll); R(3, 24, 60, 2, t.l); R(2, 26, 62, 5, t.m); R(2, 31, 62, 2, t.d); R(3, 33, 60, 1, t.dd); R(2, 24, 1, 8, t.l); R(31, 24, 1, 9, t.d); R(32, 24, 1, 9, t.l); R(48, 24, 1, 8, t.d); R(34, 27, 4, 1, t.dd); R(34, 28, 4, 1, "#F4F0EE");
    mapa43(21, 25, ["aa.aa", "aaaaa", "aaaaa", ".aaa.", "..a.."], { a: "#FFF6F2" }); R(0, 31, 66, 1, "#EDE7E6"); R(0, 32, 66, 1, "#A89FAE"); R(0, 33, 66, 1, "#6E6578");
    R(60, 25, 4, 4, "#D9A84E"); R(61, 25, 3, 3, "#FFF0B0"); P(62, 25, "#FFFFFF"); R(1, 25, 2, 4, "#C4504A"); P(1, 25, "#F09A8A"); R(57, 29, 6, 1, "#F4F0EE"); R(4, 29, 6, 1, "#F4F0EE");
    for (const a of [15, 50]){ for (let i = -8; i <= 8; i++){ const h = Math.round(Math.sqrt(72 - i * i)); R(a + i, 33 - h, 1, h, "#2B2130"); R(a + i, 32 - h, 1, 1, t.l); } }
  }), x, y);
  for (const a of [15, 50]) poe45(peca45("rodao" + roda, 13, 13, () => { disco(6, 6, 6, "#2F2937"); disco(6, 5, 5, "#443C4E"); disco(6, 6, 4, "#2F2937"); disco(6, 6, 3, "#CFC9D2"); disco(6, 6, 2, "#EFEAEC"); for (const [i, j] of roda ? [[-2, -2], [2, 2], [2, -2], [-2, 2]] : [[0, -3], [0, 3], [3, 0], [-3, 0]]) P(6 + i, 6 + j, "#7E7488"); P(6, 6, "#7E7488"); }), x + a - 6, y + 27);
}
const faixas45 = new Map();
function faixa45(k, w, h, fn){ k += "|" + estacao(); let c = faixas45.get(k); if (c) return c; c = document.createElement("canvas"); c.width = w; c.height = h; withCtx(c.getContext("2d"), 1, fn); if (faixas45.size > 20) faixas45.clear(); faixas45.set(k, c); return c; }
function corre45(c, y, x){ const L = c.width; for (let a = -((Math.round(x) % L + L) % L); a < W * T; a += L) ctx.drawImage(c, a, y); }
const onda45 = (x, L, a) => Math.sin(x / L * Math.PI * 2 * a); // emenda certinho na largura L
cenaEstrada = function(tm){
  const oy = oyCena(), h = hora45("estrada"); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ceu45("estrada", h, tm); ctx.restore();
  // serra lá longe
  corre45(faixa45("serra", 432, 56, () => { const L = 432, pk = [[40, 12, 70], [128, 4, 84], [226, 16, 66], [318, 2, 92], [400, 14, 62]]; for (const d of [-L, 0, L]) serra45(pk.map(([a, b, c]) => [a + d, b, c]), 56, "#B9CBE0", "#9DB0D0", .3); }), 74, tm / 150);
  // morros com bosque, plantação e sítio
  corre45(faixa45("morros", 480, 64, () => {
    const L = 480, g = GRAMAS[estacao()] || GRAMAS.primavera, v = verdes43(), alt = (x, k) => k ? 30 - onda45(x, L, 3) * 6 - onda45(x + 40, L, 7) * 2 : 18 - onda45(x + 90, L, 2) * 8 - onda45(x, L, 5) * 3, a = mix(g.g, "#A9CBD2", .42), b = mix(g.g, "#CFE0B8", .12);
    for (let x = 0; x < L; x++){ const y = Math.round(alt(x, 0)); R(x, y, 1, 64 - y, a); P(x, y, mix(a, "#FFF6D0", .4)); for (let j = y + 4; j < 44; j += 5) if ((x + j) % 11 < 6) P(x, j + Math.round(onda45(x, L, 3)), mix(a, "#5A6A80", .14)); }
    for (let x = -8, i = 0; x < L; i++){ const q = hash(i, 1, 486), w = 13 + q % 8; if (q % 3) ctx.drawImage(massa43("eb" + w + estacao(), w, 12, [[w * .3, 7, 4.6, 0], [w * .7, 6.4, 5, 1]], v.ramp.map(c => mix(c, "#A9CBD2", .36)), { folha: 1, s: w }), x, Math.round(alt(x + 7, 0)) - 7); x += w + 3 + (q >>> 6) % 16; }
    for (let x = 0; x < L; x++){ const y = Math.round(alt(x, 1)); R(x, y, 1, 64 - y, b); P(x, y, mix(b, "#FFF6D0", .4)); P(x, y + 1, mix(b, "#FFF6D0", .16)); if (x > 180 && x < 330) for (let j = y + 5; j < 62; j += 4) if ((x + j * 2) % 5 < 3) P(x, j, mix(b, (j >> 2) % 2 ? "#E9C46A" : "#5C7A48", .42)); }
    for (let i = 0; i < 150; i++){ const q = hash(i, 4, 486), x = q % L, y = 34 + (q >>> 10) % 30; if (y > alt(x, 1) + 3) P(x, y, i % 2 ? g.gL : g.gD); }
    // casinha, celeiro e moinho
    { const y = Math.round(alt(96, 1)); R(86, y - 9, 18, 12, "#5A3B3A"); R(87, y - 8, 16, 10, "#EAD9BC"); R(99, y - 8, 4, 10, "#D2BC9E"); for (let j = 0; j < 7; j++) R(84 + j, y - 9 - j, 22 - j * 2, 1, j ? "#B4604E" : "#5A3B3A"); R(93, y - 3, 4, 5, "#7A4A3A"); R(89, y - 5, 3, 3, "#6A94A6"); }
    { const y = Math.round(alt(390, 1)); R(378, y - 11, 22, 14, "#5A2B33"); R(379, y - 10, 20, 12, "#B4504A"); for (let i = 381; i < 399; i += 3) R(i, y - 10, 1, 12, "#9A4040"); for (let j = 0; j < 7; j++) R(377 + j, y - 11 - j, 24 - j * 2, 1, j ? "#6E5A62" : "#43303A"); R(386, y - 5, 6, 7, "#F0E2CC"); R(387, y - 4, 4, 6, "#8A3A3C"); R(403, y - 17, 7, 20, "#6E6578"); R(404, y - 16, 5, 19, "#CFC8CC"); R(404, y - 16, 1, 19, "#EDE7E6"); R(404, y - 19, 5, 3, "#8C8494"); }
    for (let x = 10, i = 0; x < L; i++){ const q = hash(i, 7, 486), w = 17 + q % 9; if ((x < 70 || x > 112) && (x < 362 || x > 414)) ctx.drawImage(massa43("ep" + w + estacao(), w, 16, [[w * .3, 9.5, 6.2, 0], [w * .7, 8.6, 6.8, 1], [w * .5, 12, 5, 0]], v.ramp, { folha: 1, s: w, cont: mix(v.cont, "#7FA08C", .25) }), x, Math.round(alt(x + 9, 1)) - 9); x += w + 10 + (q >>> 6) % 34; }
  }), 90, tm / 36);
  // beira da estrada: gramado, cerca, árvores, postes e placas
  corre45(faixa45("beira", 640, 84, () => {
    const L = 640, g = GRAMAS[estacao()] || GRAMAS.primavera; R(0, 62, L, 22, g.g); for (let x = 0; x < L; x++){ const q = hash(x, 2, 487) % 3; R(x, 62 - q, 1, q, g.g); if (q === 2) P(x, 60, g.gL); }
    for (let i = 0; i < 420; i++){ const q = hash(i, 3, 487), x = q % L, y = 63 + (q >>> 11) % 20; if (i % 3){ P(x, y, g.gL); P(x, y + 1, g.gD); } else R(x, y, 3, 1, g.gD); }
    cerca43(40, 214, 71); cerca43(396, 560, 71);
    for (const [x, i] of [[24, 1], [150, 2], [268, 3], [352, 4], [470, 5], [590, 6]]) arvore43(x, 74, i);
    for (const x of [96, 416]){ R(x, 12, 4, 64, MAD43.o); R(x + 1, 12, 2, 63, MAD43.m); R(x + 1, 12, 1, 63, MAD43.l); R(x - 7, 16, 18, 3, MAD43.o); R(x - 6, 17, 16, 1, MAD43.l); for (const a of [x - 5, x + 8]) R(a, 14, 2, 2, "#DCE6E8"); }
    for (const x of [218, 300, 566]) moita43(x, 77, 20, 9, 1);
    { const p = tons43("#4B7F5C"); R(320, 58, 2, 20, "#6E6578"); R(334, 58, 2, 20, "#6E6578"); R(311, 44, 34, 17, "#F4F0E6"); R(312, 45, 32, 15, p.d); R(313, 46, 30, 13, p.m); mapa43(317, 49, ["....a..", "....aa.", "aaaaaaa", "aaaaaaa", "....aa.", "....a.."], { a: "#F4F0E6" }); mapa43(329, 49, ["..r.r..", ".rrrrr.", ".rrrrr.", "..rrr..", "...r..."], { r: "#F2B8C2" }); }
  }), 76, tm / 14);
  // pista
  corre45(faixa45("pista", 480, 62, () => {
    const L = 480, s = PEDRA43; R(0, 0, L, 3, s.o); for (let x = 0; x < L; x += 20){ R(x, 0, 19, 2, s.m); R(x, 0, 19, 1, s.ll); }
    R(0, 3, L, 38, "#57505F"); for (let i = 0; i < 260; i++){ const q = hash(i, 13, 488), x = q % (L - 8), y = 4 + (q >>> 11) % 35; if (i % 3 === 0) R(x, y, 3 + q % 5, 1, "#4E4757"); else if (i % 3 === 1) R(x, y, 2 + q % 3, 1, "#625A69"); else P(x, y, "#6C6472"); } R(0, 3, L, 2, SOMB43);
    R(0, 6, L, 1, "#D8D2D6"); R(0, 37, L, 1, "#D8D2D6"); for (let x = 5; x < L; x += 32){ R(x, 20, 17, 2, "#E3CB8C"); R(x, 21, 17, 1, "#C0A670"); }
    R(0, 41, L, 21, s.o); for (let x = 0; x < L; x += 20){ R(x, 41, 19, 2, s.m); R(x, 41, 19, 1, s.l); }
  }), 156, tm / 7);
  // sombra, fumacinha e o carro
  const bob = Math.floor(tm / 170) % 2; elipse43(144, 184, 34, 3, "rgba(30,18,46,.4)");
  for (let k = 0; k < 4; k++){ const f = ((tm / 700 + k / 4) % 1); ctx.globalAlpha = .5 * (1 - f); disco(Math.round(106 - f * 26), Math.round(179 - f * 7), 1 + Math.round(f * 3), "#EDE7E6"); } ctx.globalAlpha = 1;
  carrao45(111, 145 + bob, Math.floor(tm / 80) % 2, psIds(), tm);
  // capim da frente, passando rápido
  corre45(faixa45("frente", 512, 26, () => { const L = 512, g = GRAMAS[estacao()] || GRAMAS.primavera, v = verdes43(); for (let x = 0; x < L; x++){ const q = hash(x, 5, 489) % 4; R(x, 12 - q, 1, 14 + q, q > 2 ? g.gL : g.g); if (q === 1) P(x, 14, g.gD); } for (let i = 0; i < 44; i++){ const q = hash(i, 6, 489), x = 6 + q % (L - 12), y = 14 + (q >>> 10) % 8; if (i % 3 === 0) tufo45(x, y + 2, v, 6); else flor45(x, y, g.flores[q % g.flores.length]); } for (let x = 20, i = 0; x < L - 40; i++){ const q = hash(i, 8, 489); moita43(x, 26, 24 + q % 14, 13, i); x += 90 + q % 60; } }), 184, tm / 5.4);
};

// =====================================================================
// PRAIA
// =====================================================================
function folhaPalma45(x, y, dx, sobe, cai, r){ // folha de palmeira: nervura em arco e folíolos caindo
  const n = Math.abs(dx), s = Math.sign(dx);
  for (let i = 0; i <= n; i++){ const t = i / n, px = x + s * i, py = Math.round(y - Math.sin(t * Math.PI * .62) * sobe + cai * t * t), c = Math.max(1, Math.round(Math.sin(Math.min(1, t * 1.15 + .12) * Math.PI) * 8 + (i % 3 === 0 ? 1 : 0)));
    for (let k = c; k >= 1; k--) P(px - s * (k >> 1), py + k, i % 3 === 2 ? r[0] : k > c - 2 ? r[1] : k > 3 ? r[2] : r[3]); P(px, py, i % 4 ? r[4] : r[5]); }
}
function palmeira45(x, by, alt, incl, k){ // tronco curvo com anéis, copa e cocos
  const v = verdes45("verao"), w = 96, topo = 30, h = alt + topo, c = peca45("palm" + k, w, h, () => {
    const b = 44, cx = i => b + Math.round(incl * Math.pow(i / alt, 1.7)), t = tons43("#A9805A"), X = cx(alt), Y = topo;
    folhaPalma45(X, Y, 26, 12, 6, [v.ramp[0], v.ramp[0], v.ramp[1], v.ramp[1], v.ramp[2], v.ramp[2]]); folhaPalma45(X, Y, -24, 13, 5, [v.ramp[0], v.ramp[0], v.ramp[1], v.ramp[1], v.ramp[2], v.ramp[2]]);
    for (let i = 0; i <= alt; i++){ const q = i / alt, l = Math.round(3.4 - q * 1.2 + (i < 5 ? (5 - i) * .6 : 0)), a = cx(i) - l, yy = h - 1 - i; R(a, yy, l * 2, 1, t.m); R(a, yy, 2, 1, t.l); R(a + l * 2 - 2, yy, 2, 1, t.d); if (i % 5 === 0){ R(a, yy, l * 2, 1, t.dd); } else if (i % 5 === 1) R(a, yy, l, 1, t.ll); }
    folhaPalma45(X, Y, 36, 7, 21, v.ramp); folhaPalma45(X, Y, -36, 8, 20, v.ramp); folhaPalma45(X, Y, 20, 3, 30, v.ramp); folhaPalma45(X, Y, -19, 3, 31, v.ramp); folhaPalma45(X, Y, 34, 15, 4, v.ramp); folhaPalma45(X, Y, -33, 16, 3, v.ramp);
    for (const [a, d] of [[-4, 3], [1, 5], [4, 2]]){ disco(X + a, Y + d, 2, "#7A5136"); P(X + a - 1, Y + d - 1, "#B98A5C"); }
  });
  ctx.drawImage(c, x - 45, by - h - 1);
}
function guardasol45(cx, y, r, h, A, B, k){ // cúpula de gomos com barra ondulada; y = ponta de baixo
  const a = tons43(A), b = tons43(B); ctx.drawImage(peca45("gsol" + k, r * 2 + 1, h + 5, () => {
    for (let dy = 0; dy < h; dy++){ const w = Math.round(r * Math.sqrt(1 - Math.pow((h - dy) / (h + .6), 2))); for (let i = -w; i <= w; i++){ const u = Math.asin(clamp(i / (w + .5), -1, 1)) / Math.PI + .5, g = Math.floor(u * 7), t = g % 2 ? b : a; P(r + i, dy + 2, dy < 2 ? t.ll : u < .3 ? t.l : u > .74 ? t.d : t.m); } }
    for (let g = 0; g < 7; g++){ const t = g % 2 ? b : a, x0 = r + Math.round(-Math.cos(g / 7 * Math.PI) * r), x1 = r + Math.round(-Math.cos((g + 1) / 7 * Math.PI) * r); R(x0, h + 2, x1 - x0, 1, t.d); if (x1 - x0 > 3) R(x0 + 1, h + 3, x1 - x0 - 2, 1, t.d); }
    R(r - 1, 0, 2, 2, "#F0E4CC");
  }), cx - r - 1, y - h - 6);
}
CENAS.praia = {
  ceu: "#A8D8EC",
  bg(){
    const v = verdes45("verao"), longe = v.ramp.map(c => mix(c, "#A9CBD8", .45));
    // morros do outro lado da baía
    for (const [x, w, h, z] of [[-14, 78, 30, 0], [40, 44, 17, 1], [196, 46, 13, 2], [226, 74, 22, 3]]) ctx.drawImage(massa43("ilha" + z, w, h, [[w * .5, h * .95, h * .92, 0], [w * .22, h * 1.02, h * .6, 1], [w * .78, h * 1.02, h * .62, 0]], longe, { folha: 1, s: z + 2, cont: mix(longe[0], "#7FA2B8", .4), base: h - 1, grad: .3 }), x, 93 - h);
    // mar em faixas, com ondinhas
    degrade43(["#3F8FB2", "#459EBD", "#54B0C6", "#74C6CC", "#A2DACE"], 0, 288, 92, 142); R(0, 92, 288, 1, "#8CC6D6"); R(0, 93, 288, 1, "#3A84A8");
    for (let i = 0; i < 110; i++){ const q = hash(i, 3, 490), y = 95 + (q >>> 9) % 41, w = 2 + Math.round((y - 92) / 7) + (q >>> 4) % 4, x = q % 288; R(x, y, w, 1, i % 2 ? "#8FD3DA" : "#347FA2"); if (i % 2 && y > 112) R(x + 1, y + 1, w - 1, 1, mix("#347FA2", "#74C6CC", (y - 112) / 34)); }
    // areia
    degrade43(["#DFBC8A", "#EACD9C", "#F2DDB2", "#EFD6A8", "#E4C493"], 0, 288, 140, 212);
    for (let i = 0; i < 200; i++){ const q = hash(i, 7, 491), x = q % 288, y = 148 + (q >>> 10) % 60; if (i % 5 === 0){ R(x, y, 5 + q % 4, 1, "#DDBB88"); R(x + 1, y - 1, 3 + q % 3, 1, "#F8E8C6"); } else P(x, y, i % 2 ? "#D3AE7C" : "#FBEFD2"); }
    for (const [x, y] of [[92, 170], [98, 174], [105, 169], [112, 173], [170, 192], [177, 196], [185, 191]]){ R(x, y, 3, 1, "#CFA976"); R(x, y + 1, 3, 1, "#F8E8C6"); } // pegadas
    mapa43(194, 166, ["...o...", "..oao..", "ooaaaoo", "oaaAaao", ".oaaao.", ".oaoao.", ".oo.oo."], { o: "#8A4A3C", a: "#E08A5A", A: "#F6C08A" }); // estrela-do-mar
    for (const [x, y, c] of [[76, 201, "#F2B8C2"], [160, 202, "#F4E6D2"], [272, 160, "#F2B8C2"]]) mapa43(x, y, [".ooo.", "oaAao", "oAaAo", ".ooo."], { o: mix(c, "#5A3048", .6), a: c, A: "#FFFDF6" });
    // prancha fincada, palmeira
    elipse43(34, 199, 26, 3, SOMB43); R(70, 188, 14, 2, SOMB43);
    { const g = verdes45("verao"); for (const [x, y] of [[8, 204], [30, 206], [3, 196], [280, 206], [268, 205], [284, 198]]) tufo45(x, y, g, 8); }
    // guarda-sol, toalha, cooler, cadeira e balde
    elipse43(246, 189, 26, 5, SOMB43);
    { const t = tons43("#EFE6D6"), a = tons43("#4F9AA6"); for (let j = 0; j < 12; j++){ const s = Math.round(j * .5); R(203 - s, 182 + j, 34, 1, j === 0 ? t.ll : t.m); for (let i = 2; i < 34; i += 8) R(203 - s + i, 182 + j, 4, 1, j === 0 ? a.l : a.m); } R(196, 194, 34, 1, t.d); for (let i = 0; i < 34; i += 2) P(196 + i, 195, t.m); for (let j = 0; j < 12; j++) P(202 - Math.round(j * .5), 182 + j, t.o); R(202, 181, 36, 1, t.o); }
    { const p = tons43("#E9E2DA"); R(245, 146, 3, 44, p.o); R(246, 146, 1, 43, p.l); }
    { const c = tons43("#5F86A8"), b = tons43("#EFE6D6"); R(254, 193, 21, 2, SOMB43); caixa44(255, 182, 17, 11, c); R(254, 178, 19, 5, b.o); R(255, 179, 17, 3, b.m); R(255, 179, 17, 1, b.ll); R(262, 177, 4, 1, b.o); R(260, 186, 7, 3, b.m); }
    mapa43(226, 173, ["......o....", ".....oro...", "....oro....", ".oooooooo..", "oglllllldo.", "ogmmmmmmdo.", ".ommmmmddo.", ".ooommddo..", "...oooo...."], { o: "#4A3428", r: "#F2B8C2", g: "#7FA85A", l: "#F8EFD8", m: "#8A6244", d: "#6A4934" }); // coco com canudo
    mapa43(130, 192, ["...ooooo...", "..o.....o..", ".ooooooooo.", ".oRRRRRRro.", ".orrrrrrdo.", "..orrrrdo..", "..orrrrdo..", "...ooooo..."], { o: "#6A2A36", R: "#F09A8A", r: "#D2645A", d: "#A8484A" }); // baldinho
    mapa43(144, 190, ["o......", "oy.....", ".oyo...", "..oyoo.", "...oYYo", "...oyYo", "....oo."], { o: "#7A5A2A", y: "#E3B65A", Y: "#FBE9A8" });
  },
  anim(tm){
    // veleiro ao longe
    { const x = Math.round((tm / 260) % 340) - 24, y = 92 + (Math.floor(tm / 700) % 2); if (x > 70) mapa43(x, y - 15, [".....a.....", "....aAb....", "....aAb....", "...aaAbb...", "...aaAbb...", "..aaaAbbb..", "..aaaAbbb..", ".aaaaAbbbb.", ".....m.....", "ooooooooooo", ".occcccccdo", "..ooooooo.."], { a: "#FFFDF6", A: "#8C8494", b: "#E9C9C0", m: "#7A5236", o: "#5A3B3A", c: "#D2645A", d: "#A8484A" }); }
    for (const [row, sp, c, w, a] of [[100, 62, "#A6DCE0", 5, 1], [109, 50, "#BEE8E4", 7, 1], [119, 42, "#D3F1EA", 9, 1.4], [129, 36, "#E8F9F2", 11, 1.8]]) for (let i = 0; i < 8; i++){ const x = Math.round((i * 43 + hash(i, row, 492) % 20 + tm / sp) % 330) - 20, y = row + Math.round(Math.sin(tm / 620 + i * 1.3) * a); R(x, y, w, 1, c); if (w > 6) R(x + 2, y + 1, w - 3, 1, "#5DB4C8"); }
    // onda chegando na areia, com areia molhada
    const m = Math.sin(tm / 1300) * 2.2; for (let x = 0; x < 288; x += 2){ const y = Math.round(140 + m + Math.sin(x / 19 + tm / 1700) * 1.8 + Math.sin(x / 7) * .6); R(x, y + 2, 2, Math.max(1, 146 - y), "#CBA472"); R(x, y + 3, 2, 1, "#DDBF92"); R(x, y - 3, 2, 2, "#C4EADF"); R(x, y - 1, 2, 2, "#FFFDF4"); P(x + (x >> 2) % 2, y + 1, "#FFFDF4"); R(x, y + 2, 2, 1, "#B99263"); }
    { poe45(peca45("prancha", 13, 42, () => { const p = tons43("#E8B64C"), r = tons43("#D2645A"); for (let j = 0; j < 42; j++){ const w = Math.round(6 * Math.sqrt(Math.max(0, 1 - Math.pow((j - 22) / 22.5, 2)))); R(6 - w, j, w * 2 + 1, 1, j > 12 && j < 17 || j > 19 && j < 21 ? r.m : p.m); R(6 - w, j, 1, 1, p.ll); if (w > 2) P(6 + w, j, p.d); } R(6, 2, 1, 38, "#FBF1DA"); }), 68, 148); R(67, 187, 15, 4, "#EFD6A8"); R(67, 187, 15, 1, "#D3AE7C"); }
    { const p = tons43("#E9E2DA"); R(245, 134, 3, 14, p.o); R(246, 134, 1, 14, p.l); guardasol45(246, 142, 27, 17, "#D2645A", "#F4E8D2", "praia"); }
    palmeira45(20, 199, 92, 20, "p1");
    for (let i = 0; i < 9; i++){ const q = hash(i, Math.floor(tm / 380), 493); P(q % 288, 95 + (q >>> 9) % 40, "#FFFFFF"); } // brilho
    for (let k = 0; k < 3; k++){ const x = Math.round((tm / (38 + k * 9) + k * 130) % 360 - 34), y = Math.round(40 + k * 9 + Math.sin(tm / 800 + k * 2) * 5), f = Math.floor(tm / 190 + k) % 3; mapa43(x, y, f === 0 ? ["w.....w", ".wv.vw.", "..wbw.."] : f === 1 ? [".......", "wwvbvww", "...w..."] : ["..vbv..", ".w.w.w.", "w.....w"], { w: "#FFFDF6", v: "#D5DBE4", b: "#FFFDF6" }); }
  }
};

// =====================================================================
// CACHOEIRA
// =====================================================================
const AGUA45 = ["#2F7F98", "#4099AC", "#5CB3BE", "#8ACFCF", "#C2E8E0"];
function folhagem45(x, y, dir, k){ // folhas grandes no canto, emoldurando
  const v = verdes43(), r = v.ramp; poe45(peca45("folg" + k + estacao(), 54, 46, () => { for (const [a, b, dx, dy, s] of [[4, 44, 30, -34, 1], [2, 44, 44, -20, 0], [6, 45, 16, -40, 0], [2, 45, 48, -8, 1]]) for (let i = 0; i <= 40; i++){ const t = i / 40, px = a + dx * t, py = b + dy * t + Math.sin(t * Math.PI) * -5, w = Math.sin(Math.min(1, t * 1.05) * Math.PI) * 5; for (let q = -w; q <= w; q++){ const xx = Math.round(px + q * .55), yy = Math.round(py + q); if (xx >= 0 && xx < 54 && yy >= 0 && yy < 46) P(xx, yy, Math.abs(q) < .6 ? r[5] : (i + Math.round(Math.abs(q))) % 6 === 0 ? r[1] : q < 0 ? r[3 + s] : r[2]); } } }), dir > 0 ? x : x, y);
}
CENAS.cachoeira = {
  ceu: "#A8D8EC",
  bg(){
    const v = verdes43(), g = GRAMAS[estacao()] || GRAMAS.primavera, r = v.ramp;
    // mata lá no alto, atrás do paredão
    const fundo = r.map(c => mix(c, "#A9CBD2", .4)); for (let x = -10, i = 0; x < 288; i++){ const q = hash(i, 1, 494), w = 26 + q % 12; ctx.drawImage(massa43("cb" + w + estacao(), w, 24, [[w * .3, 14, 9, 0], [w * .7, 12, 10, 1], [w * .5, 18, 9, 0]], fundo, { folha: 1, s: w }), x, 6 + q % 8 + Math.round(Math.abs(x + 12 - 145) < 40 ? 4 : 0)); x += w - 9; }
    // paredão de pedra dos dois lados, com degraus
    const topo = x => x < 145 ? 30 + Math.round((145 - x) * -.06) + hash(x >> 3, 1, 495) % 4 : 30 + Math.round((x - 145) * -.05) + hash(x >> 3, 2, 495) % 4;
    ctx.drawImage(rocha45("cach", 288, 134, 34, 25, (i, j) => { const y = j + 22; if (y < topo(i)) return false; return i < 118 + Math.round(Math.sin(y / 9) * 2) || i > 171 + Math.round(Math.sin(y / 11 + 2) * 2) || y < 34; }), 0, 22);
    for (const [x, y, w] of [[0, 34, 118], [172, 34, 116]]){ R(x, y + 60, w, 62, "rgba(58,34,78,.12)"); } R(104, 34, 14, 120, SOMB43L); R(172, 34, 14, 120, SOMB43L); R(112, 34, 6, 120, SOMB43L); R(172, 34, 6, 120, SOMB43L);
    // musgo nos degraus, cipós e samambaias
    for (let i = 0; i < 16; i++){ const q = hash(i, 3, 496), x = i % 2 ? 180 + q % 92 : 4 + q % 98, y = 48 + (q >>> 8) % 84, w = 10 + (q >>> 4) % 16; for (let k = 0; k < w; k++){ const h = 1 + hash(x + k, y, 497) % 4 + (k > 2 && k < w - 3 ? 2 : 0), y0 = y - Math.round(Math.sin(k / w * Math.PI) * 2); R(x + k, y0, 1, h, r[2]); P(x + k, y0, r[4]); if (h > 2){ P(x + k, y0 + 1, r[3]); P(x + k, y0 + h - 1, r[1]); } } }
    for (let i = 0; i < 15; i++){ const q = hash(i, 5, 498), x = i % 2 ? 176 + q % 106 : 2 + q % 112, h = 16 + (q >>> 7) % 42, y0 = topo(x) + 2; for (let k = 0; k < h; k++){ const xx = x + Math.round(Math.sin(k / 6 + i) * 1.4); P(xx, y0 + k, r[1]); if (k % 3 === 0){ P(xx - 1, y0 + k, r[3]); P(xx - 1, y0 + k + 1, r[2]); } if (k % 3 === 1){ P(xx + 1, y0 + k, r[4]); } if (k % 9 === 4 && estacao() !== "inverno") P(xx + 1, y0 + k + 1, g.flores[i % g.flores.length]); } }
    // beirada de grama e árvores em cima
    for (let x = 0; x < 288; x++) if (x < 119 || x > 170){ const y = topo(x), q = hash(x, 6, 499) % 4; R(x, y - 3, 1, 4 + q, q > 1 ? r[3] : r[2]); P(x, y - 3, r[4]); P(x, y + 1 + q, r[1]); }
    for (const [x, h, i] of [[-2, 34, 1], [28, 26, 2], [56, 31, 3], [88, 24, 4], [112, 19, 9], [181, 20, 5], [204, 28, 6], [234, 24, 7], [264, 32, 8], [290, 28, 9]]) arvoreta45(x, topo(x) + 1, h, i);
    // queda-d'água: fios de água em vários tons
    for (let x = 118; x < 172; x++){ const q = hash(x, 2, 500) % 5, a = Math.abs(x - 144.5) / 27; for (let y = 28; y < 156; y++){ const f = (y - 28) / 128, t = q * .5 + Math.sin(y / 17 + x) * .5 - a * 1.4 + (1 - f) * .8; if ((x < 121 || x > 168) && hash(x, y >> 2, 501) % 3 === 0 && y > 34) continue; P(x, y, t > 1.7 ? "#F4FBF6" : t > .8 ? "#D3EFEB" : t > -.1 ? "#AEDFE2" : "#84C6D2"); } }
    R(118, 26, 54, 4, "#D3EFEB"); R(118, 26, 54, 1, "#F4FBF6"); for (const [x, y, w, h, s] of [[116, 36, 13, 9, 1], [160, 35, 14, 10, 2]]) pedra45(x, y, w, h, s);
    // margens e lago
    R(0, 146, 288, 62, g.g); for (let i = 0; i < 260; i++){ const q = hash(i, 8, 502), x = q % 288, y = 147 + (q >>> 10) % 60; if (i % 3){ P(x, y, g.gL); P(x, y + 1, g.gD); } else R(x, y, 3, 1, g.gD); }
    for (let y = 148; y < 184; y++){ const f = (y - 148) / 36, w = Math.round(112 * Math.pow(1 - Math.pow(Math.abs((f - .4) / .64), 2.6), .5)); if (!(w > 0)) continue; R(144 - w - 1, y, w * 2 + 2, 1, "#2B5F78"); R(144 - w, y, w * 2, 1, AGUA45[clamp(Math.round(2.8 - f * 2.6), 0, 3)]); for (let x = 144 - w; x < 144 + w; x++) if ((BAY43[y & 3][x & 3] + .5) / 16 < (2.8 - f * 2.6) % 1 * .6 && f > .1) P(x, y, AGUA45[clamp(Math.round(2.8 - f * 2.6) + 1, 0, 4)]); }
    for (let i = 0; i < 40; i++){ const q = hash(i, 9, 503), y = 153 + (q >>> 9) % 27, x = 50 + q % 188; R(x, y, 4 + q % 6, 1, i % 2 ? "#8ACFCF" : "#2F7F98"); }
    for (const [x, y] of [[70, 172], [206, 166], [218, 173]]){ elipse43(x, y, 6, 2, "#2F5F4A"); elipse43(x, y - 1, 6, 2, r[3]); R(x - 3, y - 2, 6, 1, r[4]); R(x, y - 1, 5, 1, AGUA45[1]); if (x !== 206){ R(x - 2, y - 4, 4, 2, "#F2A9BC"); P(x - 1, y - 5, "#FBD9DE"); P(x, y - 3, "#F0C868"); } } // vitórias-régias
    // pedras em volta da água
    for (const [x, by, w, h, s] of [[98, 158, 26, 17, 3], [164, 157, 27, 18, 4], [86, 155, 15, 10, 5], [189, 156, 16, 10, 6], [22, 164, 20, 14, 7], [246, 163, 22, 15, 8], [30, 178, 18, 11, 9], [238, 180, 21, 12, 1], [52, 186, 17, 9, 2], [216, 187, 18, 10, 3], [74, 189, 14, 8, 4], [198, 190, 13, 7, 5], [92, 190, 12, 6, 6], [184, 190, 11, 6, 7]]){ pedra45(x, by, w, h, s); if (s % 3 === 0) for (let k = 2; k < w - 3; k++) if (hash(k, x, 504) % 3) P(x + k, by - h + 1 + (hash(k, x, 505) % 2), r[3]); }
    for (const [x, y] of [[8, 178], [276, 176], [40, 196], [250, 198], [108, 203], [184, 204], [66, 204], [226, 206], [14, 160], [282, 158]]) tufo45(x, y, v, 8);
    for (let i = 0; i < 26; i++){ const q = hash(i, 11, 506), x = q % 288, y = 192 + (q >>> 9) % 13; if (Math.abs(x - 144) > 26) flor45(x, y, g.flores[i % g.flores.length]); }
    // tronco caído com cogumelos
    { const m = tons43("#8A6246"); R(236, 206, 40, 2, SOMB43); R(235, 195, 40, 12, m.o); R(236, 196, 38, 10, m.m); R(236, 196, 38, 2, m.l); R(236, 203, 38, 3, m.d); for (let i = 0; i < 6; i++) R(242 + i * 5, 199 + i % 3, 4, 1, m.d); elipse43(236, 200, 4, 5, m.o); elipse43(236, 200, 3, 4, "#D9BC94"); elipse43(236, 200, 1, 2, "#A9805A"); for (const [x, y] of [[250, 196], [256, 197], [262, 195]]) mapa43(x, y - 6, [".ooo.", "orRro", "ooooo", ".oWo.", ".oWo."], { o: "#5A2B33", r: "#D2645A", R: "#FFF1E8", W: "#F0E2CC" }); R(240, 195, 12, 1, r[3]); R(243, 196, 6, 1, r[2]); }
    folhagem45(-6, 164, 1, "e"); ctx.save(); ctx.translate(294, 0); ctx.scale(-1, 1); folhagem45(0, 170, 1, "d"); ctx.restore();
  },
  anim(tm){
    for (let i = 0; i < 26; i++){ const q = hash(i, 4, 507), x = 119 + q % 52, v = 26 + (q >>> 6) % 14, h = 6 + (q >>> 11) % 12, y = 28 + ((tm / v * 1.6 + (q >>> 3) % 130) % 130), a = Math.max(28, Math.round(y)), b = Math.min(154, Math.round(y) + h); if (b > a) R(x, a, 1 + (i % 3 === 0 ? 1 : 0), b - a, i % 4 ? "#FFFFFF" : "#EAF8F4"); }
    // espuma e névoa no pé
    for (let i = 0; i < 18; i++){ const f = (tm / (900 + i * 37) + i * .37) % 1, x = 144 + (hash(i, 1, 508) % 60 - 30) * (1 + f * .3), y = 154 - f * 13; ctx.globalAlpha = .55 * (1 - f); disco(Math.round(x), Math.round(y), 2 + Math.round(f * 3), "#F4FBF6"); } ctx.globalAlpha = 1;
    for (let i = 0; i < 22; i++){ const q = hash(i, Math.floor(tm / 160 + i * .7), 509); R(116 + q % 58, 151 + (q >>> 7) % 5, 2, 1, "#FFFFFF"); }
    for (let k = 0; k < 4; k++){ const f = (tm / 2600 + k / 4) % 1, w = Math.round(30 + f * 62), y = Math.round(157 + f * 18); ctx.globalAlpha = .8 * (1 - f); for (const s of [-1, 1]){ R(144 + s * w - 5, y, 11, 1, "#DDF3EC"); R(144 + s * Math.round(w * .55) - 4, y + 2, 8, 1, "#DDF3EC"); } } ctx.globalAlpha = 1;
    // arco-íris de leve na névoa
    ctx.globalAlpha = .16; [["#E2606A", 0], ["#F0C868", 1], ["#7FB86A", 2], ["#5F9AC8", 3], ["#9A7ABE", 4]].forEach(([c, k]) => { for (let a = .15; a < 1.25; a += .02) R(Math.round(150 + Math.cos(a) * (58 - k * 2)), Math.round(160 - Math.sin(a) * (52 - k * 2)), 2, 2, c); }); ctx.globalAlpha = 1;
    for (let k = 0; k < 3; k++) borboleta45(Math.round(56 + k * 86 + Math.sin(tm / 1100 + k * 2) * 26), Math.round((k === 1 ? 186 : 138) + Math.sin(tm / 430 + k) * 8), tm, k);
  }
};
function arvoreta45(x, by, h, i){ // árvore pequena, copa redonda
  const v = verdes43(), w = Math.round(h * .86), a = Math.round(h * .74), s = hash(x + 40, i, 515) % 5, c = massa43(["avt", h, s, estacao()].join(":"), w, a, [[w * .5, a * .44, a * .42, 1], [w * .26, a * .62, a * .32, 0], [w * .75, a * .6, a * .33, 0], [w * .5, a * .72, a * .3, 2]], v.ramp, { folha: 1, s: s + 2, cont: v.cont, grad: .55 });
  R(x - 2, by - Math.round(h * .34), 4, Math.round(h * .34), MAD43.o); R(x - 1, by - Math.round(h * .34), 2, Math.round(h * .34), MAD43.d); R(x - 1, by - Math.round(h * .34), 1, Math.round(h * .34), MAD43.m); ctx.drawImage(c, x - (w >> 1) - 1, by - h);
}
function borboleta45(x, y, tm, k){ const c = ["#F2A9BC", "#F0C868", "#8FB8E0", "#C9A6E0"][k % 4], a = Math.floor(tm / 130 + k) % 2; mapa43(x - 2, y - 2, a ? ["cc.cc", "ccocc", ".coc.", "..o.."] : [".c.c.", ".coc.", ".coc.", "..o.."], { c, o: "#4A3448" }); }

// =====================================================================
// CAMPO DE GIRASSÓIS (sempre verão)
// =====================================================================
function girassol45(n){ // cabeça da flor, n = raio
  return peca45("gir" + n, n * 2 + 1, n * 2 + 1, () => { const m = n < 4 ? 1 : Math.round(n * .48); for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++){ const d = Math.hypot(i, j), a = Math.atan2(j, i), pt = Math.cos(a * (n > 4 ? 12 : 8)), lim = n + .2 + pt * (n > 3 ? .9 : .3); if (d > lim) continue; if (d <= m + .3) P(n + i, n + j, d < m * .5 ? "#8A5A34" : (i + j) % 2 && n > 3 ? "#5E3826" : i + j < -m * .6 ? "#A9713E" : "#6E4429"); else P(n + i, n + j, d > n - .6 && pt < .2 ? "#D99A2E" : i + j < -n * .3 ? "#FFE27A" : i + j > n * .8 ? "#E3A233" : "#F8C93C"); } }, n < 2);
}
CENAS.girassois = {
  ceu: "#A8D8EC",
  bg(){
    const v = verdes45("verao"), g = GRAMAS.verao, a = mix(g.g, "#A9CBD2", .45), b = mix(g.g, "#D6E2B0", .16), alt = (x, k) => k ? 104 - Math.sin(x / 46 + 2.2) * 6 - Math.sin(x / 19) * 1.6 : 90 - Math.sin(x / 60 + .6) * 8 - Math.sin(x / 23) * 2;
    serra45([[30, 66, 74], [118, 74, 60], [204, 62, 82], [280, 72, 60]], 106, "#C4D3E4", "#A9BAD6", 0);
    for (let x = 0; x < 288; x++){ const y = Math.round(alt(x, 0)); R(x, y, 1, 120 - y, a); P(x, y, mix(a, "#FFF6D0", .45)); for (let j = y + 4; j < 108; j += 4) if ((x + j * 3) % 9 < 5 && x > 20 && x < 120) P(x, j, mix(a, "#E9C46A", .5)); }
    for (let x = 120, i = 0; x < 290; i++){ const q = hash(i, 1, 510), w = 12 + q % 9; ctx.drawImage(massa43("gb" + w, w, 11, [[w * .3, 6.6, 4.2, 0], [w * .7, 6, 4.6, 1]], v.ramp.map(c => mix(c, "#A9CBD2", .36)), { folha: 1, s: w }), x, Math.round(alt(x + 6, 0)) - 7); x += w + (q >>> 6) % 12; }
    for (let x = 0; x < 288; x++){ const y = Math.round(alt(x, 1)); R(x, y, 1, 120 - y, b); P(x, y, mix(b, "#FFF6D0", .45)); }
    // celeiro, silo e casinha no morro
    { const x = 214, y = Math.round(alt(228, 1)) + 2, c = tons43("#B4504A"), t = tons43("#6E5A62"); R(x - 1, y - 21, 36, 22, c.o); R(x, y - 20, 34, 20, c.m); for (let i = 2; i < 34; i += 4) R(x + i, y - 20, 1, 20, c.d); R(x, y - 20, 1, 20, c.l); for (let j = 0; j < 12; j++){ const e = j < 5 ? j : 5 + (j - 5) * 2; R(x - 3 + e, y - 20 - j, 40 - 2 * e, 1, t.o); if (40 - 2 * e > 2) R(x - 2 + e, y - 20 - j, 38 - 2 * e, 1, j % 3 === 2 ? t.d : t.m); } R(x + 10, y - 14, 14, 14, "#F0E2CC"); R(x + 11, y - 13, 12, 13, c.d); for (let k = 0; k < 12; k++){ P(x + 11 + k, y - 13 + k, "#F0E2CC"); P(x + 22 - k, y - 13 + k, "#F0E2CC"); } R(x + 14, y - 27, 6, 5, "#F0E2CC"); R(x + 15, y - 26, 4, 4, "#4A3448");
      const s = tons43("#C9C2C6"); R(x + 37, y - 33, 11, 34, s.o); R(x + 38, y - 32, 9, 32, s.m); R(x + 38, y - 32, 2, 32, s.ll); R(x + 45, y - 32, 2, 32, s.d); for (let j = 4; j < 32; j += 6) R(x + 38, y - 32 + j, 9, 1, s.d); for (let j = 0; j < 5; j++) R(x + 38 + j, y - 33 - j, 9 - 2 * j, 1, j ? "#B4604E" : s.o); }
    for (const [x, i] of [[262, 1], [278, 3], [8, 2]]) arvore43(x, Math.round(alt(x, 1)) + 3, i);
    // canteiros: chão entre as fileiras, mais apertadas lá atrás
    R(0, 112, 288, 96, g.gD); for (let y = 112; y < 208; y++){ const f = (y - 112) / 96, p = 3 + Math.round(f * 12); if ((y - 112 + Math.round(f * f * 30)) % p < p * .55) R(0, y, 288, 1, mix(g.g, v.ramp[1], .35)); }
    for (let i = 0; i < 1500; i++){ const q = hash(i, 13, 511), x = q % 288, y = 112 + (q >>> 9) % 15; P(x, y, ["#F8C93C", "#D99A2E", v.ramp[3], "#6E4429", v.ramp[1]][i % 5]); }
    for (let i = 0; i < 500; i++){ const q = hash(i, 14, 512), x = q % 288, y = 126 + (q >>> 9) % 82; R(x, y, 1, 2, i % 2 ? v.ramp[3] : v.ramp[1]); }
    // caminho de terra com marca de roda
    for (let y = 112; y < 208; y++){ const h = Math.round(6 + (y - 112) * .45), t = y % 2; R(144 - h, y, h * 2, 1, "#CDA873"); R(144 - h, y, 2, 1, "#A9845A"); R(144 + h - 2, y, 2, 1, "#A9845A"); const u = Math.round(h * .5), w = Math.max(1, Math.round(h * .22)); for (const s of [-1, 1]) R(144 + s * u - (w >> 1), y, w, 1, "#B98F60"); R(144 - Math.round(h * .16), y, Math.round(h * .32), 1, y % 5 < 3 ? "#DDBC88" : "#CDA873"); }
    for (let i = 0; i < 120; i++){ const q = hash(i, 15, 513), y = 118 + (q >>> 9) % 89, h = 6 + (y - 112) * .45, x = Math.round(144 - h + 2 + q % Math.max(1, h * 2 - 4)); P(x, y, i % 3 ? "#A9845A" : "#EDD3A4"); if (i % 11 === 0){ R(x, y, 3, 2, "#9A8C8E"); R(x, y, 2, 1, "#D0C2B2"); } }
    for (let y = 116; y < 208; y += 5){ const h = 6 + (y - 112) * .45; tufo45(Math.round(144 - h - 1), y + 2, v, 3 + (y - 112) / 18); tufo45(Math.round(144 + h), y + 4, v, 3 + (y - 112) / 18); }
  },
  anim(tm){
    // fileiras de flores, das pequenas lá atrás às grandes na frente (balançam com o vento)
    const v = verdes45("verao"), fl = [[127, 8, 1, 4], [134, 10, 2, 6], [143, 12, 3, 9], [154, 15, 4, 12], [168, 19, 5, 16], [185, 24, 6, 21], [205, 31, 7, 27]];
    fl.forEach(([by, passo, n, h], L) => {
      if (L === 4) espantalho45(52, 170, tm);
      const meio = 7 + (by - 112) * .45 + n, img = girassol45(n);
      for (let i = -1; i * passo < 300; i++){ const q = hash(i + 5, L, 514), x = i * passo + (L % 2) * (passo >> 1) + q % 3; if (Math.abs(x - 144) < meio) continue; if (L === 4 && Math.abs(x - 52) < 12) continue;
        const y = by + (q >>> 4) % 3, s = Math.round(Math.sin(tm / 850 + x * .045 + L) * (L > 2 ? 1.3 : .7)), hh = h + (q >>> 7) % (2 + L), e = L > 3 ? 2 : 1; R(x, y - hh + 2, e, hh - 2, v.ramp[2]); if (e > 1) R(x, y - hh + 2, 1, hh - 2, v.ramp[3]);
        if (L > 1){ const w = Math.min(7, 2 + L), yy = y - Math.round(hh * .42); for (const [sx, dy] of [[-1, 0], [1, 3]]) for (let k = 0; k < w; k++){ const a = Math.round(Math.sin((k + 1) / (w + 1) * Math.PI) * (L > 3 ? 2.2 : 1.2)); R(x + (sx > 0 ? e + k : -1 - k), yy + dy - a - (k >> 1), 1, a + 1, k % 3 === 2 ? v.ramp[2] : sx < 0 ? v.ramp[4] : v.ramp[3]); } }
        ctx.drawImage(img, x - n - 1 + s + (e > 1 ? 1 : 0), y - hh - n - 1); } });
    for (let k = 0; k < 3; k++){ const x = Math.round(144 + Math.sin(tm / 900 + k * 2.1) * 90), y = Math.round(136 + k * 9 + Math.sin(tm / 380 + k) * 9); if (k === 1) borboleta45(x, y, tm, 2); else { R(x, y, 3, 2, "#F0C868"); P(x + 1, y, "#4A3448"); P(x + 3, y + 1, "#4A3448"); P(x + 1, y - 1 - Math.floor(tm / 70) % 2, "#FFFFFF"); } }
  }
};
function espantalho45(x, by, tm){
  const s = Math.round(Math.sin(tm / 900) * .8); poe45(peca45("espant", 33, 44, () => { const p = tons43("#A9805A"), c = tons43("#6E8298"), k = tons43("#D9B36A"), h = tons43("#8A5A40"); R(15, 18, 3, 26, p.m); R(15, 18, 1, 26, p.l); R(1, 21, 31, 2, p.m); R(1, 21, 31, 1, p.l);
    R(8, 19, 17, 6, c.m); R(8, 19, 17, 1, c.l); R(10, 25, 13, 10, c.m); R(10, 25, 1, 10, c.l); R(22, 25, 1, 10, c.d); R(10, 33, 13, 2, c.d); for (let i = 0; i < 13; i += 4) R(10 + i, 25, 1, 9, "#C4565E"); R(10, 28, 13, 1, "#C4565E"); R(13, 29, 4, 4, "#E9C46A"); for (const a of [5, 6, 7, 25, 26, 27]) R(a, 20 + a % 2, 1, 5, k.m); for (let i = 0; i < 12; i += 2) R(11 + i, 35, 1, 3, k.m);
    R(12, 9, 9, 9, k.m); R(12, 9, 2, 9, k.l); R(19, 10, 2, 8, k.d); P(14, 12, "#3A2A30"); P(18, 12, "#3A2A30"); R(14, 15, 5, 1, "#8A4A3C"); P(15, 14, "#8A4A3C"); P(17, 16, "#8A4A3C"); R(8, 8, 17, 2, h.m); R(8, 8, 17, 1, h.l); R(12, 2, 9, 6, h.m); R(12, 2, 9, 1, h.ll); R(12, 6, 9, 2, "#C4565E"); }), x - 16 + s, by - 44);
  mapa43(x + 10 + s, by - 28, Math.floor(tm / 1400) % 4 ? ["..oo.", ".oWoy", "ooob.", ".oo.."] : ["...oo", "..oWoy", "oooob.", ".oo..."], { o: "#2F2937", W: "#FFFFFF", b: "#443C4E", y: "#E3A233" }); // corvo de folga
}

// ---- luzinhas ----
function linha45(x0, y0, x1, y1, c, w){ const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)); for (let i = 0; i <= n; i++) R(Math.round(x0 + (x1 - x0) * i / n), Math.round(y0 + (y1 - y0) * i / n), w || 1, 1, c); }
function halo45(x, y, r, cc, a){ ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = clamp(a, 0, 1); const q = r * .7; ctx.drawImage(luzSpr(cc, r, 1), x - q, y - q, q * 2, q * 2); ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over"; }
const rgb45 = c => hexRGB(c).join(",");
function luzinhas45(l, tm, k, passo){ const on = Math.floor(tm / (passo || 420)); l.forEach(([x, y, c], i) => { const a = (on + i) % 3 !== 0; P(x, y, a ? mix(c, "#FFFFFF", .55) : mix(c, "#5A4268", .3)); if (a && k > .3){ P(x, y - 1, c); P(x, y + 1, c); P(x - 1, y, c); P(x + 1, y, c); if (i % 2) halo45(x + .5, y + .5, 7, rgb45(c), .5 * k); } }); }

// =====================================================================
// PARQUE DE DIVERSÕES
// =====================================================================
const RODA45 = { cx: 200, cy: 80, r: 52 }; // centro e raio da roda-gigante
const CAVALO45 = ["..........oo....", ".........owwo...", "........oMwwwo..", ".......oMwwkwwo.", "......oMMwwwwwo.", ".o....oMwwwooo..", "oToooooowwwo....", "oTowwwsssswwo...", "oTowwwsSSswwo...", ".oowwwwsswwwo...", "..owwdwwwdwwo...", "..owdooooodwo...", ".owdo....odwo...", ".owo......owo...", ".oo........oo..."];
const CORES_PARQUE45 = ["#D2645A", "#5F9AC8", "#E9B64C", "#6FB08A"];
const trilho45 = x => 112 - Math.sin((x + 8) / 24) * 26 - Math.sin((x + 34) / 12) * 9; // montanha-russa
const varal45 = [], circo45 = [];
for (let k = 0; k < 37; k++) varal45.push([k * 8, Math.round(6 + Math.sin((k * 8 % 96) / 96 * Math.PI) * 11), ["#FFD98A", "#F59AB4", "#8FD8B8", "#8FC0F0"][k % 4]]);
for (let k = 0; k < 14; k++) circo45.push([18 + k * 7, 124 + Math.round(Math.sin(k / 13 * Math.PI) * 3), k % 2 ? "#FFD98A" : "#F59AB4"]);
CENAS.parque = {
  ceu: "#BE92B2",
  bg(){
    const v = verdes43(), c1 = "#9A8AB8", c2 = "#C6B2D0";
    for (let x = -4; x < 172; x++){ const y = Math.round(trilho45(x)); if (((x % 9) + 9) % 9 === 0){ R(x, y + 2, 1, 162 - y, c1); linha45(x, y + 10, x + 9, Math.round(trilho45(x + 9)) + 24, mix(c1, "#C8B4CE", .35)); if (y < 118) linha45(x, y + 34, x + 9, Math.round(trilho45(x + 9)) + 50, mix(c1, "#C8B4CE", .35)); } }
    for (let x = -4; x < 172; x++){ const y = Math.round(trilho45(x)); P(x, y, "#EADCEA"); P(x, y + 1, c2); P(x, y + 3, c1); if (x % 3 === 0) P(x, y + 2, c1); }
    for (let x = -10, i = 0; x < 288; i++){ const q = hash(i, 1, 520), w = 26 + q % 12; ctx.drawImage(massa43("pq" + w + estacao(), w, 22, [[w * .3, 13, 8, 0], [w * .7, 11, 9, 1], [w * .5, 17, 8, 0]], v.ramp, { folha: 1, s: w, cont: v.cont }), x, 146 + q % 4); x += w - 8; }
    // chão de pedrinhas claras
    const t = tons43("#D9BE9C"); R(0, 165, 288, 43, mix(t.m, "#5A4268", .22)); for (let l = 0, y = 166; y < 208; l++){ const h = 4 + Math.round(l * .7), w = 11 + l * 3; for (let x = -((l % 2) * (w >> 1)); x < 288; x += w){ const q = hash(x + 40, l, 521) % 7, m = q < 2 ? mix(t.m, t.d, .3) : q > 5 ? mix(t.m, "#E79AAE", .22) : t.m; R(x, y, w - 1, h - 1, m); R(x, y, w - 1, 1, mix(m, "#FFF6DC", .35)); } y += h; } R(0, 165, 288, 2, SOMB43);
    for (let i = 0; i < 60; i++){ const q = hash(i, 17, 522); R(q % 288, 172 + (q >>> 9) % 34, 1 + i % 2, 1, ["#D2645A", "#5F9AC8", "#E9B64C", "#F59AB4"][i % 4]); }
    // roda-gigante: aro duplo, pés e bilheteria
    const { cx, cy, r } = RODA45, f = tons43("#C9BDD6"); for (const [a, b] of [[-19, 0], [19, 0]]) linha45(cx + a * .1, cy, cx + a, 166, f.dd, 2);
    for (let a = 0; a < Math.PI * 2; a += .008) for (const [q, c] of [[r + 1.6, f.o], [r + .6, f.ll], [r - .4, f.m], [r - 1.6, f.o], [r - 6, f.d], [r - 6.9, f.dd], [20, f.l], [19, f.d]]) P(Math.round(cx + Math.cos(a) * q), Math.round(cy + Math.sin(a) * q), c);
    for (const s of [-1, 1]){ for (let i = 0; i <= 88; i++){ const x = Math.round(cx + s * i * .3); R(x - 2, cy + i, 6, 1, f.o); R(x - 1, cy + i, 4, 1, f.m); R(x - 1, cy + i, 1, 1, f.ll); R(x + 2, cy + i, 1, 1, f.d); } } for (const y of [112, 134]){ const w = Math.round((y - cy) * .3); R(cx - w, y, w * 2 + 2, 4, f.o); R(cx - w + 2, y + 1, w * 2 - 2, 2, f.m); R(cx - w + 2, y + 1, w * 2 - 2, 1, f.ll); }
    { const c = tons43("#8C7296"), b = tons43("#E9B64C"); R(cx - 17, 169, 36, 2, SOMB43); caixa44(cx - 16, 150, 33, 19, c); for (let i = 0; i < 33; i += 8) R(cx - 16 + i, 158, 4, 11, c.l); R(cx - 9, 153, 19, 9, "#3A2F44"); R(cx - 8, 154, 17, 7, "#F6DFA8"); R(cx - 8, 154, 17, 2, "#C99A5E"); R(cx - 11, 162, 23, 3, b.o); R(cx - 10, 162, 21, 2, b.l); toldo43(cx - 18, 37, 140, "#D2645A", "#F6EBD8"); pixHeart(cx - 2, 156, "#D2645A"); }
    // carrossel: plataforma, coluna de espelhos e lona
    { const o = tons43("#E9B64C"), v2 = tons43("#C4504A"), m = 62; R(16, 164, 94, 3, SOMB43); elipse43(m, 159, 47, 6, v2.o); elipse43(m, 157, 47, 6, v2.o); elipse43(m, 158, 46, 5, v2.d); elipse43(m, 155, 46, 5, o.o); elipse43(m, 154, 45, 5, "#E8D2B0"); elipse43(m, 153, 40, 3, "#F4E4C8"); for (let i = -42; i < 44; i += 7){ const y = 158 + Math.round(4 * Math.sqrt(Math.max(0, 1 - i * i / 2116))); R(m + i, y - 1, 3, 2, o.l); }
      R(m - 9, 120, 19, 34, v2.o); R(m - 8, 120, 17, 33, o.m); R(m - 8, 120, 2, 33, o.ll); R(m + 7, 120, 2, 33, o.d); for (const a of [-5, 1]){ R(m + a, 126, 5, 20, v2.o); R(m + a + 1, 127, 3, 18, "#A9CDD2"); R(m + a + 1, 127, 1, 18, "#E8F4F0"); }
      poe45(peca45("lona", 107, 34, () => { const A = tons43("#E58398"), B = tons43("#F9EFE0"); for (let y = 0; y < 26; y++){ const w = Math.round(3 + 49 * Math.pow(y / 25, 1.25)); for (let i = -w; i <= w; i++){ const u = i / (w + .5) * .5 + .5, g = Math.floor(u * 11), t = g % 2 ? B : A; P(53 + i, y, u < .3 ? t.l : u > .72 ? t.d : t.m); } }
        for (let g = 0; g < 13; g++){ const t = g % 2 ? tons43("#E9B64C") : tons43("#C4504A"), x = 1 + g * 8, y = 26 + Math.round(Math.sin(g / 12 * Math.PI) * 2.4); R(x, y - 3, 9, 6, t.m); R(x, y - 3, 9, 1, t.ll); R(x + 1, y + 3, 7, 1, t.m); R(x + 2, y + 4, 5, 1, t.d); } }), 9, 98);
      R(61, 86, 2, 13, o.o); R(62, 86, 1, 12, o.l); mapa43(63, 86, ["rrrr...", "RRRRrr.", "rrrrrrr", "ddddd..", "dd....."], { r: v2.m, R: v2.l, d: v2.d }); }
    // barraca de algodão-doce
    { const p = tons43("#E79AAE"), m = MAD43, x = 238; R(x, 169, 46, 2, SOMB43); R(x, 128, 44, 24, m.o); R(x + 1, 129, 42, 22, "#7E5B52"); R(x + 1, 129, 42, 8, "#B98658"); R(x + 1, 137, 42, 2, "#D8A868"); caixa44(x, 150, 44, 18, p); for (let i = 0; i < 44; i += 11){ R(x + i + 5, 151, 6, 17, "#F9EFE0"); R(x + i + 5, 167, 6, 1, "#CDBBA0"); } R(x - 2, 147, 48, 4, m.o); R(x - 1, 148, 46, 2, m.l); R(x - 1, 148, 46, 1, m.ll);
      [[4, "#F2A9BC"], [13, "#A9CBEA"], [22, "#F2A9BC"], [31, "#CDB2E0"], [39, "#F2A9BC"]].forEach(([a, c]) => { algodao45(x + a, 146, c); }); toldo43(x - 3, 50, 120, "#E58398", "#F9EFE0"); R(x + 20, 112, 3, 9, m.o); ctx.drawImage(massa43("algG", 24, 17, [[8, 9, 6, 0], [15, 8, 7, 1], [12, 11, 6, 2], [19, 11, 4.5, 0]], ["#C97E9C", "#E79AB4", "#F6BECB", "#FFE2E6"], { cont: "#6A3A56" }), x + 8, 97); }
    // cordas do varal de luzes
    for (let x = 0; x < 288; x++) P(x, Math.round(5 + Math.sin((x % 96) / 96 * Math.PI) * 11), "#4A3F62"); for (const [x, y] of varal45) R(x, y - 1, 1, 1, "#4A3F62");
  },
  anim(tm){
    // carrinhos na montanha-russa
    { const u = (tm / 26) % 260 - 40; for (let k = 0; k < 4; k++){ const x = Math.round(u - k * 8); if (x < -8 || x > 170) continue; const y = Math.round(trilho45(x)); R(x - 3, y - 5, 7, 5, "#4A3448"); R(x - 2, y - 4, 5, 3, k % 2 ? "#D2645A" : "#E9B64C"); P(x - 1, y - 6, "#8A5A48"); P(x + 1, y - 6, "#E9C29C"); } }
    const { cx, cy, r } = RODA45, a0 = tm / 5000, f = tons43("#C9BDD6");
    for (let k = 0; k < 16; k++){ const a = a0 + k * Math.PI / 8, c = Math.cos(a), s = Math.sin(a), a2 = a + Math.PI / 16; if (k % 2 === 0) for (let q = 5; q < r - 6; q += .9) P(Math.round(cx + c * q), Math.round(cy + s * q), q % 6 < 3 ? f.l : f.m); linha45(Math.round(cx + c * (r - 6)), Math.round(cy + s * (r - 6)), Math.round(cx + Math.cos(a2) * (r - 1)), Math.round(cy + Math.sin(a2) * (r - 1)), f.d); }
    disco(cx, cy, 6, f.o); disco(cx, cy, 5, "#E9B64C"); disco(cx - 1, cy - 1, 3, "#FBE3A0"); pixHeart(cx - 2, cy - 2, "#D2645A");
    for (let k = 0; k < 8; k++){ if (k === 0 && rodaAgora()) continue; const a = a0 + k * Math.PI / 4 + Math.PI / 8; cabine45(Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r), CORES_PARQUE45[k % 4]); }
    for (let k = 0; k < 4; k++){ const hx = 26 + k * 20, hy = 136 + Math.round(Math.sin(tm / 300 + k * 1.5) * 3), c = tons43(CORES_PARQUE45[k]); R(hx + 3, 127, 2, 28, "#A9793A"); R(hx + 3, 127, 1, 28, "#F6DFA0"); mapa43(hx - 4, hy - 6, CAVALO45, { o: "#4A3448", w: "#FBF5EA", d: "#D3C6CE", M: c.m, T: c.m, s: c.m, S: c.ll, k: "#3A2A30" }); }
    // balões
    [[-13, 34, 0], [-6, 42, 1], [2, 46, 2], [10, 40, 3], [15, 31, 0], [-1, 33, 3], [6, 29, 1]].forEach(([dx, h, c], i) => { const s = Math.round(Math.sin(tm / 1100 + i * .8) * 1.6), x = 121 + dx + s, y = 168 - h - 12, t = tons43(CORES_PARQUE45[c]); linha45(x + 2, y + 9, 121, 160, "rgba(74,63,98,.55)"); mapa43(x - 1, y, [".ooooo.", "olllmmo", "olWlmmo", "olllmdo", "ommmmdo", ".ommdo.", "..oo o."], { o: t.o, l: t.l, m: t.m, d: t.d, W: "#FFFFFF" }); });
    { const m = MAD43; R(116, 168, 12, 2, SOMB43); R(117, 160, 9, 8, m.o); R(118, 161, 7, 6, m.m); R(118, 161, 7, 1, m.ll); R(120, 157, 3, 4, m.o); }
  },
  luzes: () => [[62, 128, 52, "255,206,150", .85], [260, 138, 42, "255,206,150", .85], [200, 156, 30, "255,214,160", .7], [200, 80, 62, "255,190,200", .35], [100, 6, 50, "255,214,170", .3], [220, 6, 50, "255,214,170", .3]],
  brilho(tm, k){
    luzinhas45(varal45, tm, k, 900); luzinhas45(circo45, tm, k, 260); const { cx, cy, r } = RODA45, a0 = tm / 5000, l = []; for (let i = 0; i < 24; i++){ const a = a0 + i * Math.PI / 12; l.push([Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r), i % 2 ? "#FFD98A" : "#F59AB4"]); } luzinhas45(l, tm, k, 300);
  }
};
function cabine45(gx, gy, cor){ poe45(peca45("cab" + cor, 13, 14, () => { const t = tons43(cor); R(6, 0, 1, 3, "#8C8494"); R(4, 2, 5, 1, t.ll); R(2, 3, 9, 1, t.l); R(1, 4, 11, 1, t.m); R(1, 5, 11, 4, "#5F8AA0"); R(1, 5, 11, 1, "#46697E"); P(4, 6, "#C6E2E2"); P(3, 7, "#C6E2E2"); R(1, 5, 1, 4, t.d); R(11, 5, 1, 4, t.d); R(6, 5, 1, 4, t.d); R(0, 9, 13, 4, t.m); R(0, 9, 13, 1, t.ll); R(0, 12, 13, 1, t.d); R(1, 13, 11, 1, t.dd); R(5, 10, 3, 2, "#FBF1DA"); }), gx - 6, gy - 1); }
function algodao45(x, by, c){ const t = tons43(c); R(x, by - 5, 1, 6, "#F9EFE0"); mapa43(x - 3, by - 12, ["..ooo..", ".ollmo.", "olllmmo", "ollmmmo", "olmmmdo", ".ommdo.", "..ooo.."], { o: mix(c, "#6A3A56", .55), l: t.ll, m: t.m, d: mix(c, "#8A5A80", .25) }); }

// =====================================================================
// CIDADE
// =====================================================================
const NEON45 = { C: [".###.", "#...#", "#....", "#....", "#....", "#...#", ".###."], I: ["###", ".#.", ".#.", ".#.", ".#.", ".#.", "###"], N: ["#...#", "##..#", "##..#", "#.#.#", "#..##", "#..##", "#...#"], E: ["#####", "#....", "#....", "####.", "#....", "#....", "#####"] };
function letreiro45(txt, x, y, fn){ for (const ch of txt){ const g = NEON45[ch]; g.forEach((l, j) => { for (let i = 0; i < l.length; i++) if (l[i] === "#") fn(x + i * 2, y + j * 2); }); x += g[0].length * 2 + 3; } }
let cidJan45 = [], cidLonge45 = [];
function janCid45(x, y, w, h, m, g){ R(x - 1, y - 1, w + 2, h + 2, m.o); R(x, y, w, h, g || "#4F7389"); R(x, y, w, 1, "#3B5670"); for (let k = 0; k < Math.min(w, h - 1); k++) P(x + w - 1 - k, y + 1 + k, "#8FB9C6"); R(x - 1, y + h + 1, w + 2, 1, m.ll); cidJan45.push([x, y, w, h, hash(x, y, 523)]); }
function carrosCid45(tm){ return [[Math.round((tm / 15) % 470) - 70, 207, CORES_CARRO[1 + Math.floor(tm / 7050) % 5], false], [Math.round(360 - (tm / 19 + 150) % 520), 197, CORES_CARRO[Math.floor((tm + 2850) / 9880) % 6], true]]; }
CENAS.cidade = {
  ceu: "#A8D8EC",
  bg(){
    cidJan45 = []; cidLonge45 = []; const T1 = tons43("#B5715A"), T2 = tons43("#D3BE9C"), T3 = tons43("#8C7296"), T4 = tons43("#5F86A8"), T5 = tons43("#A9644E"), cr = CREME43;
    for (const [z, cor, luz, alt, larg] of [[0, "#B4C8DA", "#C8DAE4", 86, 19], [1, "#94AFC6", "#AEC6D4", 62, 17]]) for (let x = -6, i = 0; x < 288; i++){ const q = hash(i, z, 524), w = larg - 4 + q % 9, h = alt - 16 + (q >>> 5) % 40, y = 150 - h; R(x, y, w, h, cor); R(x, y, 1, h, luz); if (q % 3 === 0) R(x + 3, y - 4, w - 7, 4, cor); if (q % 4 === 0) R(x + (w >> 1), y - 10, 1, 10, cor); for (let yy = y + 4; yy < 140; yy += 5) for (let xx = x + 3; xx < x + w - 3; xx += 4) if (hash(xx, yy, 525) % 3){ R(xx, yy, 2, 2, luz); cidLonge45.push([xx, yy, hash(xx, yy, 526)]); } x += w + (q >>> 9) % 4; }
    // cinco prédios da avenida
    parede43(-6, 62, 52, 108, "#B5715A", "tijolo"); cornija43(-7, 54, 61, tons43("#8A5A40"), 1); for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) janCid45(-1 + i * 12, 70 + j * 14, 6, 8, cr);
    for (let j = 0; j < 3; j++){ R(9, 81 + j * 14, 28, 1, "#4B4658"); R(9, 77 + j * 14, 28, 1, "#6E6880"); for (let i = 0; i < 28; i += 3) R(9 + i, 77 + j * 14, 1, 4, "#4B4658"); linha45(12 + (j % 2) * 20, 82 + j * 14, 32 - (j % 2) * 20, 91 + j * 14, "#4B4658"); }
    parede43(54, 22, 36, 30, "#D3BE9C", "reboco"); cornija43(53, 38, 21, T2, 1); R(71, 4, 2, 16, "#4B4658"); R(71, 4, 1, 16, "#8C8494"); parede43(49, 44, 46, 126, "#D3BE9C", "reboco"); cornija43(48, 48, 43, T2, 1); for (let i = 0; i < 3; i++) janCid45(59 + i * 10, 28, 5, 9, T2); for (let j = 0; j < 5; j++) for (let i = 0; i < 4; i++) janCid45(53 + i * 11, 52 + j * 14, 5, 9, T2); for (const x of [48, 93]){ R(x, 44, 3, 80, T2.d); R(x, 44, 1, 80, T2.l); }
    parede43(192, 38, 44, 132, "#5F86A8", "reboco"); R(191, 33, 46, 6, T4.o); R(192, 34, 44, 4, T4.m); R(192, 34, 44, 1, T4.ll); R(204, 25, 14, 8, T4.o); R(205, 26, 12, 7, T4.d); R(205, 26, 12, 1, T4.l); for (let j = 0; j < 9; j++) for (let i = 0; i < 4; i++) janCid45(195 + i * 10, 42 + j * 9, 8, 5, T4, "#6E9FB6");
    parede43(238, 66, 54, 104, "#A9644E", "tijolo"); cornija43(237, 56, 65, tons43("#6E4A3C"), 1); for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) janCid45(243 + i * 12, 74 + j * 13, 6, 8, cr);
    poe45(peca45("caixadagua", 20, 28, () => { const m = tons43("#A9805A"); for (let j = 0; j < 7; j++) R(9 - Math.round(j * 1.4), j, 2 + Math.round(j * 2.8), 1, j < 2 ? m.ll : m.d); R(1, 7, 18, 13, m.m); for (let i = 0; i < 18; i += 3) R(1 + i, 7, 1, 13, m.d); R(1, 7, 3, 13, m.l); R(16, 7, 3, 13, m.d); R(1, 10, 18, 1, "#6E6578"); R(1, 16, 18, 1, "#6E6578"); for (const a of [2, 9, 16]) R(a, 20, 2, 8, "#6E6578"); }), 256, 32);
    // cinema
    parede43(98, 76, 92, 94, "#8C7296", "reboco"); cornija43(97, 94, 75, T3, 1); for (const [x, w] of [[98, 6], [184, 6]]){ R(x, 78, w, 48, T3.l); R(x, 78, 1, 48, T3.ll); R(x + w - 1, 78, 1, 48, T3.d); } R(112, 80, 64, 22, T3.o); R(113, 81, 62, 20, "#3A2F50"); R(113, 81, 62, 1, "#5A4A72"); letreiro45("CINE", 121, 84, (x, y) => { R(x, y, 2, 2, "#C97E9C"); P(x, y, "#F6BECB"); });
    R(100, 104, 88, 16, "#4A2A34"); R(101, 105, 86, 14, "#C4504A"); R(101, 105, 86, 1, "#F09A8A"); R(106, 108, 76, 8, "#F6EBD8"); for (const [a, b, w] of [[112, 110, 26], [142, 110, 34], [118, 113, 16], [138, 113, 30]]) R(a, b, w, 1, "#6E5A62"); pixHeart(107, 109, "#C4504A"); R(100, 120, 88, 3, SOMB43);
    R(100, 124, 88, 46, "#5A3B4A"); R(101, 125, 86, 45, "#A8566A"); for (let x = 101; x < 187; x += 6) R(x, 125, 1, 45, "#8E4A60"); R(101, 125, 86, 3, SOMB43);
    for (const [x, c, f] of [[105, "#5F86A8", 0], [167, "#E9B64C", 1]]){ R(x - 1, 132, 17, 25, "#3A2F44"); R(x, 133, 15, 23, "#E9B64C"); R(x + 1, 134, 13, 21, c); if (f) mapa43(x + 3, 138, ["....r....", "...rRr...", "rrrrrrrrr", ".rrrrrrr.", "..rrrrr..", "..rr.rr..", ".rr...rr."], { r: "#C4504A", R: "#F6BECB" }); else { pixHeart(x + 5, 140, "#F6BECB"); R(x + 3, 146, 9, 1, "#DCE8EE"); R(x + 4, 148, 7, 1, "#DCE8EE"); } }
    portaVidro43(144, 170, 36, tons43("#C99A4C"), { duas: 1, h: 40, fundo: "#D9A868" });
    // lojas do térreo
    const loja = (x, w, m, a, b, dentro, fundo) => { R(x, 126, w, 44, m.o); R(x, 127, w, 43, m.d); R(x, 127, w, 1, m.l); vitrine43(x + 5, 142, w - 27, 20, m, fundo || "#C79A62", () => dentro(x + 5, 142, w - 27)); portaVidro43(x + w - 11, 170, 15, m, { h: 31, fundo: "#D9A868" }); toldo43(x, w, 126, a, b); };
    loja(-4, 50, tons43("#D98AA0"), "#E58398", "#F9EFE0", (x, y) => { for (const [i, c] of [[2, "#F6BECB"], [9, "#8A5A48"], [16, "#CFE6B8"]]){ mapa43(x + i, y + 6, ["..ooo..", ".olmmo.", "olmmmmo", "ommmmdo", ".ooooo.", ".owyyo.", "..oyo..", "..oyo..", "...o..."], { o: "#5A3B3A", l: "#FFFDF6", m: c, d: mix(c, "#5A4268", .25), w: "#F0C98A", y: "#D9A05C" }); } });
    loja(48, 48, tons43("#5C7F6A"), "#4B7F5C", "#F0E4CC", (x, y, w) => { for (const yy of [y + 9, y + 18]) { R(x, yy, w, 1, "#5A3B3A"); for (let i = 0; i < w - 1; i++){ const q = hash(i + x, yy, 527) % 5; R(x + i, yy - 5 - q % 3, 1, 5 + q % 3, ["#C4504A", "#5F86A8", "#E9B64C", "#6FB08A", "#8C7296"][(i >> 1) % 5]); } } });
    loja(192, 44, tons43("#46597A"), "#5F86A8", "#F0E4CC", (x, y) => { mapa43(x + 4, y + 2, ["......oo", "......oo", "......mm", "......mm", "......mm", "...oo.mm", "..orroRo", ".orrrrro", "..orkrro", ".orrkrro", "orrrrrrr", "orrrrrro", ".orrrro.", "..oooo.."], { o: "#5A2B33", m: "#6A4934", r: "#D2645A", R: "#D2645A", k: "#3A2A30" }); }, "#7FA0B8");
    loja(238, 52, tons43("#8A5A40"), "#C4504A", "#F0E4CC", (x, y) => { mapa43(x + 4, y + 3, ["ooooooooooooo", "occccccccccco", "oyyyryyyyyyyo", ".oyyyyyryyyo.", ".oyryyyyyyyo.", "..oyyyyryyo..", "..oyyryyyyo..", "...oyyyyyo...", "...oyryyyo...", "....oyyyo....", "....oyyyo....", ".....oyo.....", "......o......"], { o: "#5A3B3A", c: "#C98A4C", y: "#F2CE7A", r: "#C4504A" }); });
    // calçada, meio-fio e asfalto
    const s = tons43("#BDB0A8"); R(0, 170, 288, 13, mix(s.m, "#5A4268", .3)); for (const [l, y, h] of [[0, 170, 4], [1, 175, 7]]) for (let x = -(l * 9); x < 288; x += 18){ const q = hash(x + 20, l, 528) % 4; R(x, y, 17, h, [s.m, mix(s.m, s.l, .3), mix(s.m, s.d, .2), s.m][q]); R(x, y, 17, 1, mix(s.m, "#FFF6DC", .3)); } R(0, 170, 288, 2, SOMB43);
    const p = PEDRA43; R(0, 182, 288, 4, p.o); for (let x = 0; x < 288; x += 22){ R(x, 182, 21, 3, p.m); R(x, 182, 21, 1, p.ll); }
    R(0, 186, 288, 22, "#57505F"); for (let i = 0; i < 130; i++){ const q = hash(i, 13, 529), x = q % 284, y = 187 + (q >>> 11) % 20; if (i % 2) R(x, y, 3 + q % 4, 1, i % 3 ? "#4E4757" : "#625A69"); else P(x, y, "#6C6472"); } R(0, 186, 288, 2, "rgba(30,18,46,.34)"); for (let x = 8; x < 288; x += 30){ R(x, 197, 15, 2, "#D8C184"); R(x, 198, 15, 1, "#B9A06E"); }
    // árvores em vaso, postes, lixeira e hidrante
    for (const x of [97, 190]){ arvoreta45(x, 172, 30, x); R(x - 7, 168, 14, 9, "#5A3B3A"); R(x - 6, 169, 12, 7, "#A9644E"); R(x - 6, 169, 12, 1, "#D79A84"); R(x - 6, 175, 12, 1, "#7E4A44"); }
    lampiaoPraca44(64, 176); lampiaoPraca44(224, 176);
    mapa43(28, 164, ["..ooo..", ".orRro.", "ooooooo", ".orrdo.", "oorrdoo", "ororrdo", "oorrdoo", ".orrdo.", ".orrdo.", ".orrdo.", "ooooooo", "orrrrdo", "ooooooo"], { o: "#5A2B33", r: "#D2645A", R: "#F6B0A0", d: "#A8484A" });
    { const oy = oyCena(), dd = ctx.getImageData(0, 0, 288, 150 + oy).data; cidLonge45 = cidLonge45.filter(([x, y]) => { if (x < 0 || x > 286) return false; const p = ((y + oy) * 288 + x) * 4, c = [dd[p], dd[p + 1], dd[p + 2]].join(); return c === "200,218,228" || c === "174,198,212"; }); } // some a que ficou atrás de outro prédio
    mapa43(252, 163, [".oooooooo.", "olllllllmo", "oooooooooo", ".ommmmmdo.", ".omdmdmdo.", ".omdmdmdo.", ".omdmdmdo.", ".omdmdmdo.", ".omdmdmdo.", ".omdmdmdo.", ".ommmmmdo.", "..oooooo.."], { o: "#2E3A34", l: "#8FB69A", m: "#4B7F5C", d: "#36604A" });
  },
  anim(){},
  frente(tm){ const rd = Math.floor(tm / 90) % 2; for (const [x, by, cor, esq] of carrosCid45(tm).reverse()){ R(x + 2, by - 1, 30, 2, "rgba(20,14,34,.45)"); ctx.drawImage(spriteCarro43(cor, esq, rd).c, x, by - 15); } },
  luzes: () => [[64, 136, 44, "255,214,150", 1], [224, 136, 44, "255,214,150", 1], [18, 152, 30, "255,196,190", .8], [66, 154, 26, "255,214,150", .7], [144, 112, 46, "255,176,190", .7], [144, 156, 34, "255,214,150", .9], [208, 154, 26, "210,220,255", .7], [262, 154, 30, "255,206,140", .8]],
  brilho(tm, k){
    const c = Math.floor(tm / 5200); ctx.globalAlpha = clamp(k * 1.2, 0, 1);
    for (const [x, y, q] of cidLonge45) if ((q >>> 3) % 5 < 2) R(x, y, 2, 2, q % 6 ? "#D9A85E" : "#8FA6D0");
    for (const [x, y, w, h, q] of cidJan45){ if (((q >>> 4) + ((q >>> 9) % 7 === 0 ? c : 0)) % 5 < 2) continue; const m = q % 9 === 0 ? ["#8FC0E0", "#C6E2F0"] : q % 5 === 0 ? ["#E8965A", "#F6C68A"] : ["#F0BE62", "#FCE6A8"]; R(x, y, w, h, m[0]); R(x, y + 1, w - 1, Math.ceil(h * .5), m[1]); if (q % 4 === 0) R(x, y, 2, h, mix(m[0], "#7A3A50", .4)); if (q % 6 === 1) R(x + w - 3, y + h - 4, 2, 4, mix(m[0], "#4A3040", .6)); }
    ctx.globalAlpha = 1;
    // letreiro de neon, luzes da marquise, faixas de luz no asfalto
    const f = Math.floor(tm / 90) % 47 === 3 ? .35 : 1; ctx.globalAlpha = f; letreiro45("CINE", 121, 84, (x, y) => { R(x, y, 2, 2, "#FF86B4"); P(x, y, "#FFE4EE"); }); ctx.globalAlpha = 1; halo45(144, 91, 46, "255,110,170", .38 * k * f);
    const l = []; for (let i = 0; i < 22; i++) l.push([102 + i * 4, 106, "#FFD98A"], [102 + i * 4, 117, "#FFD98A"]); luzinhas45(l, tm, 0, 240);
    for (const x of [97, 190]) for (let i = 0; i < 9; i++){ const q = hash(i, x, 530); if ((Math.floor(tm / 500) + i) % 4) P(x - 10 + q % 20, 144 + (q >>> 6) % 17, "#FFE9AE"); }
    ctx.globalCompositeOperation = "lighter"; for (const [x, cc, a] of [[64, "120,86,44", .5], [224, "120,86,44", .5], [144, "120,50,80", .5], [20, "110,60,70", .35], [262, "110,70,40", .4]]) for (let j = 0; j < 21; j++){ const w = 12 - Math.abs(j - 8) * .5 + (hash(j, x, 531) % 5); ctx.globalAlpha = a * k * (1 - j / 24); R(Math.round(x - w / 2), 187 + j, Math.round(w), 1, "rgb(" + cc + ")"); } ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
    for (const [x, by, , esq] of carrosCid45(tm)){ const s = esq ? -1 : 1, px = esq ? x + 1 : x + 31; halo45(px + s * 10, by - 5, 20, "255,236,180", .5 * k); halo45(px, by - 6, 7, "255,246,210", .9 * k); halo45(esq ? x + 31 : x + 1, by - 6, 6, "255,80,70", .8 * k); }
  }
};

// =====================================================================
// MONTANHA (férias)
// =====================================================================
function chale45(neve){ // 92x84, porta no meio
  return peca45("chale" + (neve ? 1 : 0), 92, 84, () => {
    const m = tons43("#A9744C"), e = tons43("#7A4E38"), t = tons43("#6E4A52"), p = PEDRA43, cx = 46;
    // chaminé de pedra
    R(66, 4, 12, 40, p.m); for (let j = 0; j < 10; j++) for (let i = 0; i < 3; i++){ const q = hash(i, j, 532) % 3; R(66 + i * 4 + (j % 2) * 2 - 1, 5 + j * 4, 3, 3, [p.m, p.l, p.d][q]); } R(64, 2, 16, 4, p.l); R(64, 2, 16, 1, p.ll); R(64, 5, 16, 1, p.dd); if (neve) R(65, 0, 14, 2, "#FBF7F0");
    // frontão e paredes de toras
    for (let y = 8; y < 74; y++){ const w = y < 44 ? Math.round((y - 8) * .98) : 34; if (w < 1) continue; const f = (y + 2) % 5; R(cx - w, y, w * 2, 1, f === 0 ? m.dd : f === 1 ? m.l : f === 4 ? m.d : m.m); }
    for (let y = 44; y < 73; y += 5) for (const x of [cx - 37, cx + 33]){ R(x, y - 1, 4, 5, m.o); R(x + 1, y, 2, 3, "#D9B084"); P(x + 1, y + 1, "#A9744C"); }
    for (let i = 0; i < 40; i++){ const q = hash(i, 4, 533); R(cx - 32 + q % 60, 46 + (q >>> 7) % 26, 3 + q % 4, 1, m.d); }
    // telhado em duas águas, com tábuas e beiral
    for (let i = 0; i < 46; i++){ const y = 1 + i, w = 9; for (const s of [-1, 1]){ const x = s < 0 ? cx - i - 1 : cx + i - w + 1; for (let k = 0; k < w; k++){ const d = s < 0 ? k : w - 1 - k; P(x + k, y, d === 0 ? t.dd : d === 1 ? t.ll : d < 6 ? (i + (d > 3 ? 2 : 0)) % 6 === 0 ? t.d : s < 0 ? t.l : t.m : d === 6 ? t.d : e.dd); } } }
    if (neve) for (let i = 0; i < 46; i++) for (const s of [-1, 1]){ const h = 3 + hash(i, s + 2, 534) % 3; R(s < 0 ? cx - i - 1 : cx + i - h + 2, 1 + i - 1, h, 2, s < 0 ? "#FBF7F0" : "#D3DAEA"); }
    R(cx - 26, 45, 52, 2, SOMB43L);
    // janela redonda, varanda com jardineira
    disco(cx, 27, 6, e.dd); disco(cx, 27, 5, e.l); disco(cx, 27, 4, "#4F7389"); R(cx - 3, 25, 4, 2, "#8FB9C6"); R(cx, 23, 1, 9, e.l); R(cx - 4, 27, 9, 1, e.l);
    R(cx - 24, 41, 48, 4, e.o); R(cx - 23, 42, 46, 2, e.ll); for (let x = cx - 22; x < cx + 22; x += 4){ R(x, 35, 2, 7, e.o); R(x, 35, 1, 7, e.l); } R(cx - 23, 34, 46, 2, e.o); R(cx - 23, 34, 46, 1, e.ll); const v = verdes43(), g = GRAMAS[estacao()] || GRAMAS.primavera; for (let x = cx - 20; x < cx + 20; x++){ const q = hash(x, 3, 535); if (q % 3) R(x, 43 - q % 3, 1, 2 + q % 3, v.ramp[1 + q % 4]); if (q % 5 === 0) R(x, 42 - q % 2, 1, 1, g.flores[(q >>> 3) % g.flores.length]); }
    // porta e janelas de baixo
    R(cx - 8, 51, 17, 23, e.o); R(cx - 7, 52, 15, 22, e.l); R(cx - 5, 54, 11, 20, "#5F7F6C"); R(cx - 5, 54, 11, 1, "#8FB09A"); for (const x of [cx - 2, cx + 2]) R(x, 55, 1, 19, "#4A6656"); disco(cx, 59, 2, "#F6D88A"); P(cx + 4, 66, "#F0C868");
    for (const x of [cx - 29, cx + 15]){ R(x - 1, 53, 16, 14, e.o); R(x, 54, 14, 12, e.ll); R(x + 1, 55, 12, 10, "#4F7389"); for (let k = 0; k < 8; k++) P(x + 11 - k, 56 + k, "#8FB9C6"); R(x + 7, 55, 1, 10, e.ll); R(x + 1, 59, 12, 1, e.ll); R(x - 2, 66, 18, 3, e.o); R(x - 1, 66, 16, 1, e.l); }
    // base de pedra e deque
    for (let x = cx - 35, i = 0; x < cx + 35; i++){ const q = hash(i, 5, 536), w = 5 + q % 4; R(x, 74, Math.min(w, cx + 35 - x), 6, [p.m, p.l, p.d][q % 3]); R(x, 74, Math.min(w, cx + 35 - x), 1, p.ll); x += w + 1; } R(cx - 11, 74, 23, 10, e.o); for (let j = 0; j < 3; j++){ R(cx - 10, 75 + j * 3, 21, 2, e.l); R(cx - 10, 75 + j * 3, 21, 1, e.ll); }
  });
}
CENAS.montanha = {
  ceu: "#A8D8EC",
  bg(){
    const inv = estacao() === "inverno", v = verdes43(), vp = estacao() === "outono" ? verdes45("inverno") : v, g = inv ? { g: "#E3E6EE", gD: "#C9D0E0", gL: "#F8F6F2", flores: ["#FFFFFF", "#E6EEF2"] } : GRAMAS[estacao()] || GRAMAS.primavera, tom = (k, c) => ({ cont: mix(vp.cont, c || "#A9C3D6", k), ramp: vp.ramp.map(q => mix(q, c || "#A9C3D6", k)) });
    serra45([[18, 52, 70], [96, 26, 92], [186, 14, 104], [270, 40, 84]], 142, "#C3D0E4", "#98A9CC", .46);
    serra45([[-6, 88, 74], [70, 80, 82], [160, 86, 76], [240, 78, 80]], 146, "#93B0B4", "#7898A6", 0);
    for (let x = -6, i = 0; x < 292; i++){ const q = hash(i, 1, 540); pinheiro45(x, 124 + q % 6 - Math.round(Math.sin(x / 40) * 4), 15 + q % 6, q, inv, tom(.55)); x += 6 + q % 4; }
    R(0, 126, 288, 14, mix(vp.ramp[2], "#A9C3D6", .45)); for (let x = -4, i = 0; x < 292; i++){ const q = hash(i, 2, 541); pinheiro45(x, 134 + q % 5, 23 + q % 8, q, inv, tom(.28)); x += 9 + q % 6; }
    // campo
    R(0, 136, 288, 72, g.g); for (let x = 0; x < 288; x++){ const y = 137 - Math.round(Math.sin(x / 31) * 2 + Math.sin(x / 9)); R(x, y, 1, 4, g.g); P(x, y, g.gL); } for (let i = 0; i < 420; i++){ const q = hash(i, 4, 542), x = q % 288, y = 141 + (q >>> 10) % 66; if (i % 3){ P(x, y, g.gL); P(x, y + 1, g.gD); } else R(x, y, 3 + i % 2, 1, g.gD); }
    // lago com reflexo das montanhas
    for (let y = 141; y < 164; y++){ const w = Math.round(70 * Math.sqrt(Math.max(0, 1 - Math.pow((y - 152) / 11.6, 2)))), f = (y - 141) / 23; R(62 - w - 2, y, w * 2 + 4, 1, mix(g.gD, "#5A4268", .3)); R(62 - w, y, w * 2, 1, mix("#8FBFD0", "#4A8CA6", f)); } for (const [px, h, w] of [[36, 9, 22], [88, 13, 30]]) for (let k = 0; k < h; k++){ const y = 142 + k, a = Math.round((1 - k / h) * w); R(px - a, y, a * 2, 1, k > h * .6 ? "#DDE6EC" : "#A9BCD2"); } for (let i = 0; i < 26; i++){ const q = hash(i, 5, 543), y = 144 + (q >>> 8) % 17; R(14 + q % 96, y, 4 + q % 8, 1, i % 2 ? "#BFE0E4" : "#4A86A0"); }
    // píer e canoa
    { const m = MAD43; R(86, 154, 30, 7, m.o); for (let i = 0; i < 28; i += 4){ R(87 + i, 155, 3, 4, m.m); R(87 + i, 155, 3, 1, m.l); } R(88, 160, 3, 5, m.o); R(100, 160, 3, 5, m.o); mapa43(58, 152, ["oo..................oo", "oroo..............ooro", "orrrooooooooooooooorro", ".orRRRRRRRRRRRRRRRRro.", "..orrrrrrrrrrrrrrrdo..", "...oodddddddddddoo...."], { o: "#5A2B33", r: "#C4565E", R: "#E89A8A", d: "#9A404A" }); }
    // caminho de pedra até o chalé, cerca e lenha
    for (let y = 172; y < 208; y++){ const f = (y - 172) / 36, c = 228 - f * f * 34, w = 7 + f * 9; R(Math.round(c - w), y, Math.round(w * 2), 1, mix(g.gD, "#CDB48C", .6)); } for (let i = 0; i < 26; i++){ const q = hash(i, 6, 544), y = 173 + Math.round(i * 1.35), f = (y - 172) / 36, c = 228 - f * f * 34; elipse43(Math.round(c + (q % 3 - 1) * (5 + f * 7)), y, 4, 1, PEDRA43.o); elipse43(Math.round(c + (q % 3 - 1) * (5 + f * 7)), y - 1, 4, 1, [PEDRA43.m, PEDRA43.l, PEDRA43.ll][q % 3]); }
    { const m = MAD43; for (let x = -4; x < 30; x += 15){ R(x, 168, 4, 18, m.o); R(x + 1, 169, 2, 16, m.m); R(x + 1, 169, 1, 16, m.ll); } for (const y of [172, 178]){ R(-4, y, 37, 4, m.o); R(-4, y + 1, 36, 2, m.m); R(-4, y + 1, 36, 1, m.ll); } }
    R(178, 171, 100, 3, SOMB43); { const m = tons43("#A9744C"); for (let j = 0; j < 4; j++) for (let i = 0; i < 5 - (j > 2 ? 1 : 0); i++){ const x = 166 + i * 5 + (j % 2) * 2, y = 170 - j * 4; disco(x, y, 2, m.o); disco(x, y, 1, "#E3C296"); P(x, y, m.d); } R(163, 151, 28, 3, "#5A4456"); R(163, 151, 28, 1, "#8A7488"); }
    for (const [x, by, h, s] of [[-2, 170, 58, 1], [20, 164, 44, 2], [286, 172, 60, 0], [176, 158, 40, 4], [156, 152, 32, 5]]) pinheiro45(x, by, h, s, inv, vp);
    for (const [x, by, w, h, s] of [[114, 168, 17, 11, 2], [270, 194, 22, 13, 4], [6, 200, 20, 12, 6]]) pedra45(x, by, w, h, s); if (!inv) for (const [x, y] of [[40, 200], [96, 196], [120, 204], [262, 206], [180, 203], [24, 206]]) tufo45(x, y, v, 7);
    for (let i = 0; i < 30; i++){ const q = hash(i, 9, 545), x = q % 288, y = 178 + (q >>> 9) % 26; if (Math.abs(x - (228 - Math.pow((y - 172) / 36, 2) * 34)) > 18) flor45(x, y, g.flores[i % g.flores.length]); }
    // roda da fogueira, com toras de sentar
    { const m = tons43("#8A6246"); for (let a = 0; a < 6.3; a += .7) pedra45(Math.round(62 + Math.cos(a) * 12) - 3, Math.round(188 + Math.sin(a) * 4) + 2, 7, 5, Math.round(a * 3)); for (const [x, y] of [[32, 194], [80, 196]]){ R(x, y, 19, 2, SOMB43); R(x - 1, y - 8, 20, 9, m.o); R(x, y - 7, 18, 7, m.m); R(x, y - 7, 18, 2, m.l); R(x, y - 2, 18, 2, m.d); disco(x + 2, y - 4, 3, m.o); disco(x + 2, y - 4, 2, "#DDBE92"); P(x + 2, y - 4, m.d); } }
  },
  anim(tm){
    for (let i = 0; i < 7; i++){ const q = hash(i, Math.floor(tm / 700), 546); R(18 + q % 88, 145 + (q >>> 8) % 15, 3 + q % 4, 1, "#E8F6F4"); }
    // névoa passando entre a mata e o chalé
for (const [y, v, o, w, h, a] of [[116, 95, 0, 74, 4, .3], [119, 95, 34, 50, 3, .3], [124, 140, 210, 82, 4, .26], [127, 140, 250, 46, 3, .3], [111, 120, 300, 58, 3, .22]]) for (const d of [0, 1]){ const x = Math.round(((tm / v + o + d * 230) % 460) - 86); ctx.globalAlpha = a; elipse43(x, y, w, h, "#F4F6F4"); elipse43(x + 6, y - 1, Math.round(w * .7), h - 1, "#FBFAF4"); } ctx.globalAlpha = 1;
    poe45(chale45(estacao() === "inverno"), 182, 88);
    for (let k = 0; k < 5; k++){ const f = (tm / 3600 + k / 5) % 1; ctx.globalAlpha = .6 * (1 - f); disco(Math.round(255 + Math.sin(f * 5 + k) * 3 + f * 9), Math.round(88 - f * 34), 2 + Math.round(f * 4), "#F1EEF0"); } ctx.globalAlpha = 1;
    // fogueira
    const f = Math.floor(tm / 120) % 3; R(56, 186, 13, 3, "#4A3428"); R(58, 184, 9, 2, "#6A4934"); mapa43(57, 172, [["....r......", "...rr...r..", "..rYr..rr..", ".rYYrr.rYr.", ".rYWYrrYYr.", "rYYWWYYWYYr", "rYWWWWWWYYr", ".rYWWWWWYr.", "..rYYWWYr..", "...rrYYrr.."], ["......r....", ".r...rr....", ".rr..rYr...", ".rYr.rYYr..", "rYYr.rYWYr.", "rYWYrYYWWYr", ".rYWWWWWYYr", ".rYWWWWWYr.", "..rYWWYYr..", "...rYYrr..."], [".....r.....", "....rr..r..", ".r.rYYr.rr.", ".rrYYYrrYr.", "rYrYWWYrYYr", "rYYYWWWYWYr", "rYWWWWWWWYr", ".rYWWWWWYr.", "..rYWWYYr..", "...rrYrr..."]][f], { r: "#E0703A", Y: "#F6B24A", W: "#FFF0B0" }); for (let k = 0; k < 4; k++){ const q = (tm / 1500 + k / 4) % 1; P(Math.round(62 + Math.sin(q * 7 + k * 2) * 5), Math.round(172 - q * 22), q < .6 ? "#F6B24A" : "#E0703A"); }
  },
  luzes: () => { const n = estacao() === "inverno" ? .52 : 1; return [[62, 178, 54, "255,170,90", n], [228, 152, 46, "255,206,130", .9 * n], [228, 116, 24, "255,206,130", .7]]; },
  brilho(tm, k){ ctx.globalAlpha = clamp(k * 1.2, 0, 1); for (const [x, y, w, h] of [[201, 143, 6, 4], [208, 143, 5, 4], [201, 148, 6, 5], [208, 148, 5, 5], [245, 143, 6, 4], [252, 143, 5, 4], [245, 148, 6, 5], [252, 148, 5, 5], [225, 113, 3, 2], [229, 113, 3, 2], [225, 116, 3, 2], [229, 116, 3, 2]]){ R(x, y, w, h, "#F0BE62"); R(x, y, w - 1, 2, "#FCE6A8"); } ctx.globalAlpha = 1; halo45(62, 180, 34, "255,170,90", (.4 + Math.sin(tm / 160) * .06) * k); if (k > .6) for (let i = 0; i < 9; i++){ const q = hash(i, 3, 547), a = Math.sin(tm / 700 + i * 2); if (a > .1){ const x = Math.round(20 + q % 250 + Math.sin(tm / 1600 + i) * 9), y = Math.round(150 + (q >>> 8) % 50 + Math.cos(tm / 1300 + i) * 5); P(x, y, "#E9F59A"); halo45(x, y, 6, "210,240,130", a * .5); } } }
};

// =====================================================================
// QUARTOS DAS FÉRIAS (peças do pacote, janela com a vista e a hora de lá)
// =====================================================================
const VISTA45 = { quartoPraia: [101, 18, 86, 82], quartoMontanha: [100, 26, 88, 50], quartoCidade: [92, 20, 104, 60] };
const VISTAS45 = {
  quartoPraia(x, y, w, h){
    const v = verdes45("verao"), longe = v.ramp.map(c => mix(c, "#A9CBD8", .45)); ctx.drawImage(massa43("vila", 40, 14, [[20, 13, 13, 0], [8, 14, 8, 1], [32, 14, 8, 0]], longe, { folha: 1, s: 3, base: 13, grad: .3 }), x + 44, y + 25);
    degrade43(["#3F8FB2", "#54B0C6", "#7CCACC", "#A8DDD0"], x, w, y + 39, y + 62); R(x, y + 39, w, 1, "#8CC6D6"); for (let i = 0; i < 26; i++){ const q = hash(i, 3, 550); R(x + q % w, y + 42 + (q >>> 8) % 18, 4 + q % 5, 1, i % 2 ? "#BEE8E4" : "#347FA2"); } mapa43(x + 18, y + 30, ["...a...", "..aAb..", "..aAb..", ".aaAbb.", "..ooo..", ".occco."], { a: "#FFFDF6", A: "#8C8494", b: "#E9C9C0", o: "#5A3B3A", c: "#D2645A" });
    degrade43(["#EACD9C", "#F2DDB2"], x, w, y + 61, y + h); R(x, y + 60, w, 2, "#FFFDF4"); guardasol45(x + 62, y + 60, 10, 7, "#D2645A", "#F4E8D2", "vista"); R(x + 62, y + 59, 1, 8, "#E9E2DA"); folhaPalma45(x - 3, y + 4, 34, 4, 18, v.ramp); folhaPalma45(x - 2, y + 1, 26, -3, 26, v.ramp);
    const b = tons43("#EFE6D6"); R(x, y + 66, w, 3, b.o); R(x, y + 66, w, 2, b.l); for (let i = 3; i < w; i += 7){ R(x + i, y + 69, 3, h - 69, b.o); R(x + i, y + 69, 2, h - 69, b.m); R(x + i, y + 69, 1, h - 69, b.ll); } // guarda-corpo da varanda
  },
  quartoMontanha(x, y, w, h){
    const inv = estacao() === "inverno", v = estacao() === "outono" ? verdes45("inverno") : verdes43(); serra45([[x + 16, y + 16, 40], [x + 52, y + 5, 50], [x + 84, y + 14, 36]], y + h, "#C3D0E4", "#98A9CC", .5); R(x, y + h - 14, w, 14, inv ? "#E3E6EE" : mix(v.ramp[2], "#A9C3D6", .3)); for (let i = 0; i < 12; i++){ const q = hash(i, 5, 551); pinheiro45(x + 3 + i * 8, y + h - 5 + q % 4, 16 + q % 10, q, inv, v); } R(x, y + h - 4, w, 4, inv ? "#F3F2F4" : (GRAMAS[estacao()] || GRAMAS.primavera).g);
  },
  quartoCidade(x, y, w, h, jan){
    for (const [z, cor, luz, alt] of [[0, "#B4C8DA", "#C8DAE4", 34], [1, "#7F9BB6", "#97B2C8", 22]]) for (let a = x - 5, i = 0; a < x + w; i++){ const q = hash(i, z, 552), b = 11 + q % 8, c = alt + (q >>> 5) % (z ? 18 : 22), yy = y + h - c; R(a, yy, b, c, cor); R(a, yy, 1, c, luz); if (q % 3 === 0) R(a + 2, yy - 3, b - 5, 3, cor); if (q % 4 === 1) R(a + (b >> 1), yy - 8, 1, 8, cor); for (let j = yy + 3; j < y + h - 2; j += 4) for (let k = a + 2; k < a + b - 2; k += 3) if (hash(k, j, 553) % 3){ P(k, j, luz); P(k, j + 1, luz); jan.push([k, j, hash(k, j, 554)]); } a += b + (q >>> 9) % 3; }
  }
};
let visC45 = null, visS45 = "";
function vista45(d, h){
  const [x, y, w, hh] = VISTA45[d], sig = [d, lo.height, Math.round(h * 10), estacao()].join("|");
  if (sig !== visS45 || !visC45){
    visS45 = sig; visC45 = visC45 || document.createElement("canvas"); visC45.width = W * T; visC45.height = lo.height; const k = darkness(h) * 2, jan = [];
    withCtx(visC45.getContext("2d"), 1, () => { ctx.save(); ctx.translate(0, oyCena()); clipRect(x, y, w, hh, () => {
      degrade43(coresCeu43(h, null), x, w, y - 12, y + Math.round(hh * .72)); R(x, y + Math.round(hh * .72), w, hh, coresCeu43(h, null)[5]); if (k < .8){ nuvem43(x + Math.round(w * .5), y + 5, 30, h > 16.6 || h < 7.4 ? 1 : 0); nuvem43(x + 8, y + 14, 20, h > 16.6 || h < 7.4 ? 1 : 0); }
      VISTAS45[d](x, y, w, hh, jan);
      ctx.globalCompositeOperation = "multiply"; R(x, y, w, hh, k < .5 ? mix("#FFFFFF", "#FFC69C", k * 2) : mix("#FFC69C", "#5A549E", (k - .5) * 2)); ctx.globalCompositeOperation = "source-over";
      if (k > .7){ for (let i = 0; i < 16; i++){ const q = hash(i, 4, 555); P(x + q % w, y + 1 + (q >>> 8) % 18, i % 4 ? "#C9C8F0" : "#FFFFFF"); } disco(x + w - 16, y + 9, 5, "#F1E2B4"); disco(x + w - 17, y + 8, 3, "#FFFBEA"); }
      if (k > .3) for (const [a, b, q] of jan) if ((q >>> 3) % 5 < 3){ P(a, b, q % 5 ? "#FCDF94" : "#C6E2F0"); P(a, b + 1, q % 5 ? "#E9A94E" : "#8FC0E0"); }
    }); ctx.restore(); });
  }
  ctx.drawImage(visC45, 0, 0);
}
function cortina45(x, y, h, dir, cor, tm){ // cortina presa de um lado, com pregas; tm = balança de leve
  const t = tons43(cor), s = tm ? Math.sin(tm / 1200) * 1.6 : 0;
  for (let j = 0; j < h; j++){ const f = j / h, w = Math.round(f < .6 ? 15 - f * 13 : 7 + (f - .6) * 17 + s * (f - .6) * 2.4), a = dir > 0 ? x : x - w; R(a - 1, y + j, w + 2, 1, t.o); for (let i = 0; i < w; i++){ const u = (i / w * 4) % 1; P(a + i, y + j, f > .58 && f < .63 ? t.dd : u < .22 ? t.ll : u < .5 ? t.l : u < .8 ? t.m : t.d); } }
  R(dir > 0 ? x - 1 : x - 12, y + h, 13, 1, t.o);
}
function varao45(x0, x1, y){ const m = MAD43; R(x0 - 1, y - 1, x1 - x0 + 2, 4, m.o); R(x0, y, x1 - x0, 2, m.m); R(x0, y, x1 - x0, 1, m.ll); for (const x of [x0 - 3, x1]) { R(x - 1, y - 2, 5, 6, m.o); R(x, y - 1, 3, 4, m.l); } }
function mala45(x, by, w, h, cor){ const t = tons43(cor), l = tons43("#D9B36A"); R(x, by, w, 1, SOMB43); R(x + (w >> 1) - 3, by - h - 3, 7, 4, t.o); R(x + (w >> 1) - 2, by - h - 2, 5, 3, t.dd); caixa44(x, by - h, w, h - 1, t); for (const a of [x + 3, x + w - 5]){ R(a, by - h, 2, h - 1, l.m); R(a, by - h, 1, h - 1, l.ll); } R(x + (w >> 1) - 1, by - h + 2, 3, 2, l.l); }
function quadro45(x, y, w, h, fn){ const m = MAD43; R(x - 3, y - 3, w + 6, h + 6, m.o); R(x - 2, y - 2, w + 4, h + 4, m.m); R(x - 2, y - 2, w + 4, 1, m.ll); R(x - 2, y - 2, 1, h + 4, m.l); R(x - 1, y - 1, w + 2, h + 2, m.dd); clipRect(x, y, w, h, fn); R(x - 2, y + h + 3, w + 5, 1, SOMB43); }
function moldura45(id, m, cruz){ // caixilho da janela por cima do vidro furado
  const [x, y, w, h] = VISTA45[id]; R(x - 5, y - 5, w + 10, h + 10, m.o); R(x - 4, y - 4, w + 8, h + 8, m.m); R(x - 4, y - 4, w + 8, 1, m.ll); R(x - 4, y - 4, 1, h + 8, m.l); R(x + w + 3, y - 4, 1, h + 8, m.d); R(x - 1, y - 1, w + 2, h + 2, m.dd); vidro44(x, y, w, h);
  for (const f of cruz){ const a = Math.round(x + w * f) - 1; R(a - 1, y, 4, h, m.o); R(a, y, 2, h, m.m); R(a, y, 1, h, m.ll); }
}
function pisoQuarto45(i, a, b){ piso44(i, 0, 104, 288, 208, a, b); sombraParede44(104); }
function mesaCafe45(){ cadeira44(222, 174, 1, "#C4565E"); cadeira44(250, 174, -1, "#C4565E"); }
CENAS.quartoPraia = {
  ceu: "#E9EFEA",
  bg(){
    const oy = oyCena(), b = tons43("#EFE9DA"), a = tons43("#86B6B6"), m = MAD43;
    R(0, -oy, 288, oy + 104, b.m); for (let y = -oy; y < 72; y += 7){ R(0, y, 288, 1, mix(b.m, b.d, .42)); R(0, y + 1, 288, 1, b.ll); for (let k = 0; k < 4; k++) R(hash(k, y, 556) % 280, y, 1, 7, mix(b.m, b.d, .42)); }
    R(0, 72, 288, 32, a.o); R(0, 73, 288, 31, a.m); R(0, 73, 288, 1, a.ll); R(0, 74, 288, 1, a.l); for (let x = 3; x < 288; x += 15){ R(x, 78, 12, 19, a.d); R(x + 1, 79, 11, 18, mix(a.m, a.l, .4)); R(x + 1, 79, 10, 17, a.m); } R(0, 99, 288, 5, b.o); R(0, 100, 288, 4, b.m); R(0, 100, 288, 1, b.ll);
    R(0, -oy, 288, 5, m.o); R(0, -oy, 288, 4, m.m); R(0, -oy, 288, 1, m.ll); if (oy > 40) for (const x of [40, 144, 248]) pendente44(x, -oy, -46, "#D9B36A");
    pisoQuarto45(1, "#C99B62", "#BE9058");
    { const w = tons43("#F4F0E6"); moldura45("quartoPraia", w, [.5]); const [x, y, l, h] = VISTA45.quartoPraia; R(x - 5, 103, l + 10, 4, w.o); R(x - 4, 103, l + 8, 2, w.m); R(x - 4, 103, l + 8, 1, w.ll); R(x + (l >> 1) - 1, y + 42, 1, 8, "#C99A4C"); }
    // leme, quadros e boia
    mapa43(28, 34, ["........o........", ".......oMo.......", "...o...oMo...o...", "..oMo.ooooo.oMo..", "...oMoMMMMMoMo...", "....oMMooooMMo...", "...oMMoo.oo.MMo..", ".ooMMo..oMo..Moo.", "oMMMMooooDooooMMo", ".ooMMo..oMo..Moo.", "...oMMoo.oo.MMo..", "....oMMooooMMo...", "...oMoMMMMMoMo...", "..oMo.ooooo.oMo..", "...o...oMo...o...", ".......oMo.......", "........o........"], { o: m.o, M: "#B9875A", D: "#E9C46A" });
    quadro45(62, 38, 20, 15, () => { degrade43(["#F6D2B4", "#FFE4B8"], 62, 20, 38, 46); disco(72, 45, 3, "#FFC98A"); R(62, 46, 20, 7, "#54B0C6"); R(66, 48, 9, 1, "#BEE8E4"); R(72, 50, 7, 1, "#BEE8E4"); });
    { const r = tons43("#D2645A"); disco(232, 46, 11, r.o); disco(232, 46, 10, "#F4EBDC"); for (let y = -10; y <= 10; y++) for (let x = -10; x <= 10; x++){ const d = Math.hypot(x, y); if (d <= 10.2 && d > 4 && (Math.abs(x) < 3 || Math.abs(y) < 3)) P(232 + x, 46 + y, x + y < 0 ? r.l : r.m); } disco(232, 46, 5, r.o); disco(232, 46, 4, b.m); for (let y = 43; y < 50; y += 7) R(228, y, 9, 1, mix(b.m, b.d, .42)); }
    quadro45(256, 38, 14, 18, () => { R(256, 38, 14, 18, "#DCE9E4"); mapa43(259, 42, ["...o...", "..oao..", "ooaaaoo", "oaaAaao", ".oaaao.", ".oaoao.", ".oo.oo."], { o: "#B9705A", a: "#E08A5A", A: "#F6C08A" }); });
    varao45(84, 204, 9); movel44("armario", 3, 214, 118); movel44("planta", 0, 266, 122); movel44("abajur", 0, 6, 128); movel44("abajur", 0, 60, 128); movel44("casal", 1, 26, 140); movel44("tapete", 1, 120, 191);
    mala45(12, 186, 22, 16, "#D2645A"); mala45(36, 190, 16, 11, "#4F8A86"); for (const x of [66, 73]){ R(x, 184, 5, 8, "#8A4A3C"); R(x + 1, 185, 3, 6, "#E9B64C"); R(x + 1, 187, 3, 1, "#C4504A"); } capacho44("#86B6B6"); mesaCafe45();
  },
  anim(tm){ cortina45(84, 13, 90, 1, "#F4EBDC", tm); cortina45(204, 13, 90, -1, "#F4EBDC", tm + 700); },
  frente(){ mesa44(236, 176, 2); },
  luzes: () => [[14, 106, 40, "255,206,140", .8], [68, 106, 40, "255,206,140", .8], [236, 130, 56, "255,226,180", .5]]
};
CENAS.quartoMontanha = {
  ceu: "#A9744C",
  bg(){
    const oy = oyCena(), t = tons43("#B07C52"), e = tons43("#6E4636"), v = tons43("#C4504A");
    for (let y = -oy - (104 + oy) % 10, l = 0; y < 104; y += 10, l++){ R(0, y, 288, 10, t.m); R(0, y, 288, 1, t.dd); R(0, y + 1, 288, 1, t.l); R(0, y + 2, 288, 2, t.ll); R(0, y + 4, 288, 1, t.l); R(0, y + 8, 288, 1, t.d); R(0, y + 9, 288, 1, t.dd); for (let k = 0; k < 9; k++){ const q = hash(k, l, 557); R(q % 280, y + 5 + (q >>> 9) % 2, 6 + q % 9, 1, t.d); } for (let k = 0; k < 2; k++){ const q = hash(k, l, 558), x = q % 280; R(x, y + 4, 4, 3, t.dd); R(x + 1, y + 5, 2, 1, t.d); } }
    R(0, 100, 288, 4, e.o); R(0, 101, 288, 3, e.m); R(0, 101, 288, 1, e.ll); R(0, -oy, 288, 9, e.o); R(0, -oy, 288, 7, e.m); R(0, -oy, 288, 1, e.ll); R(0, -oy + 5, 288, 2, e.d); for (let x = 20; x < 288; x += 62){ R(x, -oy, 11, 15, e.o); R(x + 1, -oy, 9, 13, e.m); R(x + 1, -oy, 1, 13, e.ll); R(x + 9, -oy, 1, 13, e.d); }
    if (oy > 40) for (const x of [76, 144]) pendente44(x, -oy, -50, "#6E4636");
    pisoQuarto45(0, "#8A6244", "#7E573C"); moldura45("quartoMontanha", e, [.33, .67]); { const [x, y, w, h] = VISTA45.quartoMontanha; R(x - 8, y + h + 4, w + 16, 5, e.o); R(x - 7, y + h + 5, w + 14, 3, e.l); R(x - 7, y + h + 5, w + 14, 1, e.ll); vasoFlor43(x + 6, y + h + 4, "#E2606A"); vasoFlor43(x + w - 17, y + h + 4, "#F0C868"); }
    // esquis cruzados, relógio cuco e raquete
    { for (const s of [-1, 1]) for (let i = 0; i < 44; i++){ const x = Math.round(56 + s * (22 - i)), y = 28 + i; R(x - 1, y, 5, 1, "#3A2F44"); R(x, y, 3, 1, i % 11 < 2 ? "#F4E8D2" : s < 0 ? "#D2645A" : "#5F86A8"); } R(51, 47, 13, 6, "#3A2F44"); R(52, 48, 11, 4, e.l); }
    // chaminé e lareira do pacote
    ctx.drawImage(rocha45("chamine", 50, 104 + oy, 13, 9, () => true), 216, -oy); R(215, -oy, 1, 104 + oy, "#3A2F44"); R(266, -oy, 1, 104 + oy, "#3A2F44"); R(262, -oy, 4, 104 + oy, SOMB43); R(210, 76, 62, 8, e.o); R(211, 77, 60, 6, e.m); R(211, 77, 60, 1, e.ll); R(211, 81, 60, 2, e.d); R(212, 84, 58, 3, SOMB43); vasoFlor43(212, 77, "#E2606A"); xicara44(228, 77, "#C4504A"); xicara44(238, 77, "#EFE6D6"); quadro45(232, 48, 18, 15, () => { degrade43(["#A8D8EC", "#EEF3E2"], 232, 18, 48, 62); serra45([[238, 51, 9], [246, 54, 8]], 63, "#C3D0E4", "#98A9CC", .4); });
    R(212, 116, 58, 8, "#4A3F52"); for (let x = 213, i = 0; x < 269; i++){ const w = 7 + hash(i, 1, 559) % 5; R(x, 117, Math.min(w, 269 - x), 6, [PEDRA43.m, PEDRA43.l, PEDRA43.d][hash(i, 2, 559) % 3]); R(x, 117, Math.min(w, 269 - x), 1, PEDRA43.ll); x += w + 1; }
    { const c = tons43("#A9805A"); R(273, 112, 14, 12, c.o); for (let y = 113; y < 123; y++) for (let x = 274; x < 286; x++) P(x, y, (x + y) % 3 ? c.m : c.d); for (const [x, y] of [[276, 111], [280, 109], [283, 111]]){ disco(x, y, 2, MAD43.o); disco(x, y, 1, "#E3C296"); } }
    movel44("abajur", 2, 6, 128); movel44("abajur", 2, 60, 128); movel44("casal", 3, 26, 140); movel44("tapete", 0, 120, 191); movel44("planta", 1, 84, 122);
    mala45(12, 186, 22, 16, "#6B8A52"); mala45(36, 190, 16, 11, "#B0703F"); mapa43(66, 180, [".oooo...", ".orro...", ".oWWo...", ".orro...", ".orrooo.", ".orrrrro", ".orrrrro", "oooooooo"], { o: "#4A2A34", r: "#A8566A", W: "#F4E8D2" }); capacho44("#8A5A40"); mesaCafe45();
  },
  anim(tm){ const s = furnSprite("lareira", Math.floor(tm / 110) % 5); ctx.drawImage(s.c, 227, 119 - s.c.height + 1); cortina45(92, 24, 58, 1, "#C4565E"); cortina45(196, 24, 58, -1, "#C4565E"); varao45(90, 198, 20); },
  frente(){ mesa44(236, 176, 0); },
  luzes: () => [[14, 106, 40, "255,206,140", .8], [68, 106, 40, "255,206,140", .8], [241, 112, 62, "255,170,96", 1]],
  brilho(tm, k){ halo45(241, 108, 40, "255,150,70", (.42 + Math.sin(tm / 170) * .06) * k); }
};
CENAS.quartoCidade = {
  ceu: "#7F8FAE",
  bg(){
    const oy = oyCena(), a = tons43("#7C8DAD"), c = tons43("#E9DFD0"), g = tons43("#D9B36A");
    R(0, -oy, 288, oy + 104, a.m); for (let y = -oy, l = 0; y < 72; y += 12, l++) for (let x = (l % 2) * 9 - 4; x < 288; x += 18){ P(x + 4, y + 2, a.ll); R(x + 3, y + 3, 3, 1, a.l); P(x + 4, y + 4, a.l); P(x + 4, y + 5, a.d); }
    R(0, 72, 288, 32, c.o); R(0, 73, 288, 31, c.m); R(0, 73, 288, 1, c.ll); R(0, 75, 288, 1, c.d); for (let x = 4; x < 288; x += 28){ R(x, 79, 24, 18, c.d); R(x + 1, 80, 23, 17, c.ll); R(x + 1, 80, 22, 16, c.m); } R(0, 99, 288, 5, c.d); R(0, 99, 288, 1, c.ll); R(0, -oy, 288, 6, c.o); R(0, -oy, 288, 5, c.m); R(0, -oy, 288, 1, c.ll); R(0, -oy + 5, 288, 2, SOMB43L);
    if (oy > 40) for (const x of [60, 144, 228]) pendente44(x, -oy, -48, "#46597A");
    pisoQuarto45(8, "#A98058", "#9C7450"); moldura45("quartoCidade", tons43("#46597A"), [.5]); { const [x, y, w, h] = VISTA45.quartoCidade; R(x - 7, y + h + 4, w + 14, 5, c.o); R(x - 6, y + h + 5, w + 12, 3, c.m); R(x - 6, y + h + 5, w + 12, 1, c.ll); }
    // quadros modernos e relógio
    quadro45(28, 32, 26, 20, () => { R(28, 32, 26, 20, "#F0E4CC"); disco(38, 42, 6, "#D2645A"); R(42, 32, 12, 9, "#5F86A8"); R(46, 43, 8, 9, "#E9B64C"); R(28, 47, 12, 2, "#3A2F44"); R(41, 32, 1, 20, "#3A2F44"); }); quadro45(62, 34, 14, 16, () => { R(62, 34, 14, 16, "#DCD3E4"); pixHeart(66, 39, "#A8566A"); });
    disco(224, 40, 9, g.o); disco(224, 40, 8, g.m); disco(224, 40, 6, "#FBF5E8"); R(224, 36, 1, 5, "#3A2F44"); R(224, 40, 4, 1, "#3A2F44"); quadro45(244, 30, 26, 20, () => { degrade43(["#6A72B8", "#E48F96", "#FCC888"], 244, 26, 30, 50); for (let x = 244, i = 0; x < 270; i++){ const w = 3 + hash(i, 1, 560) % 4, h = 4 + hash(i, 2, 560) % 9; R(x, 50 - h, w, h, "#4A3F62"); x += w; } });
    movel44("abajur", 1, 6, 128); movel44("abajur", 1, 60, 128); movel44("casal", 0, 26, 140); movel44("tapete", 1, 120, 191); movel44("tv", 0, 212, 122); movel44("planta", 2, 266, 122); movel44("poltrona", 1, 84, 126);
    mala45(12, 186, 22, 16, "#46597A"); mala45(36, 190, 16, 11, "#A8566A"); { const s = tons43("#E9B64C"); R(68, 178, 13, 14, s.o); R(69, 179, 11, 12, s.m); R(69, 179, 11, 1, s.ll); pixHeart(72, 183, "#C4504A"); R(71, 174, 1, 5, s.o); R(76, 174, 1, 5, s.o); R(71, 174, 6, 1, s.o); } capacho44("#46597A"); mesaCafe45();
  },
  anim(){ cortina45(82, 16, 84, 1, "#A8566A"); cortina45(206, 16, 84, -1, "#A8566A"); varao45(80, 208, 12); },
  frente(){ mesa44(236, 176, 1); },
  luzes: () => [[14, 106, 40, "255,206,140", .8], [68, 106, 40, "255,206,140", .8], [236, 130, 56, "255,226,180", .5]]
};

// =====================================================================
// AS PESSOAS (atividades iguais às de antes) E O ACABAMENTO DE CADA QUADRO
// =====================================================================
function acabamento45(d, tm){ // o que passa na frente, a luz da hora, o céu da noite e o que acende
  const C = CENAS[d], h = hora45(d), dentro = d.indexOf("quarto") === 0; if (C.frente) C.frente(tm);
  const k = luz45(h, C.luzes ? C.luzes() : [], dentro ? .42 : 1);
  if (!dentro && topo45){ ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); astros43(topo45, 0, tm, h, null, oyCena() + Math.min(86, HZ45[d])); ctx.restore(); }
  if (C.brilho && k > (dentro ? .12 : .3)) C.brilho(tm, dentro ? Math.min(1, k * 2.4) : k);
}
const sorvete45 = (x, y, p) => mapa43(x, y, p ? [".ooo.", "oPpmo", "opWmo", "oppmo", "opmmo", "ommmo", ".ooo.", "..b..", "..b.."] : ["..oo..", ".oPpo.", "oPppmo", "opppmo", "oooooo", ".obco.", ".obco.", "..oo.."], { o: "#6A3A56", P: "#FFE2E6", p: "#F2A9BC", m: "#D9829A", W: "#FFFFFF", b: "#D9B084", c: "#B9875A" });
function castelo45(x, by){ poe45(peca45("castelo", 27, 25, () => { const t = tons43("#E2C08C"); for (const [a, w, h] of [[0, 7, 13], [20, 7, 13], [9, 9, 19], [3, 21, 9]]){ R(a, 25 - h, w, h, t.m); R(a, 25 - h, 1, h, t.ll); R(a + w - 1, 25 - h, 1, h, t.d); R(a, 25 - h, w, 1, t.l); if (h > 9) for (let i = 0; i < w; i += 3) R(a + i, 24 - h, 2, 1, t.l); } R(11, 19, 5, 6, t.dd); R(12, 18, 3, 1, t.dd); R(12, 10, 3, 3, t.dd); P(3, 16, t.dd); P(23, 16, t.dd); R(13, 0, 1, 6, "#8A5A40"); R(14, 0, 5, 3, "#D2645A"); for (let i = 0; i < 16; i++){ const q = hash(i, 1, 561); P(4 + q % 19, 17 + (q >>> 6) % 7, t.d); } }), x, by - 25); }
bonecosViagem = function(d, tm){
  const D = DESTINOS[d], ids = psIds(), n = ids.length, t = srvNow();
  ids.forEach((id, i) => {
    const j = jogadores[id]; if (!j) return;
    const a = (passeio.ativ || {})[id], aid = a && t - (a.at || 0) < 6000 ? a.id : "", meio = Math.round(D.x + (i - (n - 1) / 2) * 22);
    let x = meio, by = D.chao, pose = Math.floor((tm + i * 700) / 2200) % 6 === 0 ? "blink" : Math.floor((tm + i * 400) / 800) % 2 ? "breath" : "stand", dir = "down", frame = 0;
    const jv = avDe(id, j);
    if (aid === "mergulho"){ const yb = 136 + Math.round(Math.sin(tm / 300 + i) * 1.5), xs = 150 + i * 24; ctx.save(); ctx.beginPath(); ctx.rect(xs - 16, 96, 32, yb - 103); ctx.clip(); blitAvatar(jv, xs, yb, "down", 0, pose); ctx.restore(); const f = (tm / 900 + i * .4) % 1; R(xs - 9, yb - 8, 18, 2, "#E8F9F2"); R(xs - 6, yb - 6, 12, 1, "#5DB4C8"); ctx.globalAlpha = 1 - f; R(Math.round(xs - 11 - f * 6), yb - 7, 4, 1, "#FFFFFF"); R(Math.round(xs + 7 + f * 6), yb - 7, 4, 1, "#FFFFFF"); ctx.globalAlpha = 1; if (Math.floor(tm / 300) % 3 === 0) for (const [p, q] of [[-9, 16], [9, 17], [-7, 19], [7, 20]]) P(xs + p, yb - q, "#FFFFFF"); posNome[id] = [xs, yb - 27]; return; }
    if (aid === "banho"){ const xs = 138 + i * 14, yb = 170; ctx.save(); ctx.beginPath(); ctx.rect(xs - 16, 120, 32, 44); ctx.clip(); blitAvatar(jv, xs, yb, "down", 0, "arms"); ctx.restore(); R(xs - 9, 163, 18, 2, "#F4FBF6"); R(xs - 7, 165, 14, 1, "#AEDFE2"); for (let k = 0; k < 7; k++){ const f = (tm / 420 + k * .27 + i * .4) % 1; P(Math.round(xs + (k - 3) * (1.6 + f * 1.4)), Math.round(144 + f * f * 14), "#FFFFFF"); } posNome[id] = [xs, 143]; return; }
    if (aid === "roda"){ const a0 = tm / 5000 + Math.PI / 8, gx = Math.round(200 + Math.cos(a0) * 52), gy = Math.round(80 + Math.sin(a0) * 52); if (i === 0) poe45(peca45("cabGf", 25, 22, () => { const c = tons43("#D2645A"); R(12, 0, 1, 3, "#8C8494"); R(8, 2, 9, 1, c.ll); R(4, 3, 17, 1, c.l); R(1, 4, 23, 2, c.m); R(1, 6, 23, 9, "#5F8AA0"); R(1, 6, 23, 2, "#46697E"); R(0, 15, 25, 6, c.m); }), gx - 12, gy - 1); ctx.save(); ctx.beginPath(); ctx.rect(gx - 11, gy + 5, 23, 9); ctx.clip(); blitAvatar(jv, gx - 5 + (i % 2) * 11, gy + 24, "down", 0, pose); ctx.restore(); if (i === Math.min(n, 2) - 1){ const c = tons43("#D2645A"); for (const q of [gx - 11, gx, gx + 11]) R(q, gy + 5, 1, 9, c.d); R(gx - 13, gy + 13, 27, 8, c.o); R(gx - 12, gy + 14, 25, 6, c.m); R(gx - 12, gy + 14, 25, 1, c.ll); R(gx - 12, gy + 18, 25, 2, c.d); pixHeart(gx - 2, gy + 15, "#FBF1DA"); } posNome[id] = [gx + (n > 1 ? (i % 2 ? 14 : -14) : 0), gy - 3]; return; }
    if (aid === "carrossel"){ const k = i % 4, hx = 26 + k * 20, hy = 136 + Math.round(Math.sin(tm / 300 + k * 1.5) * 3); blitAvatar(jv, hx + 4, hy + 3, "down", 0, "sitblink"); posNome[id] = [hx + 4, hy - 22]; return; }
    if (aid === "correr"){ const ph = tm / 600 + i; x = Math.round(144 + Math.sin(ph) * 34 + (i - (n - 1) / 2) * 10); dir = Math.cos(ph) > 0 ? "right" : "left"; frame = Math.floor(tm / 115) % 4; pose = "stand"; }
    if (aid === "pedras"){ const ph = (tm / 260 + i * 1.7) % (Math.PI * 2); by -= Math.round(Math.abs(Math.sin(ph)) * 8); x += Math.round(Math.sin(tm / 520 + i) * 12); dir = "right"; frame = 1; by -= 24; if (i === 0) for (let k = -2; k <= 2; k++){ const px = D.x + k * 17, py = D.chao - 18 + (k & 1) * 3; R(px - 9, py, 18, 1, "#BFE6E6"); pedra45(px - 7, py, 14, 7, k + 4); } }
    if (aid === "piquenique" && i === 0){ const w = 46 + (n - 1) * 8, x0 = Math.round(D.x - w / 2), a = tons43("#D2645A"), b = tons43("#F9EFE0"); R(x0 + 1, by + 5, w, 1, SOMB43); R(x0 - 1, by - 8, w + 2, 13, a.o); for (let q = 0; q < w; q++) for (let k = 0; k < 11; k++){ const u = (q >> 2) % 2, v = (k >> 1) % 2; P(x0 + q, by - 7 + k, u && v ? a.m : u || v ? mix(a.m, b.m, .55) : b.m); } mapa43(x0 + w - 5, by - 15, ["...oooooo...", "..o......o..", ".oooooooooo.", "olllllllllmo", "omdmdmdmdmdo", "odmdmdmdmdmo", "omdmdmdmdmdo", ".oooooooooo."], { o: "#5A3B28", l: "#DDB47C", m: "#B9875A", d: "#94683F" }); mapa43(x0 + 4, by - 6, [".rr.", "rRrr", "rrrd", ".dd."], { r: "#C4504A", R: "#F6A090", d: "#8E3540" }); }
    if (aid === "piquenique"){ pose = Math.floor((tm + i * 500) / 650) % 3 === 2 ? "siteat" : "sit"; frame = pose === "siteat" ? 1 : 0; by -= 2; }
    if (aid === "dancar"){ pose = Math.floor(tm / 260) % 2 ? "arms" : "stand"; frame = Math.floor(tm / 260) % 2 ? 1 : 3; if (Math.random() < .03) particles.push({ x, y: by - 24, vx: Math.random() * 8 - 4, vy: -10, life: 1.4, kind: "note" }); }
    if (aid === "fogos"){ dir = "up"; pose = "stand"; }
    if (aid === "castelo" && i === 0) castelo45(Math.round(D.x + (n - 1) * 11 + 10), by + 2);
    R(x - 5, by, 10, 1, SOMB43); R(x - 4, by + 1, 8, 1, SOMB43L); blitAvatar(jv, x, by, dir, frame, pose);
    if (aid === "picole" || aid === "sorvete") sorvete45(x + 4, by - 16, aid === "picole");
    if (aid === "algodao") algodao45(x + 7, by - 7, i % 2 ? "#A9CBEA" : "#F2A9BC");
    if (aid === "colher"){ R(x + 7, by - 18, 1, 12, "#3E7A34"); R(x + 5, by - 11, 2, 1, "#4F9A3E"); ctx.drawImage(girassol45(4), x + 2, by - 26); }
    if (aid === "coroa"){ const hy = by - 19; for (let k = -6; k <= 6; k += 2){ const y = hy - (Math.abs(k) < 5 ? 1 : 0) - (Math.abs(k) < 3 ? 1 : 0); P(x + k, y, "#F8C93C"); P(x + k + 1, y, k % 4 ? "#6FA060" : "#FFFFFF"); P(x + k, y - 1, k % 4 ? "#FFE27A" : "#F2A9BC"); } }
    posNome[id] = [x, by - 27];
  });
  acabamento45(d, tm);
  const fogos = Object.values(passeio.ativ || {}).some(a => a && a.id === "fogos" && t - (a.at || 0) < 6000);
  if (fogos && Math.random() < .07){ const fx = 30 + Math.random() * 228, fy = 14 + Math.random() * 44, c = ["#FF7AB0", "#F6D77A", "#7FD1B2", "#9FD3F2", "#B49CF4"][Math.floor(Math.random() * 5)]; for (let k = 0; k < 14; k++){ const a = k / 14 * Math.PI * 2; particles.push({ x: fx, y: fy, vx: Math.cos(a) * 22, vy: Math.sin(a) * 22 - 6, life: 1.3, kind: "conf", cor: c, ph: k }); } }
};
drawFerias = function(now){
  if (!feriasEu()) return false;
  const f = ferias15, d = FERIAS_DEST[f.destino], area = feArea(pid), dentro = area === "quarto", cena = dentro ? d.quarto : d.cena;
  const mctx = canvas.getContext("2d"); ctx = lo.getContext("2d"); S = 1; ctx.imageSmoothingEnabled = false;
  const tm = Date.now(), oy = lo.height - 208, t = srvNow();
  ctx.drawImage(cenaBg(cena), 0, 0); ctx.save(); ctx.translate(0, oy); CENAS[cena].anim(tm);
  const ids = feIds().filter(id => feArea(id) === area && (id === pid || jogadores[id].online)), n = ids.length, nomes = {};
  const chao = dentro ? 180 : cena === "praia" ? 182 : cena === "cidade" ? 178 : 186;
  ids.forEach((id, i) => {
    const j = jogadores[id], a = ((f.ativ || {})[id]), aid = a && t - (a.at || 0) < 9000 ? a.id : "";
    const ac = id === pid ? me.acao : j.acao, acId = ac && Date.now() - (ac.ini || 0) < (ac.dur || 0) + 2000 ? (ac.id || "") : "";
    let x = Math.round(144 + (i - (n - 1) / 2) * 26), by = chao, pose = Math.floor((tm + i * 700) / 2200) % 6 === 0 ? "blink" : Math.floor((tm + i * 400) / 800) % 2 ? "breath" : "stand", dir = "down", frame = 0;
    if (/dormir/.test(acId)){ x = 35 + (i % 2) * 14; by = 129; pose = "lie"; }
    else if (/cafeManha/.test(acId)){ pose = Math.floor((tm + i * 500) / 650) % 3 === 2 ? "siteat" : "sit"; frame = pose === "siteat" ? 1 : 0; if (i < 2){ x = i ? 250 : 222; by = 172; dir = i ? "left" : "right"; } else { x = 236 + (i - 2) * 16; by = 162; } }
    else if (/^fe-/.test(acId) || aid){ const k = hash(hashStr(acId || aid), 1, 1) % 4;
      if (k === 0){ pose = Math.floor(tm / 300) % 2 ? "arms" : "stand"; frame = Math.floor(tm / 260) % 2 ? 1 : 3; }
      else if (k === 1){ const ph = tm / 700 + i; x = Math.round(144 + Math.sin(ph) * 40 + (i - (n - 1) / 2) * 12); dir = Math.cos(ph) > 0 ? "right" : "left"; frame = Math.floor(tm / 115) % 4; pose = "stand"; }
      else if (k === 2){ pose = Math.floor((tm + i * 500) / 650) % 3 === 2 ? "siteat" : "sit"; frame = pose === "siteat" ? 1 : 0; by -= 2; }
      else { pose = "arms"; dir = "up"; } }
    if (pose !== "lie"){ R(x - 5, by, 10, 1, SOMB43); R(x - 4, by + 1, 8, 1, SOMB43L); }
    blitAvatar(avDe(id, j), x, by, dir, frame, pose);
    if (pose === "lie"){ R(x - 7, by - 2, 14, 2, C.cream); R(x - 6, by - 3, 12, 1, "#FFFFFF"); }
    nomes[id] = [x, pose === "lie" ? by - 12 : by - 27];
  });
  acabamento45(cena, tm); particulasCena(tm); ctx.restore();
  ctx.drawImage(vig, 0, 0); mctx.imageSmoothingEnabled = false; mctx.drawImage(lo, 0, 0, canvas.width, canvas.height);
  const K = canvas.width / (W * T), dpr = Math.min(window.devicePixelRatio || 1, 3), fs = Math.round(clamp(4.6 * K, 12 * dpr, 17 * dpr));
  mctx.font = fonteJogo(fs); mctx.textAlign = "center"; mctx.textBaseline = "bottom"; mctx.lineJoin = "round"; mctx.lineWidth = Math.max(3, K * 1.1);
  for (const [id, [x, y]] of Object.entries(nomes)){ const nm = nomeDe(id); mctx.strokeStyle = "rgba(18,14,28,.9)"; mctx.strokeText(nm, x * K, (y + oy) * K); mctx.fillStyle = id === pid ? "#FFFFFF" : "#E6DEFF"; mctx.fillText(nm, x * K, (y + oy) * K); }
  bolha9(mctx, fs, canvas.width / 2, (12 + oy) * K + fs * 1.6, d.em + " " + d.lugar + " · dia " + (feDia() + 1) + " de " + f.dias);
  return true;
};
