// Casinha 3D · jogar a dois. Um aparelho por vez cuida do tempo (o dono da vez): simula e manda o retrato vivo; o outro mostra e manda as ordens.
//  · quem está com a vez saiu, escondeu a página ou perdeu a internet: o outro assume dali. Ninguém com o jogo aberto = tempo parado
//  · na sala: casa (a planta), familia (o que é guardado), vez (quem simula), gente (quem está aqui), obra (quem está construindo), vivo (o retrato), ordens
//  · a casa e a família que cada um tinha sozinho ficam no aparelho, sem mexer: guardado.sala troca o lugar onde tudo é lido e gravado
import { guardado } from "./base.js?v=30";
import { serializa, carrega } from "./planta.js?v=30";
import { Retrato, Espelho } from "./espelho.js?v=30";
import { liga, espera, ehCodigo, codigoNovo } from "./fio.js?v=30";
import * as CA from "./carinhos.js?v=30";
import { janelaConvite, janelaSala, janelaEntrada, janelaSemSala } from "./convite.js?v=30";

export const VERSAO = 22; // muda quando os dois lados deixam de se entender
const RITMO = .2, SUMIU = 7000, RESPONDE = 45000, agora = () => performance.now(), limpo = t => String(t || "").replace(/\s+/g, " ").trim().slice(0, 18);

