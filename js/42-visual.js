"use strict";
// Casinha · v58: visual
//  1. Zoom com câmera: a casa aparece maior e a câmera acompanha o bonequinho. Lupa no canto (1x → 1,5x → 2x),
//     pinça com dois dedos e arrastar com um dedo pra olhar outro canto (até o bonequinho andar de novo).
//     Na casa, na rua e nos lugares, no modo Viver; no Construir, no passeio de carro e nas férias mostra tudo (1x).
//     A escolha fica no aparelho (localStorage casinha-zoom). Celular começa em 1,5x; tela larga em 1x.
//     O toque continua certo porque worldFromEvent/openMenu usam getBoundingClientRect (que já conta o translate).
//  2. Luz dos cômodos à noite: cômodo com alguém acordado acende uma luz quente de teto; vazio ou todo mundo
//     deitado fica escuro (sobra o abajur, a TV, as velas…). Entra no mapa de luz do 18-laco (luzesComodo42).
//  3. Detalhes: fade ao trocar de cena (andar, rua, passeio), marquinha onde tocou pra andar, poeirinha dos passos.
// Ganchos no 18-laco: camera42(dt) no tick, luzesComodo42(l, k) e sigLuz42() no mapa de luz, fx42(tm) e fade42(mctx).
// Teste: ?zoom=2 (força o zoom), ZOOM42 (estado).

