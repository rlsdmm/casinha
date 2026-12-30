// Casinha 3D · a rua na tela: a miniatura das oito casas, a ficha de quem mora em cada uma, convidar, visitar e as novidades.
//  · é por aqui que a família vai e volta: o telhado cai na casa de agora, a câmera anda pela rua e o telhado da outra levanta
//  · enquanto a rua está aberta (this.on) o tempo da família fica parado e quem é desenhada é a maquete, não a casa
//  · fases: desce (o telhado caindo na casa de verdade), rua (escolhendo), anda (mudando de casa), chega (a câmera voltando pro lugar) e sobe (o telhado indo embora, com o jogo já andando)
import { Mesh } from "./tres.js?v=29";
import { I } from "./icones.js?v=29";
import { Maquete } from "./maquete.js?v=29";
import { CASAS_DA_RUA } from "./vizinhos.js?v=29";
import { casaDaRua } from "./casas.js?v=29";
import { podeVisitar, quemVai } from "./visita.js?v=29";
import { dizLaco, lacoDe, par } from "./lacos.js?v=29";
import { jeito } from "./rua.js?v=29";
import { LUGARES, lugarDe, eh, podeIr, podeTurno, lugarDoTrabalho, horario, aberto, destino, ondeAnda, equipe } from "./lugares.js?v=29";
import * as NG from "./negocio.js?v=29";
import * as FR from "./ferias.js?v=29";
import { DESTINOS, destinoDe } from "./destinos.js?v=29";
import { reais } from "./precos.js?v=29";
import { diz } from "./economia.js?v=29";
import * as PD from "./predio.js?v=29";
import { serializa } from "./planta.js?v=29";
import { tira } from "./vitrine.js?v=29";
import { U } from "./materiais.js?v=29";
import { difAng } from "./base.js?v=29";

const $ = id => document.getElementById(id), novo = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const botao = (cls, html, rot, fn) => { const b = novo("button", cls, html); b.type = "button"; if (rot){ b.setAttribute("aria-label", rot); b.title = rot; } if (fn) b.addEventListener("click", fn); return b; };
const liga = (e, k, v) => { v = String(v); if (e.getAttribute(k) !== v) e.setAttribute(k, v); }, junta = l => l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " e " + l[l.length - 1], maiuscula = t => t.charAt(0).toUpperCase() + t.slice(1);
const PORTINHA = `<span class="porta"><canvas width="200" height="236"></canvas></span>`, CAI = .44, SOBE = .6, ALTO = 17, quieto = () => matchMedia("(prefers-reduced-motion: reduce)").matches, largo = () => matchMedia("(min-width: 901px) and (min-height: 501px)").matches;
const LISTAS = { rua: CASAS_DA_RUA, cidade: LUGARES, viagem: DESTINOS }, qualLista = id => destinoDe(id) ? "viagem" : eh(id) ? "cidade" : "rua", naRua = id => LISTAS[qualLista(id)].findIndex(c => c.id === (PD.eh(id) ? "nos" : id)), curto = c => c.id === "loja" && NG.LOJA.pl ? "Loja" : eh(c.id) ? c.nome : c.id === "nos" ? "Vocês" : maiuscula(c.nome.slice(5)), aCasa = c => c.id === "nos" ? "a casa de vocês" : "a " + c.nome.charAt(0).toLowerCase() + c.nome.slice(1);
// a casinha da aba tem as cores da casa de verdade. Janela acesa: tem alguém acordado lá
function casinha(c){ const [p, t] = c.cor, d = casaDaRua(c.id), plano = d && d.teto === "plano"; return `<svg viewBox="0 0 44 40" aria-hidden="true"><path d="M7 16h30v24H7z" fill="${p}"/>${plano ? `<path d="M3 11h38v7H3z" fill="${t}"/>` : `<path d="M1 20 22 3l21 17z" fill="${t}"/>`}<path d="M13 26h8v14h-8z" fill="${t}"/><path class="luz" d="M26 25h7v7h-7z"/>${c.id === "nos" ? `<path d="M22 18.500c-6-4-3.500-8 0-5.500 3.500-2.500 6 1.500 0 5.500z" fill="#fffaf2"/>` : ""}</svg>`; }

