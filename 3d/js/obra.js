// Casinha 3D · o modo Construir: o gesto (dedo ou mouse), o que está na mão, as ferramentas de obra e o desfazer.
// As regras do que cabe onde estão no projeto.js, a tela na vitrine.js e as linhas-guia no guias.js. Enquanto isso o tempo da família fica parado.
import { som } from "./som.js?v=24";
import { P, Q, OX, OZ, NI, NJ, NJ1, J2, VISTA, PORAO, lote, naVista, trechoNaVista, fechados, PE_DIREITO, deduz, serializa, carrega, idNovo, nivel, paredeDe, comodoDe, comodoEm, pisoDe, faceDe, estilo } from "./planta.js?v=24";
import { prontas } from "./casas.js?v=24";
import { CAT, VAOS, medida, comOp } from "./catalogo.js?v=24";
import * as R from "./projeto.js?v=24";
import { situa, MAO } from "./moveis.js?v=24";
import { U } from "./materiais.js?v=24";
import { ladoDe } from "./casa.js?v=24";
import { caixa, noChao, naAltura, naParede } from "./mira.js?v=24";
import { Guias, BOM, RUIM, OBRA } from "./guias.js?v=24";
import { Vitrine } from "./vitrine.js?v=24";
import { custo, lista, reais, revenda, precoItem, precoMuro, precoChao, precoDe, precoVao, precoTinta } from "./precos.js?v=24";
import { conselhos } from "./conselhos.js?v=24";
import { clamp, difAng, paraLocal, paraMundo, perseguir, girarPara, guardado } from "./base.js?v=24";

const L = Math.PI / 2, LONGE = 1e8, copia = o => o ? JSON.parse(JSON.stringify(o)) : undefined, metros = n => String(n * Q).replace(".", ","), junto = l => l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " e " + l[l.length - 1];
const altura = mv => { const b = mv.sobre && P.moveis.find(m => m.id === mv.sobre); return CAT[mv.t].parede ? mv.alt || 0 : b ? nivel(b.x, b.z) + (mv.alt || 0) : nivel(mv.x, mv.z); };
const semPorta = () => fechados().length;

export class Obra {
  constructor(G, o){
    this.G = G; this.o = o; this.on = false; this.dedo = matchMedia("(pointer: coarse)").matches; this.f = { t: "mao" }; this.sel = this.mao = this.ges = this.risco = this.prev = this.segura = this.px = this.pairou = null; this.desf = []; this.refs = []; this.noite = false; this.sujo = 0; this.sobre = null;
    this.tinta = { a: { p: "liso", c: "#ffe9c9" }, b: null, onde: "comodo", parte: "a" }; this.piso = { p: "tabua", c: "#d59a62", onde: "comodo" }; this.g = new Guias(G.cena); this.ve = (t, lado) => this.cortes[t.g] > 1.6 && this.olha(t, lado); this.vt = new Vitrine(this);
  }
  get cortes(){ return this.G.casa.cortes; }
  olha(t, lado){ const c = this.G.cam.cam.position, d = (t.deitada ? c.z : c.x) - t.fixo; return lado ? d > 0 : d < 0; }
  raio(x, y){ return this.G.cam.raio(x, y); }
  movel(id){ return P.moveis.find(m => m.id === id); }
  get escolhido(){ return this.sel && this.sel.movel ? this.movel(this.sel.movel) : null; }

  // ---- entrar e sair
  entra(){
    const { G } = this; if (this.on || G.teste || G.morto) return; this.on = true; this.vel = G.vida.e.vel; G.vida.e.vel = 0; G.preso = G.sobre = G.mouse = null; G.cam.seguir = null; G.cam.passeio = true; G.tela.fechaMenu(); G.tela.etiqueta(null); G.efeitos.grupo.visible = false; for (const b of G.bonecos.values()) b.grupo.visible = false;
    this.agora = this.base = serializa(); this.baseG = P.gasto || 0; document.body.classList.toggle("comdin", !!this.din); this.g.grupo.visible = true; document.body.classList.add("obra"); this.usa({ t: "mao" }); this.vt.abre(); this.o.tamanho(); G.suja = 30;
  }
  sai(){
    if (!this.on) return; const { G } = this; this.usa({ t: "mao" }); this.escolhe(null); this.resto(); this.on = false; this.noite = false; this.g.grupo.visible = false; document.body.classList.remove("obra"); G.casa.modo = G.modoParede; G.cam.passeio = false; if (this.deCima) this.cima(); G.tela.etiqueta(null); U.uSel.value = -1; U.uSelF.value = 0; U.uCorSel.value.set("#fff4d6"); G.efeitos.grupo.visible = true; for (const b of G.bonecos.values()) b.grupo.visible = true;
    G.vida.e.vel = this.vel; this.o.monta(); this.grava(); this.o.tamanho(); G.pintar = 1; G.suja = 30; conselhos(G.vida).slice(0, 3).forEach(([ic, t]) => G.tela.aviso(ic, t)); if (this.o.saiu) this.o.saiu();
  }
  usa(f){ // troca de ferramenta: larga o que tiver na mão e limpa o que estava aceso
    this.firma(); this.cancela(); this.tiraPrevia(); this.risco = this.ges = this.segura = null; this.f = f; if (f.t !== "mao") this.escolhe(null); this.g.some(); this.copiar = false; const G = this.G; G.tela.etiqueta(null); this.g.grade.visible = f.t === "comodo" || f.t === "parede" || (f.t === "piso" && this.piso.onde === "area"); G.casa.modo = f.t === "comodo" || f.t === "parede" ? "baixas" : f.t === "tinta" && this.tinta.onde === "fora" ? "inteiras" : G.modoParede; this.moldura(); this.dica(); this.vt.ferramenta(); G.suja = 60;
  }
  // trocou de andar: o que estava na mão volta pro lugar
  andar(a){ this.g.vista(a); if (!P.tem[a]) this.avisa("duvida", !P.comodos.length ? "Primeiro faça a casa no térreo" : a === PORAO ? "Aqui embaixo ainda é só terra. Comece por um cômodo, que precisa ficar embaixo da casa, e ponha nele a escada" : "Aqui em cima ainda não tem nada. Comece por um cômodo e traga a escada"); }
  cima(){ const c = this.G.cam; if (this.deCima){ c.gel = this.deCima; this.deCima = 0; } else { this.deCima = c.gel; c.gel = 1.38; } this.G.suja = 10; return !!this.deCima; }

