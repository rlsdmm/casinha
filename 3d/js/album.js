// Casinha 3D · o álbum de fotos da casa. Só é carregado quando alguém tira uma foto ou abre o álbum.
//  · sozinho: as fotos ficam neste aparelho (IndexedDB, separado do resto do jogo)
//  · a dois: ficam na sala, em album/lista (leve: legenda, dia, quem) e album/fotos (a imagem, baixada só quando aparece na tela)
//  · foto que ainda não chegou na sala fica neste aparelho, marcada, e sobe depois. Nenhuma foto sai sem a pessoa escolher
import { I } from "./icones.js?v=32";
import { base, novo, botao } from "./carteira.js?v=32";
import { espera } from "./fio.js?v=32";
import { guardado } from "./base.js?v=32";
import { diaDaSemana } from "./vida.js?v=32";

export const MAX = 60, LEGENDA = 60;
const PESO = 90000, SO = guardado.criativo ? "criativo" : "so", ehFoto = t => typeof t === "string" && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(t);

// ---- a gaveta deste aparelho
let banco = null;
function abreBanco(){
  return banco || (banco = espera(new Promise((ok, nao) => { const r = indexedDB.open("casinha3d-album", 1); r.onupgradeneeded = () => r.result.createObjectStore("fotos", { keyPath: "k" }).createIndex("alb", "alb"); r.onsuccess = () => { r.result.onversionchange = () => { r.result.close(); banco = null; }; r.result.onclose = () => { banco = null; }; ok(r.result); }; r.onerror = () => nao(r.error); }), 8).catch(e => { banco = null; throw e; }));
}
// só diz que guardou quando o aparelho confirmou a gravação inteira
async function naGaveta(modo, fn){ const b = await abreBanco(); return new Promise((ok, nao) => { const t = b.transaction("fotos", modo), r = fn(t.objectStore("fotos")); t.oncomplete = () => ok(r && r.result); t.onerror = t.onabort = () => nao(t.error || new Error("gaveta")); }); }
const poe = (alb, f, falta) => naGaveta("readwrite", s => s.put(Object.assign({}, f, { k: alb + "/" + f.id, alb, falta: falta ? 1 : 0 })));
const tiraDaqui = (alb, id) => naGaveta("readwrite", s => s.delete(alb + "/" + id));
const daqui = alb => naGaveta("readonly", s => s.index("alb").getAll(alb));

// ---- o álbum aberto agora: o da sala, ou o deste aparelho
const cod = G => G.dois ? G.dois.s.cod : SO, naSala = G => G.dois.R.child("album"), negou = e => /permission/i.test(e && (e.code || e.message) || "");
const ficha = f => ({ t: f.t || "", d: f.d || "", n: f.n || "", em: f.em });
async function envia(G, f){ if (!G.dois.lig) throw new Error("sem internet"); await espera(naSala(G).update({ ["lista/" + f.id]: ficha(f), ["fotos/" + f.id]: f.img }), 25); }
// devolve "ok", "depois" (ficou neste aparelho e sobe sozinha) ou "negou" (ficou neste aparelho porque o servidor não deixou)
export async function guarda(G, f){
  const alb = cod(G); if (!G.dois){ await poe(alb, f); try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); } catch (e){} return "ok"; }
  let aqui = false; try { await poe(alb, f, 1); aqui = true; } catch (e){ console.warn("gaveta", e); }
  try { await envia(G, f); if (aqui) await tiraDaqui(alb, f.id).catch(() => {}); return "ok"; } catch (e){ if (!aqui) throw e; tentaDepois(G); return negou(e) ? "negou" : "depois"; }
}
export async function lista(G){
  if (!G.dois) return (await daqui(SO)).sort((a, b) => b.em - a.em);
  let L = []; const S = (await espera(naSala(G).child("lista").once("value"), 15)).val() || {}; for (const id in S) if (S[id] && typeof S[id] === "object") L.push({ id, t: String(S[id].t || ""), d: String(S[id].d || ""), n: String(S[id].n || ""), em: +S[id].em || 0 });
  const P = await daqui(cod(G)).catch(() => []); for (const f of P) if (!S[f.id]) L.push(f); return L.sort((a, b) => b.em - a.em);
}
const vistas = new Map(); // o que já baixou não baixa de novo
export async function imagem(G, f){ if (f.img) return f.img; const k = cod(G) + "/" + f.id; if (vistas.has(k)) return vistas.get(k); const t = (await espera(naSala(G).child("fotos/" + f.id).once("value"), 25)).val(); if (!ehFoto(t)) throw new Error("foto vazia"); vistas.set(k, t); return t; }
async function tira(G, f){ if (G.dois && !f.falta){ if (!G.dois.lig) throw new Error("sem internet"); await espera(naSala(G).update({ ["lista/" + f.id]: null, ["fotos/" + f.id]: null }), 20); vistas.delete(cod(G) + "/" + f.id); } else { await tiraDaqui(cod(G), f.id); } }

