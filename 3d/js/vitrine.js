// Casinha 3D · a vitrine do modo Construir: o painel de baixo, com o que dá pra pôr na casa, as ferramentas de obra, as cores e as estampas.
// As fotos dos móveis saem do próprio jogo: cada peça é desenhada num cantinho da tela antes de o quadro aparecer e copiada pra ficha dela.
import { PerspectiveCamera, Vector3, Group, Mesh } from "./tres.js?v=18";
import { I } from "./icones.js?v=18";
import { ABAS, CAT, VAOS, coresDe, medida, usoDe, lerOp, nomeDe } from "./catalogo.js?v=18";
import { corDe } from "./tintas.js?v=18";
import { cinzaDe, LADO } from "./padroes.js?v=18";
import { forma, junta, MAO } from "./moveis.js?v=18";
import { P, Q, OX, OZ, NI, NJ1, J2, UP, andarDe, deduz, estilo, serializa } from "./planta.js?v=18";
import { prontas } from "./casas.js?v=18";
import { custo, reais, precoItem, porqueBoa } from "./precos.js?v=18";
import { ACOES } from "./acoes.js?v=18";
import { U } from "./materiais.js?v=18";
import { clamp } from "./base.js?v=18";

const $ = id => document.getElementById(id), novo = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const botao = (cls, html, rot, fn) => { const b = novo("button", cls, html); b.type = "button"; if (rot){ b.setAttribute("aria-label", rot); b.title = rot; } if (fn) b.addEventListener("click", fn); return b; };
const liga = (e, k, v) => { v = String(v); if (e.getAttribute(k) !== v) e.setAttribute(k, v); }, poe = (e, t) => { if (e.textContent !== t) e.textContent = t; };
const v = (t, nome, o) => ({ v: t, nome, o: o || null });
// as cores de escolher com um toque. Parede e piso têm as suas, porque a cor boa de almofada quase nunca é boa de parede
const CORES = ["#fffaf2", "#fff3e0", "#f7e3c6", "#ffe08a", "#f2b441", "#f08a3c", "#ef7f6d", "#d9453c", "#f59bb0", "#e2588a", "#a33a5c", "#cbb9ea", "#8d74c4", "#5a3f8a", "#a9d3f0", "#5a8fd6", "#34558f", "#a5dfcf", "#57b3aa", "#2f8f8a", "#b9d989", "#6fae5c", "#3f8250", "#e6bd8c", "#c98f5c", "#8f5f41", "#d9d5e0", "#9a94ab", "#3b3450"];
const PAREDES = ["#fffaf2", "#fff1dc", "#ffe9c9", "#ffd9bf", "#ffcdb8", "#ef8a76", "#d1734f", "#fbe3ea", "#f7c2d0", "#e58ba6", "#e6e4f7", "#c9b6e6", "#8d74c4", "#dcecf5", "#a9cfe8", "#8cc7ec", "#4f86d0", "#e6f5f1", "#b8e3d6", "#7ccac6", "#5fb8ad", "#2f8f8a", "#dfeac4", "#a9cc8b", "#6f9f6a", "#ffe6a3", "#f6cf6a", "#e6bd8c", "#b98055", "#8c6a78", "#cfcad8", "#8d889c", "#4a4460"];
const PISOS = ["#f3e3cb", "#e2b27a", "#d59a62", "#c08455", "#9a6444", "#6e4a3a", "#fffaf2", "#e9e2d6", "#cfc3b6", "#a9a3b4", "#6f6a80", "#4a4460", "#bfe3e4", "#7ccac6", "#5fa3b5", "#f7c2d0", "#ef8a76", "#d1734f", "#ffe08a", "#c9b6e6", "#a9cc8b"];
const EST = { liso: "Lisa", tecido: "Tecido", listra: "Listras", xadrez: "Xadrez", bolinha: "Bolinhas", florzinha: "Florzinhas", flor: "Flores", coracao: "Corações", estrela: "Estrelas", losango: "Losangos", folha: "Folhas", madeira: "Madeira", tabua: "Tábuas", espinha: "Taco em espinha", ripa: "Ripas", tijolo: "Tijolinho", azulejo: "Azulejo", pastilha: "Pastilhas", ladrilho: "Ladrilho florido", marmore: "Mármore", caquinho: "Caquinhos", pedra: "Pedras", cimento: "Cimento", grama: "Grama" };
const E_MOVEL = ["liso", "tecido", "listra", "xadrez", "bolinha", "florzinha", "flor", "coracao", "estrela", "losango", "madeira", "marmore"], E_PAREDE = ["liso", "listra", "florzinha", "flor", "coracao", "estrela", "bolinha", "losango", "folha", "xadrez", "ripa", "tijolo", "pastilha", "azulejo", "ladrilho", "madeira", "pedra", "marmore", "cimento"], E_PISO = ["tabua", "espinha", "azulejo", "ladrilho", "pastilha", "marmore", "caquinho", "xadrez", "tecido", "pedra", "tijolo", "cimento"];
const OBRA = [
  { id: "paredes", nome: "Paredes", ic: "parede", f: [["comodo", "Cômodo", "comodo", "Quatro paredes de uma vez"], ["parede", "Parede", "parede", "Uma parede reta, do tamanho que quiser"], ["derruba", "Derrubar", "derrubar", "Tira parede, porta ou janela"]] },
  { id: "portas", nome: "Portas, janelas e escada", ic: "porta", p: [v("porta", "Porta"), { t: "escada", o: null, nome: "Escada" }, v("porta", "Porta colorida", { p: "#8d74c4" }), v("portafrente", "Porta de entrada"), v("portafrente", "Porta coral", { p: "#ef7f6d" }), v("portavidro", "Porta de vidro"), v("passagem", "Passagem aberta"), v("janela", "Janela"), v("janela", "Janela com cortina", { c: "#ef7f6d" }), v("janelao", "Janelão"), v("janelao", "Janelão com cortina", { c: "#8d74c4" }), v("janelinha", "Janelinha alta")] },
  { id: "pisos", nome: "Pisos", ic: "piso", usa: "piso" }, { id: "pintura", nome: "Pintura", ic: "rolo", usa: "tinta" }, { id: "casas", nome: "Casas prontas", ic: "casinha", casas: 1 }
];