  // ---- remontar a casa, guardar e desfazer
  refaz(soMoveis){ this.o.monta(this.mao && this.mao.ids, true, soMoveis); this.restoT = .3; this.sujo = 0; this.moldura(); }
  resto(){ if (this.restoT == null) return; this.restoT = null; this.o.resto(); }
  marca(){ // guarda este ponto pra poder voltar
    let t = serializa(); if (t === this.agora) return false; const ar = R.noAr(); if (ar){ carrega(this.agora); this.sel = null; this.refaz(); this.escolhe(null); this.avisa("duvida", ar); return false; } if (this.din){ const antes = P.gasto || 0; P.gasto = this.baseG + custo(this.base, t); if (P.gasto > antes && this.saldo < 0) return this.semDinheiro(); t = serializa(); } this.desf.push(this.agora); if (this.desf.length > 80) this.desf.shift(); this.refs.length = 0; this.agora = t; this.gravaT = .5; this.vt.volta(); const f = this.f && this.f.t; som.toque(f === "derruba" ? "derruba" : f === "tinta" || f === "piso" ? "pinta" : "poe"); return true;
  }
  // ---- o dinheiro da obra: a conta é sempre entre a casa de quando ela começou e a de agora
  get din(){ return this.G.vida.e.din; }
  get saldo(){ return this.din ? this.din.g - (P.gasto || 0) : Infinity; }
  semDinheiro(){ const f = -this.saldo; carrega(this.agora); this.sel = null; this.refaz(); this.escolhe(null); this.avisa("moeda", "Falta " + reais(f) + " pra isso"); return false; }
  podePagar(p){ if (!this.din || p <= this.saldo) return true; this.avisa("moeda", "Custa " + reais(p) + ", e vocês têm " + reais(this.saldo)); return false; }
  // quanto volta por esta peça: o que foi posto agora devolve tudo, o que já era da casa devolve uma parte
  volta(s){ if (!this.din || !s) return 0; if (s.vao){ const n = P.vaos.filter(v => v.t === s.vao.t).length, p = precoVao(s.vao.t); return n > (lista(this.base).vaos[s.vao.t] || 0) ? p : revenda(p); } return [s.movel, ...R.filhosDe(s.movel).map(m => m.id)].reduce((t, id) => { const m = this.movel(id), a = lista(this.base).moveis.get(id), p = precoDe(m); return t + (a && a[0] === m.t ? revenda(Math.min(p, a[1])) + Math.max(0, p - a[1]) : p); }, 0); }
  grava(){ if (this.gravaT == null) return; this.gravaT = null; guardado.grava("casa", this.agora); if (this.o.gravou) this.o.gravou(this.agora); }
  firma(){ if (this.marcaT != null){ this.marcaT = null; this.marca(); } } // a cor que ainda estava sendo escolhida já conta
  voltaPra(de, para){ this.firma(); this.cancela(); this.tiraPrevia(); if (!de.length) return; som.toque("desfaz"); para.push(this.agora); this.agora = de.pop(); carrega(this.agora); this.gravaT = .5; if (this.sel && (this.sel.vao || !this.movel(this.sel.movel))) this.escolhe(null); else if (this.sel) this.vt.ficha(this.sel); this.refaz(); this.vt.volta(); }
  desfaz(){ if (this.mao) return this.cancela(); this.voltaPra(this.desf, this.refs); }
  refazer(){ this.voltaPra(this.refs, this.desf); }
  avisa(ic, t){ this.G.tela.aviso(ic, t); }
  // o que a obra tirou do lugar, em uma frase
  conta(r, porta){
    if (!r) return; const nome = l => l.length > 3 ? l.length + " coisas" : junto(l.map(m => R.oa(R.nomeDe(m)))), g = r.guardou.filter(m => !m.sobre), t = []; if (r.empurrou.length) t.push("empurrei " + nome(r.empurrou)); if (g.length) t.push("guardei " + nome(g)); if (t.length){ const f = t.join(" e "); this.avisa(g.length ? "guardar" : "mao", f[0].toUpperCase() + f.slice(1) + " pra caber"); } if (porta) this.avisa("porta", VISTA.a === PORAO && !P.escadas.some(e => e.a === PORAO) ? "Falta a escada, que vai aqui mesmo, no porão" : VISTA.a && VISTA.a !== PORAO && !P.escadas.some(e => e.b === VISTA.a) ? "Falta a escada, que vai no andar de baixo" : porta > 1 ? "Tem " + porta + " cômodos sem porta" : "Falta uma porta pra entrar nesse cômodo");
  }

  // ---- o que está embaixo do dedo
  mira(x, y, so){
    const r = this.raio(x, y), fo = this.dedo ? .08 : .015, C = this.cortes, par = naParede(r, C); let k0 = 1e9, a = null, dono = null;
    for (const m of P.moveis){
      const c = CAT[m.t]; if (c.chao || (so && m.id !== so) || !naVista(m.z)) continue; let k; if (c.parede){ const q = paredeDe(m.x, m.z, m.ry); if (!q || C[q.t.g] < (m.alt || 0) + .15) continue; const [px, pz] = paraMundo(m, 0, m.d / 2); k = caixa(r, { x: px, z: pz, ry: m.ry }, m.w + fo, m.h + fo, m.d + .02, (m.alt || 0) - fo / 2); }
      else k = m.t === "arvore" || m.t === "pinheiro" ? caixa(r, m, 1.5, 2.6, 1.5, m.y + .7) ?? caixa(r, m, .5, 1, .5, m.y) : caixa(r, m, m.w + fo, m.h, m.d + fo, m.y); if (k != null && k < k0){ k0 = k; a = { movel: m.id }; dono = m; }
    }
    const fan = !so && this.noFantasma(r); if (fan && fan.k < k0 && !(par && par.vao === fan.v)) return { vao: fan.v };
    if (par && par.k < k0 - (dono && CAT[dono.t].parede ? .02 : .06)) return par.vao && !so ? { vao: par.vao } : null; if (a) return a;
    const [k, wx, wz] = noChao(r); if (k > LONGE || (par && par.k < k)) return null; let mt = 1e9; for (const m of P.moveis){ if (!CAT[m.t].chao || (so && m.id !== so)) continue; const [u, v] = paraLocal(m, wx, wz); if ((CAT[m.t].redonda || (m.o && m.o.redondo) ? Math.hypot(u, v) < m.w / 2 : Math.abs(u) < m.w / 2 && Math.abs(v) < m.d / 2) && m.w * m.d < mt){ mt = m.w * m.d; a = { movel: m.id }; } } return a;
  }
  // com o dedo, a peça já escolhida aceita um toque um pouco fora dela
  tocaSel(x, y){
    const s = this.sel; if (!s) return null; if (s.vao){ const r = this.raio(x, y), p = naParede(r, this.cortes); return (p && p.vao === s.vao) || this.noFantasma(r) ? s : null; } const m = this.escolhido; if (!m) return null; const a = this.mira(x, y); if (a && a.movel === m.id) return s; if (CAT[m.t].parede) return this.mira(x, y, m.id) ? s : null; if (a && a.movel && this.movel(a.movel).sobre === m.id) return null;
    return caixa(this.raio(x, y), m, Math.max(m.w, .5) + .24, Math.max(m.h, .25) + .1, Math.max(m.d, .5) + .24, m.y) != null ? s : null;
  }
  alvoParede(x, y){ const r = this.raio(x, y), p = naParede(r, this.cortes); if (p) return { w: R.pedacinhoDe(p.t, p.s), t: p.t, s: p.s, lado: p.lado, vao: p.vao }; const [k, wx, wz] = noChao(r), f = k < LONGE && R.facePerto(wx, wz, .3, { osDois: 1 }); return f ? { w: R.pedacinhoDe(f.t, f.s), t: f.t, s: f.s, lado: f.lado, vao: null } : null; }

  // ---- escolher uma peça
  escolhe(a){ if (a && a.movel && !this.movel(a.movel)) a = null; const igual = a && this.sel && a.movel === this.sel.movel && a.vao === this.sel.vao; this.sel = a; this.sobre = null; if (!igual || !a) this.vt.ficha(a); this.moldura(); this.dica(); this.G.suja = Math.max(this.G.suja, 12); }
  moldura(){ // a moldura rosa em volta do que está escolhido ou na mão
    const g = this.g, M = this.mao, v = M ? M.vao : this.sel && this.sel.vao, mv = M ? M.mv : this.escolhido, cor = M && M.motivo ? RUIM : BOM; if (!v && !mv){ g.anel.visible = false; return; } const k = g.anel; k.material.color.set(cor); k.rotation.set(0, 0, 0);
    if (v){ if (M && !M.preso){ k.visible = false; return; } const [y0, y1] = R.alturasDoVao(v), m = v.em + v.l / 2, c = this.G.cam.cam.position, n = ((v.d ? c.z : c.x) > v.f ? 1 : -1) * .125; g.moldura(v.l + .1, y1 - y0 + .06, false, true); k.position.set(v.d ? m : v.f + n, (y0 + y1) / 2 + .03, v.d ? v.f + n : m); k.rotation.y = v.d ? 0 : L; return; }
    const [w, d, h] = medida(mv), c = CAT[mv.t]; if (c.parede){ const p = paredeDe(mv.x, mv.z, mv.ry); g.moldura(w, h, false, true); const [x, z] = paraMundo(mv, 0, .02); k.position.set(x, (mv.alt || 0) + h / 2, z); k.rotation.y = mv.ry; k.visible = !!p && this.cortes[p.t.g] > (mv.alt || 0); }
    else { g.moldura(w, d, c.redonda || (mv.o && mv.o.redondo), false); k.position.set(mv.x, altura(mv) + (mv.sobre ? .012 : .024), mv.z); k.rotation.y = mv.ry; }
  }