// ---------------------------------------------------------------------
// 1. Zoom e câmera
// ---------------------------------------------------------------------
const ZOOMS42 = [1, 1.5, 2];
const ZOOM42 = {
  z: null,            // zoom escolhido (pode ser fracionário depois da pinça)
  ze: 1,              // zoom aplicado agora (1 fora de casa / construir)
  cx: null, cy: null, // câmera (px CSS, canto de cima à esquerda da parte visível)
  solto: false,       // arrastou pra olhar: a câmera para de seguir até o bonequinho andar
  base: { w: 0, h: 0, v: 0, hh: 0 }, // tamanho da cena em 1x, altura visível e altura da cena em px dela
  arrastou: 0         // hora do último arrasto (o click que vem logo depois não conta como toque)
};
(function(){
  const q = new URLSearchParams(location.search).get("zoom");
  const salvo = parseFloat(store.get("casinha-zoom"));
  ZOOM42.z = q ? clamp(parseFloat(q) || 1, 1, 2.5) : salvo >= 1 ? clamp(salvo, 1, 2.5) : (Math.min(window.innerWidth, 920) < 600 ? 1.5 : 1);
})();
const naRua42 = () => { try { return naRuaOuLugar() && !feriasEu() && !viagemOn(); } catch (e){ return false; } }; // v59: o zoom vale na rua e nos lugares também
function zoomQuer42(){
  if (mode !== "live" || !me) return 1;
  if (!cenaCasa47() && !naRua42()) return 1; // passeio de carro e férias: a paisagem inteira
  if (document.querySelector(".tut16")) return 1; // tutorial aponta pros móveis: casa inteira na tela
  return ZOOM42.z;
}
// troca o resize do 07-jogo: a largura é a do palco, a altura visível (v) é a que sobra na tela (livre47) e o canvas fica
// ze vezes maior lá dentro
resize = function(){
  const st = $("stage"), hh = H * T + TOPO, livre = typeof livre47 === "function" ? livre47() : 0, dpr = Math.min(window.devicePixelRatio || 1, 3);
  // tela larga: a cena inteira cabe na altura da janela (o palco estreita e fica no meio)
  const larga = window.innerWidth >= 700 || window.innerWidth > window.innerHeight;
  st.style.maxWidth = larga && livre > 0 ? Math.round(Math.max(300, livre * W * T / hh)) + "px" : "";
  const w = st.clientWidth || canvas.parentElement.clientWidth; if (!w) return;
  const h = w * hh / (W * T), ze = ZOOM42.ze = zoomQuer42(), v = Math.round(Math.max(h, Math.min(h * ze, livre)));
  ZOOM42.base = { w, h, v, hh };
  const px = Math.min(dpr, 2600 / (w * ze)), cw = Math.round(w * ze * px), ch = Math.round(h * ze * px); // canvas gigante só gasta bateria: no máximo ~2600 px de largura
  if (canvas.width !== cw || canvas.height !== ch){ canvas.width = cw; canvas.height = ch; }
  canvas.style.width = (w * ze) + "px"; canvas.style.height = (h * ze) + "px";
  st.style.height = ze > 1 ? v + "px" : "";
  st.classList.toggle("zoom42", ze > 1);
  if (ze <= 1){ canvas.style.transform = ""; ZOOM42.cx = ZOOM42.cy = null; }
  else camera42(0, true);
  zoomBtn42();
};
// posição do meu bonequinho em px CSS do canvas ampliado
function alvoCam42(){
  const { w, h, v } = ZOOM42.base, ze = ZOOM42.ze, s = w * ze / (W * T), rua = naRua42();
  const x = rua ? (EU15.x - (EU15.cena === "rua" ? EU15.cam : 0)) * s : ((me.px || 0) + .5) * T * s;
  const y = rua ? (EU15.y - 14 + oyCena()) * s : (((me.py || 0) + 1) * T - 10 + TOPO) * s;
  // os botões da foto, da lupa e do Decorar ocupam ~50 px à direita: o boneco fica no meio da parte livre, pra não esconder quem está ali
  return [clamp(x - (w - 50) / 2, 0, w * ze - w), clamp(y - v / 2, 0, Math.max(0, h * ze - v))];
}
// pedaço do canvas que aparece no palco (px do canvas): setas da rua e balões ficam dentro dele
function janela42(){
  const { w, v } = ZOOM42.base, ze = ZOOM42.ze; if (ze <= 1 || !w) return { x0: 0, y0: 0, x1: canvas.width, y1: canvas.height };
  const k = canvas.width / (w * ze), x0 = (ZOOM42.cx || 0) * k, y0 = (ZOOM42.cy || 0) * k; return { x0, y0, x1: x0 + w * k, y1: y0 + v * k };
}
function camera42(dt, ja){
  if (!me || $("screenGame").hidden) return;
  checarCena42();
  if (zoomQuer42() !== ZOOM42.ze || ZOOM42.base.hh !== H * T + TOPO){ if (!ja) resize(); return; }
  if (ZOOM42.ze <= 1) return;
  const { w, h, v } = ZOOM42.base, ze = ZOOM42.ze;
  if (ZOOM42.solto && (naRua42() ? Math.abs(EU15.tx - EU15.x) + Math.abs(EU15.ty - EU15.y) > 1 : me.path && me.path.length)) ZOOM42.solto = false; // andou: volta a seguir
  let [tx, ty] = ZOOM42.solto ? [ZOOM42.cx, ZOOM42.cy] : alvoCam42();
  tx = clamp(tx, 0, w * ze - w); ty = clamp(ty, 0, Math.max(0, h * ze - v));
  if (ja || ZOOM42.cx == null){ ZOOM42.cx = tx; ZOOM42.cy = ty; }
  else if (!ZOOM42.solto){ const a = Math.min(1, dt * 5); ZOOM42.cx += (tx - ZOOM42.cx) * a; ZOOM42.cy += (ty - ZOOM42.cy) * a; }
  canvas.style.transform = "translate3d(" + (-Math.round(ZOOM42.cx)) + "px," + (-Math.round(ZOOM42.cy)) + "px,0)";
}
function mudarZoom42(z, guardar){
  ZOOM42.z = clamp(Math.round(z * 100) / 100, 1, 2.5);
  if (guardar) store.set("casinha-zoom", String(ZOOM42.z));
  ZOOM42.solto = false; resize();
}
// botão da lupa (embaixo da câmera de foto)
const zoomB42 = el("button", "zoom42btn"); zoomB42.type = "button";
zoomB42.onclick = e => {
  e.stopPropagation();
  const i = ZOOMS42.findIndex(z => z > ZOOM42.z + .05);
  mudarZoom42(i < 0 ? 1 : ZOOMS42[i], true);
  sfx("pop");
};
$("stage").append(zoomB42);
function zoomBtn42(){
  const pode = mode === "live" && !!me && (cenaCasa47() || naRua42());
  zoomB42.hidden = !pode;
  const z = ZOOM42.z, tx = (Math.abs(z - Math.round(z)) < .05 ? String(Math.round(z)) : z.toFixed(1).replace(".", ",")) + "×";
  zoomB42.textContent = ""; zoomB42.append(el("span", "ic", "🔍"), el("span", "tx", tx));
  zoomB42.setAttribute("aria-label", "Zoom da casa: " + tx + ". Toque pra trocar.");
}