export class Bairro {
  // o = { manda, foto, tamanho, salva, muda(q) }: muda troca a planta e põe a família no lugar novo
  constructor(G, o){ this.G = G; this.o = o; this.on = false; this.fase = null; this.t = 0; this.n = naRua("nos"); this.casa = "nos"; this.k = "rua"; this.dias = 3; this.quem = new Set(); this.fila = []; this.q = null; this.monta(); }
  get L(){ return LISTAS[this.k]; }
  // Rua ou Cidade: troca as oito abas e as oito tábuas
  conjunto(k, ja){ if (this.k === k && !ja) return; this.k = k; this.painel.dataset.k = k; for (const [q, b] of this.bOnde) liga(b, "aria-pressed", q === k); liga(this.T, "aria-label", { rua: "As casas da rua", cidade: "Os lugares da cidade", viagem: "Os destinos de viagem" }[k]); this.L.forEach((c, n) => { const b = this.abas[n]; b.innerHTML = casinha(c) + "<span></span>"; b.lastChild.textContent = curto(c); b.title = c.nome; }); this.abas.forEach((b, n) => { b.hidden = n >= this.L.length; }); if (this.maq) this.maq.troca(k, !quieto()); }
  vaiPra(k){ if (this.fase !== "rua" || this.q || this.k === k) return; this.conjunto(k); const n = naRua(this.casa); this.luzes(); this.maq.luz(this.G.luz, this.acesas); this.escolhe(qualLista(this.casa) === k ? n : Math.min(3, this.L.length >> 1)); }
  monta(){
    const S = $("bairro"), p = this.painel = novo("div", "ficha bPainel"), T = this.T = novo("div", "bCasas"); liga(T, "role", "tablist"); liga(T, "aria-label", "As casas da rua"); this.bFecha = botao("ficha bFecha", I("fecha") + "<span>Fechar</span>", "", () => this.sai());
    this.abas = LISTAS.cidade.map((q, n) => CASAS_DA_RUA[n] || q).map((c, n) => { const b = botao("", casinha(c) + "<span></span>", "", () => this.escolhe(n)); b.lastChild.textContent = curto(c); b.title = c.nome; liga(b, "role", "tab"); T.append(b); return b; });
    const C = this.corpo = novo("div", "bCorpo"), h = novo("header", "bNome"); this.h2 = novo("h2"); const L = novo("div", "segmento"); liga(L, "role", "group"); this.bVe = [["casa", "Quem mora"], ["novas", "Novidades"]].map(([k, t]) => { const b = botao("", `<span>${t}</span><b class="conta" hidden></b>`, "", () => this.mostra(k)); L.append(b); return [k, b]; }); this.sub = novo("p", "sub"); h.append(this.h2, this.sub, L);
    const O = novo("div", "segmento bOnde"); liga(O, "role", "group"); liga(O, "aria-label", "Rua, cidade ou viagem"); this.bOnde = [["rua", "Rua"], ["cidade", "Cidade"], ["viagem", "Viagem"]].map(([k, t]) => { const b = botao("", t, "", () => this.vaiPra(k)); O.append(b); return [k, b]; }); this.lista = tira("bGente"); this.vai = novo("div", "bVai"); this.novas = novo("div", "bNovas"); C.append(h, this.lista, this.vai, this.novas); p.append(T, C); S.append(this.bFecha, O, p); this.conjunto("rua", true);
    p.addEventListener("keydown", e => { if (T.contains(e.target) && (e.key === "ArrowLeft" || e.key === "ArrowRight")){ e.preventDefault(); e.stopPropagation(); this.passa(e.key === "ArrowLeft" ? -1 : 1); this.abas[this.n].focus({ preventScroll: true }); } });
  }