  // porta ou janela escolhida numa parede rebaixada aparece inteira, senão não dá pra ver o que está sendo pintado
  fantasma(){
    const v = !this.mao && this.sel && this.sel.vao, t = v && P.trechos.find(t => t.vaos.includes(v)), q = t && this.cortes[t.g] < PE_DIREITO - .1, l = q ? (l => v.d ? l : -l)(ladoDe(t, v)) : 0, chave = q ? JSON.stringify(v) + l : null; if (chave === (this.fant ? this.fant.chave : null)) return;
    if (this.fant){ this.fant.g.removeFromParent(); this.fant.g.children.forEach(c => c.geometry.dispose()); this.fant = null; } if (chave){ const g = this.G.casa.avulso(v, MAO, l), m = v.em + v.l / 2; g.position.set(v.d ? m : v.f, 0, v.d ? v.f : m); g.rotation.y = v.d ? 0 : -L; this.g.grupo.add(g); this.fant = { g, chave }; } this.G.suja = Math.max(this.G.suja, 8);
  }

  noFantasma(r){ const f = this.fant, v = f && this.sel && this.sel.vao; if (!v) return null; const [y0, y1] = R.alturasDoVao(v), m = v.em + v.l / 2, k = caixa(r, { x: v.d ? m : v.f, z: v.d ? v.f : m, ry: v.d ? 0 : L }, v.l + .1, y1 - y0, .2, y0); return k == null ? null : { k, v }; }

  // ---- pegar, levar e soltar
  novo(item){ const c = CAT[item.t], mv = { id: idNovo(), t: item.t, x: 0, z: 0, ry: difAng(0, Math.round(this.G.cam.az / L) * L) }; if (item.o) mv.o = copia(item.o); if (c.parede) mv.alt = c.alt; return mv; }
  meio(){ const m = this.G.cam.margem, G = this.G, [k, x, z] = noChao(this.raio((m.l + G.w - m.r) / 2, (m.t + G.h - m.b) / 2)); return k > LONGE ? [G.cam.x, G.cam.z] : [clamp(x, lote().x0 + 1, lote().x1 - 1), clamp(z, lote().z0 + 1, lote().z1 - 2)]; }
  // clicou na vitrine. Com mouse, a peça fica presa nele; com o dedo (ou teclado), ela já aparece num lugar livre no meio da tela
  por(item, solto = this.dedo, base){
    if (!this.podePagar(base && base.o ? precoItem(Object.assign({}, item, { o: base.o })) : precoItem(item))) return this.cancela(); if (this.f.t !== "mao") this.usa({ t: "mao" }); this.cancela(); this.escolhe(null); if (item.v) return this.porVao(item, solto, base); const mv = this.novo(item); if (base){ mv.ry = base.ry; if (base.o) mv.o = copia(base.o); } const [x, z] = base && base.perto || this.meio();
    if (!solto){ mv.x = x; mv.z = z; this.carrega(mv, { novo: item, livre: !!(base && base.livre), semi: 0 }); this.mao.fora = !base; this.dica(); if (base && this.px) this.mexeMao(...this.px); return; }
    P.moveis.push(mv); if (!this.acha(mv, x, z)){ P.moveis.pop(); P.n--; return this.avisa("duvida", CAT[mv.t].parede ? "Não achei parede livre por aqui. Gire a casa e tente de novo" : "Não achei lugar livre por aqui"); } deduz(); this.refaz(); this.marca(); this.escolhe({ movel: mv.id }); this.vibra();
  }
  // puxou da vitrine pra dentro da casa
  puxa(item, x, y, dedo){ this.dedo = dedo; if (!this.podePagar(precoItem(item))) return this.cancela(); if (this.f.t !== "mao") this.usa({ t: "mao" }); this.cancela(); this.escolhe(null); const [a, b] = this.meio(); if (item.v) this.carregaVao(this.vaoNovo(item), { novo: item, arrasto: 1, puxado: 1 }); else { const mv = this.novo(item); mv.x = a; mv.z = b; this.carrega(mv, { novo: item, arrasto: 1, puxado: 1 }); } this.ges = { t: "arrasta", x, y }; this.leva(x, y); }
  carrega(mv, q){
    const { G } = this; if (q.novo) P.moveis.push(mv); situa(P.moveis); const ms = [mv, ...R.filhosDe(mv.id)]; this.mao = Object.assign({ mv, ms, ids: new Set(ms.map(m => m.id)), de: ms.map(m => ({ x: m.x, z: m.z, ry: m.ry, alt: m.alt, sobre: m.sobre })), motivo: null, dx: 0, dz: 0, ds: 0 }, q); this.sobre = null; G.moveis.poeNaMao(ms); this.refaz(!ms.some(m => CAT[m.t].parede)); this.restoT = q.novo ? null : .05; this.vis = { x: mv.x, y: mv.y, z: mv.z, ry: mv.ry }; this.moldura(); G.suja = 12;
  }
  pega(a, x, y){ // tira do lugar uma peça que já está na casa, lembrando por onde o dedo segurou
    this.sel = a; if (a.vao){
      const v = a.vao, m = v.em + v.l / 2, t = P.trechos.find(t => t.vaos.includes(v)), q = { arrasto: 1, ds: 0 }; // na parede rebaixada quem manda é o pé da porta, mesmo que o dedo esteja lá em cima
      if (t && this.cortes[t.g] < PE_DIREITO - .1){ const b = this.G.cam.naTela(this.G.v3.set(v.d ? m : v.f, .12, v.d ? v.f : m)); q.off = [b[0] - x, b[1] - y]; } else { const p = naParede(this.raio(x, y), this.cortes); if (p && p.vao === v) q.ds = m - p.s; } this.carregaVao(v, q); return;
    }
    const mv = this.movel(a.movel), r = this.raio(x, y), q = { arrasto: 1 }, c = CAT[mv.t]; if (c.parede){ const p = paredeDe(mv.x, mv.z, mv.ry), h = naParede(r, this.cortes); if (p && h && h.t === p.t){ q.ds = p.s - h.s; q.dy = h.y - (mv.alt || 0); } } else { const [, wx, wz] = naAltura(r, mv.y); q.dx = mv.x - wx; q.dz = mv.z - wz; if (c.enc){ const f = R.facePerto(mv.x, mv.z, mv.d / 2 + .2); q.semi = !(f && Math.abs(difAng(mv.ry, R.normal(f.t, f.lado))) < .05); } } this.carrega(mv, q); this.vt.ficha(a);
  }
  // do dedo pro mundo, do jeito que o ímã entende
  onde(x, y){
    const r = this.raio(x, y), M = this.mao, mv = M.mv, c = CAT[mv.t], C = this.cortes, par = naParede(r, C); let [k, wx, wz] = noChao(r); if (k > LONGE) return null; const o = {};
    if (c.parede){ if (par && C[par.t.g] > 1.6) o.parede = { t: par.t, lado: par.lado, s: par.s + M.ds, y: par.y }; }
    else if (par && par.k < k && !M.arrasto){ const n = par.lado ? .15 : -.15; [wx, wz] = par.t.deitada ? [par.s, par.t.fixo + n] : [par.t.fixo + n, par.s]; } // atrás da parede de pé não vale: fica no pé dela
    if (c.em){ let kt = par ? par.k + .05 : 1e9; for (const m of P.moveis){ const T = CAT[m.t].topo; if (!T || M.ids.has(m.id)) continue; const q = caixa(r, m, m.w + .1, T[0] + .02, m.d + .1, m.y); if (q != null && q < kt){ kt = q; const [, a, b] = naAltura(r, m.y + T[0]); o.cima = { m, x: a, z: b }; } } }
    const B = lote(); o.x = clamp(wx + M.dx, B.x0, B.x1); o.z = clamp(wz + M.dz, B.z0, B.z1); return o;
  }
  mexeMao(x, y){
    const M = this.mao; if (!M) return; if (M.puxado) y -= this.dedo ? 58 : 0; M.fora = false; if (M.vao) return this.mexeVao(x, y); const on = this.onde(x, y); if (!on) return; const mv = M.mv; M.on = on; R.ima(mv, on, { livre: M.livre, semi: M.semi, fora: M.ids, vale: this.ve, dy: M.dy }); M.motivo = R.cabe(mv, M.ids); this.mostraMao(x, y);
  }
  mostraMao(x, y){ const M = this.mao; if (M.mv) M.mv.y = altura(M.mv); this.moldura(); this.G.tela.etiqueta(M.motivo, x, y - (this.dedo ? 26 : 0)); this.G.suja = Math.max(this.G.suja, 10); }
  juntaFilhos(){ const M = this.mao; for (let i = 1; i < M.ms.length; i++){ Object.assign(M.ms[i], M.de[i]); R.leva(M.ms[i], M.de[0], M.mv); } }
  // solta o que está na mão. true = ficou na casa
  larga(){
    const M = this.mao; if (!M) return false; if (M.vao) return this.largaVao(); const mv = M.mv; if (M.fora){ this.cancela(); return false; } this.juntaFilhos(); if (M.motivo && !CAT[mv.t].parede && !mv.sobre && R.empurra(mv, this.dedo ? .6 : .35, M.ids)) M.motivo = null;
    if (M.motivo){ if (!M.arrasto){ this.treme(); return false; } const t = M.motivo; this.cancela(); this.avisa("duvida", t); return false; }
    this.juntaFilhos(); mv.ry = difAng(0, mv.ry); this.mao = null; this.G.moveis.vazia(); this.G.tela.etiqueta(null); deduz(); this.refaz(); this.marca(); this.sel = null; this.escolhe({ movel: mv.id }); this.vibra(); return true;
  }
  // desiste: volta pra onde estava, ou some se tinha acabado de sair da vitrine
  cancela(){
    const M = this.mao; if (!M) return; this.mao = this.ges = null; this.G.tela.etiqueta(null); if (M.vao){ this.tiraSolto(M); if (!M.novo){ Object.assign(M.vao, M.de); P.vaos.push(M.vao); } } else { this.G.moveis.vazia(); if (M.novo){ R.tira([M.mv.id]); P.n--; } else M.ms.forEach((m, i) => Object.assign(m, M.de[i])); } deduz(); this.refaz(); if (M.novo) this.sel = null; this.escolhe(this.sel); this.dica();
  }
  treme(){ som.toque("nao"); this.tremeT = .3; this.G.suja = 20; }
  vibra(){ try { if (this.dedo && navigator.vibrate) navigator.vibrate(12); } catch (e){} }

