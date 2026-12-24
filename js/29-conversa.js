"use strict";
// Casinha · conversa: o campo de falar fica colado embaixo da casa (antes ficava lá embaixo, no painel, e no celular o
// teclado escondia os bonequinhos e os balões). As últimas falas aparecem também por escrito no canto da casa,
// pra quem está digitando não perder o que a outra pessoa disse.

const conversa29 = []; // { k, nome, txt, at }
const vistas29 = {};   // id -> falaAt já mostrado
let digitando29 = false;
function falasNovas29(){
  if (!sala) return;
  const box = $("conversa29"); if (!box) return;
  const agora = Date.now();
  for (const [id, j] of Object.entries(jogadores || {})){
    if (!j || !j.fala || !j.falaAt || !j.nome) continue;
    if (vistas29[id] === j.falaAt) continue;
    const novo = vistas29[id] !== undefined || agora - j.falaAt < 15000; // ao entrar, não puxa fala velha
    vistas29[id] = j.falaAt;
    if (!novo || Math.abs(agora - j.falaAt) > 120000) continue;
    // o horário do servidor chega em dois tempos (estimativa local, depois o certo): mesma fala = a mesma linha
    if (conversa29.some(c => c.id === id && c.txt === String(j.fala).slice(0, 60) && agora - c.at < 8000)) continue;
    conversa29.push({ id, k: id + j.falaAt, nome: id === pid ? "Você" : j.nome, txt: String(j.fala).slice(0, 60), at: agora });
  }
  while (conversa29.length > 4) conversa29.shift();
  // fica 20 s na tela (com o teclado aberto, as 4 últimas ficam paradas lá)
  // v59: enquanto o balão da pessoa está na cena, a frase não aparece repetida no canto (só o leitor de tela lê); ela vem pra cá quando o balão some
  const noBalao = c => !digitando29 && typeof T47 !== "undefined" && T47.falando.has(c.id) && performance.now() - T47.falando.get(c.id).em < 900 && conversa29.filter(q => q.id === c.id).pop() === c;
  const vivas = conversa29.filter(c => digitando29 || agora - c.at < 20000), jeito = c => noBalao(c) ? "nobalao" : agora - c.at > 18000 && !digitando29 ? "velha" : "";
  const sig = vivas.map(c => c.k + jeito(c)).join("|");
  if (sig === box.dataset.sig) return;
  box.dataset.sig = sig;
  // mexe só no que mudou: a frase velha some aos poucos e o leitor de tela não relê tudo
  for (const p of [...box.children]) if (!vivas.some(c => c.k === p.dataset.k)) p.remove();
  for (const c of vivas){
    let p = [...box.children].find(q => q.dataset.k === c.k);
    if (!p){ p = el("p"); p.dataset.k = c.k; p.append(el("b", null, c.nome + ": "), document.createTextNode(c.txt)); box.append(p); }
    p.className = jeito(c);
  }
  box.hidden = !vivas.length;
  if (vivas.length) lugar29(box);
}
// v59: o canto da conversa é o que não tampa ninguém: embaixo ou em cima (na rua e nas férias, a gente fica na parte de baixo da cena)
function lugar29(box){
  if (typeof T47 === "undefined") return;
  const palco = $("stage").getBoundingClientRect(), k = canvas.width / (canvas.getBoundingClientRect().width || 1), J = janelaT47();
  // sem o teclado aberto, ocupa no máximo um terço da cena: as mais antigas saem primeiro
  const vis = [...box.children].filter(p => p.className !== "nobalao"); for (const p of vis) p.hidden = false;
  if (!digitando29) while (vis.length > 1 && box.offsetHeight > palco.height * .36) vis.shift().hidden = true;
  let teto = 8; for (const e of document.querySelectorAll("#stage>:is(.fila12,.andarUI,.banner)")){ const r = e.getBoundingClientRect(); if (r.height > 3 && r.top - palco.top < palco.height * .4) teto = Math.max(teto, r.bottom - palco.top + 6); }
  if (document.body.classList.contains("ferias15on")) teto = Math.max(teto, 34, ...T47.nomes.filter(r => r[4] === "letreiro").map(r => (r[3] - J.y0) / k + 4));
  const w = box.offsetWidth * k, h = box.offsetHeight * k, tampa = y => [...T47.gente, ...T47.falas, ...T47.nomes].reduce((s, r) => s + Math.max(0, Math.min(r[1], J.x0 + 8 * k + w) - Math.max(r[0], J.x0 + 8 * k)) * Math.max(0, Math.min(r[3], y + h) - Math.max(r[2], y)), 0);
  const emCima = tampa(J.y0 + teto * k), embaixo = tampa(J.y1 - 8 * k - h);
  if (emCima < embaixo * .7){ box.style.top = Math.round(teto) + "px"; box.style.bottom = "auto"; } else { box.style.top = ""; box.style.bottom = ""; }
}
setInterval(falasNovas29, 400);

// teclado aberto no celular: some o menu de baixo e a casa + o campo ficam juntos na parte que sobra da tela
function encaixar29(){
  if (!digitando29) return;
  const f = $("talk"), vv = window.visualViewport; if (!f || !vv) return;
  const r = f.getBoundingClientRect(), fundo = vv.offsetTop + vv.height;
  const dy = r.bottom + 6 - fundo;
  if (Math.abs(dy) > 4) window.scrollBy(0, dy);
}
$("say").addEventListener("focus", () => {
  digitando29 = true; document.body.classList.add("digitando29");
  setTimeout(encaixar29, 250); setTimeout(encaixar29, 600);
});
$("say").addEventListener("blur", () => { digitando29 = false; document.body.classList.remove("digitando29"); });
if (window.visualViewport) window.visualViewport.addEventListener("resize", () => setTimeout(encaixar29, 60));