  // ---- abrir e fechar
  onde(){ const on = this.G.vida.e.onde; return on ? on.casa : "nos"; }
  nossa(){ return this.G.nossa || serializa(); }
  entra(so){ // so = é só a passagem de uma casa pra outra, sem escolher nada
    const { G } = this; if (this.on) return; this.tiraTampa(); this.on = true; if (G.vista) G.vista(0); NG.veste(G.vida); this.casa = this.onde(); this.conjunto(qualLista(this.casa), true); this.n = naRua(this.casa); if (!this.maq) this.maq = new Maquete(G); G.tela.fechaMenu(); G.tela.etiqueta(null); G.preso = null; G.mouse = null; U.uSelF.value = 0; const c = this.maq.pronta(this.casa, this.nossa());
    const B = document.body.classList; B.add("rua"); B.toggle("indo", !!so); if (!so){ if (G.tela.leu) G.tela.leu(); this.o.salva(); this.quem = new Set(G.vida.nossos().filter(p => !p.dormindo).map(p => p.id)); if (!this.quem.size) this.quem = new Set(G.vida.daqui().map(p => p.id)); this.lida = G.vida.rua.r.lida; this.mostra("casa", true); this.luzes(); this.pinta(); this.abas[this.n].focus({ preventScroll: true }); }
    this.t = 0; if (quieto() || !c.telhado) return this.vira(); this.poeTampa(c, ALTO); G.casa.modo = "inteiras"; this.fase = "desce";
  }
  vira(){ // o telhado encaixou: daqui pra frente quem aparece é a maquete
    const { G, maq } = this; this.tiraTampa(); G.casa.modo = G.modoParede; maq.baixa = false; maq.abre(G.cam, this.casa, maq.nossa); this.fase = "rua"; this.t = 0; this.tamanho(); maq.luz(G.luz, this.acesas); if (this.q) this.parte(); else maq.vai(this.n);
  }
  sai(){ if (this.fase !== "rua" || this.q) return; if (this.lida !== this.G.vida.rua.r.lida) this.G.pintar = 1; this.chega(); $("cena").focus({ preventScroll: true }); }
  // a câmera da rua vai pra onde a do jogo vai ficar. Chegando lá, o telhado levanta
  chega(){
    const { G, maq: m } = this, c = G.cam; this.fase = "chega"; this.t = 0; m.baixa = true; m.sobre = -1; m.puxa = false; this.conjunto(qualLista(this.casa)); m.vai(naRua(this.casa), true); G.tela.etiqueta(null); document.body.classList.remove("rua", "indo"); G.tela.pintaLugar(); this.o.tamanho(true); m.foco(c, this.casa); if (quieto()) m.jaVai();
  }
  abreTampa(){
    const { G, maq: m } = this, c = m.qual(this.casa); m.praCamera(G.cam, this.casa); G.cam._margens(); this.on = false; G.r.shadowMap.needsUpdate = true; G.suja = Math.max(G.suja || 0, 60); G.pintar = 1; if (quieto() || !c.telhado){ this.fase = null; return; }
    this.fase = "sobe"; this.t = 0; this.poeTampa(c, 0); G.casa.modo = "inteiras"; G.casa.atualiza(G.cam.az, 0, G.vida.gente); G.casa.modo = G.modoParede;
  }
  poeTampa(c, y){ const m = this.tampa || (this.tampa = new Mesh(c.telhado.geometry, this.maq.matT)); m.geometry = c.telhado.geometry; m.castShadow = true; m.frustumCulled = false; m.position.set(0, y, 0); this.G.cena.add(m); this.G.casa.empilha(true); }
  tiraTampa(){ if (this.tampa && this.tampa.parent){ this.tampa.removeFromParent(); this.G.casa.empilha(false); this.G.r.shadowMap.needsUpdate = true; } if (this.fase === "sobe") this.fase = null; }
  sobe(dt){ this.t += dt; const k = this.t / SOBE; if (k >= 1) return this.tiraTampa(); this.tampa.position.y = ALTO * k * k; this.G.r.shadowMap.needsUpdate = true; this.G.suja = Math.max(this.G.suja || 0, 3); }

  // ---- de uma casa pra outra. Quem pede é vida.pede
  viaja(){
    const q = this.G.vida.pede; if (this.q || !q) return; this.q = q; const c = this.G.vida.rua.casa(q.casa || "nos"); this.G.tela.placa(q.casa ? c.ao ? "Indo " + c.ao : "Indo pr" + aCasa(c) : "Voltando pra casa", c.cor); document.body.classList.add("indo"); this.o.salva(); if (!this.on) this.entra(true); else if (this.fase !== "desce") this.parte();
  }
  parte(){ const m = this.maq; document.body.classList.add("rua", "indo"); m.baixa = false; m.sobre = -1; m.puxa = false; this.fase = "anda"; this.t = 0; this.conjunto(qualLista(this.q.casa || "nos")); this.maq.luz(this.G.luz, this.acesas); this.n = naRua(this.q.casa || "nos"); m.vai(this.n); this.tamanho(); if (quieto()) m.jaVai(); }
  // ---- cada quadro da rua. Devolve se precisa desenhar de novo
  // a loja abriu, mudou de nome ou cresceu com a cidade na tela (aqui ou no aparelho do outro)
  loja(){ const v = this.G.vida; NG.veste(v); const k = NG.LOJA.k + NG.aberta(v) + (v.e.neg ? v.e.fam.filter(id => (v.e.trab[id] || {}).c === "loja") : ""); if (this.lj === k) return; const era = this.lj; this.lj = k; if (era == null) return; this.conjunto(this.k, true); this.luzes(); this.pinta(); }
  passo(dt){ if (this.fase === "rua" && !this.q) this.loja();
    const { maq: m } = this; this.t += dt; this.tiraFoto(); if (this.fase === "desce"){ const k = Math.min(1, this.t / CAI); this.tampa.position.y = ALTO * (1 - k * k); this.G.r.shadowMap.needsUpdate = true; if (k === 1) this.vira(); return true; }
    if (this.fase === "anda" && this.t > .3 && Math.abs(m.x - m.gx) < .7){ const q = this.q; this.o.muda(q); this.casa = q.casa || "nos"; this.q = null; this.chega(); }
    else if (this.fase === "chega"){ if (this.q) this.parte(); else if (this.t > 1.5 || m.perto1()){ this.abreTampa(); return true; } }
    return m.passo(dt);
  }
  tamanho(ja){ if (!this.on) return; this.titulo(); if (!this.maq || this.fase === "desce") return; const { G } = this; if (this.fase === "chega") return this.maq.foco(G.cam, this.casa); const f = document.body.classList.contains("indo") ? null : this.painel.getBoundingClientRect(), t = G.h <= 500 ? 54 : 64; this.maq.tamanho(G.w, G.h, !f ? { l: 0, r: 0, t, b: 40 } : f.left > G.w * .25 ? { l: 0, r: G.w - f.left, t, b: 6 } : { l: 0, r: 0, t, b: Math.max(0, G.h - f.top) }, ja); G.suja = Math.max(G.suja || 0, 5); }

