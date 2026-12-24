// Casinha 3D · a tela por cima da casa: relógio, retratos, necessidades, fila, menus, avisos e ajustes. HTML comum, sem desenhar nada em 3D.
import { I } from "./icones.js?v=2";
import { NEC } from "./acoes.js?v=2";
import { VELS, diaDaSemana } from "./vida.js?v=2";
import { NIVEIS, JUIZO, aparelho } from "./desempenho.js?v=2";
import { guardado, clamp } from "./base.js?v=2";

const $ = id => document.getElementById(id), novo = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const botao = (cls, html, rot, fn) => { const b = novo("button", cls, html); b.type = "button"; if (rot){ b.setAttribute("aria-label", rot); b.title = rot; } if (fn) b.addEventListener("click", fn); return b; };
const poe = (e, t) => { if (e.textContent !== t) e.textContent = t; }, liga = (e, k, v) => { v = String(v); if (e.getAttribute(k) !== v) e.setAttribute(k, v); };
const NOMEVEL = ["Pausar", "Tempo normal", "Mais rápido", "Bem rápido"], PAREDE = { auto: ["paredes", "Paredes: abaixam sozinhas"], baixas: ["paredesbaixas", "Paredes: todas baixas"], inteiras: ["paredesinteiras", "Paredes: inteiras"] };
// "Ler um livro" vira "Lendo um livro"
export const fazendo = nome => nome.replace(/^(Se )?([A-Za-zÀ-ú]*?)(ar|er|ir)\b/, (_, se, r, f) => { const t = r + { ar: "ando", er: "endo", ir: "indo" }[f]; return (se || "") + (se ? t : t[0].toUpperCase() + t.slice(1)); });

// o humor em cinco faixas: a cor do retrato e a hora de refazer a foto
export const faixa = h => h >= 80 ? 4 : h >= 62 ? 3 : h >= 45 ? 2 : h >= 28 ? 1 : 0;