// arrastar (um dedo) e pinça (dois dedos), só com zoom
const dedos42 = new Map(); let pin42 = null, arr42 = null;
canvas.addEventListener("pointerdown", e => {
  if (ZOOM42.ze <= 1) return; // em 1x a pinça é a do navegador
  dedos42.set(e.pointerId, [e.clientX, e.clientY]);
  if (dedos42.size === 2){
    const [a, b] = [...dedos42.values()];
    pin42 = { d: Math.hypot(a[0] - b[0], a[1] - b[1]), z: ZOOM42.z }; arr42 = null;
  } else if (dedos42.size === 1) arr42 = { x: e.clientX, y: e.clientY, cx: ZOOM42.cx, cy: ZOOM42.cy, mexeu: false };
});
canvas.addEventListener("pointermove", e => {
  if (!dedos42.has(e.pointerId)) return;
  dedos42.set(e.pointerId, [e.clientX, e.clientY]);
  if (pin42 && dedos42.size >= 2){
    const [a, b] = [...dedos42.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]);
    if (pin42.d > 20){ const z = clamp(pin42.z * d / pin42.d, 1, 2.5); if (Math.abs(z - ZOOM42.z) > .04){ ZOOM42.z = z; ZOOM42.solto = false; resize(); } }
    ZOOM42.arrastou = Date.now(); return;
  }
  if (!arr42 || ZOOM42.ze <= 1) return;
  const dx = e.clientX - arr42.x, dy = e.clientY - arr42.y;
  if (!arr42.mexeu && Math.hypot(dx, dy) < 8) return;
  arr42.mexeu = true; ZOOM42.solto = true; ZOOM42.arrastou = Date.now();
  const { w, h, v } = ZOOM42.base, ze = ZOOM42.ze;
  ZOOM42.cx = clamp(arr42.cx - dx, 0, w * ze - w); ZOOM42.cy = clamp(arr42.cy - dy, 0, Math.max(0, h * ze - v));
  canvas.style.transform = "translate3d(" + (-Math.round(ZOOM42.cx)) + "px," + (-Math.round(ZOOM42.cy)) + "px,0)";
});
const solta42 = e => {
  dedos42.delete(e.pointerId);
  if (dedos42.size < 2 && pin42){ pin42 = null; store.set("casinha-zoom", String(ZOOM42.z)); zoomBtn42(); }
  if (!dedos42.size) arr42 = null;
};
canvas.addEventListener("pointerup", solta42); canvas.addEventListener("pointercancel", solta42);
// o click que vem depois de arrastar ou de pinçar não anda nem abre menu (captura: chega antes do click do 07-jogo)
canvas.addEventListener("click", e => { if (Date.now() - ZOOM42.arrastou < 250){ e.stopImmediatePropagation(); e.preventDefault(); } }, true);
// roda do mouse com Ctrl (pinça do trackpad) também dá zoom
canvas.addEventListener("wheel", e => {
  if (!e.ctrlKey || mode !== "live" || !(cenaCasa47() || naRua42())) return;
  e.preventDefault(); mudarZoom42(ZOOM42.z * (e.deltaY < 0 ? 1.1 : 1 / 1.1), true);
}, { passive: false });

// ---------------------------------------------------------------------
// 2. Luz dos cômodos à noite
// ---------------------------------------------------------------------
// cômodos com alguém acordado neste andar (eu + quem está online e não está deitado)
function acesos42(){
  const s = new Set();
  const conta = (x, y, acao) => {
    if (acao && acao.deitar) return;
    const tx = Math.floor(x + .5), ty = Math.floor(y + .5);
    if (!MAP[ty] || MAP[ty][tx] === undefined) return;
    const c = comodo(tx, ty); if (c && c !== "quintal") s.add(c);
  };
  if (me && cenaCasa47()) conta(me.px, me.py, me.acao);
  for (const [id, j] of Object.entries(jogadores)){
    if (id === pid || !j.online || !j.nome || (j.andar || 0) !== andarAtual || !disp[id]) continue;
    try { if (leva10Esconde(id, j)) continue; } catch (e){}
    conta(disp[id].x, disp[id].y, j.acao);
  }
  return [...s].sort();
}
let acesosAgora42 = [];
function sigLuz42(){ acesosAgora42 = acesos42(); return "|c:" + andarAtual + ":" + acesosAgora42.join(","); }
// desenha no mapa de luz (já em "lighter", com a cena deslocada TOPO px): cada cômodo aceso ganha luz quente,
// recortada no formato do cômodo (inclusive a parede de cima), mais forte no meio, como uma luminária de teto
function luzesComodo42(l, k){
  const f = clamp((k - .25) / .6, 0, 1); if (!f || !acesosAgora42.length) return;
  for (const c of acesosAgora42){
    let x0 = 1e9, y0 = 1e9, x1 = -1, y1 = -1;
    l.save(); l.beginPath();
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++){
      const v = MAP[y][x];
      if (v !== 1 && v !== undefined && comodo(x, y) === c){
        l.rect(x * T, y * T, T, T); x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y);
      } else if (v === 1 && MAP[y + 1] && MAP[y + 1][x] !== 1 && comodo(x, y + 1) === c){
        l.rect(x * T, y ? y * T : -TOPO, T, y ? T : T + TOPO); // parede de cima (a alta, na linha 0)
      }
    }
    if (x1 < 0){ l.restore(); continue; }
    l.clip();
    l.globalAlpha = .24 * f; l.fillStyle = "rgb(255,196,120)"; l.fillRect(x0 * T - T, -TOPO, (x1 - x0 + 3) * T, (y1 + 3) * T + TOPO);
    const cx = (x0 + x1 + 1) / 2 * T, cy = (y0 + y1 + 1) / 2 * T - 4, r = Math.round(Math.max(x1 - x0 + 1, y1 - y0 + 1) * T * .75);
    l.globalAlpha = .34 * f; l.drawImage(luzSpr("255,214,150", r, 0), cx - r, cy - r, r * 2, r * 2);
    l.restore();
  }
  l.globalAlpha = 1;
}