  // ---- escolher a casa: na aba, na miniatura, arrastando a rua, com a rodinha ou no teclado
  escolhe(n){ if (this.fase === "anda" || this.fase === "chega" || n < 0 || n >= this.L.length) return; this.n = n; if (this.maq && this.fase === "rua") this.maq.vai(n); if (this.ve === "novas") this.mostra("casa", true); this.pinta(); this.G.suja = Math.max(this.G.suja || 0, 5); }
  passa(d){ this.escolhe(Math.max(0, Math.min(this.L.length - 1, this.n + d))); }
  tecla(e){ if (e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key.toLowerCase(); if (k === "escape" || k === "r") this.sai(); else if (k === "arrowleft" || k === "arrowright"){ e.preventDefault(); this.passa(k === "arrowleft" ? -1 : 1); } }
  agarra(x, y){ this.a = { x, x0: x, y0: y, andou: 0, v: 0, t: performance.now(), n: this.n }; return true; }
  leva(x, y){ const a = this.a, m = this.maq; if (!a || this.fase !== "rua") return; a.andou = Math.max(a.andou, Math.hypot(x - a.x0, y - a.y0)); if (a.andou < 7) return; const t = performance.now(), dx = x - a.x; a.v = a.v * .6 + dx / Math.max(8, t - a.t) * 1000 * .4; a.t = t; a.x = x; m.puxa = true; m.arrasta(dx); this.G.suja = Math.max(this.G.suja || 0, 5); }
  solta(x, y, e){
    const a = this.a, m = this.maq; this.a = null; if (!a || this.fase !== "rua") return; m.puxa = false; if (a.andou < 7){ if (e && e.cancela) return; const n = m.acerta(x, y); if (n >= 0) this.escolhe(n); return; }
    const parou = performance.now() - a.t > 90, n = m.perto(parou ? 0 : a.v * .16), d = x - a.x0; this.escolhe(n === a.n && Math.abs(d) > 46 && !(e && e.cancela) ? Math.max(0, Math.min(this.L.length - 1, n - Math.sign(d))) : n);
  }
  paira(x, y){ if (this.fase !== "rua" || this.a) return; const n = x < 0 ? -1 : this.maq.acerta(x, y), T = this.G.tela; if (n !== this.maq.sobre){ this.maq.sobre = n; this.G.suja = Math.max(this.G.suja || 0, 20); } T.etiqueta(n >= 0 && n !== this.n ? this.L[n].nome : null, x, y); $("cena").classList.toggle("mira", n >= 0 && n !== this.n); }
  roda(dx, dy){ if (this.fase !== "rua") return; const d = Math.abs(dx) > Math.abs(dy) ? dx : dy, t = performance.now(); if (t - (this.rodou || 0) > 260) this.giro = 0; this.giro = (this.giro || 0) + d; this.rodou = t; if (Math.abs(this.giro) > 50 && t - (this.andou || 0) > 230){ this.andou = t; this.passa(Math.sign(this.giro)); this.giro = 0; } }

  // ---- o que está escrito na ficha
  // casas com alguém acordado. Quem ficou na casa de vocês durante uma visita se vira: acesa até a hora de dormir
  luzes(){ const v = this.G.vida, R = v.rua, on = v.e.onde, H = v.hora(), S = this.acesas = new Set(); for (const c of CASAS_DA_RUA){ const ids = c.id === "nos" ? v.e.fam : R.r.mora[c.id] || []; if (c.id === "nos" && on ? ids.length > on.quem.length && H >= 7 && H < 22 : ids.some(id => { const p = v.de.get(id); return p ? !p.dormindo && (c.id === "nos" || p.mora) : R.onde(id) === "casa"; })) S.add(c.id); } for (const l of LUGARES) if (aberto(v, l)) S.add(l.id); for (const d of DESTINOS) S.add(d.id); this.abas.forEach((b, n) => { const c = this.L[n]; if (!c) return; const a = S.has(c.id); b.classList.toggle("acesa", a); liga(b, "aria-label", c.nome + (a ? c.viagem ? "" : eh(c.id) ? ", aberto" : ", com gente acordada" : "")); }); return S; }
  titulo(){ const c = this.L[this.n]; this.sub.textContent = c.sobre ? this.fala(c) : ""; this.h2.textContent = largo() ? c.id === "nos" && PD.tem() ? "O prédio de vocês" : c.nome : this.ve === "novas" ? "Toda a rua" : c.id === "nos" ? "Vocês" : c.nome; }
  // o que é o lugar, quando abre e como andam os preços
  fala(c){ const v = this.G.vida, m = diz(v, c.id); return c.id === "loja" && !NG.temLoja(v) ? c.sobre + (v.e.din ? "" : " Só dá pra abrir uma loja jogando com dinheiro.") : [c.sobre, c.viagem ? "" : horario(c) + ".", c.viagem ? "" : m].filter(Boolean).join(" "); }
  mostra(k, ja){ this.ve = k; this.painel.dataset.ve = k; this.titulo(); for (const [q, b] of this.bVe) liga(b, "aria-pressed", q === k); if (!ja){ this.leNovas(); if (k === "novas") this.novas.scrollTop = 0; } }
  leNovas(){ const R = this.G.vida.rua; if (this.ve === "novas" || largo()) R.leu(); const n = R.novas(), c = this.bVe[1][1].lastChild; c.hidden = !n; c.textContent = n; }
  pinta(){
    const v = this.G.vida, R = v.rua, c = this.L[this.n], lug = eh(c.id), nos = c.id === "nos", ids = lug ? this.genteDe(c) : nos ? [...v.e.fam, ...(PD.tem() && !v.e.onde ? ["ap1", "ap2"].flatMap(a => PD.mora(v, a)) : [])] : R.r.mora[c.id] || [], L = this.lista.r; this.bVe[0][1].firstChild.textContent = lug ? "Quem está" : "Quem mora"; this.abas.forEach((b, n) => { liga(b, "aria-selected", n === this.n); b.tabIndex = n === this.n ? 0 : -1; }); this.titulo(); this.fila.length = 0;
    L.textContent = ""; L.scrollLeft = L.scrollTop = 0; for (const id of ids) L.append(lug ? this.presente(id, c) : nos && v.e.fam.includes(id) ? this.nosso(id, c) : this.vizinho(id, c)); if (!ids.length) L.append(novo("p", "vazio", lug ? aberto(v, c) ? "Ninguém da rua por aqui agora." : c.id === "loja" && !NG.temLoja(v) ? "Nenhuma loja aqui ainda." : "Fechado agora." : "Ninguém mora aqui por enquanto. Quando chegar gente nova, a notícia aparece nas novidades.")); this.pintaVai(c, ids); this.pintaNovas(); this.leNovas(); requestAnimationFrame(() => this.lista.ve());
  }
  pessoa(id, c, nome, onde, linhas){
    const e = novo("article", "morador", PORTINHA + "<div><h3></h3></div>"), d = e.lastChild; e.firstChild.style.background = c.cor[0]; d.firstChild.textContent = nome; if (onde){ const s = novo("span", "onde"); s.textContent = onde; d.firstChild.append(s); } for (const [cls, t] of linhas) if (t){ const p = novo("p", cls); p.textContent = t; d.append(p); } this.foto(id, e.querySelector("canvas")); return e;
  }
  vizinho(id, c){
    const v = this.G.vida, R = v.rua, f = v.ficha(id), l = this.laco(id), sabe = R.sabe(id).map(t => jeito(f, t).toLowerCase()), q = R.r.queda.includes(id) && R.queda(id), pq = R.podeConvidar(id);
    const e = this.pessoa(id, c, f.nome, this.lugarDe(id, f), [["laco", l ? l : "Ainda não se conhecem"], ["prof", f.prof], ["diz", [sabe.length ? maiuscula(junta(sabe)) : "", q ? "Suspira por " + v.nome(q) : ""].filter(Boolean).join(". ")]]);
    if (v.e.onde) return e; const b = botao("leve", "Convidar", "", () => { const m = R.podeConvidar(id); if (m) return this.G.tela.aviso("porta", m); this.o.manda({ t: "convidar", quem: id }); this.luzes(); this.maq.luz(this.G.luz, this.acesas); this.pinta(); }); liga(b, "aria-disabled", !!pq); if (pq) b.title = pq; liga(b, "aria-label", "Convidar " + f.nome); e.append(b); return e;
  }
  nosso(id, c){
    const v = this.G.vida, R = v.rua, on = v.e.onde, p = v.de.get(id), f = v.ficha(id), L = R.moradores().map(q => [q, v.e.rel[par(id, q)]]).filter(x => x[1] && x[1].con).sort((a, b) => this.peso(b[1]) - this.peso(a[1])), M = L[0]; const e = this.pessoa(id, c, f.nome, v.onde(id) ? v.onde(id).nome : on ? on.quem.includes(id) ? "Na visita" : "Em casa" : p && p.dormindo ? "Dormindo" : "", [["laco", p ? v.estado(p).nome : ""], ["diz", M && this.peso(M[1]) > 12 ? dizLaco(M[1], v.nome(M[0]), f) : "Ainda está conhecendo a rua"]]); e.classList.add("nosso"); return e;
  }
  // quem está num lugar agora: quem trabalha lá, os vizinhos que foram passear e alguém da família no serviço
  genteDe(l){ const v = this.G.vida, R = v.rua; if (v.e.onde && v.e.onde.casa === l.id) return v.gente.filter(p => !(p.s.pl && ["passa", "sai"].includes(p.s.pl.k))).map(p => p.id); const F = v.e.fam.filter(id => { const f = v.e.p[id] && v.e.p[id].fora; return f && (f.k === "trab" || f.k === "escola") && lugarDoTrabalho(v, id) === l.id; }); return aberto(v, l) ? [...new Set([...F, ...equipe(R, l).map(x => x[0]), ...R.moradores().filter(id => !v.de.has(id) && destino(R, id) === l.id)])].filter(id => v.ficha(id)) : F; }
  presente(id, c){ const v = this.G.vida, f = v.ficha(id), nosso = v.e.fam.includes(id), E = !nosso && equipe(v.rua, c).some(x => x[0] === id), w = nosso && v.onde(id); return this.pessoa(id, c, f.nome, "", [["laco", nosso ? w ? w.volta : "" : this.laco(id) || (E ? "" : "Ainda não se conhecem")], ["prof", E || !nosso ? f.prof : ""]]); }
  peso(R){ return (lacoDe(R) && lacoDe(R) !== "ex" ? 300 : 0) + R.ro * 1.4 + Math.abs(R.am); }
  // o laço mais forte entre esse vizinho e alguém da família
  laco(id){ const v = this.G.vida, f = v.ficha(id), L = v.e.fam.map(q => [q, v.e.rel[par(id, q)]]).filter(x => x[1] && x[1].con).sort((a, b) => this.peso(b[1]) - this.peso(a[1])); if (!L.length) return ""; const [q, R] = L[0], pa = v.parente({ id: q }, { id }); return pa ? maiuscula(pa) + " de " + v.nome(q) : dizLaco(R, v.nome(q), f); }
  lugarDe(id, f){ const v = this.G.vida, R = v.rua, o = R.onde(id), t = R.turno(f), H = v.hora(), p = v.de.get(id); return o === "aqui" ? p && p.s.pl && p.s.pl.k === "vem" ? "A caminho" : v.e.onde && p && p.mora ? p.dormindo ? "Dormindo" : "Com vocês" : p && p.s.pl && ["passa", "sai"].includes(p.s.pl.k) ? "Na calçada" : "Com vocês" : o === "dorme" ? "Dormindo" : o === "casa" ? "Em casa" : !(R.r.saiu[id] > v.e.min) && ondeAnda(R, id) || (t && H >= t[0] && H < t[1] ? f.idade === "crianca" || f.idade === "jovem" ? "Na escola" : "No trabalho" : "Na rua"); }
  // quem vai e o botão de ir
  pintaVai(c, ids){
    const v = this.G.vida, R = v.rua, on = v.e.onde, E = this.vai, aqui = c.id === (on ? on.casa : "nos"), volta = () => botao("cheio", "Voltar pra casa", "", () => this.o.manda({ t: "voltar" })); this.painel.classList.toggle("compra", !!c.viagem && !on && !v.e.fer); const lug = eh(c.id), T = lug && !on ? v.e.fam.filter(id => lugarDoTrabalho(v, id) === c.id && !podeTurno(v, id)) : []; E.textContent = ""; const PR = c.id === "nos" && !on && PD.tem(); E.hidden = c.id === "nos" ? !on && !PR : !lug && !ids.length; if (E.hidden) return; if (on && (aqui || c.id === "nos")){ if (aqui) E.append(novo("p", "aqui", c.viagem ? FR.quantoFalta(v) + "." : lug ? "Vocês estão aqui." : "Vocês estão aqui de visita.")); E.append(volta()); const g = v.e.fer ? FR.devolve(v) : 0; if (g) E.append(novo("p", "", "Voltando agora, " + reais(g) + " de diárias voltam junto.")); return; }
    if (c.viagem) return this.pintaViagem(c, ids); if (PR) return this.pintaPredio(c, ids);
    const quem = [...this.quem], vai = quemVai(R, quem), { junto } = vai, pq = lug ? podeIr(R, c.id, quem, vai) : podeVisitar(R, c.id, quem), rot = lug ? "Ir " + c.ao : "Visitar " + aCasa(c); if (lug){ const s = novo("p", "sobre"); s.textContent = this.fala(c); E.append(s); if (c.id === "loja"){ const tem = NG.temLoja(v); if (v.e.din) E.append(botao(tem && aberto(v, c) ? "leve" : "cheio", tem ? "Cuidar da loja" : "Abrir uma loja", "", () => this.o.loja())); if (!tem) return; } }
    for (const id of T) E.append(botao("cheio", "", "", () => this.o.manda({ t: "visitar", casa: c.id, quem: [id], turno: id }))), E.lastChild.textContent = (v.ficha(id).idade === "adulto" ? c.id === "loja" ? "Abrir a loja com " : "Trabalhar com " : "Ir pra aula com ") + v.nome(id); if (lug && c.so) return; if (on) E.append(novo("p", "", "Vai todo mundo que veio.")); else {
      this.escolheQuem(c, ids, junto, !pq);
    }
    const b = botao(pq ? "leve nao" : "cheio", "", "", () => { const Q = [...this.quem], m = lug ? podeIr(R, c.id, Q, quemVai(R, Q)) : podeVisitar(R, c.id, Q); if (m) return this.G.tela.aviso("porta", m); this.o.manda({ t: "visitar", casa: c.id, quem: [...this.quem] }); }); b.textContent = rot; if (pq){ liga(b, "aria-disabled", true); const s = novo("small"); s.textContent = pq; b.append(s); } E.append(b);
  }
  // quem mora em prédio visita os vizinhos de porta daqui também
  pintaPredio(c, ids){
    const R = this.G.vida.rua, E = this.vai, v = this.G.vida, A = ["ap1", "ap2"].filter(a => PD.portaDe(a) && PD.mora(v, a).length), quem = () => [...this.quem], pq = a => podeVisitar(R, a, quem()), M = A.map(pq); if (!A.length){ E.hidden = true; return; } this.escolheQuem(c, ids, quemVai(R, quem()).junto, M.some(m => !m));
    A.forEach((a, n) => { const b = botao(M[n] ? "leve nao" : "cheio", "", "", () => { const m = pq(a); if (m) return this.G.tela.aviso("porta", m); this.o.manda({ t: "visitar", casa: a, quem: quem() }); }); b.textContent = "Visitar " + PD.placa(v, PD.portaDe(a)); if (M[n]){ liga(b, "aria-disabled", true); const s = novo("small"); s.textContent = M[n]; b.append(s); } E.append(b); });
  }
  // comprar uma viagem: quem vai, quantos dias e quanto sai
  pintaViagem(c, ids){
    const v = this.G.vida, R = v.rua, E = this.vai, on = v.e.onde, s = novo("p", "sobre"); s.textContent = this.fala(c); E.append(s); const quem = () => quemVai(R, [...this.quem]), vai = quem(), pq = FR.pode(v, c.id, vai, this.dias); if (on || v.e.fer){ const p = novo("p", "aqui"); p.textContent = pq + "."; E.append(p); return; }
    this.escolheQuem(c, ids, vai.junto, !pq); const G = novo("div", "segmento bDias"); liga(G, "role", "group"); liga(G, "aria-label", "Quantos dias"); for (const d of FR.DIAS){ const b = botao("", d + " dias", "", () => { this.dias = d; this.pintaVai(c, ids); this.vai.querySelector(`[data-d="${d}"]`).focus({ preventScroll: true }); }); b.dataset.d = d; liga(b, "aria-pressed", d === this.dias); G.append(b); } E.append(G);
    if (vai.ids.length && v.e.din){ const q = FR.conta(v, c.id, vai.ids, this.dias), p = novo("p", "bConta"); p.textContent = "Chalé " + reais(q.dd) + " por dia, mais " + reais(q.ida) + (q.carro ? " de gasolina" : " de ônibus"); E.append(p); }
    const b = botao(pq ? "leve nao" : "cheio", "", "", () => { const m = FR.pode(v, c.id, quem(), this.dias); if (m) return this.G.tela.aviso("mala", m); this.o.manda({ t: "viajar", casa: c.id, quem: [...this.quem], dias: this.dias }); }); b.textContent = vai.ids.length && v.e.din ? "Viajar por " + reais(FR.conta(v, c.id, vai.ids, this.dias).total) : "Viajar"; if (pq){ liga(b, "aria-disabled", true); const s = novo("small"); s.textContent = pq; b.append(s); } E.append(b);
  }
  escolheQuem(c, ids, junto, diz){
    const v = this.G.vida, E = this.vai; E.append(junto.length && diz ? novo("p", "", junta(junto.map(id => v.nome(id))) + (junto.length > 1 ? " vão" : " vai") + " junto: criança não fica sozinha em casa.") : novo("h3", "", "Quem vai")); const F = novo("div", v.e.fam.length > 4 ? "bQuem muita" : "bQuem"); E.classList.toggle("lotada", v.e.fam.length > 4); liga(F, "role", "group"); liga(F, "aria-label", "Quem vai");
    for (const id of v.e.fam.filter(id => !v.onde(id))){ const b = botao("", PORTINHA + "<span></span>", "", () => { const S = this.quem; S.has(id) ? S.delete(id) : S.add(id); this.pintaVai(c, ids); const n = this.vai.querySelector(`[data-id="${id}"]`); if (n) n.focus({ preventScroll: true }); }); b.dataset.id = id; b.lastChild.textContent = v.nome(id); liga(b, "aria-pressed", this.quem.has(id)); b.classList.toggle("junto", junto.includes(id)); this.foto(id, b.querySelector("canvas")); F.append(b); } E.append(F);
  }
  pintaNovas(){
    const v = this.G.vida, R = v.rua, E = this.novas, hoje = Math.floor(v.e.min / 1440); E.textContent = ""; E.append(novo("h3", "", "Novidades da rua")); if (!R.r.nov.length) return E.append(novo("p", "vazio", "Nada de novo ainda. O que acontecer com os vizinhos aparece aqui."));
    const u = novo("ul"); for (const n of R.r.nov){ const d = hoje - Math.floor(n.min / 1440), gente = (n.ids || []).filter(i => v.ficha(i)).slice(0, 2), casa = gente.map(i => R.casaDe(i)).find(Boolean), li = novo("li", n.n > this.lida ? "nova" : ""), b = botao("", "<span class='quemfoi'></span><span class='foi'></span>", "", () => { if (!casa) return; this.mostra("casa"); if (this.k !== "rua") this.vaiPra("rua"); this.escolhe(naRua(PD.eh(casa) ? "nos" : casa)); }); if (!casa) liga(b, "aria-disabled", true);
      if (gente.length) for (const id of gente){ const s = novo("span", "", PORTINHA); this.foto(id, s.querySelector("canvas")); b.firstChild.append(s); } else b.firstChild.innerHTML = I(n.ic); const t = novo("span"), s = novo("small"); t.textContent = n.t; s.textContent = d < 1 ? "Hoje" : d < 2 ? "Ontem" : "Faz " + d + " dias"; b.lastChild.append(t, s); li.append(b); u.append(li); } E.append(u);
  }
  // os retratos saem do próprio jogo: um por quadro, antes de desenhar
  foto(id, cv){ if (this.G.fotos.has(id)) this.o.foto(id, cv); else this.fila.push([id, cv]); }
  tiraFoto(){ let n = 0; while (this.fila.length && n < 1){ const [id, cv] = this.fila.shift(); if (!cv.isConnected) continue; if (!this.G.fotos.has(id)) n++; this.o.foto(id, cv); } if (n || this.fila.length) this.G.suja = Math.max(this.G.suja || 0, 3); }
}