export class Tela {
  constructor(o){ this.o = o; this.vida = o.vida; this.fichas = []; this.assFila = ""; this.baloes = new Map(); this.alvo = null; this.monta(); }
  monta(){
    const { o } = this, vida = this.vida; this.vels = VELS.map((_, i) => { const b = botao("", I(["pausa", "v1", "v2", "v3"][i]), NOMEVEL[i], () => o.manda({ t: "vel", v: i })); $("vels").append(b); return b; });
    const L = $("lateral"); this.bParede = botao("", "", "", () => o.paredes()); this.bSegue = botao("", I("segue"), "Seguir com a câmera", () => o.segue()); L.append(botao("", I("giraE"), "Girar pra esquerda", () => o.gira(-1)), botao("", I("giraD"), "Girar pra direita", () => o.gira(1)), botao("grande", I("mais"), "Aproximar", () => o.zoom(.78)), botao("grande", I("menos"), "Afastar", () => o.zoom(1.28)), novo("hr"), this.bParede, this.bSegue, this.bCima = botao("soobra", I("decima"), "Ver de cima", () => o.cima()), botao("", I("casa"), "Ver a casa inteira", () => o.centro()), this.bLuz = botao("soobra", "", "", () => o.noite()), botao("sovida", I("ajustes"), "Ajustes", () => this.ajustes())); this.bSegue.classList.add("sovida");
    $("construir").innerHTML = I("martelo") + "<span>Construir</span>"; $("construir").addEventListener("click", () => o.constroi());
    $("liso").innerHTML = I("medidor") + "<b></b><small></small>"; $("liso").addEventListener("click", () => this.ajustes());
    for (const p of vida.gente){ const b = botao("retrato", `<span class="porta"><canvas width="200" height="236"></canvas></span><span class="faz"></span><span class="n"></span>`, "", () => o.escolhe(p.id, true)); b.removeAttribute("title"); b.querySelector(".n").textContent = p.nome; $("retratos").append(b); this.fichas.push({ p, b, porta: b.querySelector(".porta"), faz: b.querySelector(".faz"), cv: b.querySelector("canvas"), ic: undefined }); const e = novo("div", "pensa"); $("baloes").append(e); this.baloes.set(p.id, { e, ic: null, on: false }); }
    this.necs = NEC.map(N => { const d = novo("div", "", `<span>${N.nome}</span><i role="meter" aria-label="${N.nome}" aria-valuemin="0" aria-valuemax="100"></i>`); d.style.setProperty("--cor", N.cor); $("nec").append(d); return { N, d, i: d.querySelector("i") }; });
    addEventListener("pointerdown", e => { if (!$("menu").hidden && !$("menu").contains(e.target)) this.fechaMenu(); }, true); addEventListener("keydown", e => { if (e.key === "Escape" && !$("menu").hidden){ this.fechaMenu(); $("cena").focus(); } }); addEventListener("resize", () => this.fechaMenu());
    const A = $("ajustes"); A.addEventListener("click", e => { if (e.target === A) A.close(); });
  }
  // ---- o que muda o tempo todo (umas 6 vezes por segundo)
  pinta(sel, parede, segue, juizo){
    const v = this.vida, e = v.e, m = Math.floor(e.min), h = Math.floor(m / 60) % 24; poe($("hora"), h + ":" + String(m % 60).padStart(2, "0")); poe($("dia"), !e.vel ? "Tempo parado" : v.todosDormem() ? "A noite voa…" : diaDaSemana(m) + ", dia " + (Math.floor(m / 1440) + 1)); this.vels.forEach((b, i) => liga(b, "aria-pressed", e.vel === i));
    this.pintaLado(parede); liga(this.bSegue, "aria-pressed", !!segue);
    for (const f of this.fichas){ const E = v.estado(f.p), a = f.p.acao || (f.p.par ? { a: f.p.par.tipo, com: f.p.par.a.id } : null), n = a && v.nomeDe(a), on = f.p.id === sel; liga(f.b, "aria-pressed", on); f.porta.dataset.h = faixa(E.h); const ic = f.p.dormindo ? "zzz" : n ? n.ic : null; if (ic !== f.ic){ f.ic = ic; f.faz.innerHTML = ic ? I(ic) : ""; f.faz.style.display = ic ? "" : "none"; } liga(f.b, "aria-label", f.p.nome + ", " + E.nome.toLowerCase() + (n ? ", " + (n.ger || fazendo(n.nome)).toLowerCase() : "")); }
    const p = v.de.get(sel), E = v.estado(p); poe($("quem"), p.nome); const s = p.s.sent[p.s.sent.length - 1], extra = E.por || (s && s.t) || ""; const txt = `<b>${E.nome}</b>${extra ? (E.por ? ". " : ". ") + extra : ""}`; if (this.hum !== txt){ this.hum = txt; $("humor").innerHTML = txt; }
    for (const { N, d, i } of this.necs){ const x = p.nec[N.id], k = (x / 100).toFixed(3); if (d.dataset.k !== k){ d.dataset.k = k; d.style.setProperty("--v", k); liga(i, "aria-valuenow", Math.round(x)); d.classList.toggle("pouco", x < 22); } }
    this.pintaFila(p); for (const a of v.avisos.splice(0)) this.aviso(a.ic, a.texto);
    const j = JUIZO[juizo.v], L = $("liso"); if (L.dataset.v !== juizo.v){ L.dataset.v = juizo.v; L.dataset.curto = j.curto; poe(L.querySelector("b"), j.nome); } poe(L.querySelector("small"), juizo.fps ? Math.round(juizo.fps) + " quadros/s" : ""); liga(L, "aria-label", "Desempenho: " + j.nome.toLowerCase() + ". Abrir ajustes");
  }
  // a barra do lado: serve pra família e pro modo Construir (obra = { cima, noite })
  pintaLado(parede, obra){
    if (this.par !== parede){ this.par = parede; this.bParede.innerHTML = I(PAREDE[parede][0]); this.bParede.title = PAREDE[parede][1]; liga(this.bParede, "aria-label", PAREDE[parede][1]); } if (!obra) return; liga(this.bCima, "aria-pressed", obra.cima);
    if (this.luz !== obra.noite){ this.luz = obra.noite; const t = obra.noite ? "Ver de dia" : "Ver de noite, com as luzes acesas"; this.bLuz.innerHTML = I(obra.noite ? "sol" : "lua"); this.bLuz.title = t; liga(this.bLuz, "aria-label", t); }
  }
  pintaFila(p){
    const F = $("fila"), fila = p.s.fila, ass = p.id + fila.map(a => a.n + (a === p.acao ? "*" : "")).join(); liga(F, "aria-label", "O que " + p.nome + " vai fazer"); if (ass !== this.assFila){ this.assFila = ass; F.textContent = "";
      fila.forEach((a, i) => { const n = this.vida.nomeDe(a), ag = a === p.acao, b = botao((ag ? "agora" : "") + (a.auto ? " solto" : ""), I(n.ic) + (ag || fila.length < 2 ? "<span></span>" : "") + `<span class="x">${I("fecha")}</span>` + (ag ? "<em></em>" : ""), "Cancelar: " + n.nome, () => this.o.manda({ t: "cancelar", p: p.id, n: a.n })); const s = b.querySelector("span:not(.x)"); if (s) s.textContent = ag ? n.ger || fazendo(n.nome) : n.nome; F.append(b); }); }
    const em = F.querySelector("em"); if (em) em.style.setProperty("--p", this.vida.andamento(p).toFixed(3));
  }
  aviso(ic, texto){ const d = novo("div", "", I(ic)), s = novo("span"); s.textContent = texto; d.append(s); const A = $("avisos"); A.append(d); while (A.children.length > 3) A.firstChild.remove(); setTimeout(() => { d.classList.add("sai"); setTimeout(() => d.remove(), 320); }, 4600); }
  balao(p, x, y, ve){ const b = this.baloes.get(p.id), ic = p.balao ? p.balao.ic : p.dormindo ? "zzz" : null, on = ve && !!ic; if (ic && ic !== b.ic){ b.ic = ic; b.e.innerHTML = I(ic); } if (on !== b.on){ b.on = on; b.e.classList.toggle("on", on); } if (on) b.e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; }
  etiqueta(t, x, y){ const e = $("nome"); if (!t){ e.hidden = true; return; } poe(e, t); e.hidden = false; const w = e.offsetWidth; e.style.transform = `translate(${clamp(x - w / 2, 6, innerWidth - w - 6)}px,${Math.max(6, y - 42)}px)`; }