// ---- fotos que ainda não chegaram na sala
let relogio = null, subindo = null; const tentaDepois = G => { if (!relogio) relogio = setTimeout(() => { relogio = null; sobe(G); }, 45000); };
export function sobe(G){
  if (!G.dois) return Promise.resolve(0); if (subindo) return subindo; const alb = cod(G);
  return subindo = (async () => { let n = 0; try { for (const f of await daqui(alb)) if (f.falta){ await envia(G, f); await tiraDaqui(alb, f.id); n++; } } catch (e){ if (!negou(e)) tentaDepois(G); } if (n) G.tela.aviso("foto", n > 1 ? n + " fotos chegaram no álbum de vocês" : "A foto chegou no álbum de vocês"); return n; })().finally(() => { subindo = null; });
}

// ---- tirar a foto: um desenho a mais, do tamanho da foto, sem painel, sem anel no chão e sem brilho em volta de móvel
// o = { w, h, desenha(câmera), volta() }
function corte(G){
  const c = G.cam, w = G.w, h = G.h, em = w >= h, cw = em ? Math.min(w, h * 16 / 9) : w, ch = em ? Math.min(h, w / 1.2) : Math.min(h, w * 4 / 3), lim = (v, m) => Math.max(0, Math.min(v, m)); return { x: lim(w / 2 - c.mg[0] - cw / 2, w - cw), y: lim(h / 2 - c.mg[1] - ch / 2, h - ch), w: cw, h: ch };
}
export function tiraFoto(G, o){
  const q = corte(G), k = 800 / Math.max(q.w, q.h), W = Math.round(q.w * k), H = Math.round(q.h * k), cam = G.cam.cam, r = G.r, E = G.efeitos, some = [E.anel, E.anel2, E.cora].filter(Boolean).map(m => [m, m.visible]), brilho = o.brilho.value, cv = novo("canvas"); cv.width = W; cv.height = H; const x = cv.getContext("2d"); x.imageSmoothingQuality = "high"; x.fillStyle = "#92d6cd"; x.fillRect(0, 0, W, H);
  try { for (const [m] of some) m.visible = false; o.brilho.value = 0; r.setPixelRatio(1); r.setSize(Math.round(W * 1.5), Math.round(H * 1.5), false); cam.setViewOffset(G.w, G.h, G.cam.mg[0] + q.x, G.cam.mg[1] + q.y, q.w, q.h); cam.updateProjectionMatrix(); o.desenha(cam); x.drawImage(r.domElement, 0, 0, W, H); }
  finally { for (const [m, v] of some) m.visible = v; o.brilho.value = brilho; G.cam._margens(); o.volta(); }
  let img = ""; for (const n of [.84, .76, .66, .55, .42]){ img = cv.toDataURL("image/jpeg", n); if (img.length <= PESO) break; } if (!ehFoto(img)) throw new Error("a foto saiu vazia");
  const m = G.vida.e.min, em = Date.now(); return { id: em.toString(36) + Math.random().toString(36).slice(2, 7), em, d: diaDaSemana(m) + ", dia " + (Math.floor(m / 1440) + 1), n: G.dois ? G.dois.nome : "", t: "", img };
}

