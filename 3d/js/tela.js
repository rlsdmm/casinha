// Casinha 3D · a tela por cima da casa: relógio, retratos, necessidades, fila, menus, avisos e ajustes. HTML comum, sem desenhar nada em 3D.
import { diasDeVelhice } from "./geracoes.js?v=15";
import { PEDIDOS, pedido } from "./jovens.js?v=15";
import { NOME_MAX } from "./fichas.js?v=15";
import { lista, QUANTOS } from "./desejos.js?v=15";
import { I } from "./icones.js?v=15";
import { NEC } from "./acoes.js?v=15";
import { VELS, diaDaSemana } from "./vida.js?v=15";
import { NIVEIS, JUIZO, aparelho } from "./desempenho.js?v=15";
import { reais } from "./precos.js?v=15";
import { som } from "./som.js?v=15";
import { RITMOS, dias } from "./idades.js?v=15";
import { atual, conta, pode, PRESENTES } from "./sonhos.js?v=15";
import { jeito } from "./rua.js?v=15";
import { guardado, clamp } from "./base.js?v=15";

const $ = id => document.getElementById(id), novo = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const botao = (cls, html, rot, fn) => { const b = novo("button", cls, html); b.type = "button"; if (rot){ b.setAttribute("aria-label", rot); b.title = rot; } if (fn) b.addEventListener("click", fn); return b; };
const poe = (e, t) => { if (e.textContent !== t) e.textContent = t; }, liga = (e, k, v) => { v = String(v); if (e.getAttribute(k) !== v) e.setAttribute(k, v); };
const NOMEVEL = ["Pausar", "Tempo normal", "Mais rápido", "Bem rápido"], PAREDE = { auto: ["paredes", "Paredes: abaixam sozinhas"], baixas: ["paredesbaixas", "Paredes: todas baixas"], inteiras: ["paredesinteiras", "Paredes: inteiras"] };
const PORTINHA = `<span class="porta"><canvas width="200" height="236"></canvas></span>`, junta = l => l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " e " + l[l.length - 1];
// "Ler um livro" vira "Lendo um livro"
export const fazendo = nome => nome.replace(/^(Se )?([A-Za-zÀ-ú]*?)(ar|er|ir)\b/, (_, se, r, f) => { const t = r + { ar: "ando", er: "endo", ir: "indo" }[f]; return (se || "") + (se ? t : t[0].toUpperCase() + t.slice(1)); });

// o humor em cinco faixas: a cor do retrato e a hora de refazer a foto
export const faixa = h => h >= 80 ? 4 : h >= 62 ? 3 : h >= 45 ? 2 : h >= 28 ? 1 : 0;

