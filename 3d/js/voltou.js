// Casinha 3D · a janela "Enquanto você não estava", o recadinho e as reações rápidas. Só é carregado jogando a dois.
import { I } from "./icones.js?v=33";
import { base, novo, botao } from "./carteira.js?v=33";
import * as RS from "./resumo.js?v=33";
import { lista, imagem } from "./album.js?v=33";

const eu = G => ({ ap: G.dois.ap, nome: G.dois.nome, ate: G.dois.s.viu || 0, lidos: G.dois.s.lidos });
const dia = em => { const d = x => { const q = new Date(x); q.setHours(0, 0, 0, 0); return +q; }, n = Math.round((d(Date.now()) - d(em)) / 864e5); return n < 1 ? "hoje" : n === 1 ? "ontem" : "há " + n + " dias"; };
async function fotoNova(G, de){ try { const desde = Math.max(G.dois.s.viuFoto || 0, de - 18e5), meu = G.dois.nome.toLowerCase(), f = (await lista(G)).find(f => f.em > desde && f.n && f.n.toLowerCase() !== meu); return f ? Object.assign({}, f, { img: await imagem(G, f) }) : null; } catch (e){ console.warn("foto do resumo", e); return null; } }

// devolve true se abriu. Quem chama garante que não tem outra janela na frente
export async function mostraResumo(G, livre){
  const R = RS.resumo(G.vida, eu(G)); if (!R.l.length && !R.rec.length) return false; const f = R.l.length ? await fotoNova(G, R.de) : null; if (!livre()) return false;
  const d = base(R.l.length ? "Enquanto você não estava" : "Deixaram um recadinho"); d.classList.add("voltou"); d.addEventListener("close", () => d.classList.remove("voltou"), { once: true });
  if (R.l.length){
    const s = novo("section"); if (R.quem.length) s.append(novo("p", "", R.quem.join(" e ") + (R.quem.length > 1 ? " jogaram " : " jogou ") + dia(R.em) + ".")); const u = novo("ul"); for (const x of R.l){ const li = novo("li"), i = novo("i"); i.innerHTML = I(x.ic); li.append(i, novo("span", "", x.t.replace(/R\$ /g, "R$\u00a0"))); u.append(li); } s.append(u);
    if (f){ const g = novo("figure"), m = novo("img"); m.src = f.img; m.alt = f.t || "Foto do álbum"; g.append(m); if (f.t) g.append(novo("figcaption", "", f.t)); s.append(g); } d.append(s);
  }
  if (R.rec.length){ const s = novo("section"); for (const r of R.rec){ const q = novo("blockquote"); q.append(novo("p", "", r.t), novo("small", "", r.de ? "De " + r.de + ", " + dia(r.em) : dia(r.em))); s.append(q); } d.append(s); }
  const p = novo("section", "linha"); const vai = botao("cheio", "Vamos jogar", () => d.close()); p.append(vai); d.append(p); vai.focus({ preventScroll: true }); d.scrollTop = 0; G.dois.jaVi(R.n, f ? f.em : 0, R.rec.map(r => r.i)); return true;
}
// na janela de jogar a dois
export function secaoRecado(G){
  const s = novo("section", "recadinho"), pinta = () => {
    s.textContent = ""; const v = G.vida, r = RS.meuRecado(v, eu(G)), t = novo("textarea"), e = novo("p", "nota2"), L = novo("div", "linha"), b = botao("cheio", r ? "Trocar" : "Deixar", async () => { const txt = t.value.trim(); if (txt) manda(txt); });
    const manda = async txt => { b.disabled = true; e.textContent = ""; if (G.tela.o.manda({ t: "nov", f: "recado", txt, ap: G.dois.ap, nome: G.dois.nome }) === false){ b.disabled = false; e.textContent = "Não deu agora. Tente de novo."; return; } const quer = txt.replace(/\s+/g, " ").slice(0, RS.TXT).trim(); for (let i = 0; i < 25; i++){ const m = RS.meuRecado(G.vida, eu(G)); if ((m ? m.t : "") === quer) return s.isConnected && pinta(); await new Promise(ok => setTimeout(ok, 200)); } b.disabled = false; e.textContent = "O recadinho não chegou. Tente de novo."; };
    t.maxLength = RS.TXT; t.rows = 2; t.value = r ? r.t : ""; t.placeholder = "Escreva aqui…"; t.setAttribute("aria-label", "Recadinho"); const liga = () => { b.disabled = !t.value.trim() || !!r && t.value.trim() === r.t; }; t.addEventListener("input", liga); liga(); L.append(b); if (r) L.append(botao("leve", "Apagar", () => manda("")));
    s.append(novo("h3", "", "Deixar um recadinho"), novo("p", "", r ? "Guardado. Aparece quando a outra pessoa abrir o jogo, e some daqui depois de lido." : "Aparece na tela da outra pessoa quando ela abrir o jogo de novo."), t, L, e);
  }; pinta(); return s;
}

// ---- reações
export const REACOES = [["coracao", "Coração"], ["riso", "Risada"], ["beijo", "Beijo"], ["flores", "Flores"], ["abraco", "Abraço"], ["partido", "Tristeza"]];
const VALEM = new Set(REACOES.map(r => r[0])), NATELA = 8; let caixa = null;
export function cai(id, nome){ // sobe na tela e some sozinha. Só estilo, sem gastar o desenho do jogo
  if (!VALEM.has(id)) return; if (!caixa){ caixa = novo("div", "reacoes"); caixa.setAttribute("aria-hidden", "true"); document.body.append(caixa); } while (caixa.children.length >= NATELA) caixa.firstChild.remove();
  const b = novo("div"), i = novo("i"); i.innerHTML = I(id); b.append(i); if (nome) b.append(novo("span", "", nome)); b.style.left = 24 + Math.random() * 46 + "%"; b.style.setProperty("--vai", (Math.random() * 60 - 30).toFixed(0) + "px"); caixa.append(b); setTimeout(() => b.remove(), 2600);
}
export function botaoReacao(G, lateral){
  const h = novo("div", "reage"), b = novo("button"), g = novo("div", "ficha"), fecha = () => { g.hidden = true; b.setAttribute("aria-expanded", "false"); }; b.type = "button"; b.innerHTML = I("coracao"); b.title = "Reagir"; b.setAttribute("aria-label", "Mandar uma reação"); g.hidden = true; g.setAttribute("role", "group"); g.setAttribute("aria-label", "Reações"); fecha();
  b.addEventListener("click", () => { g.hidden = !g.hidden; b.setAttribute("aria-expanded", String(!g.hidden)); }); for (const [id, n] of REACOES){ const x = novo("button"); x.type = "button"; x.innerHTML = I(id); x.title = n; x.setAttribute("aria-label", n); x.addEventListener("click", () => { if (G.dois.reage(id)) cai(id, ""); else { x.classList.remove("calma"); void x.offsetWidth; x.classList.add("calma"); } }); g.append(x); }
  addEventListener("pointerdown", e => { if (!g.hidden && !h.contains(e.target)) fecha(); }, true); addEventListener("keydown", e => { if (e.key === "Escape" && !g.hidden) fecha(); }); h.append(b, g); lateral.append(h); return { mostra(q){ h.hidden = !q; if (!q) fecha(); } };
}