// ---------------------------------------------------------------------
// 3. Detalhes: fade entre cenas, marquinha do toque, poeirinha dos passos
// ---------------------------------------------------------------------
// fade: uma cortina escura no palco que some em .35 s sempre que a cena muda (andar, rua, passeio, férias)
const fade42 = el("div", "fade42"); fade42.setAttribute("aria-hidden", "true"); $("stage").append(fade42);
let cena42 = null;
function checarCena42(){
  if (!me) { cena42 = null; return; }
  let s = andarAtual + "|" + cenaCasa47();
  try { s += "|" + ((jogadores[pid] && jogadores[pid].cena) || "") + "|" + (typeof viagemOn === "function" && viagemOn() ? 1 : 0); } catch (e){}
  if (cena42 !== null && s !== cena42){
    fade42.classList.remove("some"); void fade42.offsetWidth; fade42.classList.add("some");
  }
  cena42 = s;
}
// marquinha onde tocou pra andar e poeirinha dos pés
let marca42 = null; const poeira42 = [], passo42 = {};
canvas.addEventListener("click", () => {
  if (!me || mode !== "live" || !me.path || !me.path.length || !cenaCasa47()) return;
  const [x, y] = me.path[me.path.length - 1];
  marca42 = { x: x * T + 8, y: y * T + 10, ini: performance.now() };
});
function fx42(tm){
  const agora = performance.now();
  if (!cenaCasa47()) return;
  // poeirinha: um sopro a cada passo de quem está andando neste andar
  const anda = [];
  if (me && me.path && me.path.length) anda.push([pid, me.px, me.py]);
  for (const [id, d] of Object.entries(disp)) if (d && d.moving && jogadores[id] && (jogadores[id].andar || 0) === andarAtual) anda.push([id, d.x, d.y]);
  for (const [id, x, y] of anda){
    if (agora - (passo42[id] || 0) < 230) continue; passo42[id] = agora;
    const lado = (Math.floor(agora / 230) % 2) ? 2 : -2;
    poeira42.push({ x: (x + .5) * T + lado, y: (y + 1) * T - 3, ini: agora });
  }
  for (let i = poeira42.length - 1; i >= 0; i--){
    const p = poeira42[i], f = (agora - p.ini) / 420; if (f >= 1){ poeira42.splice(i, 1); continue; }
    const a = .38 * (1 - f), d = 1 + Math.round(f * 3), y = Math.round(p.y - f * 2);
    ctx.globalAlpha = a; R(Math.round(p.x) - d, y, 1, 1, "#EFE6DA"); R(Math.round(p.x) + d, y, 1, 1, "#EFE6DA"); if (f < .5) R(Math.round(p.x), y - 1, 1, 1, "#FFFFFF");
  }
  // marquinha: quatro cantinhos que fecham no ponto e somem (some antes se ele já chegou)
  if (marca42){
    const f = (agora - marca42.ini) / 650;
    if (f >= 1 || !me.path || !me.path.length && f > .3) marca42 = null;
    else {
      const d = Math.round(6 - f * 4), x = marca42.x, y = marca42.y;
      ctx.globalAlpha = .9 * (1 - f * f);
      for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]){
        R(x + sx * d - (sx < 0 ? 0 : 1), y + sy * d - (sy < 0 ? 0 : 1), 1, 1, "#FFFFFF");
        R(x + sx * d - (sx < 0 ? -1 : 2), y + sy * d - (sy < 0 ? 0 : 1), 1, 1, "#FFF0B8");
        R(x + sx * d - (sx < 0 ? 0 : 1), y + sy * d - (sy < 0 ? -1 : 2), 1, 1, "#FFF0B8");
      }
    }
  }
  ctx.globalAlpha = 1;
}