// ---- as janelas
const quando = f => { const d = f.d ? f.d[0].toUpperCase() + f.d.slice(1) : "", r = f.em ? new Date(f.em).toLocaleDateString("pt-BR") : ""; return [d, r && "tirada em " + r + (f.n ? " por " + f.n : "")].filter(Boolean).join(", "); };
const conta = n => n === 1 ? "1 foto" : n + " fotos";
// com foto nova esperando (nova), toque fora não fecha, e fechar sem guardar avisa
function janela(G, titulo, volta, nova){ const d = base(titulo, volta); d.classList.add("album"); const fecha = d.onclose; if (nova) d.onclick = null; d.onclose = () => { d.classList.remove("album"); fecha(); if (nova && !nova.indo) G.tela.aviso("foto", "A foto nova não foi guardada"); }; return d; }
function baixa(f, img){ const a = novo("a", "leve baixa", "Baixar"); a.href = img; a.download = "casinha-" + new Date(f.em || Date.now()).toISOString().slice(0, 10) + "-" + f.id.slice(-4) + ".jpg"; return a; }
const aberto = d => d.open && d.isConnected;

// a foto que acabou de sair, antes de ir pro álbum
export function mostraNova(G, f){
  const d = janela(G, "Foto nova", null, f), s = novo("form", "fnova"), im = novo("img"), l = novo("label"), t = novo("input"), e = novo("p", "erro"), L = novo("div", "linha"), b = botao("cheio", "Guardar no álbum", () => {}), v = botao("leve", "Ver o álbum", () => { f.t = t.value; abre(G, { nova: f }); }), x = novo("section"); b.type = "submit"; im.src = f.img; im.alt = "A foto que você acabou de tirar"; t.type = "text"; t.maxLength = LEGENDA; t.value = f.t; t.placeholder = "Se quiser, escreva uma legenda"; t.setAttribute("aria-label", "Legenda"); t.autocomplete = "off"; e.hidden = true; e.setAttribute("role", "alert"); l.append(t); L.append(b, v, baixa(f, f.img)); s.append(im, l, e, L); x.append(s); d.append(x); b.focus();
  const diz = m => { e.textContent = m; e.hidden = !m; };
  s.addEventListener("submit", async ev => {
    ev.preventDefault(); if (b.disabled) return; f.t = t.value.replace(/\s+/g, " ").trim(); diz(""); b.disabled = true; b.textContent = "Guardando…";
    let n = 0; try { n = (await lista(G)).length; } catch (x){ console.warn("álbum", x); } // sem internet pra contar: guarda aqui e sobe depois
    if (!aberto(d) || !im.isConnected) return; if (n >= MAX) return abre(G, { nova: f, cheio: true }); await conclui(G, f, m => { b.disabled = false; b.textContent = "Guardar no álbum"; diz(m); });
  });
}
const RESTO = { depois: "Sem internet agora. A foto está neste aparelho e vai pro álbum quando a conexão voltar", negou: "O servidor não deixou guardar na casa de vocês. A foto ficou só neste aparelho" };
async function conclui(G, f, erro){
  let r; const d = document.getElementById("trabalho"), diz = m => aberto(d) ? erro(m) : G.tela.aviso("raio", "A foto não foi guardada"); f.indo = true; try { r = await guarda(G, f); } catch (x){ console.warn("guardar foto", x); f.indo = false; diz(x && x.name === "QuotaExceededError" ? "Este aparelho está sem espaço, e a foto não foi guardada. Dá pra baixar, ou tirar outra do álbum." : "Não deu pra guardar a foto. Tente de novo, ou toque em Baixar pra não perder."); return false; }
  if (d.open) d.close(); G.tela.aviso(r === "ok" ? "foto" : "raio", RESTO[r] || "Foto guardada no álbum"); return true;
}