  // ---- menu perto do que foi tocado
  menu(titulo, itens, x, y, laco){
    const M = $("menu"); this.abriu = performance.now(); M.textContent = ""; const h = novo("header"), t = novo("h2"); t.textContent = titulo; h.append(t, botao("fecha", I("fecha"), "Fechar", () => this.fechaMenu())); M.append(h);
    if (laco){ const d = novo("div", "lacos"); for (const [n, v, c] of laco){ const l = novo("div", "", `<span>${n}</span><i style="--v:${clamp(v / 100, 0, 1).toFixed(2)};--cor:${c}"></i>`); d.append(l); } M.append(d); }
    if (!itens.length){ const p = novo("p", "nada"); p.textContent = "Nada pra fazer aqui por enquanto."; M.append(p); }
    else { const u = novo("ul"); for (const it of itens){ const li = novo("li"), b = botao("", I(it.ic) + "<span></span>", "", () => { if (it.pode === false || performance.now() < this.abriu + 180) return; this.fechaMenu(); it.fn(); }); b.querySelector("span").textContent = it.nome; if (it.pode === false){ b.setAttribute("aria-disabled", "true"); const s = novo("small"); s.textContent = it.motivo || "Agora não dá"; b.querySelector("span").append(s); } li.append(b); u.append(li); } M.append(u); }
    M.setAttribute("aria-label", titulo); M.hidden = false; M.style.left = M.style.top = "0px"; const W = innerWidth, H = innerHeight, w = M.offsetWidth, a = M.offsetHeight, tel = W <= 700, topo = tel ? 76 : 14, base = H - (tel ? $("tela").querySelector(".familia").offsetHeight + 20 : 14); let X = tel ? x - w / 2 : x + 22, Y = tel ? y + 18 : y - a / 2; if (!tel && X + w > W - 76) X = x - w - 22; if (tel && Y + a > base) Y = y - a - 26;
    M.style.left = clamp(X, 10, W - w - 10) + "px"; M.style.top = clamp(Y, topo, Math.max(topo, base - a)) + "px"; M.classList.remove("abrindo");
  }
  fechaMenu(){ if ($("menu").hidden) return; $("menu").hidden = true; if (this.o.fechou) this.o.fechou(); }

  dica(dedo, fim){
    const D = $("dica"); D.innerHTML = `<h2>Essa família é de vocês</h2><p>${dedo ? "Toque" : "Clique"} num móvel ou numa pessoa e escolha o que fazer. Os retratos trocam quem você comanda.</p><p>${dedo ? "Arraste com um dedo pra passear. Com dois dedos, gire e aproxime." : "Arraste pra passear. O botão direito gira a casa e a rodinha aproxima."}</p>`; D.append(botao("cheio", "Começar", "", () => { D.hidden = true; fim(); })); D.hidden = false;
  }
  teste(k, t){ const e = $("teste"); if (k == null){ e.hidden = true; document.body.classList.remove("testando"); return; } if (e.hidden){ e.hidden = false; e.innerHTML = "<span></span><i></i>"; document.body.classList.add("testando"); } poe(e.firstChild, t); e.lastChild.style.setProperty("--p", k.toFixed(3)); }