// ---------------------------------------------------------------------
// 4. Ícones de pixel no menu de baixo (no lugar dos emojis)
// ---------------------------------------------------------------------
function svgPix42(rows, pal){
  const w = Math.max(...rows.map(r => r.length)), h = rows.length;
  let s = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + " " + h + '" shape-rendering="crispEdges" aria-hidden="true">';
  rows.forEach((r, y) => { let x = 0; while (x < r.length){ const c = r[x]; let n = 1; while (r[x + n] === c) n++; if (pal[c]) s += '<rect x="' + x + '" y="' + y + '" width="' + n + '" height="1" fill="' + pal[c] + '"/>'; x += n; } });
  return s + "</svg>";
}
const ICONES42 = {
  casa: [[
    "......rr......",
    ".....rRRr.....",
    "....rRRRRr....",
    "...rRRRRRRr...",
    "..rRRRRRRRRr..",
    ".rrrrrrrrrrrr.",
    "..WWWWWWWWWW..",
    "..WBBWWWWDDW..",
    "..WBbWWWWDDW..",
    "..WWWWWWWDdW..",
    "..WWWWWWWDDW..",
    "..wwwwwwwDDw..",
    ".gggggggggggg."
  ], { r: "#5246B0", R: "#8E7CF0", W: "#F2C7D3", w: "#D99AAE", B: "#9FC3E0", b: "#E6F4FB", D: "#7A5A3E", d: "#F6C667", g: "#5DCAA5" }],
  nos: [[
    "..............",
    "..HHH....HHH..",
    ".HWWHH..HHHHH.",
    "HHWHHHHHHHHHHh",
    "HHHHHHHHHHHHHh",
    "HHHHHHHHHHHHHh",
    ".HHHHHHHHHHHh.",
    "..HHHHHHHHHh..",
    "...HHHHHHHh...",
    "....HHHHHh....",
    ".....HHHh.....",
    "......Hh......"
  ], { H: "#F0707A", h: "#C2485A", W: "#FFD3DA" }],
  eu: [[
    "......Y.......",
    "......Y.......",
    ".....YYY......",
    ".....YWY......",
    "....YYWYY.....",
    "YYYYYWWWYYYYY.",
    "....YYWYy.....",
    ".....YYy......",
    ".....YYy....P.",
    "......y....PPP",
    "......y.....P.",
    ".P............",
    "PPP...........",
    ".P............"
  ], { Y: "#FAC775", y: "#D99A45", W: "#FFF6DA", P: "#CECBF6" }],
  diversao: [[
    "..............",
    "..............",
    "...GGGGGGGG...",
    ".GGGGGGGGGGGG.",
    "GGGKGGGGGGRGGG",
    "GGKKKGGGGRGBGG",
    "GGGKGGGGGGBGGG",
    "GGGGGGGGGGGGGG",
    "gGGGGggggGGGGg",
    "gGGGg....gGGGg",
    ".ggg......ggg."
  ], { G: "#B4AACB", g: "#7D739A", K: "#3A3050", R: "#F0707A", B: "#8FD0EE" }],
  ajustes: [[
    ".....GGGG.....",
    "..GG.GGGG.GG..",
    "..GGGGGGGGGG..",
    "...GGGGGGGG...",
    ".GGGGgggGGGGG.",
    "GGGGg...gGGGGG",
    "GGGGg...gGGGGG",
    "GGGGg...gGGGGG",
    ".GGGGgggGGGGG.",
    "...GGGGGGGG...",
    "..GGGGGGGGGG..",
    "..GG.GGGG.GG..",
    ".....GGGG....."
  ], { G: "#C9C2DC", g: "#7D739A" }]
};
for (const [aba, [rows, pal]] of Object.entries(ICONES42)){
  const ic = document.querySelector('#nav16 [data-aba="' + aba + '"] .ic');
  if (ic) ic.innerHTML = svgPix42(rows, pal);
}