// q = { nova: foto esperando, cheio: escolher qual sai pra ela entrar }
export async function abre(G, q = {}){
  const d = janela(G, q.cheio ? "O álbum está cheio" : "Álbum de fotos", q.nova ? () => mostraNova(G, q.nova) : null, q.nova), s = novo("section"), p = novo("p", "", "Abrindo o álbum…"); s.append(p); d.append(s); const vale = () => aberto(d) && s.isConnected; let L; if (G.dois) sobe(G);
  try { L = await lista(G); } catch (e){ console.warn("álbum", e); if (!vale()) return; p.textContent = negou(e) ? "O servidor não deixou abrir o álbum desta casa." : G.dois ? "O álbum não abriu. Parece que este aparelho está sem internet. As fotos continuam guardadas." : "Este navegador não deixou abrir as fotos guardadas. Em aba anônima isso é normal."; const l = novo("div", "linha"); l.append(botao("cheio", "Tentar de novo", () => abre(G, q))); s.append(l); return; }
  if (!vale()) return; const velhas = G.dois ? (await daqui(SO).catch(() => [])).filter(f => !L.some(x => x.id === f.id) && !(f.foi || []).includes(cod(G))) : []; if (!vale()) return;
  p.textContent = q.cheio ? "Cabem " + MAX + " fotos. Toque na que vai sair pra nova entrar no lugar. Se preferir não tirar nenhuma, volte e baixe a nova." : !L.length ? "Ainda não tem foto. A câmera fica junto dos botões de girar a casa." : L.length + " de " + MAX + " fotos." + (G.dois ? " Vocês dois veem o mesmo álbum." : " Ficam guardadas neste aparelho.");
  const g = novo("div", "fgrade"), olho = "IntersectionObserver" in window ? new IntersectionObserver(E => { for (const e of E) if (e.isIntersecting){ olho.unobserve(e.target); e.target.traz(); } }, { root: d, rootMargin: "200px" }) : null; s.append(g);
  L.forEach((f, i) => { const b = botao("fmini", "", () => q.cheio ? confirma(G, q.nova, f, L) : ve(G, L, i, q)), im = novo("img"); im.alt = ""; b.setAttribute("aria-label", (q.cheio ? "Tirar: " : "") + (f.t || "Foto") + ", " + quando(f)); b.append(im); if (f.t) b.append(novo("span", "", f.t)); if (f.falta) b.append(novo("em", "", "Só aqui ainda")); b.traz = () => imagem(G, f).then(t => { im.src = t; }, () => { b.classList.add("falhou"); b.append(novo("em", "", "Não baixou")); }); g.append(b); if (olho) olho.observe(b); else b.traz(); });
  if (velhas.length && !q.cheio){
    const c = novo("section"), e = novo("p"), l = novo("div", "linha"), cabe = L.length + velhas.length <= MAX; c.append(novo("h3", "", "Fotos da casa de antes"), e); e.textContent = "Neste aparelho tem " + conta(velhas.length) + " de quando você jogava em outra casa. " + (cabe ? "Se trouxer, a outra pessoa também vê." : "Não cabem todas aqui, então continuam guardadas lá.");
    if (cabe){ const b = botao("leve", "Trazer pra este álbum", async () => { b.disabled = true; b.textContent = "Trazendo…"; const R = []; for (const f of velhas){ try { const { id, em, d, t, img } = f; R.push(await guarda(G, { id, em, d, t, img, n: G.dois.nome })); await naGaveta("readwrite", s => s.put(Object.assign({}, f, { foi: [...(f.foi || []), cod(G)] }))); } catch (x){ console.warn("trazer", x); R.push("erro"); } } const ruim = R.find(r => r !== "ok"); if (ruim) G.tela.aviso("raio", RESTO[ruim] ? RESTO[ruim].replace("A foto", "O que faltou") : "Nem todas vieram. As de antes continuam guardadas"); if (c.isConnected && aberto(d)) abre(G, q); }); l.append(b); c.append(l); } d.append(c);
  }
}
async function ve(G, L, i, q){
  const f = L[i], d = janela(G, f.t || "Foto", () => abre(G, q), q.nova), s = novo("section", "fver"), im = novo("img"), e = novo("p", "erro"), l = novo("div", "linha"), anda = (n, ic, nome) => { const b = botao("leve fseta", "", () => ve(G, L, i + n, q)); b.innerHTML = I(ic); b.setAttribute("aria-label", nome); b.disabled = !L[i + n]; return b; }; im.alt = f.t || "Foto do álbum"; e.hidden = true; const prox = anda(1, "volta", "Próxima foto"); prox.classList.add("vira"); s.append(im, novo("p", "", quando(f) + "." + (f.falta ? " Ainda só neste aparelho." : "")), e, l); d.append(s);
  const pinta = () => { l.textContent = ""; l.append(anda(-1, "volta", "Foto anterior"), prox); if (im.src) l.append(baixa(f, im.src)); l.append(botao("leve", "Tirar do álbum", () => { l.textContent = ""; e.textContent = G.dois && !f.falta ? "Ela sai pra vocês dois e não dá pra desfazer." : "Não dá pra desfazer."; e.hidden = false; const b = botao("cheio", "Tirar a foto", async () => { b.disabled = true; b.textContent = "Tirando…"; try { await tira(G, f); } catch (x){ console.warn("tirar foto", x); if (!s.isConnected) return; pinta(); e.textContent = "Não deu pra confirmar. Confira a internet e veja no álbum se ela saiu."; e.hidden = false; return; } if (s.isConnected && aberto(d)) abre(G, q); }); l.append(b, botao("leve", "Deixar", () => { e.hidden = true; pinta(); })); })); }; pinta();
  try { const t = await imagem(G, f); if (s.isConnected){ im.src = t; if (e.hidden) pinta(); } } catch (x){ if (s.isConnected){ e.textContent = "A foto não baixou. Tente abrir de novo."; e.hidden = false; } }
}
// cheio: a nova entra primeiro, e só depois a escolhida sai. Se algo falhar no meio, sobra foto em vez de faltar
function confirma(G, nova, velha){
  const d = janela(G, "Trocar esta foto?", () => abre(G, { nova, cheio: true }), nova), s = novo("section"), par = novo("div", "fpar"), l = novo("div", "linha"), e = novo("p", "erro"); e.hidden = true; for (const [f, n] of [[velha, "Sai"], [nova, "Entra"]]){ const g = novo("figure"), im = novo("img"); im.alt = f.t || ""; imagem(G, f).then(t => { im.src = t; }, () => {}); g.append(im, novo("figcaption", "", n + (f.t ? ": " + f.t : ""))); par.append(g); }
  const b = botao("cheio", "Trocar", async () => {
    b.disabled = true; b.textContent = "Trocando…"; e.hidden = true; const erro = m => { nova.indo = false; if (!aberto(d)) G.tela.aviso("raio", m); b.disabled = false; b.textContent = "Trocar"; e.textContent = m; e.hidden = false; }; let r; nova.indo = true; try { r = await guarda(G, nova); } catch (x){ console.warn("trocar", x); return erro("A foto nova não foi guardada, então a antiga continua no álbum."); }
    let saiu = r === "ok"; if (saiu) try { await tira(G, velha); } catch (x){ console.warn("trocar", x); saiu = false; } if (s.isConnected) d.close(); G.tela.aviso(saiu ? "foto" : "raio", saiu ? "Foto trocada no álbum" : r === "ok" ? "A foto nova entrou, mas não deu pra confirmar a saída da antiga" : RESTO[r] + ". A antiga continua lá");
  }); l.append(b, botao("leve", "Escolher outra", () => abre(G, { nova, cheio: true }))); s.append(par, novo("p", "", G.dois ? "A que sair some pra vocês dois e não dá pra desfazer." : "A que sair não volta mais."), e, l); d.append(s);
}