  // ---- achar um lugar livre perto do meio da tela
  acha(mv, x, z){
    const c = CAT[mv.t], base = { x: mv.x, z: mv.z, ry: mv.ry }, fora = new Set([mv.id]), L2 = []; if (c.parede){
      const h = medida(mv)[2]; for (const t of P.trechos) for (const lado of [0, 1]) if (trechoNaVista(t) && this.ve(t, lado)) for (let s = t.s0 + .25; s < t.s1; s += .25) L2.push([Math.hypot((t.deitada ? s : t.fixo) - x, (t.deitada ? t.fixo : s) - z), t, lado, s]); L2.sort((a, b) => a[0] - b[0]); for (const [, t, lado, s] of L2){ R.ima(mv, { x, z, parede: { t, lado, s, y: c.alt + h / 2 } }, { fora }); if (!R.cabe(mv, fora)) return true; } return false; }
    if (c.em){ for (const m of P.moveis){ const T = CAT[m.t].topo; if (!T) continue; const a = Math.hypot(m.x - x, m.z - z); if (a < 6) for (let i = -2; i <= 2; i++) for (let j = -1; j <= 1; j++) L2.push([a + (Math.abs(i) + Math.abs(j)) * .05, m, i * T[1] / 5, j * T[2] / 4]); } L2.sort((a, b) => a[0] - b[0]); for (const [, m, i, j] of L2){ const [a, b] = paraMundo(m, i, j); R.ima(mv, { x: a, z: b, cima: { m, x: a, z: b } }, { fora }); if (!R.cabe(mv, fora)) return true; } delete mv.sobre; delete mv.alt; }
    const livre = m => { const [w, d] = medida(m), r = Math.max(w, d) / 2; return P.portas.every(p => { const u = Math.abs((m.x - p.x) * p.nz + (m.z - p.z) * p.nx), v = Math.abs((m.x - p.x) * p.nx + (m.z - p.z) * p.nz); return u > p.v.l / 2 + r || v > .75 + r; }); }; // não nasce na frente de porta
    const S = .3, B = lote(); for (let a = B.x0 + .4; a < B.x1; a += S) for (let b = B.z0 + .4; b < B.z1; b += S) L2.push([Math.hypot(a - x, b - z), a, b]); const F = L2.filter(q => q.length === 3).sort((a, b) => a[0] - b[0]); for (const [, a, b] of F){ Object.assign(mv, base); R.ima(mv, { x: a, z: b }, { fora }); if (!R.cabe(mv, fora) && (c.chao || livre(mv))) return true; } return false;
  }

  // ---- portas e janelas na mão
  vaoNovo(item){ return Object.assign({ t: item.v, l: VAOS[item.v].l, d: 1, f: 0, em: 0 }, copia(item.o)); }
  porVao(item, solto, base){
    const v = this.vaoNovo(item); if (base && base.o) Object.assign(v, copia(base.o)); if (!solto){ this.carregaVao(v, { novo: item }); this.mao.fora = true; return this.dica(); }
    const [x, z] = base && base.perto || this.meio(), so = VAOS[v.t].porta ? new Set(P.comodos.filter(c => !P.portas.some(p => p.a === c.id || p.b === c.id)).map(c => c.id)) : new Set(), L2 = []; for (const t of P.trechos) for (const lado of [0, 1]){ if (!(VAOS[v.t].porta ? this.olha(t, lado) : this.ve(t, lado))) continue; for (let s = t.s0 + .25; s < t.s1; s += .25){ const px = t.deitada ? s : t.fixo, pz = t.deitada ? t.fixo : s, precisa = so.size && [-.3, .3].some(e => { const c = comodoEm(t.deitada ? px : px + e, t.deitada ? pz + e : pz); return c && so.has(c.id); }); L2.push([Math.hypot(px - x, pz - z) - (precisa ? 50 : 0), t, lado, s]); } } L2.sort((a, b) => a[0] - b[0]);
    for (const [, t, lado, s] of L2){ R.imaVao(v, { t, lado, s }); if (!R.cabeVao(v)){ R.poeVao(v); this.refaz(); this.marca(); this.escolhe({ vao: v }); this.vibra(); return; } } this.avisa("duvida", P.trechos.length ? "Não achei parede livre por aqui. Gire a casa e tente de novo" : "Precisa de uma parede primeiro");
  }
  carregaVao(v, q){ this.mao = Object.assign({ vao: v, de: { d: v.d, f: v.f, em: v.em }, motivo: null, ds: 0, preso: !q.novo }, q); this.sobre = null; if (!q.novo) R.tiraVao(v); this.refaz(); this.restoT = q.novo ? null : .05; this.poeSolto(1); const [x, z] = this.meio(); if (q.novo) this.solto(x, z); else this.solto(); this.moldura(); this.G.suja = 12; }
  poeSolto(lado){ const M = this.mao, { d, f, em, ...r } = M.vao, k = JSON.stringify(r) + lado; if (M.chave === k) return; this.tiraSolto(M); M.chave = k; M.g = this.G.casa.avulso(M.vao, MAO, lado); this.g.grupo.add(M.g); }
  tiraSolto(M){ if (!M.g) return; M.g.removeFromParent(); M.g.children.forEach(c => c.geometry.dispose()); M.g = null; M.chave = null; }
  solto(x, z){ const M = this.mao, v = M.vao, m = v.em + v.l / 2; if (x != null){ M.g.position.set(x, nivel(x, z), z); M.g.rotation.y = Math.round(this.G.cam.az / L) * L; } else { M.g.position.set(v.d ? m : v.f, 0, v.d ? v.f : m); M.g.rotation.y = v.d ? 0 : -L; } }
  mexeVao(x, y){
    const M = this.mao, v = M.vao, f = M.off || [0, 0], r = this.raio(x + f[0], y + f[1]), porta = VAOS[v.t].porta; let p = naParede(r, this.cortes); if (p && !porta && this.cortes[p.t.g] < 1.6) p = null; const [k, wx, wz] = noChao(r); if (!p && k < LONGE) p = R.facePerto(wx, wz, M.preso ? 2.4 : 1.4, { osDois: 1, vale: porta ? null : this.ve });
    if (p){ M.preso = true; R.imaVao(v, { t: p.t, lado: p.lado, s: p.s + M.ds }); M.motivo = R.cabeVao(v); const l = ladoDe(p.t, v); this.poeSolto(v.d ? l : -l); this.solto(); } else if (k < LONGE){ M.preso = false; M.motivo = "Leve até uma parede"; this.solto(clamp(wx, lote().x0, lote().x1), clamp(wz, lote().z0, lote().z1)); } this.mostraMao(x, y);
  }
  largaVao(){
    const M = this.mao, v = M.vao; if (M.fora){ this.cancela(); return false; } if (M.motivo){ if (!M.arrasto){ this.treme(); return false; } const t = M.motivo; this.cancela(); this.avisa("duvida", t); return false; } this.tiraSolto(M); this.mao = null; this.G.tela.etiqueta(null); if (!R.poeVao(v)){ this.refaz(); this.avisa("duvida", "Não coube nessa parede"); return false; } this.refaz(); this.marca(); this.sel = null; this.escolhe({ vao: v }); this.vibra(); return true;
  }