export class Tela {
  constructor(o){ this.o = o; this.vida = o.vida; this.fichas = []; this.assFila = ""; this.baloes = new Map(); this.alvo = null; this.monta(); }
  monta(){
    const { o } = this, vida = this.vida; this.vels = VELS.map((_, i) => { const b = botao("", I(["pausa", "v1", "v2", "v3"][i]), NOMEVEL[i], () => o.manda({ t: "vel", v: i })); $("vels").append(b); return b; });
    const L = $("lateral"); this.bParede = botao("", "", "", () => o.paredes()); this.bSegue = botao("", I("segue"), "Seguir com a câmera", () => o.segue()); L.append(botao("", I("giraE"), "Girar pra esquerda", () => o.gira(-1)), botao("", I("giraD"), "Girar pra direita", () => o.gira(1)), botao("grande", I("mais"), "Aproximar", () => o.zoom(.78)), botao("grande", I("menos"), "Afastar", () => o.zoom(1.28)), novo("hr"), this.bParede, this.bSegue, this.bCima = botao("soobra", I("decima"), "Ver de cima", () => o.cima()), botao("", I("casa"), "Ver a casa inteira", () => o.centro()), this.bLuz = botao("soobra", "", "", () => o.noite()), this.bSom = botao("btsom", "", "", () => this.mudaSom()), this.bAjuste = botao("sovida", I("ajustes"), "Ajustes", () => this.ajustes())); this.bSegue.classList.add("sovida"); this.pintaSom();
    $("construir").addEventListener("click", () => vida.e.onde ? o.volta() : o.constroi()); $("rua").innerHTML = I("rua") + `<span>Rua</span><b class="conta" hidden></b>`; $("rua").addEventListener("click", () => o.rua()); $("dois").innerHTML = I("dois") + "<span></span>"; $("dois").addEventListener("click", () => o.dois());
    $("sonho").innerHTML = `<span>${I("estrela")}</span>`; $("sonho").addEventListener("click", () => o.sonho()); $("querhoje").addEventListener("click", () => o.dia()); $("din").innerHTML = I("moeda") + "<b></b>"; $("din").addEventListener("click", () => o.din());
    $("liso").innerHTML = I("medidor") + "<b></b><small></small>"; $("liso").addEventListener("click", () => this.ajustes());
    this.refaz();
    this.necs = NEC.map(N => { const d = novo("div", "", `<span>${N.nome}</span><i role="meter" aria-label="${N.nome}" aria-valuemin="0" aria-valuemax="100"></i>`); d.style.setProperty("--cor", N.cor); $("nec").append(d); return { N, d, i: d.querySelector("i") }; });
    addEventListener("pointerdown", e => { if (!$("menu").hidden && !$("menu").contains(e.target)) this.fechaMenu(); }, true); addEventListener("keydown", e => { if (e.key === "Escape" && !$("menu").hidden){ this.fechaMenu(); $("cena").focus(); } }); addEventListener("resize", () => this.fechaMenu());
    const A = $("ajustes"); A.addEventListener("click", e => { if (e.target === A) A.close(); });
  }
  // um retrato pra cada um que mora aqui. Devolve se mudou (alguém veio morar junto)
  refaz(){
    for (const [id, b] of this.baloes) if (!this.vida.de.has(id)){ b.e.remove(); this.baloes.delete(id); } const N = this.vida.daqui(), ids = N.map(p => p.id + (p.longe ? "-" : "") + p.idade[0] + (p.f.fase || "") + (p.f.rv || "")).join(); if (ids === this.ids) return false; this.ids = ids; const R = $("retratos"); R.textContent = ""; R.parentNode.classList.toggle("muitos", N.length > 3);
    this.fichas = N.map(p => { const b = botao("retrato", PORTINHA + `<span class="faz"></span><span class="n"></span>`, "", () => this.o.escolhe(p.id, true)); b.querySelector(".n").textContent = p.nome; b.classList.toggle("longe", !!p.longe); R.append(b); return { p, b, porta: b.querySelector(".porta"), faz: b.querySelector(".faz"), cv: b.querySelector("canvas"), ic: undefined }; }); if (this.o.sala) this.pintaDois(); return true;
  }
  // jogando a dois: quem está aqui, e em qual retrato a outra pessoa está
  pintaDois(){
    const d = this.o.sala && this.o.sala(), s = d ? d.situacao() : { v: "", t: "Jogar a dois" }, b = $("dois"); poe(b.lastChild, s.t); liga(b, "aria-label", d ? "Jogar a dois: " + s.t : s.t); b.title = s.t; liga(b, "data-v", s.v); for (const f of this.fichas){ const e = !!d && !!d.deles && f.p.id === d.deles; f.b.classList.toggle("deles", e); f.b.title = e ? f.p.nome + ", com " + d.delesN : ""; }
  }
  // de visita: a placa diz em que casa vocês estão, e no lugar de construir entra o caminho de volta
  placa(t, cor){ const L = $("lugar"); L.hidden = !t; if (!t) return; poe(L, t); L.style.setProperty("--cp", cor[0]); L.style.setProperty("--ct", cor[1]); }
  pintaLugar(){
    const on = this.vida.e.onde, k = on ? on.casa : "", n = this.vida.rua ? this.vida.rua.novas() : 0; if (n !== this.nNovas){ this.nNovas = n; const b = $("rua").lastChild; b.hidden = !n; poe(b, String(n)); liga($("rua"), "aria-label", "Ver a rua" + (n ? ", " + n + (n > 1 ? " novidades" : " novidade") : "")); } if (k === this.lugar) return; this.lugar = k;
    const c = on && this.vida.rua.casa(on.casa); $("construir").innerHTML = on ? I("casinha") + `<span class="longo">Voltar pra casa</span><span class="curto" aria-hidden="true">Voltar</span>` : I("martelo") + "<span>Construir</span>"; this.placa(c && c.em || c && "Visitando a " + c.nome.charAt(0).toLowerCase() + c.nome.slice(1), c && c.cor);
  }
  // alguém na porta: quem é, o que veio fazer, e a escolha. Se ninguém escolher, a família atende sozinha
  campainha(){
    const R = this.vida.rua, F = this.vida.e.fogo, L = R && !F ? R.naPorta() : [], C = $("campainha"), J = !F && !L.length && this.vida.e.ida && this.vida.e.ida.jeito, Q = J && Object.keys(J).find(id => this.vida.e.fam.includes(id)), S = !Q && !F && !L.length && this.vida.e.son && this.vida.e.son.pres, fez = id => { const p = this.vida.de.get(id); return !!(p && p.acao && p.acao.a === "realizou"); }, Z = S && Object.keys(S).find(id => this.vida.e.fam.includes(id) && !fez(id)), livre = !F && !L.length && !Q && !Z, NB = livre && this.vida.e.nome && Object.keys(this.vida.e.nome).find(id => this.vida.e.fam.includes(id)), PD = livre && !NB && pedido(this.vida), k = NB ? "nome" + NB : PD ? "pede" + PD.id + PD.k : Q ? "jeito" + Q : Z ? "pres" + Z : F ? "fogo" + (F.bomb ? 1 : 0) + (this.vida.de.has("bombeira") ? 1 : 0) : L.map(p => p.id).join(); if (k === (this.tocou || "")) return; this.tocou = k; C.hidden = !k; C.classList.toggle("alerta", !!F); C.classList.toggle("cresceu", !!(Q || Z || NB || PD)); if (NB) return this.nomear(C, NB); if (PD) return this.pede(C, PD); if (F) return this.incendio(C, F); if (Q) return this.cresceu(C, Q, J[Q]); if (Z) return this.presente(C, Z, S[Z]); if (!L.length) return; C.textContent = ""; const p = L[0], f = novo("div", "quemveio"); for (const q of L.slice(0, 2)){ const s = novo("span", "", PORTINHA); this.o.foto(q.id, s.querySelector("canvas")); f.append(s); }
    const t = novo("p"); t.textContent = junta(L.map(q => q.nome)) + R.motivo(p); const l = novo("div", "linha"); l.append(botao("cheio", "Mandar entrar", "", () => this.o.manda({ t: "porta", quem: p.id, abre: true })), botao("leve", "Agora não", "", () => this.o.manda({ t: "porta", quem: p.id, abre: false }))); C.append(f, t, l);
  }
  // quem cresceu ganha mais um jeito, e quem escolhe é o jogador. O cartão espera
  cresceu(C, id, L){
    C.textContent = ""; const f = novo("div", "quemveio"), s = novo("span", "", PORTINHA), t = novo("p"), l = novo("div", "linha"), F = this.vida.ficha(id); this.o.foto(id, s.querySelector("canvas")); f.append(s); t.textContent = F.nome + " cresceu! Que jeito pegou com a idade?"; for (const j of L) l.append(botao("leve", jeito(F, j), "", () => this.o.manda({ t: "jeito", p: id, v: j }))); C.append(f, t, l);
  }
  // o bebê chegou: que nome ele vai ter?
  nomear(C, id){
    C.textContent = ""; const f = novo("div", "quemveio"), s = novo("span", "", PORTINHA), t = novo("p"), l = novo("form", "linha nomear"), F = this.vida.ficha(id), i = novo("input"), a = F.g === "a" || F.ap.corpo === "f"; this.o.foto(id, s.querySelector("canvas")); f.append(s); t.textContent = (a ? "Chegou uma menina!" : "Chegou um menino!") + " Como ela vai se chamar?".replace("ela", a ? "ela" : "ele"); i.type = "text"; i.maxLength = NOME_MAX; i.value = F.nome; i.autocomplete = "off"; liga(i, "aria-label", "Nome do bebê"); const b = botao("cheio", "Pronto", "", () => {}); b.type = "submit"; l.addEventListener("submit", e => { e.preventDefault(); if (i.value.trim()) this.o.manda({ t: "nomear", p: id, v: i.value }); }); l.append(i, b); C.append(f, t, l);
  }
  // adolescente pedindo uma coisa. Se ninguém responder, passa a hora
  pede(C, x){
    C.textContent = ""; const f = novo("div", "quemveio"), s = novo("span", "", PORTINHA), t = novo("p"), l = novo("div", "linha"), F = this.vida.ficha(x.id), vai = v => () => this.o.manda({ t: "pedido", p: x.id, v }); this.o.foto(x.id, s.querySelector("canvas")); f.append(s); t.textContent = PEDIDOS[x.k].t(F); l.append(botao("cheio", x.k === "mesada" ? "Dar" : "Deixar", "", vai(1)), botao("leve", x.k === "mesada" ? "Não dar" : "Não deixar", "", vai(0))); C.append(f, t, l);
  }
  presente(C, id, L){
    C.textContent = ""; const f = novo("div", "quemveio"), s = novo("span", "", PORTINHA), t = novo("p"), l = novo("div", "linha"); this.o.foto(id, s.querySelector("canvas")); f.append(s); t.textContent = this.vida.nome(id) + ((this.vida.e.son.por || {})[id] === "desejos" ? " realizou " + QUANTOS + " desejos!" : " realizou um sonho!") + " Que presente fica pra sempre?"; for (const k of L){ const b = botao("leve", PRESENTES[k][0], "", () => this.o.manda({ t: "presente", p: id, v: k })), m = novo("small"); m.textContent = PRESENTES[k][1]; b.append(m); l.append(b); } C.append(f, t, l);
  }
  // a estrela do lado do nome: vazia sem sonho, enchendo com ele
  pintaSonho(id){
    const v = this.vida, b = $("sonho"), on = pode(v, id), a = on && atual(v, id), c = a && conta(v, id, a.s, a.alvo), k = on ? c ? c.nome + "|" + c.txt + "|" + c.q.toFixed(2) : "vazio" + id : ""; if (k === this.son) return; this.son = k; b.hidden = !on; if (!on) return; b.classList.toggle("vazio", !c); b.style.setProperty("--q", c ? c.q.toFixed(3) : 0); const t = c ? "Sonho: " + c.nome + ". " + c.txt : "Escolher um sonho de vida pra " + v.nome(id); b.title = t; liga(b, "aria-label", t);
  }
  // os três desejos do dia, do lado do humor: o que já aconteceu ganha um certo
  pintaDesejos(id){
    const b = $("querhoje"), L = lista(this.vida, id), k = id + L.map(x => x.k + (x.com || "") + (x.ok ? 1 : 0)).join(); if (k === this.des) return; const mesmo = this.des && this.des.startsWith(id); this.des = k; b.hidden = !L.length; if (!L.length) return; const antes = [...b.children].map(e => e.className); b.textContent = "";
    L.forEach((x, i) => { const s = novo("span", x.ok ? "ok" + (mesmo && antes[i] === "" ? " novo" : "") : "", I(x.ic)); b.append(s); }); const t = "Desejos de hoje: " + L.map(x => x.nome.charAt(0).toLowerCase() + x.nome.slice(1) + (x.ok ? " (aconteceu)" : "")).join("; "); b.title = L.map(x => (x.ok ? "✓ " : "") + x.nome).join("\n"); liga(b, "aria-label", t);
  }
  incendio(C, F){
    C.textContent = ""; const f = novo("div", "quemveio", I(F.bomb ? "capacete" : "fogo")), t = novo("p"), quem = () => this.vida.de.get(this.sel) || this.vida.nossos()[0]; t.textContent = this.vida.de.has("bombeira") ? "Os bombeiros chegaram e vão apagar tudo" : F.bomb ? "Os bombeiros já estão vindo" : "Tem fogo em casa!"; C.append(f, t); if (F.bomb) return;
    const l = novo("div", "linha"); l.append(botao("cheio", "Chamar os bombeiros", "", () => { const p = quem(); if (p) this.o.manda({ t: "fazer", p: p.id, a: "bombeiros" }); })); C.append(l);
  }
  // ---- o que muda o tempo todo (umas 6 vezes por segundo)
  pinta(sel, parede, segue, juizo){
    this.sel = sel; const v = this.vida, e = v.e, m = Math.floor(e.min), h = Math.floor(m / 60) % 24; poe($("hora"), h + ":" + String(m % 60).padStart(2, "0")); const D = this.o.sala && this.o.sala(); poe($("dia"), !e.vel || (D && D.parado()) ? "Tempo parado" : v.vazia() ? "Casa vazia" : v.todosDormem() ? "A noite voa…" : diaDaSemana(m) + ", dia " + (Math.floor(m / 1440) + 1)); this.vels.forEach((b, i) => liga(b, "aria-pressed", e.vel === i));
    const DI = $("din"); if (DI.hidden !== !e.din) DI.hidden = !e.din; if (e.din){ const t = reais(v.saldo); if (this.sal !== t){ this.sal = t; poe(DI.lastChild, t); liga(DI, "aria-label", "Dinheiro e trabalho: " + t); } }
    this.pintaLado(parede); liga(this.bSegue, "aria-pressed", !!segue);
    for (const f of this.fichas){ const E = v.estado(f.p), a = f.p.acao || (f.p.par ? { a: f.p.par.tipo, com: f.p.par.a.id } : null), n = a && v.nomeDe(a), on = f.p.id === sel; liga(f.b, "aria-pressed", on); f.porta.dataset.h = faixa(E.h); const lg = f.p.longe && v.onde(f.p.id), ic = lg ? ({ "Na escola": "livro", "No hospital": "bebe", "Na creche": "blocos", "Numa festa": "nota" }[lg.nome] || "carta") : f.p.dormindo ? "zzz" : n ? n.ic : null; if (ic !== f.ic){ f.ic = ic; f.faz.innerHTML = ic ? I(ic) : ""; f.faz.style.display = ic ? "" : "none"; } liga(f.b, "aria-label", f.p.nome + ", " + (lg ? lg.nome.toLowerCase() + ", " : "") + E.nome.toLowerCase() + (n ? ", " + (n.ger || fazendo(n.nome)).toLowerCase() : "")); }
    const p = v.quem(sel); if (!p) return this.avisa(); const E = v.estado(p), lg = p.longe && v.onde(sel); poe($("quem"), p.nome); const s = p.s.sent[p.s.sent.length - 1], extra = E.por || (s && s.t) || ""; const txt = lg ? `<b>${lg.nome}</b>. ${lg.volta}` : `<b>${E.nome}</b>${extra ? (E.por ? ". " : ". ") + extra : ""}`; if (this.hum !== txt){ this.hum = txt; $("humor").innerHTML = txt; }
    for (const { N, d, i } of this.necs){ if (N.id === "banheiro" && this.fralda !== (p.idade === "bebe")){ this.fralda = p.idade === "bebe"; d.firstChild.textContent = this.fralda ? "Fralda" : N.nome; liga(i, "aria-label", d.firstChild.textContent); } const x = p.nec[N.id], k = (x / 100).toFixed(3); if (d.dataset.k !== k){ d.dataset.k = k; d.style.setProperty("--v", k); liga(i, "aria-valuenow", Math.round(x)); d.classList.toggle("pouco", x < 22); } }
    this.pintaSonho(sel); this.pintaDesejos(sel); this.pintaFila(p); this.campainha(); this.pintaLugar(); this.avisa();
    const j = JUIZO[juizo.v], L = $("liso"); if (L.dataset.v !== juizo.v){ L.dataset.v = this.bAjuste.dataset.v = juizo.v; L.dataset.curto = j.curto; poe(L.querySelector("b"), j.nome); } poe(L.querySelector("small"), juizo.fps ? Math.round(juizo.fps) + " quadros/s" : ""); liga(L, "aria-label", "Desempenho: " + j.nome.toLowerCase() + ". Abrir ajustes");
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
  mudaSom(){ som.ajusta("on", som.P.on ? 0 : 1); this.pintaSom(); }
  pintaSom(){ const on = !!som.P.on, t = on ? "Desligar o som" : "Ligar o som"; this.bSom.innerHTML = I(on ? "som" : "mudo"); this.bSom.title = t; liga(this.bSom, "aria-label", t); }
  avisa(){ for (const a of this.vida.avisos.splice(0)) if (a.ic !== "sino" && a.ic !== "capacete") this.aviso(a.ic, a.texto); } // quem toca a campainha já ganha um cartão, e os bombeiros também
  aviso(ic, texto){ som.aviso(ic, texto); const d = novo("div", "", I(ic)), s = novo("span"); s.textContent = texto; d.append(s); const A = $("avisos"); A.append(d); while (A.children.length > 3) A.firstChild.remove(); setTimeout(() => { d.classList.add("sai"); setTimeout(() => d.remove(), 320); }, 4600); }
  balao(p, x, y, ve){ let b = this.baloes.get(p.id); const ic = p.balao ? p.balao.ic : p.dormindo ? "zzz" : null, on = ve && !!ic; if (!b){ if (!on) return; const e = novo("div", "pensa"); $("baloes").append(e); this.baloes.set(p.id, b = { e, ic: null, on: false }); } if (ic && ic !== b.ic){ b.ic = ic; b.e.innerHTML = I(ic); } if (on !== b.on){ b.on = on; b.e.classList.toggle("on", on); } if (on) b.e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`; }
  etiqueta(t, x, y){ const e = $("nome"); if (!t){ e.hidden = true; return; } poe(e, t); e.hidden = false; const w = e.offsetWidth; e.style.transform = `translate(${clamp(x - w / 2, 6, innerWidth - w - 6)}px,${Math.max(6, y - 42)}px)`; }

  // ---- menu perto do que foi tocado. o = { sub, diz, laco, abas: [[id, nome, itens]] }
  menu(titulo, itens, x, y, o = {}){
    const M = $("menu"); this.abriu = performance.now(); M.textContent = ""; const h = novo("header"), t = novo("h2"), n = novo("div"); t.textContent = titulo; n.append(t); if (o.sub){ const p = novo("p"); p.textContent = o.sub; n.append(p); } h.append(n, botao("fecha", I("fecha"), "Fechar", () => this.fechaMenu())); M.append(h); const c = novo("div", "corpo"); M.append(c);
    if (o.laco){ const d = novo("div", "lacos"); for (const [nome, v, cor] of o.laco){ const am = nome === "Amizade", l = novo("div", "", `<span>${nome}</span><i class="${am ? "meio" : ""}" role="meter" aria-label="${nome}" aria-valuemin="${am ? -100 : 0}" aria-valuemax="100" aria-valuenow="${Math.round(v)}" style="--v:${clamp(Math.abs(v) / 100, 0, 1).toFixed(2)};--cor:${v < 0 ? "var(--ruim)" : cor}"${v < 0 ? " data-ruim" : ""}></i>`); d.append(l); } c.append(d); }
    if (o.idade){ const p = novo("p", "jeito idade"); p.textContent = o.idade; c.append(p); }
    if (o.lembra){ const p = novo("p", "jeito lembra" + (o.ferida ? " mau" : "")); p.textContent = "“" + o.lembra + "”"; c.append(p); } if (o.diz){ const p = novo("p", "jeito"); p.textContent = o.diz; c.append(p); }
    const lista = L => { const u = novo("ul"); for (const it of L){ const li = novo("li"), b = botao("", I(it.ic) + "<span></span>", "", () => { if (it.pode === false || performance.now() < this.abriu + 180) return; if (it.certeza) return certeza(it); this.fechaMenu(); it.fn(); }); b.querySelector("span").textContent = it.nome; if (it.pode === false){ b.setAttribute("aria-disabled", "true"); const s = novo("small"); s.textContent = it.motivo || "Agora não dá"; b.querySelector("span").append(s); } li.append(b); u.append(li); } return u; };
    // o que não tem volta pede uma confirmação ali mesmo
    const certeza = it => { this.abriu = performance.now(); c.textContent = ""; n.querySelectorAll("p").forEach(p => p.remove()); t.textContent = it.nome; const p = novo("p", "certeza"), l = novo("div", "linha"); p.textContent = it.certeza; l.append(botao("cheio", it.sim || it.nome, "", () => { if (performance.now() < this.abriu + 180) return; this.fechaMenu(); it.fn(); }), botao("leve", "Deixa pra lá", "", () => this.fechaMenu())); c.append(p, l); poe(); };
    if (itens.length) c.append(lista(itens));
    if (o.abas && o.abas.length > 1){
      const T = novo("div", "abas"), Q = novo("div", "folha"); T.setAttribute("role", "tablist"); Q.setAttribute("role", "tabpanel"); const vai = (id, mudou) => { this.aba = id; for (const b of T.children) liga(b, "aria-selected", b.dataset.a === id); Q.replaceChildren(lista(o.abas.find(a => a[0] === id)[2])); Q.setAttribute("aria-label", o.abas.find(a => a[0] === id)[1]); if (mudou) poe(true); };
      for (const [id, nome] of o.abas){ const b = botao("", nome, "", () => vai(id, true)); b.setAttribute("role", "tab"); b.dataset.a = id; T.append(b); } c.append(T, Q); vai(o.abas.some(a => a[0] === this.aba) ? this.aba : o.abas[0][0]);
    } else if (o.abas && o.abas.length) c.append(lista(o.abas[0][2])); else if (!itens.length && !o.so){ const p = novo("p", "nada"); p.textContent = "Nada pra fazer aqui por enquanto."; c.append(p); }
    // perto do toque, sem sair da tela. Trocando de aba, só sobe se faltar espaço embaixo
    const poe = fica => {
      const W = innerWidth, H = innerHeight, tel = W < 560 || (W <= 700 && H > 500), topo = tel ? 76 : 14, base = H - (tel ? $("tela").querySelector(".familia").offsetHeight + 20 : 14), y0 = parseFloat(M.style.top); if (!fica) M.style.left = M.style.top = "0px"; const w = M.offsetWidth, a = M.offsetHeight; if (fica){ M.style.top = clamp(y0, topo, Math.max(topo, base - a)) + "px"; return; }
      let X = tel ? x - w / 2 : x + 22, Y = tel ? y + 18 : y - a / 2; if (!tel && X + w > W - 76) X = x - w - 22; if (tel && Y + a > base) Y = y - a - 26; M.style.left = clamp(X, 10, W - w - 10) + "px"; M.style.top = clamp(Y, topo, Math.max(topo, base - a)) + "px";
    }; M.setAttribute("aria-label", titulo); M.hidden = false; poe();
  }
  fechaMenu(){ if ($("menu").hidden) return; $("menu").hidden = true; if (this.o.fechou) this.o.fechou(); }

  // a primeira explicação. ja = quem jogava antes de existir vizinho: só o que é novo, e abrir a rua já conta como lido (this.leu)
  dica(dedo, fim, ja){
    const D = $("dica"), leu = () => { D.hidden = true; this.leu = null; fim(); }, rua = `<b class="ali">${I("rua")}Rua</b>`; D.innerHTML = ja ? `<h2>Agora tem gente morando na rua</h2><p>Em ${rua} dá pra ver quem mora em cada casa, fazer uma visita ou convidar.</p><p>Quando tocarem a campainha, deixe entrar. Se vira amizade, namoro ou briga, é com vocês.</p>` : `<h2>Essa família é de vocês</h2><p>${dedo ? "Toque" : "Clique"} num móvel ou numa pessoa e escolha o que fazer. Os retratos trocam quem você comanda.</p><p>${dedo ? "Arraste com um dedo pra passear. Com dois dedos, gire e aproxime." : "Arraste pra passear. O botão direito gira a casa e a rodinha aproxima."}</p><p>Em ${rua} moram os vizinhos: dá pra visitar, convidar, namorar e brigar.</p>` + (this.vida.e.din ? `<p>O dinheiro vem do trabalho: em <b class="ali">${I("moeda")}R$</b> dá pra procurar emprego.</p>` : ""); D.append(botao("cheio", ja ? "Entendi" : "Começar", "", leu)); D.hidden = false; this.leu = ja ? leu : null;
  }
  teste(k, t){ const e = $("teste"); if (k == null){ e.hidden = true; document.body.classList.remove("testando"); return; } if (e.hidden){ e.hidden = false; e.innerHTML = "<span></span><i></i>"; document.body.classList.add("testando"); } poe(e.firstChild, t); e.lastChild.style.setProperty("--p", k.toFixed(3)); }

  // ---- ajustes e resultado do medidor
  ajustes(res){
    const { o } = this, d = o.desempenho, A = $("ajustes"); this.fechaMenu(); const j = res || d.juizo(), J = JUIZO[j.v], falas = { liso: "Pode jogar sem medo neste aparelho.", meio: "Funciona, mas com umas engasgadas. Fechar outras abas ajuda.", pesado: "Este aparelho está sofrendo. Tente a qualidade leve e feche outras abas.", medindo: "Deixe a casa aberta uns segundos, ou faça o teste." };
    A.innerHTML = `<header><h2 id="tajustes">Ajustes</h2></header><section><h3>Está rodando bem?</h3><div class="juizo" data-v="${j.v}">${I("medidor")}<div><b>${J.nome}${j.fps ? ": " + Math.round(j.fps) + " quadros por segundo" : ""}</b><span>${j.teto && j.v === "meio" ? "Parece que o próprio aparelho está segurando a velocidade. Pode ser o modo de economia de bateria." : falas[j.v]}</span></div></div></section><section class="sons"></section><section><h3>Qualidade do desenho</h3><div class="grupo" role="group" aria-label="Qualidade do desenho"></div></section><section class="mais"></section><section class="fim"></section>`;
    A.querySelector("header").append(botao("fecha", I("fecha"), "Fechar", () => A.close())); const s1 = A.querySelector("section");
    if (res){ const dl = novo("dl"); for (const [k, v] of res.linhas){ const a = novo("dt"), b = novo("dd"); a.textContent = k; b.textContent = v; dl.append(a, b); } s1.append(dl); }
    const l = novo("div", "linha"); if (res){ const c = botao("cheio", "Copiar resultado", "", () => { const ok = () => { c.textContent = "Copiado"; setTimeout(() => c.textContent = "Copiar resultado", 1800); }, na = () => { const t = novo("textarea"); t.value = res.texto; t.style.cssText = "width:100%;height:150px;margin-top:10px;font:13px monospace"; t.readOnly = true; s1.append(t); t.select(); }; try { navigator.clipboard.writeText(res.texto).then(ok, na); } catch (e){ na(); } }); l.append(c); } l.append(botao(res ? "leve" : "cheio", res ? "Testar de novo" : "Fazer o teste de 15 segundos", "", () => { A.close(); o.testa(); })); s1.append(l);
    const SO = A.querySelector(".sons"), cs = botao("chave", "<span>Som<small>Passos, vozes, a casa e a música.</small></span><i></i>", "", () => { this.mudaSom(); ps(); }), vol = novo("div", "volumes"), ps = () => { liga(cs, "aria-checked", !!som.P.on); vol.hidden = !som.P.on; }; cs.setAttribute("role", "switch"); SO.append(cs, vol);
    for (const [k, nome] of [["casa", "Barulhos da casa"], ["vozes", "Vozes"], ["musica", "Música"]]){ const l = novo("label"), s = novo("span"), i = novo("input"); s.textContent = nome; i.type = "range"; i.min = 0; i.max = 100; i.step = 5; i.value = Math.round(som.P[k] * 100); i.addEventListener("input", () => som.ajusta(k, i.value / 100)); i.addEventListener("change", () => som.prova(k)); l.append(s, i); vol.append(l); } ps();
    const g = A.querySelector(".grupo"), nota = novo("p", "miudo"), pinta = () => { nota.textContent = d.modo === "auto" ? "O jogo alivia o desenho quando sente o aparelho pesado. Agora está na " + NIVEIS[d.nivel].nome.toLowerCase() + "." : "A escolha fica guardada neste aparelho."; [...g.children].forEach(b => { liga(b, "aria-pressed", b.dataset.q === d.modo); }); }; for (const q of ["auto", "leve", "media", "alta"]){ const b = botao("", q === "auto" ? "Automática" : NIVEIS[q].nome, "", () => { d.escolhe(q); pinta(); }); b.dataset.q = q; g.append(b); } nota.style.marginTop = "8px"; g.after(nota); pinta(); 
    const ch = botao("chave", "<span>Eles decidem sozinhos<small>Quando ninguém manda, cada um segue a própria vontade.</small></span><i></i>", "", () => { o.manda({ t: "auto", v: !this.vida.e.auto }); liga(ch, "aria-checked", this.vida.e.auto); }); ch.setAttribute("role", "switch"); liga(ch, "aria-checked", this.vida.e.auto); A.querySelector(".mais").append(ch);
    const cd = botao("chave", "<span>Jogar com dinheiro<small></small></span><i></i>", "", () => { o.manda({ t: "dinheiro", v: !this.vida.e.din, g: 2000 }); setTimeout(pd, 40); setTimeout(pd, 900); }), pd = () => { liga(cd, "aria-checked", !!this.vida.e.din); poe(cd.querySelector("small"), this.vida.e.din ? "Tudo no Construir tem preço e os adultos podem trabalhar." : "Tudo é de graça. Ligando, vocês ficam com a casa e R$ 2.000 pra começar."); }; cd.setAttribute("role", "switch"); pd(); A.querySelector(".mais").append(cd);
    const ci = botao("chave", "<span>Imprevistos<small>De vez em quando algo quebra, vaza ou pega fogo. Ninguém se machuca.</small></span><i></i>", "", () => { o.manda({ t: "apuros", v: !!this.vida.e.calmo }); setTimeout(pi, 40); setTimeout(pi, 900); }), pi = () => liga(ci, "aria-checked", !this.vida.e.calmo); ci.setAttribute("role", "switch"); pi(); A.querySelector(".mais").append(ci);
    const an = novo("div", "anos"), ga = novo("div", "grupo"), nm = novo("small"), bm = botao("chave", "<span>Os idosos se despedem</span><i></i>", "", () => { o.manda({ t: "morte", v: !this.vida.e.morte }); setTimeout(pa, 40); setTimeout(pa, 900); }), na = novo("p", "miudo"), DIZ = r => { if (!r) return "Ninguém envelhece."; const D = dias(r); return `Dias do jogo em cada fase: bebê ${D.bebe}, criança ${D.crianca}, adolescente ${D.jovem}, adulto ${D.adulto}.`; }, pa = () => { const r = this.vida.e.ida ? this.vida.e.ida.r : 2; for (const b of ga.children) liga(b, "aria-pressed", +b.dataset.r === r); na.textContent = DIZ(r); const m = !!this.vida.e.morte; liga(bm, "aria-checked", m); nm.textContent = !m ? "Desligado: ninguém morre." : r ? `Ligado: depois de uns ${diasDeVelhice(r)} dias de idoso, a pessoa se despede dormindo, em paz. Fica a saudade e uma herança.` : "Ligado, mas os anos estão parados: ninguém morre."; }; ga.setAttribute("role", "group"); liga(ga, "aria-label", "Passar dos anos"); for (const [r, nome] of RITMOS){ const b = botao("", nome, "", () => { o.manda({ t: "ritmo", v: r }); setTimeout(pa, 40); setTimeout(pa, 900); }); b.dataset.r = r; ga.append(b); } const ha = novo("h3"); ha.textContent = "Passar dos anos"; bm.setAttribute("role", "switch"); bm.firstChild.append(nm); bm.style.marginTop = "12px"; an.append(ha, ga, na, bm); pa(); A.querySelector(".mais").append(an);
    const f = A.querySelector(".fim"), re = () => { f.textContent = ""; f.append(botao("leve", "Mudar a família", "", () => { A.close(); o.familia(); })); if (!(o.sala && o.sala())) f.append(botao("leve", "Começar a família de novo", "", () => { f.textContent = ""; const p = novo("p"); p.textContent = "Isso apaga o que essa família viveu neste aparelho. A casa fica guardada, e a aparência de todos também. O jogo de vocês dois não muda em nada."; const n = novo("div", "linha"); n.append(botao("cheio", "Apagar e recomeçar", "", () => o.recomeca()), botao("leve", "Deixa assim", "", re)); f.append(p, n); })); if (o.sala && o.sala()){ const q = novo("p", "miudo"); q.style.marginTop = "12px"; q.textContent = "Pra começar outra família, com terreno vazio ou casinha simples, saia antes da casa a dois: toque no botão com as duas pessoas, lá em cima, e em Voltar pra casa de antes. A casa de vocês dois continua no link."; f.append(q); } const c = novo("p", "miudo"); c.style.marginTop = "12px"; c.textContent = "Tudo desenhado pra esse jogo. Usa a biblioteca three.js (licença MIT) e a letra Rubik (licença OFL)."; f.append(c); }; re();
    if (!A.open){ try { A.showModal(); } catch (e){ A.setAttribute("open", ""); } } A.scrollTop = 0;
  }
}
export { aparelho };