  // ---- ajustes e resultado do medidor
  ajustes(res){
    const { o } = this, d = o.desempenho, A = $("ajustes"); this.fechaMenu(); const j = res || d.juizo(), J = JUIZO[j.v], falas = { liso: "Pode jogar sem medo neste aparelho.", meio: "Funciona, mas com umas engasgadas. Fechar outras abas ajuda.", pesado: "Este aparelho está sofrendo. Tente a qualidade leve e feche outras abas.", medindo: "Deixe a casa aberta uns segundos, ou faça o teste." };
    A.innerHTML = `<header><h2 id="tajustes">Ajustes</h2></header><section><h3>Está rodando bem?</h3><div class="juizo" data-v="${j.v}">${I("medidor")}<div><b>${J.nome}${j.fps ? ": " + Math.round(j.fps) + " quadros por segundo" : ""}</b><span>${j.teto && j.v === "meio" ? "Parece que o próprio aparelho está segurando a velocidade. Pode ser o modo de economia de bateria." : falas[j.v]}</span></div></div></section><section><h3>Qualidade do desenho</h3><div class="grupo" role="group" aria-label="Qualidade do desenho"></div></section><section class="mais"></section><section class="fim"></section>`;
    A.querySelector("header").append(botao("fecha", I("fecha"), "Fechar", () => A.close())); const s1 = A.querySelector("section");
    if (res){ const dl = novo("dl"); for (const [k, v] of res.linhas){ const a = novo("dt"), b = novo("dd"); a.textContent = k; b.textContent = v; dl.append(a, b); } s1.append(dl); }
    const l = novo("div", "linha"); if (res){ const c = botao("cheio", "Copiar resultado", "", () => { const ok = () => { c.textContent = "Copiado"; setTimeout(() => c.textContent = "Copiar resultado", 1800); }, na = () => { const t = novo("textarea"); t.value = res.texto; t.style.cssText = "width:100%;height:150px;margin-top:10px;font:13px monospace"; t.readOnly = true; s1.append(t); t.select(); }; try { navigator.clipboard.writeText(res.texto).then(ok, na); } catch (e){ na(); } }); l.append(c); } l.append(botao(res ? "leve" : "cheio", res ? "Testar de novo" : "Fazer o teste de 15 segundos", "", () => { A.close(); o.testa(); })); s1.append(l);
    const g = A.querySelector(".grupo"), nota = novo("p", "miudo"), pinta = () => { nota.textContent = d.modo === "auto" ? "O jogo alivia o desenho quando sente o aparelho pesado. Agora está na " + NIVEIS[d.nivel].nome.toLowerCase() + "." : "A escolha fica guardada neste aparelho."; [...g.children].forEach(b => { liga(b, "aria-pressed", b.dataset.q === d.modo); }); }; for (const q of ["auto", "leve", "media", "alta"]){ const b = botao("", q === "auto" ? "Automática" : NIVEIS[q].nome, "", () => { d.escolhe(q); pinta(); }); b.dataset.q = q; g.append(b); } nota.style.marginTop = "8px"; g.after(nota); pinta(); 
    const ch = botao("chave", "<span>Eles decidem sozinhos<small>Quando ninguém manda, cada um segue a própria vontade.</small></span><i></i>", "", () => { o.manda({ t: "auto", v: !this.vida.e.auto }); liga(ch, "aria-checked", this.vida.e.auto); }); ch.setAttribute("role", "switch"); liga(ch, "aria-checked", this.vida.e.auto); A.querySelector(".mais").append(ch);
    const f = A.querySelector(".fim"), re = () => { f.textContent = ""; f.append(botao("leve", "Começar a família de novo", "", () => { f.textContent = ""; const p = novo("p"); p.textContent = "Isso apaga o que essa família viveu neste aparelho. O jogo de vocês dois não muda em nada."; const n = novo("div", "linha"); n.append(botao("cheio", "Apagar e recomeçar", "", () => o.recomeca()), botao("leve", "Deixa assim", "", re)); f.append(p, n); })); const c = novo("p", "miudo"); c.style.marginTop = "12px"; c.textContent = "Tudo desenhado pra esse jogo. Usa a biblioteca three.js (licença MIT) e a letra Rubik (licença OFL)."; f.append(c); }; re();
    if (!A.open){ try { A.showModal(); } catch (e){ A.setAttribute("open", ""); } } A.scrollTop = 0;
  }
}
export { aparelho };