  // ---- os botões da peça escolhida
  gira(dir = 1){
    const M = this.mao; if (M){ if (M.vao){ if (VAOS[M.vao.t].folha){ M.vao.inv = M.vao.inv ? 0 : 1; if (!M.vao.inv) delete M.vao.inv; M.chave = null; if (this.px) this.mexeVao(...this.px); } return; } const mv = M.mv; if (CAT[mv.t].parede) return; M.livre = true; mv.ry = difAng(0, mv.ry + dir * (CAT[mv.t].enc || CAT[mv.t].reta ? L : L / 2)); if (M.on){ R.ima(mv, M.on, { livre: 1, fora: M.ids, vale: this.ve }); M.motivo = R.cabe(mv, M.ids); } this.mostraMao(...(this.px || [0, 0])); return; }
    if (this.sel && this.sel.vao){ const v = this.sel.vao; if (!VAOS[v.t].folha) return; v.inv ? delete v.inv : v.inv = 1; this.refaz(); this.marca(); return; }
    const mv = this.escolhido; if (!mv || CAT[mv.t].parede) return; const de = { x: mv.x, z: mv.z, ry: mv.ry }, passo = CAT[mv.t].enc || CAT[mv.t].reta ? L : L / 2, fs = R.filhosDe(mv.id), df = fs.map(f => ({ x: f.x, z: f.z, ry: f.ry })), fora = new Set([mv.id, ...fs.map(f => f.id)]), leva = () => fs.forEach((f, i) => { Object.assign(f, df[i]); R.leva(f, de, mv); });
    for (let n = 1; n * passo < Math.PI * 2 - .01; n++){ Object.assign(mv, de, { ry: difAng(0, de.ry + dir * n * passo) }); leva(); if (!R.cabe(mv, fora) || (!mv.sobre && this.ajeita(mv, .7, fora))){ leva(); deduz(); this.refaz(); this.marca(); return; } } Object.assign(mv, de); leva(); this.avisa("duvida", "Não dá pra virar aqui: falta espaço");
  }
  // empurra um tiquinho sem deixar o ímã desvirar a peça
  ajeita(mv, raio, fora){ const de = { x: mv.x, z: mv.z }, n = Math.ceil(raio / .05), l = []; for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++){ const d = Math.hypot(i, j) * .05; if (d <= raio) l.push([d, i * .05, j * .05]); } l.sort((a, b) => a[0] - b[0]); for (const [, a, b] of l){ mv.x = de.x + a; mv.z = de.z + b; if (!R.cabe(mv, fora)) return true; } Object.assign(mv, de); return false; }
  duplica(){
    if (this.mao) return; if (this.sel && this.sel.vao){ const { d, f, em, ...o } = this.sel.vao; return this.por({ v: o.t, o }, this.dedo, { perto: d ? [em + o.l / 2, f] : [f, em + o.l / 2] }); }
    const mv = this.escolhido; if (!mv || CAT[mv.t].fixo) return; this.por({ t: mv.t, o: copia(mv.o) }, this.dedo, { ry: mv.ry, livre: !CAT[mv.t].enc, perto: [mv.x, mv.z] });
  }
  guarda(){
    if (this.mao){ const M = this.mao; if (M.novo) return this.cancela(); this.cancela(); } const s = this.sel; if (!s) return; if (s.movel && CAT[this.movel(s.movel).t].fixo) return this.avisa("porta", "É a porta de outra família: dá pra mudar de lugar e de cor, mas não pra tirar"); if (s.vao){ R.tiraVao(s.vao); } else { const l = R.tira([s.movel]); if (l.length > 1) this.avisa("guardar", "Guardei também o que estava em cima"); deduz(); } this.sel = null; this.refaz(); this.marca(); this.escolhe(null);
  }
  // cor (com ou sem estampa) de uma parte. ja = já vale pro desfazer; senão espera a pessoa parar de escolher
  cor(q, c, ja = true){
    const s = this.sel; if (!s) return; if (s.vao){ if (c) s.vao[q] = c; else delete s.vao[q]; this.sujo = 2; } else { const mv = this.escolhido, o = Object.assign({}, mv.o), k = Object.assign({}, o.k); if (c) k[q] = c; else delete k[q]; if (Object.keys(k).length) o.k = k; else delete o.k; mv.o = Object.keys(o).length ? o : undefined; this.sujo = Math.max(this.sujo, CAT[mv.t].parede ? 2 : 1); } this.G.suja = 8; if (ja){ this.marcaT = null; this.marca(); } else this.marcaT = .6;
  }
  // tamanho, desenho e o que mais a peça deixar escolher
  opcao(k, v){
    const s = this.sel; if (!s) return; if (s.vao){ const q = s.vao, de = { l: q.l, em: q.em }, m = q.em + q.l / 2; if (k === "l"){ q.l = v; q.em = m - v / 2; const t = P.trechos.find(t => t.vaos.includes(q)); if (t) R.imaVao(q, { t, lado: 1, s: m }); if (R.cabeVao(q)){ const motivo = R.cabeVao(q); Object.assign(q, de); return this.avisa("duvida", motivo); } deduz(); } else q[k] = v; this.refaz(); this.marca(); return this.sel && this.vt.ficha(this.sel); }
    const mv = this.escolhido, antes = mv.o, pos = { x: mv.x, z: mv.z, ry: mv.ry, alt: mv.alt }; mv.o = comOp(mv, k, v); const fora = new Set([mv.id, ...R.filhosDe(mv.id).map(f => f.id)]), motivo = R.cabe(mv, fora); if (motivo && !(!CAT[mv.t].parede && !mv.sobre && this.ajeita(mv, 1, fora))){ mv.o = antes; Object.assign(mv, pos); return this.avisa("duvida", motivo); } deduz(); this.refaz(); this.marca(); if (this.sel) this.vt.ficha(this.sel);
  }

  // ---- o gesto. A câmera pergunta se é daqui (agarra); se for, manda o resto (leva, solta). Toque curto que não era de ninguém cai em toque()
  agarra(x, y, e){
    this.dedo = e.tipo !== "mouse"; this.px = [x, y]; this.segura = this.pairou = null; if (e.botao > 0) return false; const F = this.f.t; if (this.mao){ this.mexeMao(x, y); this.ges = { t: "solta", x, y }; return true; }
    if (F === "comodo" || F === "parede" || F === "derruba" || (F === "piso" && this.piso.onde === "area" && !this.copiar)){ this.tiraPrevia(); if (!this.comecaRisco(x, y)) return false; this.ges = { t: "risco", x, y }; return true; } if (F !== "mao") return false;
    const a = this.dedo ? this.tocaSel(x, y) : this.mira(x, y); if (a){ this.ges = { t: "talvez", a, x, y }; return true; } if (this.dedo){ const b = this.mira(x, y); if (b) this.segura = { a: b, x, y, t: 0 }; } return false;
  }
  leva(x, y){
    this.px = [x, y]; const g = this.ges; if (!g) return; const d = Math.hypot(x - g.x, y - g.y); if (g.t === "talvez"){ if (d < (this.dedo ? 8 : 4)) return; this.pega(g.a, g.x, g.y); g.t = "arrasta"; this.dica(); }
    if (g.t === "arrasta") this.mexeMao(x, y); else if (g.t === "solta"){ if (d > 18) this.viraPra(x, y); } else if (g.t === "risco") this.segueRisco(x, y, d);
  }
  solta(x, y, e){
    const g = this.ges; this.ges = null; this.segura = null; if (!g) return; if (e.cancela){ if (g.t === "arrasta") this.cancela(); else if (g.t === "risco") this.limpaRisco(); return; }
    if (g.t === "talvez"){ const s = this.sel, a = g.a; if (s && a.movel === s.movel && a.vao === s.vao) this.gira(); else this.escolhe(a); } else if (g.t === "arrasta") this.larga(); else if (g.t === "risco") this.fimRisco(x, y);
    else { const M = this.mao; if (this.larga() && e.shift && M.novo){ const v = M.vao, s = v ? { o: (({ d, f, em, ...o }) => o)(v) } : { ry: M.mv.ry, livre: M.livre, o: M.mv.o }; this.por(M.novo, false, Object.assign(s, { perto: this.meio() })); } }
  }
  // aperta, puxa e solta: a peça olha pra onde o mouse foi
  viraPra(x, y){ const M = this.mao; if (!M || !M.mv || CAT[M.mv.t].parede) return; const mv = M.mv, [k, wx, wz] = noChao(this.raio(x, y)); if (k > LONGE) return; const p = CAT[mv.t].enc ? L : L / 2, ry = difAng(0, Math.round(Math.atan2(wx - mv.x, wz - mv.z) / p) * p); if (Math.abs(difAng(ry, mv.ry)) < .01) return; M.livre = true; mv.ry = ry; M.motivo = R.cabe(mv, M.ids); this.mostraMao(x, y); }
  toque(x, y, e){
    this.dedo = e.tipo !== "mouse"; this.segura = null; const F = this.f.t; if (e.botao === 2){ if (this.mao) this.gira(); else if (F === "tinta" || F === "piso") this.pegaEstilo(x, y); return; }
    if (F === "tinta" || F === "piso"){ if (this.copiar) return this.pegaEstilo(x, y); return F === "tinta" ? this.passaTinta(x, y) : this.poePiso(x, y); } if (F === "mao") this.escolhe(this.mira(x, y));
  }
  paira(x, y){ this.pairou = x < 0 ? "fora" : [x, y]; if (x < 0 && this.G.suja < 2) this.G.suja = 2; }
  // mouse passeando sem apertar nada: acende o que ele escolheria e mostra como ficaria
  passeia(){
    const q = this.pairou, { G } = this; this.pairou = null; if (!q || this.ges) return; if (q === "fora"){ this.sobre = null; if (!this.mao){ this.tiraPrevia(); if (this.f.t !== "mao") this.g.some(); G.tela.etiqueta(null); } return; } const [x, y] = q, F = this.f.t; this.dedo = false; this.px = q; if (this.mao) return this.mexeMao(x, y); let nome = null, mira = false;
    if (F === "mao"){ const a = this.mira(x, y), m = a && a.movel && this.movel(a.movel); this.sobre = m ? m.n : null; nome = m ? R.nomeDe(m) : a ? VAOS[a.vao.t].nome : null; mira = !!a; }
    else if (F === "derruba"){ const a = this.alvoParede(x, y); this.mostraDerruba(a && (a.vao ? { vao: a.vao, t: a.t } : { l: R.entreQuinas(a.w) })); nome = a && a.vao ? VAOS[a.vao.t].nome : null; mira = !!a; }
    else if (F === "tinta"){ const a = this.alvoTinta(x, y); this.previa(a && !this.copiar ? a.chave + this.estiloTinta() : null, () => this.pintaAlvo(a)); mira = !!a; } else if (F === "piso" && this.piso.onde === "comodo"){ const a = this.alvoPiso(x, y); this.previa(a && !this.copiar ? a.chave + this.estiloPiso() : null, () => R.pintaPiso(a.i, a.j, this.estiloPiso(), true)); mira = !!a; }
    else { const r = noChao(this.raio(x, y)); if (r[0] < LONGE && F !== "piso"){ const [i, j] = R.noDaGrade(r[1], r[2]), a = OX + i * Q, b = OZ + j * Q; this.g.caixas([[a - .1, -.06, b - .1, a + .1, .16, b + .1]], BOM); } else if (r[0] < LONGE){ const c = this.quadrado(r[1], r[2]); this.g.area(c[0], c[1], c[0] + 1, c[1] + 1, BOM); } mira = true; }
    G.tela.etiqueta(nome, x, y); G.r.domElement.classList.toggle("mira", mira); G.suja = Math.max(G.suja, 6);
  }

  // ---- riscar no chão: cômodo, parede, área de piso, e o que cai
  quadrado(x, z){ return [clamp(Math.floor((x - OX) / Q), 0, NI - 1), clamp(Math.floor((z - OZ) / Q), VISTA.a * J2, VISTA.a * J2 + NJ1 - 1)]; }
  comecaRisco(x, y){
    const F = this.f.t; if (F === "derruba"){ const a = this.alvoParede(x, y); this.risco = { a, l: new Map(), u: [x, y] }; this.mostraDerruba(a && (a.vao ? { vao: a.vao, t: a.t } : { l: R.entreQuinas(a.w) })); return true; }
    const [k, wx, wz] = noChao(this.raio(x, y)); if (k > LONGE) return false; const c = F === "piso" ? this.quadrado(wx, wz) : R.noDaGrade(wx, wz); this.risco = { a: c, b: c }; this.mostraRisco(x, y); return true;
  }
  segueRisco(x, y, d){
    const q = this.risco; if (!q) return; if (this.f.t === "derruba"){ if (d < 10 && !q.l.size) return; const [ux, uy] = q.u, n = Math.max(1, Math.ceil(Math.hypot(x - ux, y - uy) / 5)); for (let i = 0; i <= n; i++){ const a = this.alvoParede(ux + (x - ux) * i / n, uy + (y - uy) * i / n); if (a) q.l.set(String(a.w), a.w); } q.u = [x, y]; q.arr = 1; this.mostraDerruba({ l: [...q.l.values()] }); return; }
    const [k, wx, wz] = noChao(this.raio(x, y)); if (k > LONGE) return; q.b = this.f.t === "piso" ? this.quadrado(wx, wz) : R.noDaGrade(wx, wz); this.mostraRisco(x, y);
  }
  mostraRisco(x, y){
    const { a, b } = this.risco, F = this.f.t, w = Math.abs(a[0] - b[0]), h = Math.abs(a[1] - b[1]), T = this.G.tela; if (F === "piso"){ this.g.area(Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]) + 1, Math.max(a[1], b[1]) + 1, this.piso.p === "grama" ? "#6fae5c" : this.piso.c, .02); this.g.chao.material.opacity = .72; T.etiqueta(metros(w + 1) + " × " + metros(h + 1) + " m" + this.quanto(this.piso.p === "grama" ? 0 : precoChao(this.piso.p, (w + 1) * (h + 1))), x, y - (this.dedo ? 26 : 0)); }
    else if (F === "comodo"){ const l = R.retangulo(...a, ...b), ok = w > 1 && h > 1; if (l.length) this.g.muros(l, ok ? "#ffffff" : "#ffb3ad"); else this.no(a); this.g.area(Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1]), OBRA); this.g.chao.material.opacity = .3; T.etiqueta(w || h ? metros(w) + " × " + metros(h) + " m" + this.quanto(precoMuro(l.filter(w => !R.temMuro(w)).length) + precoChao("tabua", w * h)) : null, x, y - (this.dedo ? 26 : 0)); }
    else { const l = R.risco(...a, ...b); if (l.length) this.g.muros(l, "#ffffff"); else this.no(a); T.etiqueta(l.length ? metros(l.length) + " m" + this.quanto(precoMuro(l.filter(w => !R.temMuro(w)).length)) : null, x, y - (this.dedo ? 26 : 0)); } this.G.suja = Math.max(this.G.suja, 4);
  }
  quanto(p){ return this.din && p ? ", " + reais(p) + (p > this.saldo ? " (falta dinheiro)" : "") : ""; }
  no([i, j]){ const a = OX + i * Q, b = OZ + j * Q; this.g.caixas([[a - .1, -.06, b - .1, a + .1, .5, b + .1]], BOM); }
  // vermelho no que vai cair
  mostraDerruba(q){
    const g = this.g; g.chao.visible = false; if (!q){ g.muro.visible = false; return; } const c = [], f = .03; if (q.vao){ const v = q.vao, [y0, y1] = R.alturasDoVao(v), e = .11; c.push(v.d ? [v.em, y0, v.f - e, v.em + v.l, Math.max(y1, .3), v.f + e] : [v.f - e, y0, v.em, v.f + e, Math.max(y1, .3), v.em + v.l]); }
    else for (const [d, i, j] of q.l){ const t = P.trechos.find(t => t.deitada === !!d && t.linha === (d ? j : i) && (d ? i : j) >= t.k0 && (d ? i : j) < t.k1), h = t ? Math.min(this.cortes[t.g], PE_DIREITO) : 1, e = .08 + f, x = OX + i * Q, z = OZ + j * Q; c.push(d ? [x - f, -.06, z - e, x + Q + f, h + f, z + e] : [x - e, -.06, z - f, x + e, h + f, z + Q + f]); } g.caixas(c, RUIM); this.G.suja = Math.max(this.G.suja, 4);
  }
  limpaRisco(){ this.risco = null; this.g.muro.visible = this.g.chao.visible = false; this.G.tela.etiqueta(null); this.G.suja = 6; }
  fimRisco(){
    const q = this.risco, F = this.f.t; this.limpaRisco(); if (!q) return; const sem = semPorta(); let r = null;
    if (F === "derruba"){ if (!q.arr && !q.a) return; if (!q.arr && q.a.vao){ R.tiraVao(q.a.vao); r = { guardou: [], empurrou: [] }; } else r = R.derruba(q.arr ? [...q.l.values()] : R.entreQuinas(q.a.w)); if (!r) return; this.refaz(); this.marca(); return this.conta(r); }
    const [[i0, j0], [i1, j1]] = [q.a, q.b], w = Math.abs(i0 - i1), h = Math.abs(j0 - j1); if (F === "piso"){ const s = this.estiloPiso(); let n = 0; for (let j = Math.min(j0, j1); j <= Math.max(j0, j1); j++) for (let i = Math.min(i0, i1); i <= Math.max(i0, i1); i++) n += R.pintaPiso(i, j, s, false); if (!n){ if (!s && comodoDe(i0, j0) >= 0) this.avisa("grama", "Grama só do lado de fora"); return; } deduz(); this.refaz(); this.marca(); return; }
    if (F === "comodo"){ if (w < 2 || h < 2) return this.avisa("comodo", "Arraste mais: o menor cômodo tem 1 metro de cada lado"); r = R.levanta(R.retangulo(i0, j0, i1, j1)); if (!r) return this.avisa("comodo", "Esse pedaço já tem parede em volta"); } else { if (!w && !h) return; r = R.levanta(R.risco(i0, j0, i1, j1)); if (!r) return this.avisa("parede", "Aqui já tem parede"); }
    this.refaz(); if (!this.marca()) return; const agora = semPorta(); this.conta(r, agora > sem ? agora - sem : 0);
  }

  // ---- tinta e piso
  estiloTinta(){ const { a, b } = this.tinta; return a.p + a.c + (b ? "|" + b.p + b.c + "@" + b.h : ""); }
  estiloPiso(){ return this.piso.p === "grama" ? null : this.piso.p + this.piso.c; }
  alvoTinta(x, y){ // { w, lado, chave } da parede apontada; no chão de um cômodo, a parede dele mais perto
    const T = this.tinta, r = this.raio(x, y), p = naParede(r, this.cortes); let w = null, lado = 0; if (T.onde === "fora"){ const t = p && (p.t.fA || p.t.fB) ? p.t : P.trechos.find(t => t.fA || t.fB); if (!t) return null; w = R.pedacinhoDe(t, p && p.t === t ? p.s : t.s0 + .1); lado = t.fA ? 0 : 1; return { w, lado, todo: 1, chave: "fora" }; }
    if (p){ w = R.pedacinhoDe(p.t, p.s); lado = p.lado; } else { const [k, wx, wz] = noChao(r), c = k < LONGE && comodoEm(wx, wz); if (!c) return null; const f = R.facePerto(wx, wz, 40, { osDois: 1, vale: (t, l) => { const m = (t.s0 + t.s1) / 2, e = l ? .3 : -.3, q = comodoEm(t.deitada ? clamp(wx, t.s0 + .1, t.s1 - .1) : t.fixo + e, t.deitada ? t.fixo + e : clamp(wz, t.s0 + .1, t.s1 - .1)); return !!q && q.id === c.id && m != null; } }); if (!f) return null; w = R.pedacinhoDe(f.t, f.s); lado = f.lado; }
    const [d, i, j] = w, l = comodoDe(...(d ? [i, lado ? j : j - 1] : [lado ? i : i - 1, j])), todo = T.onde === "comodo"; return { w, lado, todo, chave: (todo ? "c" + l : String(w) + "/" + lado) + ":" };
  }
  pintaAlvo(a){ return R.pintaParede(a.w, a.lado, this.estiloTinta(), !!a.todo); }
  passaTinta(x, y){ this.tiraPrevia(); const a = this.alvoTinta(x, y); if (!a) return this.avisa("rolo", P.trechos.length ? "Toque numa parede" : "Ainda não tem parede pra pintar"); if (!this.pintaAlvo(a)) return; this.refaz(); if (this.marca()) this.vibra(); }
  alvoPiso(x, y){ const [k, wx, wz] = noChao(this.raio(x, y)), c = k < LONGE && R.pedacoEm(wx, wz); if (!c) return null; const [i, j] = c, l = comodoDe(i, j); if (l < 0 && !pisoDe(i, j)) return null; return { i, j, chave: "p" + (l < 0 ? "v" + i + "," + j : l) + ":" }; }
  poePiso(x, y){
    this.tiraPrevia(); const a = this.alvoPiso(x, y); if (!a){ this.piso.onde = "area"; this.usa({ t: "piso" }); return this.avisa("piso", "No quintal, arraste pra cobrir uma área"); } if (this.piso.p === "grama" && comodoDe(a.i, a.j) >= 0) return this.avisa("grama", "Grama só do lado de fora"); if (!R.pintaPiso(a.i, a.j, this.estiloPiso(), true)) return; deduz(); this.refaz(); if (this.marca()) this.vibra();
  }
  // conta-gotas: a próxima parede ou piso tocado vira a tinta da mão
  pegaEstilo(x, y){
    this.tiraPrevia(); this.copiar = false; if (this.f.t === "tinta"){ const p = naParede(this.raio(x, y), this.cortes); if (p){ const e = estilo(faceDe(p.t, p.s, p.lado)); this.tinta.a = { p: e.p, c: e.c }; this.tinta.b = e.b ? { p: e.b.p, c: e.b.c, h: e.b.h } : null; } else this.avisa("contagotas", "Toque numa parede pra copiar a pintura"); } else { const a = this.alvoPiso(x, y); if (a){ const e = estilo(pisoDe(a.i, a.j)); this.piso.p = e.p; this.piso.c = e.c; } } this.vt.ferramenta(); this.dica();
  }
  previa(chave, fn){ if ((this.prev && this.prev.chave) === chave) return; this.tiraPrevia(); if (!chave) return; const s = { chave, h: P.h.slice(), v: P.v.slice(), piso: P.piso.slice() }; fn(); this.prev = s; this.sujo = 2; }
  tiraPrevia(){ const s = this.prev; if (!s) return; P.h = s.h; P.v = s.v; P.piso = s.piso; this.prev = null; this.sujo = 2; this.G.suja = Math.max(this.G.suja, 3); }

  // ---- casas prontas
  trocaCasa(id){ this.usa({ t: "mao" }); const g = P.gasto; prontas().find(c => c.id === id).faz(); P.gasto = g; this.refaz(); if (this.marca()) this.avisa("casinha", "Casa nova no lugar. Não gostou? É só desfazer"); this.o.centro(); }

  // ---- a frase de ajuda lá em cima
  dica(){
    const d = this.dedo, F = this.f.t, M = this.mao, s = this.sel, m = this.escolhido; let t; if (M && !M.arrasto) t = M.vao || CAT[M.mv.t].parede ? "Leve até uma parede e clique. " + (M.vao && VAOS[M.vao.t].folha ? "R inverte, " : "") + "Esc desiste." : (CAT[M.mv.t].em ? "Clique no chão ou em cima de um móvel. " : "Clique pra deixar no lugar, puxe pra virar. ") + "R gira, Esc desiste."; else if (F === "comodo") t = "Arraste no chão pra desenhar o cômodo." + (this.din ? " Parede: " + reais(precoMuro(2)) + " o metro." : "") + (d ? " Com dois dedos você passeia." : ""); else if (F === "parede") t = "Arraste em linha reta pra levantar a parede." + (this.din ? " " + reais(precoMuro(2)) + " o metro." : ""); else if (F === "derruba") t = (d ? "Toque" : "Clique") + " numa parede, porta ou janela pra tirar. Arraste pra derrubar só um pedaço.";
    else if (F === "piso") t = (this.copiar ? "Toque no piso que você quer copiar." : this.piso.onde === "area" ? "Arraste no chão pra cobrir uma área. No quintal vira varanda." : (d ? "Toque" : "Clique") + " num cômodo pra trocar o piso.") + (this.din && !this.copiar && this.piso.p !== "grama" ? " " + reais(precoChao(this.piso.p, 4)) + " o metro quadrado." : ""); else if (F === "tinta") t = (this.copiar ? "Toque na parede que você quer copiar." : this.tinta.onde === "fora" ? (d ? "Toque" : "Clique") + " na casa pra pintar por fora." : this.tinta.onde === "comodo" ? (d ? "Toque" : "Clique") + " num cômodo pra pintar as paredes dele." : (d ? "Toque" : "Clique") + " na parede que você quer pintar.") + (this.din && !this.copiar ? " " + reais(precoTinta(2)) + " o metro." : "");
    else if (s && s.vao) t = "Arraste pela parede pra mudar de lugar." + (VAOS[s.vao.t].folha ? (d ? " Toque" : " Clique") + " de novo pra inverter." : ""); else if (m) t = "Arraste pra mudar de lugar." + (CAT[m.t].parede ? "" : (d ? " Toque" : " Clique") + " de novo pra girar."); else { const q = d ? "Toque" : "Clique", b = this.vt.a && this.vt.a.id; t = b === "paredes" ? "O que você quer fazer? Escolha aqui embaixo." : b === "portas" ? q + " numa porta ou janela pra mexer nela, ou escolha outra aqui embaixo." : b === "casas" ? this.din ? "A casa de agora entra no negócio. Dá pra desfazer." : "Escolha uma casa pra começar dela. Dá pra desfazer." : q + " num móvel pra mexer nele, ou escolha outro aqui embaixo."; } this.vt.dica(t);
  }
  tecla(e){ // true = era daqui
    const k = e.key.toLowerCase(), c = e.ctrlKey || e.metaKey; if (c){ if (k === "z"){ e.preventDefault(); e.shiftKey ? this.refazer() : this.desfaz(); return true; } if (k === "y"){ e.preventDefault(); this.refazer(); return true; } if (k === "d" && this.sel){ e.preventDefault(); this.duplica(); return true; } return true; } if (e.altKey) return true;
    if (k === "escape"){ if (this.mao) this.cancela(); else if (this.risco){ this.ges = null; this.limpaRisco(); } else if (this.f.t !== "mao") this.usa({ t: "mao" }); else if (this.sel) this.escolhe(null); return true; } if (k === "r" || k === "," || k === "."){ this.gira(e.shiftKey || k === "," ? -1 : 1); return true; } if (k === "delete" || k === "backspace"){ e.preventDefault(); this.guarda(); return true; } return false;
  }

  // ---- cada quadro
  passo(dt){
    const { G } = this, M = this.mao; if (this.segura){ const s = this.segura; s.t += dt; if (s.t > .34){ this.segura = null; if (G.cam.tomaGesto()){ this.ges = { t: "arrasta", x: s.x, y: s.y }; this.pega(s.a, s.x, s.y); this.vibra(); this.mexeMao(...this.px); this.dica(); } } } if (this.pairou) this.passeia();
    // perto da beirada, a casa anda junto (não quando o gesto acabou de nascer ali)
    if (this.ges && this.px && (this.ges.t === "arrasta" || this.ges.t === "risco") && (this.ges.longe || (this.ges.longe = Math.hypot(this.px[0] - this.ges.x, this.px[1] - this.ges.y) > 70))){ const m = G.cam.margem, [x, y] = this.px, f = 38, v = (a, b) => clamp((f - a) / f, 0, 1) - clamp((f - b) / f, 0, 1), dx = v(x - m.l, G.w - x), dy = this.mao && this.mao.puxado ? 0 : v(y - m.t, G.h - m.b - y); if (dx || dy){ G.cam.arrasta(dx * 460 * dt, dy * 460 * dt); G.cam.x = G.cam.gx; G.cam.z = G.cam.gz; this.leva(x, y); } }
    if (this.sujo) this.refaz(this.sujo === 1); if (this.marcaT != null && (this.marcaT -= dt) <= 0){ this.marcaT = null; this.marca(); } if (this.restoT != null && (!this.ges || this.mao) && (this.restoT -= dt) <= 0){ this.resto(); G.suja = Math.max(G.suja, 4); } if (this.gravaT != null && (this.gravaT -= dt) <= 0) this.grava();
    let f = 0; if (this.mao){ const M = this.mao; f = M.motivo ? 1 : .22; if (M.mv){ const v = this.vis, b = M.mv, x0 = v.x, z0 = v.z, r0 = v.ry, y0 = v.y; v.x = perseguir(v.x, b.x, 24, dt); v.z = perseguir(v.z, b.z, 24, dt); v.y = perseguir(v.y, b.y, 20, dt); v.ry = girarPara(v.ry, b.ry, 18, dt); if (Math.abs(x0 - v.x) + Math.abs(z0 - v.z) + Math.abs(y0 - v.y) + Math.abs(r0 - v.ry) > .0008) G.suja = Math.max(G.suja, 3); let tx = 0; if (this.tremeT > 0){ this.tremeT -= dt; tx = Math.sin(this.tremeT * 60) * .05 * Math.max(this.tremeT / .3, 0); } G.moveis.move({ x: v.x + tx, y: v.y, z: v.z, ry: v.ry }, CAT[b.t].parede ? 0 : .07); } U.uSel.value = MAO; U.uCorSel.value.set(M.motivo ? RUIM : "#fff4d6"); }
    else { const m = this.escolhido, a = this.sobre != null ? this.sobre : m ? m.n : null; if (a != null){ U.uSel.value = a; f = this.sobre != null ? 1 : .3; U.uCorSel.value.set("#fff4d6"); } } const f0 = U.uSelF.value; U.uSelF.value = perseguir(f0, f, 16, dt); if (Math.abs(f0 - U.uSelF.value) > .004) G.suja = Math.max(G.suja, 3);
    this.fantasma(); if (this.vt.fila.length) G.suja = Math.max(G.suja, 2);
  }
  salva(){ this.firma(); this.gravaT = this.gravaT == null ? null : 0; this.grava(); }
}