// ---- a sala que este aparelho lembra: { cod, nome, ativo, novo }
export function salaGuardada(){ try { const s = JSON.parse(guardado.le("dois")); if (s && ehCodigo(s.cod)) return s; } catch (e){} return null; }
const guardaSala = s => guardado.grava("dois", JSON.stringify(s));
const doLink = () => { const m = /[#&]d=([a-z0-9]+)/.exec(location.hash); return m && ehCodigo(m[1]) ? m[1] : null; };
const endereco = cod => location.href.split("#")[0] + (cod ? "#d=" + cod : "");
const noLink = cod => { try { history.replaceState(null, "", endereco(cod)); } catch (e){} };
const recarrega = () => location.reload(), marca = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8), lembra = s => s ? [s.cod, ...(s.antes || [])].slice(0, 5) : [];

// antes de montar a casa: tem convite no link? este aparelho já joga numa casa a dois? Devolve null pra jogar sozinho
export async function abreDois(diz){
  const cod = doLink(), tinha = salaGuardada(); let s = tinha; addEventListener("hashchange", () => { const c = doLink(), a = salaGuardada(); if (c && !(guardado.sala && a && a.cod === c)) recarrega(); }); if (cod && !(s && s.ativo && s.cod === cod)){
    const r = await janelaEntrada({ nome: s && s.nome || "", quem: async () => { const { sala } = await liga(cod), q = (await espera(sala.child("quem").once("value"), 15)).val(); return q && limpo(q.nome); } }); if (!r){ noLink(null); if (!s || !s.ativo) return null; } else { s = tinha && tinha.cod === cod ? Object.assign({}, tinha, { nome: limpo(r.nome), ativo: true }) : { cod, nome: limpo(r.nome), ativo: true, zero: 1, antes: lembra(tinha) }; }
  }
  if (!s || !s.ativo) return null; noLink(s.cod);
  for (;;){
    diz("Abrindo a casa de vocês dois…"); let erro = "internet"; try {
      const F = await liga(s.cod), [f, c] = (await espera(Promise.all([F.sala.child("familia").once("value"), F.sala.child("casa").once("value")]), 15)).map(x => x.val()); if (f && f.t && c && c.t){
        guardaSala(s); // só agora: um link errado não toma o lugar da casa a dois que este aparelho já tinha
        guardado.sala = true; const minha = +guardado.le("dois-v") || 0, daqui = guardado.le("dois-qual") === s.cod && minha > f.v && guardado.le("familia"); if (!daqui) guardado.grava("familia", f.t); guardado.grava("casa", c.t); guardado.grava("dois-qual", s.cod); return new Dois(s, F, daqui ? minha : f.v, f.k || null, c.k || null);
      } erro = "vazia";
    } catch (e){ console.warn("casa a dois não abriu", e); if (/permission/i.test(e && (e.code || e.message) || "")) erro = "fechada"; }
    if (await janelaSemSala(erro) === "sozinho"){ if (tinha) guardaSala(Object.assign(tinha, { ativo: false })); noLink(null); return null; }
  }
}
// a partir da casa que está aberta aqui: cria a sala com uma cópia dela e reabre o jogo lá
export async function convida(G, nome){
  const cod = codigoNovo(), F = await liga(cod); nome = limpo(nome); await espera(F.sala.set({ quem: { nome }, em: F.agora, familia: { v: 1, k: marca(), t: G.vida.salva() }, casa: { k: marca(), t: G.nossa || serializa() } }), 15); const s = salaGuardada(); guardaSala({ cod, nome, ativo: true, novo: 1, antes: lembra(s) }); noLink(cod); recarrega();
}
export function abreJanela(G){ if (G.dois) return G.dois.janela(); const s = salaGuardada(); janelaConvite({ nome: s ? s.nome : "", tem: !!s, cria: n => convida(G, n), volta: () => { guardaSala(Object.assign(s, { ativo: true })); noLink(s.cod); recarrega(); } }); }

export class Dois {
  constructor(s, F, v, k, casaK){ this.s = s; this.nome = s.nome; this.F = F; this.R = F.sala; this.eu = Date.now().toString(36) + Math.random().toString(36).slice(2, 8); this.v = this.sei = v; this.k = k; this.casaK = casaK; this.papel = null; this.vez = undefined; this.gente = {}; this.fila = []; this.av = []; this.si = []; this.lig = true; this.caiu = 0; this.lugar = null; this.n = 0; this.pronto = false; this.tempo = 0; this.ouviu = agora(); }
  // cada um com o seu personagem: a escolha é deste aparelho. Quem não escolheu comanda todo mundo
  get meu(){ const id = this.s.meu; return id && this.G && this.G.vida.e.fam.includes(id) ? id : null; }
  escolheMeu(id){ if (id) this.s.meu = id; else delete this.s.meu; guardaSala(this.s); if (this.lig) this.R.child("gente/" + this.eu + "/meu").set(this.meu); this.o.mudaMeu(); this.o.pinta(); }
  // o aparelho, sempre o mesmo: o bilhete que saiu daqui não se abre aqui
  get ap(){ if (!this.s.ap){ this.s.ap = marca(); guardaSala(this.s); } return this.s.ap; }
  get dono(){ return this.papel === "dono"; } get convidado(){ return this.papel === "convidado"; }
  outros(){ return Object.keys(this.gente).filter(k => k !== this.eu && this.gente[k] && this.gente[k].on).map(k => Object.assign({ id: k }, this.gente[k])); }
  // o = { monta, salva, aviso, emObra, saiObra, pinta }
  comeca(G, o){
    this.G = G; this.o = o; G.vida.travado = true; G.vida.presentes = () => this.fora ? [] : [{ ap: this.ap, nome: this.nome }, ...this.outros()]; import("./valendo.js?v=30").then(V => { this.VL = V; this.jogo = new V.Valendo(G, this); }).catch(e => console.warn("joguinho", e)); import("./voltou.js?v=30").then(V => { this.V = V; this.bRe = V.botaoReacao(G, document.getElementById("lateral")); this.bRe.mostra(this.situacao().v === "junto"); }).catch(e => console.warn("resumo", e)); G.vida.convida = c => this.convida(c); const { R, F } = this, erro = e => { console.warn("a dois", e); if (!this.barrado){ this.barrado = true; o.aviso("raio", "A casa de vocês dois não está respondendo"); } };
    F.db.ref(".info/connected").on("value", s => { const l = !!s.val(); if (l === this.lig && this.entrou) return; this.lig = l; if (l){ this.caiu = 0; this.ouviu = agora(); this.entra(); if (this.entrou) this.resolve(); this.entrou = true; } else if (this.entrou){ this.caiu = agora(); } this.o.pinta(); });
    R.child("familia/v").on("value", s => { this.v = s.val() || 0; if (this.convidado && this.pronto) this.sei = Math.max(this.sei, this.v); }, erro);
    R.child("casa").on("value", s => this.veioCasa(s.val()), erro); R.child("obra").on("value", s => this.mudouObra(s.val()), erro); R.child("gente").on("value", s => this.mudouGente(s.val() || {}), erro); R.child("vez").on("value", s => { this.vez = s.val(); this.resolve(); }, erro);
    document.addEventListener("visibilitychange", () => document.hidden ? this.some() : this.volta()); addEventListener("pagehide", () => { this.some(); this.R.child("gente/" + this.eu).remove(); }); addEventListener("pageshow", e => { if (e.persisted) recarrega(); });
    if (this.s.novo){ delete this.s.novo; guardaSala(this.s); setTimeout(() => this.janela(), 700); }
  }
  entra(){ const g = this.R.child("gente/" + this.eu); g.onDisconnect().remove(); g.set({ nome: this.nome, on: !document.hidden, sel: this.G.sel || null, meu: this.meu, ap: this.ap, jg: this.jg || null, ver: VERSAO, em: this.F.agora }); if (this.dono) this.R.child("vez").onDisconnect().remove(); if (this.minhaObra) this.R.child("obra").onDisconnect().remove(); }

  // ---- de quem é a vez
  resolve(){ if (!this.lig || this.fora || document.hidden || this.vez === undefined || this.tentando || this.velho) return; if (!this.vez) this.tenta(null); else if (this.vez.id === this.eu){ if (!this.dono) this.tenta(null); } else if (!this.convidado) this.viraConvidado(); }
  async tenta(antigo){
    if (this.tentando) return; this.tentando = true; let ok = false; try { const r = await this.R.child("vez").transaction(c => !c || c.id === antigo || c.id === this.eu ? { id: this.eu, em: this.F.agora } : undefined, undefined, false); ok = r.committed; if (ok && !this.fora){ const [v, k] = (await Promise.all(["v", "k"].map(x => this.R.child("familia/" + x).once("value")))).map(x => x.val()); this.k = k; if (v > this.sei){ this.velho = true; return recarrega(); } } } catch (e){ console.warn("a vez", e); } finally { this.tentando = false; } // guardaram coisa mais nova enquanto este aparelho estava fora: abre de novo, já com ela
    if (ok && !this.fora) this.viraDono(); else if (ok) this.R.child("vez").transaction(c => c && c.id === this.eu ? null : undefined, undefined, false); else setTimeout(() => this.resolve(), 400);
  }
  viraDono(){
    if (this.dono) return; const { G, R } = this, v = G.vida; this.calaVivo(); this.papel = "dono"; R.child("vez").onDisconnect().remove(); if (v.longe){ v.assume(); if (!this.indo) v.pede = null; } this.ret = new Retrato(v); this.quer = true; this.n = Math.floor(Math.random() * 1e6); this.fila.length = 0;
    this.perto = R.child("familia"); this.perto.on("value", () => {}); // com a última versão à mão, guardar é uma mensagem só
    R.child("ordens").remove(); this.ouve = R.child("ordens"); this.ouve.on("child_added", s => { const o = s.val(); s.ref.remove(); if (o && this.dono && o.por !== this.eu) try { this.por = o.por; this.ordem(JSON.parse(o.c)); } catch (e){ console.warn("ordem", e); } finally { this.por = null; } }); this.o.salva(); this.o.pinta();
  }
  viraConvidado(){
    const { G, R } = this, v = G.vida; this.largaDono(); this.papel = "convidado"; this.pronto = false; this.fila.length = 0; this.ouviu = agora(); this.esp = new Espelho(v); const eu = this; v.longe = { anda(dt){ if (!eu.pronto) return 0; const r = eu.parado() ? 0 : dt * v.fator(); eu.esp.anda(dt, r); return r; }, manda: c => eu.pedido(c) };
    this.vivo = R.child("vivo"); this.vivo.on("value", s => this.recebe(s.val())); this.pedeTudo(true); this.o.pinta();
  }
  largaDono(){ if (this.perto){ this.perto.off(); this.perto = null; } if (this.ouve){ this.ouve.off(); this.ouve = null; } if (this.dono) this.R.child("vez").onDisconnect().cancel(); this.papel = null; }
  calaVivo(){ if (this.vivo){ this.vivo.off(); this.vivo = null; } }
  // a página foi escondida: larga a vez já, sem esperar a internet notar
  some(){
    if (this.fora || !this.G) return; this.fora = true; this.saiuEm = Date.now(); if (this.minhaObra) this.o.saiObra(); if (this.dono){ this.o.salva(); this.largaDono(); this.R.update({ vez: null, ["gente/" + this.eu + "/on"]: false }); } else this.R.child("gente/" + this.eu + "/on").set(false); this.calaVivo(); this.papel = null; this.pronto = false; this.G.vida.travado = true;
  }
  volta(){ if (!this.fora) return; this.fora = false; if (Date.now() - this.saiuEm > 18e4) this.resumiu = false; this.ouviu = agora(); this.R.child("gente/" + this.eu + "/on").set(true); setTimeout(() => this.resolve(), 250); }

  // ---- ordens
  parado(){ return !!this.deOutro() || this.semRede(); }
  semRede(){ return !this.lig && !!this.caiu && agora() - this.caiu > 4000; }
  deOutro(){ return this.obra && this.obra.id !== this.eu ? this.obra : null; }
  pedido(c){ // convidado: manda pro dono da vez
    if (!this.pronto || !this.lig) { this.o.aviso("relogio", this.lig ? "Só um instante, a casa está chegando" : "Sem internet: o tempo espera"); return false; } if (this.ocupada(c)) return false; this.R.child("ordens").push({ por: this.eu, c: JSON.stringify(c) }); return true;
  }
  ocupada(c){ const o = this.deOutro(); if (!o || c.t === "tudo") return false; this.o.aviso("martelo", o.nome + " está construindo: o tempo espera"); return true; }
  ordem(c){ if (c.t === "tudo"){ this.quer = true; return; } if (this.deOutro() || this.o.emObra() || this.G.vida.pede) return; this.G.vida.aplicar(c); this.G.pintar = 1; this.G.suja = Math.max(this.G.suja || 0, 5); }
  // chamou o personagem da outra pessoa: quem responde é ela, na tela dela. Sem ela por perto, o personagem decide sozinho
  convida(c){
    const v = this.G.vida, por = this.por || this.eu, tds = [{ id: this.eu, meu: this.meu }, ...this.outros()], q = tds.find(o => o.id === por), L = tds.filter(o => o.id !== por), de = q && q.meu, r = L.find(o => o.meu === c.com) || (de && de !== c.com && L.find(o => !o.meu)); if (!r || v.e.conv && !this.vale(v.e.conv)) return false; if (v.e.conv){ v.avisa("carta", "Já tem um convite esperando resposta", null); return true; } CA.convida(v, c, por, r.id); return true;
  }
  vale(C){ return C.para === this.eu || this.outros().some(o => o.id === C.para); }
  conviteVence(t){ const v = this.G.vida, C = v.e.conv; if (!C){ this.cv = null; return; } if (this.parado() || this.o.emObra() || !this.cv || this.cv.n !== C.n){ this.cv = { n: C.n, t: this.cv && this.cv.n === C.n ? this.cv.t : t }; return; } if (!this.vale(C)){ const h = v.convida; v.e.conv = null; v.convida = null; v.aplicar(C.c); v.convida = h; } else if (t - this.cv.t > RESPONDE) CA.cansou(v); }
  pedeTudo(ja){ const t = agora(); if (!ja && t - (this.pediu || 0) < 1500) return; this.pediu = t; this.R.child("ordens").push({ por: this.eu, c: '{"t":"tudo"}' }); }

  // ---- o retrato vivo: do lado de quem manda
  recolhe(){ // antes da tela gastar os avisos e os sinais
    if (!this.dono) return; const v = this.G.vida; for (const a of v.avisos) if (!a.foi){ a.foi = 1; this.av.push({ ic: a.ic, texto: a.texto, p: a.p }); } for (const s of v.sinais) if (!s.foi){ s.foi = 1; this.si.push(Object.assign({}, s, { foi: undefined })); } if (this.av.length > 12) this.av.splice(0, this.av.length - 12); if (this.si.length > 12) this.si.splice(0, this.si.length - 12);
  }
  envia(){
    const { G } = this, tudo = this.quer; if (tudo && this.casaNova) this.poeCasa(); this.quer = false; this.quadros = (this.quadros || 0) + 1; const q = this.ret.tira(tudo, tudo || this.quadros % 5 === 0); if (this.av.length) q.av = this.av.splice(0); if (this.si.length) q.si = this.si.splice(0); const vai = G.bairro && G.bairro.q; if (vai && vai !== this.vai) q.vai = { casa: vai.casa || null, quem: vai.quem || null, por: vai.por || null }; this.vai = vai || null;
    const so = Object.keys(q).length === 1 && q.min === this.minFoi; if (so && agora() - (this.foi || 0) < 2000) return; this.minFoi = q.min; this.foi = agora(); this.n++; this.R.child("vivo").set({ n: this.n, por: this.eu, d: this.ret.escreve(q) });
  }
  // ---- e do lado de quem olha
  recebe(m){
    if (!m || !this.vez || m.por !== this.vez.id || !this.convidado) return; let q; try { q = JSON.parse(m.d); } catch (e){ return; } this.ouviu = agora(); const seguida = m.n === this.n + 1; this.n = m.n; if (!q.tudo && !(seguida && (this.pronto || this.fila.length && this.fila[0].tudo))){ this.pronto = false; this.fila.length = 0; return this.pedeTudo(); } if (q.tudo) this.fila.length = 0; this.fila.push(q);
  }
  mostra(q){
    const { G } = this, v = G.vida, t = agora(); if (q.vai && !this.indo && q.vai.casa !== this.lugar) this.viaja(q.vai);
    if (q.e && "onde" in q.e){ const on = q.e.onde, c = on ? on.casa : null; if (this.indo || c !== this.lugar){ this.pronto = false; this.fila.length = 0; if (!this.indo && t > (this.tolera || 0)) this.viaja({ casa: c, quem: on && on.quem, turno: on && on.turno }); return; } } else if (this.indo) return;
    this.esp.aplica(q, (t - (this.antes || t)) / 1000); this.antes = t; if (q.tudo){ this.pronto = true; this.sei = Math.max(this.sei, this.v); G.vv = -1; G.luzT = 0; } if (q.av) v.avisos.push(...q.av); if (q.si) v.sinais.push(...q.si); G.suja = Math.max(G.suja || 0, 12);
  }
  // a família foi pra outra casa: a mesma viagem na tela daqui. Quem troca a planta é o jogo (muda), que avisa em chegou
  viaja(q){ this.indo = true; this.G.vida.pede = { casa: q.casa || null, quem: q.quem || this.G.vida.nossos().map(p => p.id), por: q.por, turno: q.turno || undefined }; }
  chegou(q){ const v = this.G.vida; this.lugar = q.casa || null; this.indo = false; if (!this.convidado) return; v.pede = null; v.e.onde = q.casa ? { casa: q.casa, quem: q.quem, desde: Math.round(v.e.min), em: {}, comida: null, turno: q.turno && typeof q.turno === "object" ? q.turno : undefined } : null; this.pronto = false; this.fila.length = 0; this.tolera = agora() + 4000; this.pedeTudo(true); }

  // ---- a casa e quem constrói
  veioCasa(c){ if (!c || !c.t || c.por === this.eu || c.k === this.casaK) return; this.casaK = c.k; this.casaNova = c.t; }
  poeCasa(){ const { G } = this, t = this.casaNova; this.casaNova = null; this.casaT = agora(); guardado.grava("casa", t); if (G.nossa){ G.nossa = t; return; } const antes = serializa(); try { carrega(t); } catch (e){ console.warn("planta que veio não abriu", e); carrega(antes); return; } G.preso = G.sobre = null; this.o.monta(); if (this.convidado){ this.pronto = false; this.fila.length = 0; this.pedeTudo(); } else this.quer = true; }
  gravou(t){ const antes = this.casaK, k = this.casaK = marca(); this.troca("casa", antes, { t, k, por: this.eu }).then(ok => { if (!ok) this.o.aviso("raio", "A casa foi mudada por outra pessoa enquanto você estava sem internet"); }); }
  // grava só se o que está lá ainda é o que este aparelho conhecia: quem ficou sem internet não passa por cima de quem seguiu jogando
  async troca(onde, antes, novo){ try { const r = await this.R.child(onde).transaction(c => !c || (c.k || null) === antes ? novo : undefined, undefined, false); return r.committed; } catch (e){ console.warn("guardar " + onde, e); return true; } }
  async pedeObra(fn){
    if (!this.lig) return this.o.aviso("martelo", "Sem internet não dá pra construir a dois"); if (!this.papel || (this.convidado && !this.pronto)) return; if (this.deOutro()) return this.o.aviso("martelo", this.deOutro().nome + " está construindo. Espere terminar"); if (this.pedindo) return; this.pedindo = true;
    try { const r = await espera(this.R.child("obra").transaction(c => c && c.id !== this.eu && this.gente[c.id] ? undefined : { id: this.eu, nome: this.nome }, undefined, false), 8); if (!r.committed) this.o.aviso("martelo", "Quem está jogando com você começou a construir primeiro"); else { this.R.child("obra").onDisconnect().remove(); this.minhaObra = true; if (this.casaNova) this.poeCasa(); fn(); if (!this.o.emObra()) this.largaObra(); } } catch (e){ console.warn("obra", e); this.o.aviso("martelo", "Não deu pra começar a construir. Tente de novo"); } finally { this.pedindo = false; }
  }
  largaObra(){ if (!this.minhaObra) return; this.minhaObra = false; this.R.child("obra").onDisconnect().cancel(); this.R.child("obra").remove(); if (this.convidado){ this.pronto = false; this.fila.length = 0; this.pedeTudo(true); } else this.quer = true; }
  mudouObra(o){ const antes = this.deOutro(); this.obra = o; const d = this.deOutro(); if (d && !antes) this.o.aviso("martelo", d.nome + " está construindo: o tempo espera"); else if (antes && !d) this.o.aviso("martelo", antes.nome + " terminou de construir"); if (this.dono) this.quer = true; this.o.pinta(); }

  // ---- quem está aqui
  mudouGente(g){
    const antes = new Map(this.outros().map(o => [o.id, o])); this.gente = g; const L = this.outros(); this.veioReacao(L); if (this.jogo) this.jogo.olha(); if (this.bRe) this.bRe.mostra(L.length > 0); if (this.viu) { for (const o of L) if (!antes.has(o.id)) this.o.aviso("aceno", o.nome + " entrou"); for (const [id, o] of antes) if (!L.some(x => x.id === id)) this.o.aviso("saida", o.nome + " saiu"); } this.viu = true; if (L.some(o => !antes.has(o.id))) this.quer = true;
    if (this.obra && this.obra.id !== this.eu && !g[this.obra.id] && this.dono) this.R.child("obra").remove(); if (L.some(o => o.ver > VERSAO) && !this.avisei){ this.avisei = true; this.o.aviso("raio", "Tem versão nova do jogo: recarregue a página"); } this.o.pinta();
  }
  // ---- "enquanto você não estava" (voltou.js): uma vez ao abrir, e de novo quando a página volta depois de um tempo escondida
  async resume(){
    const { G } = this, s = this.s, N = G.vida.e.nov; if (s.zero){ delete s.zero; s.viu = N ? N.n : 0; s.viuFoto = Date.now(); guardaSala(s); this.resumiu = true; return; } // acabou de chegar pelo convite: a história de antes não é novidade
    this.resumindo = true; try { await this.V.mostraResumo(G, () => this.livre()); const L = (G.vida.e.rec || []).filter(r => (s.lidos || []).includes(r.i)); if (L.length) this.o.manda({ t: "nov", f: "viu", nome: this.nome, n: s.viu || 0, rec: L.map(r => r.i) }); } catch (e){ console.warn("resumo", e); } finally { this.resumindo = false; this.resumiu = true; }
  }
  livre(){ const G = this.G; return !this.fora && !!(this.dono || this.convidado && this.pronto) && !this.parado() && !this.indo && !this.o.emObra() && !G.criando && !document.body.classList.contains("rua") && !document.querySelector("dialog[open]") && document.getElementById("dica").hidden; }
  jaVi(n, foto, rec){ const s = this.s; s.viu = Math.max(s.viu || 0, n); if (foto) s.viuFoto = foto; if (rec.length) s.lidos = [...(s.lidos || []), ...rec].slice(-12); guardaSala(s); this.o.manda({ t: "nov", f: "viu", nome: this.nome, n, rec }); }
  // ---- reações: um pedacinho do que cada um já mostra em gente/. Fica só a última, então o banco não enche
  reage(k){ const t = agora(), L = this.reL = (this.reL || []).filter(x => t - x < 12000); if (!this.lig || !this.outros().length || L.length >= 10 || L.length && t - L[L.length - 1] < 350) return false; L.push(t); this.R.child("gente/" + this.eu + "/re").set({ k, n: this.reN = (this.reN || Date.now()) + 1 }); return true; }
  poeJogo(j){ this.jg = j; if (this.lig && this.entrou) this.R.child("gente/" + this.eu + "/jg").set(j); }
  veioReacao(L){ const S = this.reS || (this.reS = {}), t = agora(); for (const o of L){ const n = o.re && o.re.n || 0, novo = o.id in S && n && n !== S[o.id]; S[o.id] = n; if (!novo || !this.V) continue; const A = this.reA = (this.reA || []).filter(x => t - x < 12000); if (A.length >= 12) continue; A.push(t); this.V.cai(String(o.re.k), limpo(o.nome)); this.o.som(); } }
  situacao(){ const L = this.outros(); return this.semRede() ? { v: "cai", t: "Sem internet" } : L.length ? { v: "junto", t: "Com " + L[0].nome } : { v: "so", t: "Só você" }; }
  janela(){ janelaSala({ dois: this, link: endereco(this.s.cod), sai: () => { this.some(); guardaSala(Object.assign(this.s, { ativo: false })); noLink(null); setTimeout(recarrega, 250); } }); }
  guarda(t){
    if (!this.dono || !this.lig || t === this.tinha) return; this.tinha = t; this.sei = Math.max(this.v, this.sei) + 1; const antes = this.k, k = this.k = marca(); this.troca("familia", antes, { v: this.sei, k, t, por: this.eu }).then(async ok => { if (ok || !this.dono) return; const q = (await this.R.child("vez").once("value")).val(); if (q && q.id === this.eu && this.dono){ this.velho = true; recarrega(); } }); guardado.grava("dois-v", String(this.sei));
  }

  // ---- a cada quadro, antes de tudo
  passo(dt){
    if (this.fora || !this.G) return; const { G } = this, t = agora(), v = G.vida, rede = this.semRede(); if (rede !== this.redeAntes){ this.redeAntes = rede; if (rede) this.o.aviso("raio", "Sem internet: o tempo espera até voltar"); this.o.pinta(); } v.travado = !this.papel || this.parado();
    if (this.casaNova && !this.o.emObra() && !this.indo && t - (this.casaT || 0) > 700) this.poeCasa();
    if (this.dono){ this.conviteVence(t); this.tempo += dt; if (this.tempo >= RITMO){ this.tempo = Math.min(this.tempo - RITMO, RITMO); if (this.outros().length) this.envia(); else { this.quer = true; this.av.length = this.si.length = 0; } } }
    else if (this.convidado){
      if (this.o.emObra()){ this.fila.length = 0; this.pronto = false; } else { while (this.fila.length && this.convidado) this.mostra(this.fila.shift()); if (!this.pronto && !this.indo && this.lig) this.pedeTudo(); }
      if (this.lig && this.vez && t - this.ouviu > SUMIU){ this.ouviu = t; this.tenta(this.vez.id); } // está com a vez e não dá sinal há tempo demais
    }
    if (!this.resumiu && !this.resumindo && this.V && t - (this.resT || (this.resT = t)) > 1200){ this.resT = t; if (this.livre()) this.resume(); }
    this.selT = (this.selT || 0) - dt; if (this.selT <= 0){ this.selT = .3; if (G.sel !== this.selFoi && this.lig){ this.selFoi = G.sel; this.R.child("gente/" + this.eu + "/sel").set(G.sel || null); } const o = this.outros()[0]; const id = o && o.sel || null; if (id !== this.deles || (o && o.nome) !== this.delesN){ this.deles = id; this.delesN = o && o.nome; G.efeitos.outro = id; this.o.pinta(); } }
  }
}