// outros nomes que alguém pode digitar
const OUTROS = { escada: "andar segundo cima sobrado degrau", berco: "bebe cama neném nenem", trocador: "bebe fralda", tv: "televisao tevê telinha", tv2: "televisao tevê", privada: "vaso sanitario", piabanheiro: "lavatorio", mesapc: "computador escrivaninha pc", mesapc2: "computador escrivaninha pc laptop", som: "vitrola radio musica", geladeira: "refrigerador", geladeira2: "refrigerador", guardaroupa: "armario roupa", abajurpe: "luminaria luz", abajurarco: "luminaria luz", abajurmesa: "luminaria luz", arandela: "luz", varal: "luz", poste: "luz", lanterna: "luz", vela: "luz", trampolim: "cama elastica pula", brinquedos: "brinquedo", casaboneca: "brinquedo", trem: "brinquedo", bau: "brinquedo", cabana: "barraca brinquedo", estantinha: "estante livro", estante: "livro", estante2: "livro", lareira: "fogo", mesinha: "mesa centro", mesinha2: "mesa centro", fogao: "forno", churrasqueira: "churrasco", planta: "planta vaso verde", suculenta: "planta", trepadeira: "planta", vasoflor: "flor planta", canteiro: "flor", arbusto: "planta", buxinho: "planta" };
const limpa = t => String(t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
let INDICE = null; function acha(t){
  if (!INDICE) INDICE = [...ABAS, ...OBRA].filter(a => a.p).flatMap(a => a.p.map(it => ({ it, n: limpa(it.nome), o: limpa((OUTROS[it.t] || "") + " " + (it.v ? "" : a.nome)) }))).filter((q, i, L) => L.findIndex(w => w.n === q.n && w.it.t === q.it.t && w.it.v === q.it.v) === i);
  const W = limpa(t).split(" ").map(w => w.length > 4 ? w.replace(/s$/, "") : w), nota = (q, w) => q.n.startsWith(w) ? 4 : q.n.includes(" " + w) ? 3 : (" " + q.o).includes(" " + w) ? 2 : w.length > 2 && q.n.includes(w) ? 1 : 0;
  return INDICE.map((q, i) => { const s = W.map(w => nota(q, w)); return { it: q.it, i, s: Math.min(...s) && s.reduce((a, b) => a + b, 0) }; }).filter(q => q.s).sort((a, b) => b.s - a.s || a.i - b.i).slice(0, 40).map(q => q.it);
}

// ---- a cor de um pedaço de estampa, com a mesma conta que o desenho 3D faz
const L2 = Float32Array.from({ length: 256 }, (_, i) => { const x = i / 255; return x <= .04045 ? x / 12.92 : Math.pow((x + .055) / 1.055, 2.4); }), gama = x => x <= .0031308 ? x * 12.92 : 1.055 * Math.pow(x, 1 / 2.4) - .055;
function pinta(cv, p, c){ // 1 m por 1 m da estampa
  const N = LADO / 2, G = cinzaDe(p) || cinzaDe("liso"); if (cv.width !== N){ cv.width = cv.height = N; } const g = cv.getContext("2d"), d = g.createImageData(N, N), lut = [1, 3, 5].map(k => { const b = L2[parseInt(c.slice(k, k + 2), 16)]; return Uint8Array.from({ length: 256 }, (_, i) => clamp(Math.round(gama(clamp(b * i / 127.5, 0, 1)) * 255), 0, 255)); });
  for (let j = 0, i = 0; j < N; j++) for (let x = 0; x < N; x++, i += 4){ const q = G[j * LADO + x]; d.data[i] = lut[0][q]; d.data[i + 1] = lut[1][q]; d.data[i + 2] = lut[2][q]; d.data[i + 3] = 255; } g.putImageData(d, 0, 0);
}
const parte = s => { const i = s.indexOf("#"); return [i > 0 ? s.slice(0, i) : "liso", s.slice(i)]; }; // "flor#ef7f6d" = [flor, #ef7f6d]

// uma tira que rola pro lado: com a rodinha, com o dedo ou nas setas
export function tira(cls){
  const e = novo("div", "tira " + (cls || "")), r = novo("div", "rola"), vai = d => r.scrollBy({ left: d * Math.max(r.clientWidth * .8, 120), behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }), a = botao("seta", I("volta"), "", () => vai(-1)), b = botao("seta dir", I("volta"), "", () => vai(1)); a.tabIndex = b.tabIndex = -1; liga(a, "aria-hidden", true); liga(b, "aria-hidden", true); e.append(a, r, b);
  const ve = () => { const m = r.scrollWidth - r.clientWidth; e.classList.toggle("temE", r.scrollLeft > 4); e.classList.toggle("temD", r.scrollLeft < m - 4); }; r.addEventListener("scroll", ve, { passive: true }); r.addEventListener("wheel", w => { if (Math.abs(w.deltaY) <= Math.abs(w.deltaX) || r.scrollWidth <= r.clientWidth) return; w.preventDefault(); r.scrollLeft += w.deltaY * (w.deltaMode ? 24 : 1); }, { passive: false }); if (typeof ResizeObserver === "function") new ResizeObserver(ve).observe(r); e.ve = ve; e.r = r; return e;
}
const ACAO = new Map(); function serve(mv){ // "dormir e tirar um cochilo"
  const u = usoDe(mv), k = u + JSON.stringify(mv.o || 0); if (!ACAO.has(k)){ const l = []; for (const a in ACOES){ const A = ACOES[a]; if (!A.em || !A.em.includes(u) || a === "sentar") continue; let ok = true; if (A.serve && a !== "comer" && a !== "tv") try { ok = A.serve({ e: {} }, mv); } catch (e){ ok = false; } if (a === "comer") ok = u === "mesa" || u === "cadeira"; if (ok) l.push(A.nome[0].toLowerCase() + A.nome.slice(1)); } if (!l.length && ACOES.sentar.em.includes(u)) l.push("sentar um pouco"); const n = l.slice(0, 3); ACAO.set(k, n.length ? "Serve pra " + (n.length < 2 ? n[0] : n.slice(0, -1).join(", ") + " e " + n[n.length - 1]) : CAT[mv.t].luz ? "Ilumina em volta" : CAT[mv.t].topo ? "Dá pra pôr coisas em cima" : ""); } return ACAO.get(k);
}

// ---- escolher estampa e cor: o mesmo quadro serve pra parede, piso, móvel e cortina
class Tintas {
  constructor(){ this.e = novo("div", "tintas"); this.como = tira("como"); this.pads = tira("padroes"); this.cores = tira("cores"); this.troca = botao("fichinha troca", "<canvas></canvas><span></span>", "", () => { this.ve = this.ve === "pads" ? "cores" : "pads"; this.pinta(); this.pintaTroca(); this.mostraEscolhida(); }); this.e.append(this.como, this.troca, this.pads, this.cores); this.ve = "cores"; }
  // o = { como: [botões], padroes, cores, p, c, sem: [nome, tá sem?], original, fn(p, c, ja) } · o.valores = [[nome, valor, escolhido, fn]] no lugar das cores
  mostra(o){
    this.o = o; const { como, pads, cores } = this, chave = (o.id || "") + (o.valores ? "v" : "c"); como.r.textContent = ""; for (const b of o.como || []) como.r.append(b); this.e.classList.toggle("semcomo", !(o.como || []).length); const s1 = cores.r.scrollLeft, s2 = pads.r.scrollLeft; cores.r.textContent = pads.r.textContent = ""; this.bp = []; this.bc = [];
    if (o.valores){ this.e.classList.add("valores"); for (const [n, , on, fn] of o.valores){ const b = botao("fichinha", "", "", fn); b.textContent = n; liga(b, "aria-pressed", !!on); cores.r.append(b); } }
    else { this.e.classList.remove("valores"); if (o.sem){ const b = botao("fichinha sem", "", "", () => o.sem[1]()); b.textContent = o.sem[0]; liga(b, "aria-pressed", !!o.sem[2]); cores.r.append(b); this.bs = b; } else this.bs = null;
      for (const c of o.cores){ const b = botao("cor", "", "Cor " + c, () => this.muda(this.o.p, c, true)); b.style.setProperty("--c", c); b.dataset.c = c; b.removeAttribute("title"); cores.r.append(b); this.bc.push(b); }
      const l = novo("label", "cor outra", `<input type="color" aria-label="Outra cor">`), i = l.firstChild; l.title = "Outra cor"; i.addEventListener("input", () => this.muda(this.o.p, i.value, false)); i.addEventListener("change", () => this.muda(this.o.p, i.value, true)); cores.r.append(l); this.outra = l; this.ci = i;
      for (const p of o.padroes || []){ const b = botao("estampa", "<canvas></canvas>", EST[p], () => this.muda(p, this.o.c, true)); b.dataset.p = p; pads.r.append(b); this.bp.push(b); } if (o.fim) pads.r.append(o.fim); }
    this.e.classList.toggle("sempad", !(o.padroes || []).length); const nova = this.chave !== chave || o.dono !== this.dono; this.dono = o.dono; if (nova){ if (this.chave !== chave) this.ve = o.ve || "cores"; this.chave = chave; } else requestAnimationFrame(() => { cores.r.scrollLeft = s1; pads.r.scrollLeft = s2; }); this.corP = null; this.pinta(); this.pintaTroca(); requestAnimationFrame(() => { if (nova) this.mostraEscolhida(); como.ve(); pads.ve(); cores.ve(); });
  }
  // a cor e a estampa de agora ficam à vista, mesmo que estejam no fim da fila
  mostraEscolhida(){ for (const t of [this.cores, this.pads]){ const r = t.r, b = r.querySelector("[aria-pressed=true], .outra.on"); if (b && r.clientWidth) r.scrollLeft = b.offsetLeft < r.clientWidth * .7 ? 0 : b.offsetLeft - r.clientWidth / 2; } }
  muda(p, c, ja){ const o = this.o; o.p = p; o.c = c; if (o.sem) o.sem[2] = false; o.fn(p, c, ja); this.pinta(); }
  pinta(){ // só o que muda: o que está escolhido e a cor das estampas
    const { p, c, sem } = this.o; if (this.o.valores) return; const falta = sem && sem[2]; for (const b of this.bc) liga(b, "aria-pressed", !falta && b.dataset.c === c); for (const b of this.bp) liga(b, "aria-pressed", !falta && b.dataset.p === p); if (this.bs) liga(this.bs, "aria-pressed", !!falta); const livre = !falta && !this.bc.some(b => b.dataset.c === c); this.outra.classList.toggle("on", livre); this.outra.style.setProperty("--c", livre ? c : "transparent"); if (this.ci.value !== c && /^#[0-9a-f]{6}$/i.test(c)) this.ci.value = c;
    if (this.corP !== c){ this.corP = c; for (const b of this.bp) pinta(b.firstChild, b.dataset.p, c); } if (this.ve === "cores") pinta(this.troca.firstChild, p, c); this.pintaTroca();
  }
  pintaTroca(){ const v = this.ve; this.e.dataset.ve = v; poe(this.troca.lastChild, v === "cores" ? "Estampa" : "Cores"); this.troca.classList.toggle("lisa", v !== "cores"); if (this.o && !this.o.valores) requestAnimationFrame(() => (v === "cores" ? this.cores : this.pads).ve()); }
}

export class Vitrine {
  constructor(ob){ this.ob = ob; this.G = ob.G; this.fila = []; this.tiras = new Map(); this.modo = "decorar"; this.aba = { decorar: ABAS[0].id, construir: OBRA[0].id }; this.v3 = new Vector3(); this.monta(); }
  monta(){
    const S = $("obra"), ob = this.ob; S.addEventListener("pointerdown", e => { this.tipo = e.pointerType; }, true); const D = novo("div", "ficha oDica", I("martelo") + `<b class="oSaldo" aria-label="Dinheiro da família"></b><p id="odica" role="status"></p>`), fim = botao("cheio oPronto", "Pronto", "", () => ob.sai()); this.pd = D.querySelector("p"); this.ps = D.querySelector("b");
    const p = this.painel = novo("div", "ficha oPainel"), tr = novo("div", "trena", trena()); liga(tr, "aria-hidden", true); this.barra = novo("div", "oBarra"); const M = novo("div", "oModos"); liga(M, "role", "group"); this.bm = [["decorar", "Decorar"], ["construir", "Construir"]].map(([id, n]) => { const b = botao("", n, "", () => this.poeModo(id)); M.append(b); return [id, b]; });
    this.abas = tira("oAbas"); liga(this.abas.r, "role", "tablist"); this.cab = novo("div", "oCab"); this.cab.hidden = true; const V = novo("div", "oVoltas"); this.bd = botao("", I("desfazer"), "Desfazer", () => ob.desfaz()); this.br = botao("", I("refazer"), "Refazer", () => ob.refazer()); this.bl = botao("oLupa", I("lupa"), "Procurar uma peça", () => this.buscando ? this.fechaBusca() : this.abreBusca()); V.append(this.bl, this.bd, this.br); const cb = this.campoB = novo("div", "oBusca"); cb.hidden = true; this.cp = novo("input"); Object.assign(this.cp, { type: "search", placeholder: "Sofá, planta, janela…", autocomplete: "off", spellcheck: false, enterKeyHint: "search" }); liga(this.cp, "aria-label", "Procurar uma peça"); this.cp.addEventListener("input", () => this.procura()); this.cp.addEventListener("keydown", e => { if (e.key === "Escape"){ e.stopPropagation(); this.fechaBusca(); this.bl.focus(); } else if (e.key === "Enter") this.cp.blur(); }); cb.append(this.cp); this.barra.append(M, this.abas, cb, this.cab, V);
    this.corpo = novo("div", "oCorpo"); this.fichaE = novo("div", "oFicha"); this.fichaE.hidden = true; this.tf = new Tintas(); this.fichaE.append(this.tf.e); this.tt = new Tintas(); p.append(tr, this.barra, this.corpo, this.fichaE); S.append(D, fim, p); S.setAttribute("aria-label", "Construir e decorar"); this.poeModo("decorar", 1);
  }
  abre(){ this.volta(); this.poeModo(this.modo); this.precos(); }
  dica(t){ poe(this.pd, t); }
  volta(){ const o = this.ob; this.bd.disabled = !o.desf.length; this.br.disabled = !o.refs.length; this.precos(); }
  // o saldo lá em cima e, em cada ficha, o preço: apagado quando não dá
  precos(){
    const o = this.ob; if (!o.din) return; const s = o.saldo; poe(this.ps, reais(s)); for (const [id, t] of this.tb ? [...this.tiras, ["busca", this.tb]] : this.tiras) for (const b of t.r.children){ let p = b.dataset.preco; if (id === "casas"){ if (this.a.id !== "casas") continue; p = o.baseG + custo(o.base, b.txt) - (P.gasto || 0); poe(b.querySelector(".preco"), p < 0 ? "sobra " + reais(-p) : reais(p)); } if (p != null) b.classList.toggle("caro", +p > s); }
  }

  // ---- a busca: procura em todas as abas de uma vez, sem ligar pra acento
  abreBusca(){
    const o = this.ob; if (o.on && o.f.t !== "mao") o.usa({ t: "mao" }); this.buscando = true; this.painel.classList.add("buscando"); this.campoB.hidden = false; liga(this.bl, "aria-pressed", true); if (!this.tb){ this.tb = tira("pecas"); this.cartas = new Map(); } this.procura(); this.cp.focus(); this.cp.select();
  }
  fechaBusca(){ if (!this.buscando) return; this.buscando = false; this.painel.classList.remove("buscando"); this.campoB.hidden = true; liga(this.bl, "aria-pressed", false); this.poeAba(this.aba[this.modo], 1); }
  procura(){
    const t = this.cp.value, R = this.tb.r; R.textContent = ""; if (!limpa(t)){ for (const s of ["Sofá", "Cama", "Planta", "Tapete", "Luz", "Janela", "Quadro", "Brinquedo"]){ const b = botao("fichinha", "", "", () => { this.cp.value = s; this.procura(); }); b.textContent = s; R.append(b); } }
    else { const L = acha(t).filter(it => !this.trancada(it)); for (const it of L){ let b = this.cartas.get(it); if (!b) this.cartas.set(it, b = this.carta(it, this.tb)); R.append(b); } if (!L.length) R.append(novo("p", "oNada")), R.lastChild.textContent = "Nada com “" + t.trim() + "”. Tente outro nome, como mesa ou abajur."; }
    this.corpo.textContent = ""; this.corpo.append(this.tb); R.scrollLeft = 0; requestAnimationFrame(this.tb.ve); this.precos();
  }

  // ---- as abas
  poeModo(m, ja){
    this.modo = m; for (const [id, b] of this.bm) liga(b, "aria-pressed", id === m); const R = this.abas.r; R.textContent = ""; this.ba = (m === "decorar" ? ABAS : OBRA).map(a => { const b = botao("", I(a.ic) + "<span></span>", "", () => this.poeAba(a.id)); b.lastChild.textContent = a.nome; liga(b, "role", "tab"); R.append(b); return [a.id, b]; }); R.scrollLeft = 0; requestAnimationFrame(this.abas.ve); this.poeAba(this.aba[m], ja);
  }
  poeAba(id, ja){
    if (this.buscando){ this.buscando = false; this.painel.classList.remove("buscando"); this.campoB.hidden = true; liga(this.bl, "aria-pressed", false); }
    this.aba[this.modo] = id; const A = this.modo === "decorar" ? ABAS : OBRA, a = this.a = A.find(q => q.id === id); for (const [k, b] of this.ba){ liga(b, "aria-selected", k === id); if (k === id && !ja) b.scrollIntoView({ block: "nearest", inline: "nearest" }); }
    if (!ja && this.ob.on){ const f = a.usa || "mao"; if (this.ob.f.t !== f) this.ob.usa({ t: f }); else { this.ferramenta(); this.ob.dica(); } } let t; if (a.usa) t = this.tt.e; else { if (id === "enfeites" && this.nfoi !== (this.nfoi = (this.G.vida.e.foi || []).length)) this.tiras.delete(id); t = this.tiras.get(id); if (!t && this.ob.on){ t = this.faz(a); this.tiras.set(id, t); } } this.corpo.textContent = ""; if (t){ this.corpo.append(t); if (t.ve) requestAnimationFrame(t.ve); this.precos(); }
  }
  faz(a){ // monta a tira de uma aba. As fotos entram na fila e vão saindo aos poucos
    const T = tira("pecas"); if (a.f) for (const [f, nome, ic, diz] of a.f){ const b = botao("peca ferra", I(ic) + "<span></span><small></small>", "", () => { const o = this.ob; o.usa({ t: o.f.t === f ? "mao" : f }); }); b.children[1].textContent = nome; b.lastChild.textContent = diz; b.dataset.f = f; T.r.append(b); }
    else if (a.casas) for (const c of prontas()){ const b = botao("peca pronta", "<canvas width='216' height='144'></canvas><span></span>", "", () => this.ob.trocaCasa(c.id)); b.lastChild.textContent = c.nome; T.r.append(b); b.txt = plantinha(b.firstChild, c); b.append(novo("b", "preco")); }
    else for (const it of a.p) if (!this.trancada(it)) T.r.append(this.carta(it, T)); return T;
  }
  // lembrança de viagem só aparece pra quem já foi lá
  trancada(it){ return it.t === "lembranca" && !(this.G.vida.e.foi || []).includes(it.o.v); }
  carta(it, T){ const b = botao("peca", "<canvas width='176' height='132'></canvas><span></span>"); b.lastChild.textContent = it.nome; b.dataset.preco = precoItem(it); b.append(novo("b", "preco", reais(precoItem(it)))); this.arrasta(b, it); this.fila.push({ cv: b.firstChild, it, dono: T }); return b; }
  // clicar põe na mão; puxar pra cima leva direto pra casa. Pro lado, a tira rola
  arrasta(b, it){
    let d = null; b.addEventListener("pointerdown", e => { if (e.button) return; d = { id: e.pointerId, x: e.clientX, y: e.clientY, vai: false }; }); b.addEventListener("pointermove", e => { if (!d || e.pointerId !== d.id) return; if (!d.vai){ const dx = Math.abs(e.clientX - d.x), dy = d.y - e.clientY; if (dy < 14 || dy < dx * .8) return; d.vai = true; try { b.setPointerCapture(e.pointerId); } catch (x){} this.ob.puxa(it, e.clientX, e.clientY, e.pointerType !== "mouse"); return; } this.ob.leva(e.clientX, e.clientY); });
    const fim = e => { if (!d || e.pointerId !== d.id) return; const v = d.vai; d = null; if (!v) return; this.puxou = performance.now(); const fora = document.elementFromPoint(e.clientX, e.clientY) !== $("cena"); this.ob.solta(e.clientX, e.clientY, { cancela: e.type !== "pointerup" || fora }); }; b.addEventListener("pointerup", fim); b.addEventListener("pointercancel", fim);
    b.addEventListener("click", e => { if (performance.now() - (this.puxou || -1e9) < 350) return; this.ob.dedo = this.tipo !== "mouse"; this.ob.por(it, e.detail === 0 || this.tipo !== "mouse"); });
  }

  // ---- a ferramenta mudou, ou o conta-gotas trouxe uma tinta
  ferramenta(){
    const o = this.ob, f = o.f.t; if (!this.ba) return; for (const b of this.painel.querySelectorAll("[data-f]")) liga(b, "aria-pressed", b.dataset.f === f); if (f === "mao" && this.a && this.a.usa) return this.poeAba("paredes"); if (f === "piso") this.pisos(); else if (f === "tinta") this.pintura();
  }
  segmento(rot, itens, atual, fn){ const g = novo("div", "segmento"); liga(g, "role", "group"); liga(g, "aria-label", rot); for (const [id, n] of itens){ const b = botao("", "", "", () => fn(id)); b.textContent = n; liga(b, "aria-pressed", id === atual); g.append(b); } return g; }
  gotas(){ const o = this.ob, b = botao("fichinha ic", I("contagotas") + "<span>Copiar</span>", "Copiar uma que já está na casa", () => { o.tiraPrevia(); o.copiar = !o.copiar; liga(b, "aria-pressed", o.copiar); o.dica(); }); liga(b, "aria-pressed", !!o.copiar); return b; }
  pisos(){
    const o = this.ob, T = o.piso, gr = T.p === "grama", b = botao("fichinha", "", "", () => { T.p = "grama"; T.onde = "area"; o.usa({ t: "piso" }); }); b.textContent = "Voltar a ser grama"; liga(b, "aria-pressed", gr);
    this.tt.mostra({ id: "piso", ve: "pads", como: [this.segmento("Onde", [["comodo", "Cômodo inteiro"], ["area", "Por área"]], T.onde, id => { T.onde = id; if (id === "comodo" && T.p === "grama") T.p = "tabua"; o.usa({ t: "piso" }); }), this.gotas(), b], padroes: E_PISO, cores: PISOS, p: gr ? "" : T.p, c: T.c, fn: (p, c) => { T.p = p || "tabua"; T.c = c; if (gr) this.pisos(); } });
  }
  pintura(){
    const o = this.ob, T = o.tinta, q = T.parte === "b" && T.b ? T.b : T.a, H = [["", "Sem barra"], [".3", "Rodapé"], ["1", "Meia parede"], ["1.4", "Alta"]], barra = novo("div", "segmento"); T.parte = q === T.b ? "b" : "a";
    const como = [this.segmento("Onde", [["comodo", "Cômodo inteiro"], ["parede", "Só uma parede"], ["fora", "Por fora"]], T.onde, id => { T.onde = id; o.usa({ t: "tinta" }); }), this.gotas(), this.segmento("Barra embaixo", H, T.b ? String(T.b.h) : "", h => { if (!h){ T.b = null; T.parte = "a"; } else { T.b = Object.assign({ p: "pastilha", c: "#7ccac6" }, T.b, { h: +h }); T.parte = "b"; } o.tiraPrevia(); this.pintura(); })]; if (T.b) como.push(this.segmento("Parte", [["a", "Cor de cima"], ["b", "Cor da barra"]], T.parte, id => { T.parte = id; this.pintura(); }));
    this.tt.mostra({ id: "tinta", como, padroes: E_PAREDE, cores: PAREDES, p: q.p, c: q.c, fn: (p, c) => { q.p = p; q.c = c; o.tiraPrevia(); } });
  }

  // ---- a peça escolhida: girar, duplicar, guardar e as cores dela
  ficha(s){
    const on = !!s, o = this.ob; if (!on){ if (this.cab.hidden) return; this.cab.hidden = this.fichaE.hidden = true; this.corpo.hidden = false; this.painel.classList.remove("escolhida"); this.fs = null; return; }
    const mv = s.movel ? o.movel(s.movel) : null, X = s.vao, chave = s.movel || X; if (this.fs !== chave){ this.fs = chave; this.fp = null; } const C = this.cab; C.textContent = ""; const T = X ? VAOS[X.t] : CAT[mv.t], h = novo("div", "nome"), a = novo("h2"), b = novo("p"); a.textContent = X ? T.nome : nomeDe(mv); b.textContent = X ? (T.porta ? "Liga um lado ao outro" : "Deixa a casa clara") : (o.din && porqueBoa(mv) ? porqueBoa(mv) + ". " : "") + serve(mv); h.append(a); if (b.textContent) h.append(b);
    const B = novo("div", "acoes"), bt = (ic, n, fn) => B.append(botao("fichinha ic", I(ic) + "<span>" + n + "</span>", "", fn)); if (X ? T.folha : !T.parede) X ? bt("inverter", "Inverter", () => o.gira()) : bt("giraD", "Girar", () => o.gira()); bt("copiar", "Duplicar", () => o.duplica()); bt(o.din ? "moeda" : "guardar", o.din ? "Vender " + reais(o.volta(s)) : X ? "Tirar" : "Guardar", () => o.guarda()); const ti = novo("div", "titulo"); ti.append(botao("volta", I("volta") + I(this.buscando ? "lupa" : this.a.ic), this.buscando ? "Voltar pra busca" : "Voltar pra " + this.a.nome, () => o.escolhe(null)), h); C.append(ti, B); C.hidden = this.fichaE.hidden = false; this.corpo.hidden = true; this.painel.classList.add("escolhida"); this.partes(s, mv);
  }
  partes(s, mv){
    const o = this.ob, X = s.vao, T = X ? VAOS[X.t] : CAT[mv.t], cs = X ? T.cores || [] : coresDe(mv), ops = (T.ops || []).filter(q => q[2]), todas = [...cs.map(c => ({ n: c[0], k: c[1], pad: c[2] })), ...ops.map(q => ({ n: q[0], op: q[1], v: q[2] }))]; let at = todas.find(q => q.n === this.fp) || todas[0]; if (!at){ this.tf.mostra({ id: "nada", como: [], valores: [] }); return; } this.fp = at.n;
    const como = todas.map(q => { const b = botao("fichinha" + (q.op ? " op" : ""), "", "", () => { this.fp = q.n; this.partes(s, mv); }); if (!q.op){ const i = novo("i"), c = X ? X[q.k] || q.pad : corDe(mv, q.k); i.style.setProperty("--c", c ? parte(c)[1] : "transparent"); b.append(i); q.i = i; } b.append(q.n); liga(b, "aria-pressed", q === at); return b; }); if (todas.length < 2 && !at.op) como.length = 0;
    if (at.op){ const at0 = X ? X[at.op] : lerOp(mv, at.op), perto = typeof at0 === "number" ? at.v.reduce((a, b) => Math.abs(b[1] - at0) < Math.abs(a[1] - at0) ? b : a)[1] : at0; this.tf.mostra({ id: "op" + at.op, como, valores: at.v.map(([n, val]) => [n, val, val === perto, () => o.opcao(at.op, val)]) }); return; }
    const cru = X ? X[at.k] || at.pad : corDe(mv, at.k), [p, c] = parte(cru || "#ef7f6d"), trocou = X ? !!X[at.k] : !!(mv.o && mv.o.k && mv.o.k[at.k]);
    const some = () => { o.cor(at.k, null); this.partes(s, mv); }; this.tf.mostra({ id: "cor" + at.k, dono: s.movel || X, como, padroes: E_MOVEL, cores: CORES, p, c, sem: X && at.pad === "" ? ["Sem cortina", some, !cru] : ["Original", some, !trocou], fn: (p, c, ja) => { if (at.i) at.i.style.setProperty("--c", c); o.cor(at.k, p === "liso" ? c : p + c, ja); } });
  }

  // ---- as fotos. Umas poucas por quadro, pra não engasgar: a da aba aberta primeiro
  fotos(){
    if (!this.fila.length) return; const { G } = this, r = G.r, cena = G.cena, px = r.getPixelRatio(), W = 176, H = 132; if (G.w * px < W || G.h * px < H) return; const cam = this.cam || (this.cam = new PerspectiveCamera(16, W / H, .3, 80)), vis = cena.children.map(c => c.visible), bg = cena.background, au = r.shadowMap.autoUpdate, need = r.shadowMap.needsUpdate, sel = U.uSelF.value, lamp = U.uLamp.value, t0 = performance.now();
    G.luz.atualiza(10.5 * 60, 0, 1); U.uLamp.value = U.uSelF.value = 0; r.shadowMap.autoUpdate = false; r.shadowMap.needsUpdate = false; cena.background = null; r.setClearColor(0, 0); const g = new Group(); cena.children.forEach(c => { c.visible = !!c.isLight; }); cena.add(g); r.setViewport(0, 0, W / px, H / px); r.setScissor(0, 0, W / px, H / px); r.setScissorTest(true); const ab = this.corpo.firstChild;
    do { let k = this.fila.findIndex(f => f.dono === ab); if (k < 0) k = 0; const f = this.fila.splice(k, 1)[0]; try { this.foto(f, g, cam, W, H); } catch (e){ console.warn("foto", f.it, e); } } while (this.fila.length && performance.now() - t0 < 7);
    g.removeFromParent(); cena.children.forEach((c, i) => { c.visible = vis[i]; }); cena.background = bg; U.uLamp.value = lamp; U.uSelF.value = sel; r.setScissorTest(false); r.setViewport(0, 0, G.w, G.h); r.shadowMap.autoUpdate = au; r.shadowMap.needsUpdate = need; if (G.min != null) G.luz.atualiza(G.min, 0); G.suja = Math.max(G.suja, 2);
  }
  foto({ cv, it }, g, cam, W, H){
    const { G } = this, r = G.r, some = []; let cx, az = .62, el = .5, Y = 5; if (it.v){ const a = G.casa.avulso(Object.assign({ t: it.v, l: VAOS[it.v].l, d: 1 }, it.o), MAO, 1), A = VAOS[it.v]; g.add(a); a.position.set(6, Y, 6); const l = (it.o && it.o.l || A.l) / 2 + .1, y0 = A.porta ? 0 : A.y0 - .06, y1 = A.porta ? 2.12 : A.y1 + .1; cx = [-l, y0, -.1, l, y1, .1]; az = .42; el = .16; some.push(...a.children.map(c => c.geometry)); }
    else { const mv = { id: "foto", t: it.t, o: it.o || undefined, x: 0, z: 0, ry: 0, y: 0, n: 1 }, c = CAT[it.t], f = forma(mv); [mv.w, mv.d, mv.h] = medida(mv); const me = new Mesh(junta([[mv, f, 1]]), G.moveis.mat); me.frustumCulled = false; me.position.set(6, Y, 6); g.add(me); some.push(me.geometry); const s = G.moveis.solta(mv, 1); if (s){ s.obj.position.set(6, Y, 6); g.add(s.obj); some.push(...s.geos); G.moveis.guarda.delete("foto"); } cx = f.cx || (f.cx = caixaDe(f.p)); if (c.parede){ az = .5; el = .22; } else if (c.chao) el = .95; else if (cx[4] - cx[1] > 1.5) el = .34; }
    const m = [(cx[0] + cx[3]) / 2, (cx[1] + cx[4]) / 2, (cx[2] + cx[5]) / 2], ca = Math.cos(az), sa = Math.sin(az), ce = Math.cos(el), se = Math.sin(el), t = Math.tan(cam.fov * Math.PI / 360); let hw = 0, hh = 0, hd = 0; for (const x of [cx[0], cx[3]]) for (const y of [cx[1], cx[4]]) for (const z of [cx[2], cx[5]]){ const a = x - m[0], b = y - m[1], c = z - m[2], u = a * sa + c * ca; hw = Math.max(hw, Math.abs(a * ca - c * sa)); hh = Math.max(hh, Math.abs(b * ce - u * se)); hd = Math.max(hd, b * se + u * ce); }
    const d = Math.max(hh / t, hw / (t * W / H)) * 1.07 + hd; cam.near = Math.max(.05, d - hd * 2.5 - 1); cam.far = d + hd * 4 + 4; cam.updateProjectionMatrix(); cam.position.set(6 + m[0] + sa * ce * d, Y + m[1] + se * d, 6 + m[2] + ca * ce * d); cam.lookAt(6 + m[0], Y + m[1], 6 + m[2]); cam.updateMatrixWorld(); r.setClearAlpha(0); r.clear(); r.info.render.frame++; r.render(G.cena, cam);
    const k = cv.getContext("2d"); k.clearRect(0, 0, W, H); k.drawImage(r.domElement, 0, r.domElement.height - H, W, H, 0, 0, W, H); g.clear(); for (const q of some) if (q) q.dispose();
  }
}
const caixaDe = p => { const r = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; for (let i = 0; i < p.length; i += 3) for (let k = 0; k < 3; k++){ r[k] = Math.min(r[k], p[i + k]); r[k + 3] = Math.max(r[k + 3], p[i + k]); } return r; };

// a casa vista de cima, desenhada em papel
export function plantinha(cv, casa){ // devolve o texto dela, pra fazer a conta do preço
  const g = cv.getContext("2d"), W = cv.width, H = cv.height, antes = { h: P.h, v: P.v, piso: P.piso, vaos: P.vaos, moveis: P.moveis, n: P.n, gasto: P.gasto }, k = Math.min(W / (NI * Q), H / (NJ1 * Q)) * .98, X = x => (x - OX - NI * Q / 2) * k + W / 2, A = casa.andar || 0, Z = z => (z - (A ? UP : 0) - OZ - NJ1 * Q / 2) * k + H / 2;
  try { casa.faz(); g.fillStyle = "#a9d48c"; g.beginPath(); g.roundRect ? g.roundRect(X(OX), Z(OZ + A * UP), NI * Q * k, NJ1 * Q * k, 10) : g.rect(X(OX), Z(OZ + A * UP), NI * Q * k, NJ1 * Q * k); g.fill(); for (let j = A * J2; j < NJ1 + A * J2; j++) for (let i = 0; i < NI; i++){ const s = P.piso[j * NI + i]; if (s){ g.fillStyle = estilo(s).c; g.fillRect(X(OX + i * Q), Z(OZ + j * Q), Q * k + .7, Q * k + .7); } }
    for (const m of [...P.moveis].sort((a, b) => (CAT[b.t].chao || 0) - (CAT[a.t].chao || 0))){ if (CAT[m.t].parede || m.sobre || andarDe(m.z) !== A) continue; const [w, d] = medida(m), c = coresDe(m)[0], q = m.t === "arvore" ? "#5d9a4e" : c ? parte(corDe(m, c[1]))[1] : "#c98f5c", R = m.t === "arvore" ? 1 : CAT[m.t].redonda || (m.o && m.o.redondo) ? w / 2 : 0; g.save(); g.translate(X(m.x), Z(m.z)); g.rotate(-m.ry); g.fillStyle = q; g.beginPath(); R ? g.arc(0, 0, R * k, 0, 7) : g.rect(-w / 2 * k, -d / 2 * k, w * k, d * k); g.fill(); if (!CAT[m.t].chao){ g.lineWidth = 1; g.strokeStyle = "rgba(51,34,77,.45)"; g.stroke(); } g.restore(); }
    g.strokeStyle = "#33224d"; g.lineWidth = 3.4; g.lineCap = "round"; for (const t of P.trechos){ if (andarDe(t.deitada ? t.fixo : t.a) !== A) continue; g.beginPath(); g.moveTo(X(t.deitada ? t.s0 : t.fixo), Z(t.deitada ? t.fixo : t.s0)); g.lineTo(X(t.deitada ? t.s1 : t.fixo), Z(t.deitada ? t.fixo : t.s1)); g.stroke(); } g.lineCap = "butt"; for (const q of P.vaos){ if (andarDe(q.d ? q.f : q.em) !== A) continue; g.strokeStyle = VAOS[q.t].porta ? "#fbf7ff" : "#9adcf0"; g.lineWidth = VAOS[q.t].porta ? 4.4 : 2.2; g.beginPath(); g.moveTo(X(q.d ? q.em : q.f), Z(q.d ? q.f : q.em)); g.lineTo(X(q.d ? q.em + q.l : q.f), Z(q.d ? q.f : q.em + q.l)); g.stroke(); }
    return serializa();
  } finally { Object.assign(P, antes); deduz(); }
}
// a borda do painel é uma trena esticada, com os risquinhos e os números
function trena(){ const N = 26; let s = ""; for (let i = 1; i <= N; i++) s += `<text x="${i * 80 - 5}" y="10.500">${i}</text>`; return `<svg width="${N * 80}" height="14" viewBox="0 0 ${N * 80} 14"><defs><pattern id="tr" width="80" height="14" patternUnits="userSpaceOnUse"><path d="M80 0V14M8 0v3.500M16 0v3.500M24 0v3.500M32 0v3.500M40 0v7M48 0v3.500M56 0v3.500M64 0v3.500M72 0v3.500" stroke="#33224d" stroke-width="1.200" opacity=".72"/></pattern></defs><rect width="${N * 80}" height="14" fill="url(#tr)"/>${s}</svg>`; }
