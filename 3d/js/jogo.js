// Casinha 3D · a partida: monta tudo, junta a vida (regras) com o desenho e cuida de cada quadro.
import { abreArvore } from "./arvore.js?v=32";
import { WebGLRenderer, Scene, PerspectiveCamera, Color, Vector3, PCFShadowMap } from "./tres.js?v=32";
import { clamp, perseguir, difAng, paraLocal, guardado, hash, TAU } from "./base.js?v=32";
import { nivel, P, CERCAS, LOTE, temPiso, NJ1, J2, UP, ALTURA, PORAO, acima, embaixo, folhaDaLinha, VISTA, lote, andarDe, naVista, ondeSeVe, lugar, CHAO_FORA, PE_DIREITO, casaDoComeco, carrega, serializa, OX, OZ, NI, Q } from "./planta.js?v=32";
import { casaDaRua } from "./casas.js?v=32";
import { CAT, VAOS, nomeDe } from "./catalogo.js?v=32";
import { vigia } from "./nossas.js?v=32"; import { precoDe } from "./precos.js?v=32"; import { obra as obraNova } from "./resumo.js?v=32";
import { corDe } from "./tintas.js?v=32";
import { FAMILIA, CASAIS } from "./familia.js?v=32";
import { Mapa } from "./mapa.js?v=32";
import { Vida } from "./vida.js?v=32";
import { ABAS, JUNTOS } from "./acoes.js?v=32";
import { LIMITES } from "./solos.js?v=32";
import { escreveBilhete, abreBilhetes, temBilhete, chamaPraNamorar } from "./bilhetes.js?v=32";
import { aSos, posa, tapa } from "./asos.js?v=32";
import { Cortinas } from "./cortina.js?v=32";
const ALTO = { carro: 1.75 }; // onde fica a plaquinha de quem está a sós
import { abrePainel, liberado } from "./painel.js?v=32";
import { nadando } from "./piscina.js?v=32";
import { abreFaculdade } from "./campus.js?v=32";
import { facul } from "./faculdade.js?v=32";
import { abreCaderno } from "./caderno.js?v=32";
import { falta, turnoDe } from "./empregos.js?v=32";
import { doTurno } from "./tarefas.js?v=32";
import { lugarDoTrabalho, podeTurno } from "./lugares.js?v=32";
import { estuda } from "./fases.js?v=32";
import { dizLaco } from "./lacos.js?v=32";
import { jeito } from "./rua.js?v=32";
import { U } from "./materiais.js?v=32";
import { texturaDePadroes } from "./padroes.js?v=32";
import { Luz } from "./luz.js?v=32";
import { Casa } from "./casa.js?v=32";
import { caixa, noChao, naAltura, tapado } from "./mira.js?v=32";
import { Moveis, TORRADOS, SUMIDOS, decoraParedes, situa } from "./moveis.js?v=32";
import { Garagem, abreCarro } from "./garagem.js?v=32";
import { naRuaDoCarro } from "./carro.js?v=32";
import { Bicharada } from "./bicharada.js?v=32";
import { abreBichos, abreBicho } from "./adocao.js?v=32";
import { ficha as bichinho, dizBicho } from "./bichos.js?v=32";
import { em, queimados, sumidos } from "./apuros.js?v=32";
import { fase, dizIdade } from "./idades.js?v=32";
import { Camera } from "./camera.js?v=32";
import { Pessoa } from "./gente.js?v=32";
import { Efeitos } from "./efeitos.js?v=32";
import { Enfeites } from "./enfeites.js?v=32";
import { Ceu } from "./ceu.js?v=32";
import { guardaChuva, agora as tempoAgora } from "./clima.js?v=32";
import { Desempenho, NIVEIS, JUIZO, aparelho } from "./desempenho.js?v=32";
import { Tela, faixa } from "./tela.js?v=32";
import { Obra } from "./obra.js?v=32";
import { escolheComeco, escolheGente, comeca } from "./comeco.js?v=32";
import { abreCarteira, pintaCarteira } from "./carteira.js?v=32";
import { abreLoja, pintaLoja } from "./loja.js?v=32";
import { veste as vesteLoja, temLoja, dentro } from "./negocio.js?v=32";
import { abreSonho, pintaSonho } from "./sonhar.js?v=32";
import { abreDia, pintaDia } from "./dia.js?v=32";
import { abreAgenda, pintaAgenda } from "./agenda.js?v=32";
import { pertoDe } from "./limpeza.js?v=32";
import { abreLembrancas } from "./lembrar.js?v=32";
import { sobre, guarda } from "./memorias.js?v=32";
import { pode as sonha, atual as sonhoDe } from "./sonhos.js?v=32";
import { familiaNova, nasce, daVida } from "./fichas.js?v=32";
import { som } from "./som.js?v=32";
import { Bairro } from "./bairro.js?v=32";
import { abreDois, abreJanela } from "./dois.js?v=32";

const $ = id => document.getElementById(id), respira = () => new Promise(r => setTimeout(r, 0)), G = {}; const cv = $("cena");

function veste(ficha, n){ const r = ficha.roupas && ficha.roupas[n || 0]; return Object.assign({}, ficha.ap, r); }
// na água: camiseta sem manga e short, pé no chão
// no banho de verdade ninguém fica de roupa: vai só de espuma. Na piscina e no mar, roupa de banho
function deEspuma(ap){ return Object.assign({}, ap, { cima: { t: "regata", c: "#ffffff", espuma: 1 }, baixo: { t: "short", c: "#ffffff" }, sapato: ap.pele, sola: ap.pele, meia: ap.pele, relogio: null, chapeu: null }); }
function deBanho(ap){ return Object.assign({}, ap, { cima: { t: "regata", c: ap.cima.c }, baixo: { t: "short", c: ap.cima.c2 || (ap.baixo && ap.baixo.c) || "#3f62b0" }, sapato: ap.pele, sola: ap.pele, meia: null }); }
function abreCasa(){ const t = guardado.le("casa"); if (t) try { return carrega(t); } catch (e){ console.warn("casa guardada não abriu", e); guardado.grava("casa-antes", t); } return casaDoComeco(); }
// família guardada antes de existir vizinho não tem a lista de quem é da casa: são os três de sempre
function estadoGuardado(){ try { const e = JSON.parse(guardado.le("familia")), ids = e && (Array.isArray(e.fam) ? e.fam : FAMILIA.map(f => f.id)); if (e && e.v === 1 && ids.length && ids.every(id => e.p[id] && Number.isFinite(e.p[id].x))) return e; } catch (x){} return null; }

// a primeira manhã: a família que acabou de ser criada, ou a que já vem pronta
function familia(q, inicio){ if (q) try { const L = familiaNova(q); return comeca(nasce(Vida.nova(L), L, q.lacos), inicio); } catch (e){ console.warn("a família criada não abriu", e); } return comeca(Vida.nova(FAMILIA, CASAIS), inicio); }
function mudaGente(id){ if (G.teste || G.morto || G.criando || emObra() || naRua() || G.vida.pede) return; if (G.vida.e.onde) return G.tela.aviso("casinha", "Pra mudar a família, voltem pra casa primeiro"); salva(); import("./criador.js?v=32").then(c => c.editaFamilia(G, manda, id || G.sel)).catch(e => { console.warn(e); G.criando = false; G.tela.aviso("raio", "O criador não abriu. Tente de novo"); }); }

// jogando a dois, quem escolheu o seu personagem comanda só ele, e as crianças. Os outros adultos são de quem está do outro lado
const meu = () => G.dois ? G.dois.meu : null, posso = id => { const m = meu(); if (!m || id === m) return true; const f = G.vida.ficha(id); return !f || f.idade !== "adulto"; };
const naoPosso = id => { G.tela.aviso("dois", "Você cuida de " + G.vida.nome(meu()) + ". Pra comandar " + G.vida.nome(id) + ", mude em Jogar a dois"); return false; };
const MEUS = new Set(["fazer", "ir", "cancelar", "roupa", "bilhetinho"]);
function mudaMeu(){ if (posso(G.sel)) return; G.sel = meu(); guardado.grava("quem", G.sel); G.pintar = 1; G.suja = 5; }
const bilhetes = () => ({ vida: G.vida, manda, ap: G.dois && G.dois.ap });
function trocaRoupa(id, m){ if (G.teste || G.morto || G.criando || emObra() || naRua() || G.vida.pede) return; import("./criador.js?v=32").then(c => c.escolheRoupa(G, manda, id, m)).catch(e => { console.warn(e); G.criando = false; G.tela.aviso("raio", "O guarda-roupa não abriu. Tente de novo"); }); }

async function abre(){
  let r; try { r = new WebGLRenderer({ canvas: cv, antialias: guardado.le("nivel") !== "leve", powerPreference: "high-performance", stencil: false }); } catch (e){ window.casinhaErro("Este aparelho não conseguiu ligar o 3D. Atualize o navegador ou confira se a aceleração de vídeo está ligada nas configurações dele."); return; }
  G.r = r; r.shadowMap.enabled = true; r.shadowMap.type = PCFShadowMap; r.setPixelRatio(1); const gl = r.getContext(); let placa = ""; try { const x = gl.getExtension("WEBGL_debug_renderer_info"); placa = String(gl.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : gl.RENDERER)); } catch (e){}
  await respira(); const cena = G.cena = new Scene(); cena.background = new Color("#92d6cd"); U.uPadroes.value = texturaDePadroes(Math.min(4, r.capabilities.getMaxAnisotropy())); await respira();
  G.dois = await abreDois(t => { const p = $("abrindo"); if (p) p.textContent = t; }); const nova = !guardado.sala && !estadoGuardado(), feita = nova ? await escolheGente() : null, inicio = nova ? await escolheComeco() : null; abreCasa(); const casa = G.casa = new Casa(); cena.add(casa.grupo); await respira(); const moveis = G.moveis = new Moveis(); cena.add(moveis.grupo); G.luz = new Luz(cena); G.efeitos = new Efeitos(cena); G.enfeites = new Enfeites(casa.baixo); G.cortinas = new Cortinas(cena); G.bichos = new Bicharada(cena); G.garagem = new Garagem(casa.baixo); G.ceu = new Ceu(cena, casa.baixo); G.mapa = new Mapa(P.moveis, CERCAS); monta(); await respira();
  const vida = G.vida = new Vida(FAMILIA, G.mapa, estadoGuardado() || familia(feita, inicio), Math.random, { rua: 1 }); if (G.dois) vida.travado = true; G.bonecos = new Map(); G.guardados = new Map(); G.fotos = new Map(); for (const p of vida.gente){ corpoDe(p.id); await respira(); } arrumaGente();
  const s = guardado.le("quem"), so = vida.daqui(); G.sel = so.some(p => p.id === s) ? s : so[0].id;
  let pego = null; const dono = () => naRua() ? G.bairro : emObra() ? G.obra : null; G.cam = new Camera(cv, { toque: (x, y, e) => naRua() ? null : emObra() ? G.obra.toque(x, y, e) : toque(x, y, e), paira: (x, y) => { const d = dono(); if (d) d.paira(x, y); else G.mouse = x < 0 ? null : [x, y]; }, pega: () => { G.mouse = null; G.tela.etiqueta(null); }, agarra: (x, y, e) => { pego = dono(); return !!pego && pego.agarra(x, y, e); }, cheia: () => emObra() && !!G.obra.mao, leva: (x, y, e) => pego && pego.leva(x, y, e), solta: (x, y, e) => pego && pego.solta(x, y, e), presa: naRua, roda: (dx, dy) => { if (!naRua()) return false; G.bairro.roda(dx, dy); return true; } }); G.des = new Desempenho(aplicaNivel, placa); G.placa = placa;
  G.tela = new Tela({ vida, manda, escolhe, desempenho: G.des, gira: d => { G.cam.gira(-d * Math.PI / 4); }, zoom: f => G.cam.zoom(f), paredes: () => { const o = ["auto", "baixas", "inteiras"]; casa.modo = G.modoParede = o[(o.indexOf(casa.modo) + 1) % 3]; guardado.grava("paredes", casa.modo); G.suja = 60; }, constroi, rua, agenda: q => abreAgenda({ vida, manda, foto, sala: () => G.dois && { ap: G.dois.ap, nome: G.dois.nome } }, q), dia: () => abreDia({ vida: G.vida, manda, foto }, G.sel), sonho: () => abreSonho({ vida, manda, foto }, G.sel), volta: () => G.vida.e.fer && G.vida.e.onde ? rua() : manda({ t: "voltar" }), cima: () => G.obra.cima(), noite: () => { G.obra.noite = !G.obra.noite; G.luzT = 0; G.suja = 40; }, foto, dois: () => abreJanela(G), foto3: fotografia, sala: () => G.dois, segue: () => segue(!G.cam.seguir), olha: id => { G.cam.seguir = () => G.vida.de.get(id); if (G.cam.gd > 14) G.cam.gd = 11; }, centro: () => centro(), andar: a => vista(a), testa, din: quem => abreCarteira({ vida, manda, foto, loja }, quem), familia: () => mudaGente(), painel: () => abrePainel({ vida: G.vida, manda, sel: () => G.sel }), temPainel: () => liberado(G.vida), recomeca: () => { try { const q = daVida(G.vida); guardado.grava("personagens-antes", JSON.stringify(q)); } catch (e){ console.warn(e); } guardado.grava("familia", null); guardado.grava("comeco", null); guardado.grava("personagens", null); G.semSalvar = true; location.reload(); }, fechou: () => { G.preso = null; } });
  const pw = guardado.le("paredes"); if (["auto", "baixas", "inteiras"].includes(pw)) casa.modo = pw; G.modoParede = casa.modo; $("tela").hidden = false; tamanho(true); addEventListener("resize", () => tamanho(true)); if (typeof ResizeObserver === "function") G.mede = new ResizeObserver(() => tamanho()); if (G.mede) G.mede.observe(document.querySelector(".familia"));
  centro(true); { const p = vida.de.get(G.sel); if (p) vista(andarDe(p.z)); } atualizaCasa(0, true); await respira(); retratos(); teclado(); addEventListener("pagehide", salva); document.addEventListener("visibilitychange", () => { if (document.hidden) salva(); G.ant = 0; G.des.pula(); }); cv.addEventListener("webglcontextlost", e => { e.preventDefault(); salva(); window.casinhaAbriu = false; $("abre").classList.remove("foi"); window.casinhaErro("O vídeo do aparelho deu uma travada. Recarregue a página pra voltar: a família está guardada."); G.morto = true; }); cv.addEventListener("webglcontextrestored", () => location.reload());
  som.liga(G); window.casinhaAbriu = true; $("abre").classList.add("foi"); setTimeout(() => $("abre").remove(), 600); const viu = guardado.le("viu"); if (viu !== "2") G.tela.dica(matchMedia("(pointer: coarse)").matches, () => guardado.grava("viu", "2"), viu === "1"); setTimeout(adianta, 4000); vigia(G, { manda }); if (G.dois) G.dois.comeca(G, { monta, salva, aviso: (ic, t) => G.tela.aviso(ic, t), emObra, saiObra: () => { if (emObra()) G.obra.sai(); }, pinta: () => G.tela.pintaDois(), mudaMeu, manda, som: () => som.toque("reacao") }); if (G.dois) setTimeout(() => import("./album.js?v=32").then(A => A.sobe(G)).catch(() => {}), 9000); mudaMeu(); G.tela.pintaDois(); if (inicio === "terreno") constroi(); requestAnimationFrame(quadro);
}

// ---- a casa mudou (ou acabou de abrir): refaz tudo que sai da planta. na = Set de peças que estão na mão de quem constrói
// obra = no meio da construção: só o desenho, que a luz vem logo depois (resto) e a família só volta no fim
function torra(){ const q = G.vida ? queimados(G.vida) : "", s = G.vida ? sumidos(G.vida) : ""; if (q === (G.torra || "") && s === (G.sumiu || "")) return false; G.torra = q; G.sumiu = s; TORRADOS.clear(); SUMIDOS.clear(); for (const id of q.split(",")) if (id) TORRADOS.add(id); for (const id of s.split(",")) if (id) SUMIDOS.add(id); return true; }
// o que o ladrão levou sai da planta de vez. Só quem está simulando faz isso, e com a casa de vocês aberta
function perde(){
  const v = G.vida, e = v.e, L = e.levado; if (!L || v.longe || v.travado || e.onde || G.nossa || emObra() || (G.dois && G.dois.deOutro())) return; e.levado = null; if (!P.moveis.some(m => L.includes(m.id))) return;
  const antes = serializa(), o = JSON.parse(antes); P.moveis = P.moveis.filter(m => !L.includes(m.id)); const t = serializa(); try { carrega(t); } catch (x){ console.warn("tirar o que levaram", x); carrega(antes); return; } guardado.grava("casa", t); monta(); if (G.dois) G.dois.gravou(t); salva();
}
// que andar está na tela (cada aparelho olha o seu)
const vePiso = a => !a || P.tem[a] || (emObra() && !P.solo && (a !== 2 || P.tem[1])); // no Construir dá pra ir a um andar que ainda não existe
function vista(a){
  if (!vePiso(a)) a = 0; if (VISTA.a === a) return; const ob = emObra(), c = G.cam, de = VISTA.a; if (ob) G.obra.usa(G.obra.f); VISTA.a = a; const d = (a - de) * UP; if (c){ c.z += d; c.gz += d; } G.casa.vista(a); G.moveis.vista(a); G.luz.prepara(P.moveis, P.lampadas); G.luzT = 0; G.preso = G.sobre = null; if (G.tela) G.tela.fechaMenu(); if (ob) G.obra.andar(a); if (G.r) G.r.shadowMap.needsUpdate = true; G.pintar = 1; G.suja = Math.max(G.suja || 0, 20);
}
G.vista = vista;
function monta(na, obra, soMoveis){
  if (!vePiso(VISTA.a)) vista(0);
  torra(); situa(P.moveis); if (!soMoveis) G.casa.refaz((m, andar) => decoraParedes(m, na, andar)); G.moveis.refaz(P.moveis, obra ? null : P.lampadas); if (G.r) G.r.shadowMap.needsUpdate = true; G.sombraT = 0; G.suja = Math.max(G.suja || 0, 20); if (obra) return;
  G.luz.prepara(P.moveis, P.lampadas); G.luzT = 0; G.mapa.refaz(P.moveis, P.solo ? LIMITES[P.solo] : CERCAS); G.efeitos.refaz(); if (G.vida) G.vida.casaMudou();
}
function resto(){ const M = G.obra && G.obra.mao, na = M && M.ids, sem = l => na ? l.filter(q => !na.has(q.id)) : l, ls = sem(P.lampadas); G.luz.prepara(sem(P.moveis), ls); G.moveis.claroes(ls); G.luzT = 0; G.r.shadowMap.needsUpdate = true; G.suja = Math.max(G.suja || 0, 4); }
// ---- os corpos: um pra cada pessoa que está no terreno. Quem vai embora fica guardado, pra voltar outro dia sem refazer
function corpoDe(id){
  let b = G.bonecos.get(id); if (b) return b; const p = G.vida.de.get(id), f = G.vida.ficha(id), n = p ? p.s.roupa || 0 : 0; b = G.guardados.get(id); if (!b){ b = new Pessoa(Object.assign({}, f, { ap: veste(f, n) })); b.roupa = String(n); b.etapa = fase(f); b.rv = f.rv || 0; } if (!p){ G.guardados.set(id, b); return b; }
  G.guardados.delete(id); G.bonecos.set(id, b); G.cena.add(b.grupo); b.grupo.visible = !emObra(); if (G.nivel) sombraDe(b); p.mudou = 1; return b;
}
// os vizinhos que ainda não apareceram vão sendo montados um por um, nas folgas: ninguém engasga na hora que a campainha toca
function adianta(){
  if (G.morto) return; const v = G.vida, agora = !document.hidden && !G.teste && !emObra() && !G.cam.dedos.size, id = !agora ? null : v.rua.moradores().find(i => !G.bonecos.has(i) && !G.guardados.has(i)); if (id){ corpoDe(id); G.des.pula(); } setTimeout(adianta, id || !agora ? 1500 : 20000);
}
function sombraDe(b){ const N = NIVEIS[G.nivel]; b.malha.castShadow = N.viva; b.maos.E.castShadow = b.maos.D.castShadow = b.maos.C.castShadow = N.viva; b.sombra.visible = !N.viva; }
function arrumaGente(){
  const v = G.vida; G.vv = v.versao; for (const M of [G.bonecos, G.guardados]) for (const [id, b] of M){ // cresceu ou envelheceu: corpo novo, retrato novo
    const f = v.ficha(id); if (!f || (b.etapa === fase(f) && b.rv === (f.rv || 0))) continue; const p = v.de.get(id), n = p ? p.s.roupa || 0 : 0, virou = b.etapa !== fase(f); b.etapa = fase(f); b.rv = f.rv || 0; b.ficha = Object.assign({}, f, { ap: veste(f, n) }); b.roupa = String(n); b.monta(b.ficha.ap); G.fotos.delete(id); if (M === G.bonecos){ if (G.nivel) sombraDe(b); if (virou) G.efeitos.festa(p || b.grupo.position); }
  }
  for (const p of v.gente) corpoDe(p.id); for (const [id, b] of G.bonecos) if (!v.de.has(id)){ G.cena.remove(b.grupo); G.bonecos.delete(id); G.guardados.set(id, b); }
  if (!G.tela) return; if (G.tela.refaz()) retratos(); const L = v.daqui(); if (L.length && !L.some(p => p.id === G.sel)) G.sel = (L.find(p => posso(p.id)) || L[0]).id; G.pintar = 1;
}
const emObra = () => !!G.obra && G.obra.on, naRua = () => !!G.bairro && G.bairro.on;
// ---- a rua e as visitas. A planta de vocês fica em G.nossa enquanto a família está na casa dos outros
function bairro(){ return G.bairro || (G.bairro = new Bairro(G, { manda, foto, tamanho, salva, muda, loja })); }
function loja(){ abreLoja({ vida: G.vida, manda, foto }); }
function rua(){ if (G.teste || G.morto || !G.vida || emObra() || G.vida.pede) return; bairro().entra(); }
function muda(q){
  const v = G.vida, longe = !!v.longe; if (!G.nossa) G.nossa = serializa(); if (!longe) v.parte(); vesteLoja(v); if (q.casa) casaDaRua(q.casa).faz(); else { carrega(G.nossa); G.nossa = null; } monta(); if (!longe) v.pousa(); if (G.dois) G.dois.chegou(q); arrumaGente(); if (!longe && (q.casa || !v.e.vel)) v.e.vel = 1; G.cam.seguir = null; centro(true); atualizaCasa(0, true); G.tela.pinta(G.sel, G.casa.modo, false, G.des.juizo()); salva();
}
function constroi(){ if (G.teste || G.morto || !G.vida || naRua()) return; if (G.vida.e.onde) return G.tela.aviso("martelo", "Pra construir, voltem pra casa primeiro"); if (G.vida.e.fogo) return G.tela.aviso("fogo", "Primeiro apaguem o fogo"); if (G.vida.e.roubo) return G.tela.aviso("mascara", "Agora não: tem ladrão em casa"); if (G.dois && !G.dois.minhaObra) return G.dois.pedeObra(constroi); if (!G.obra){ G.obra = new Obra(G, { monta, resto, tamanho, centro, gravou: t => G.dois && G.dois.gravou(t), saiu: () => { if (!G.dois) return; const a = G.obra.era; if (a) obraNova(G.vida, Object.assign({ agora: P.gasto || 0 }, a), P.moveis.filter(m => CAT[m.t]).map(m => ({ id: m.id, t: m.t, preco: precoDe(m) })), m => CAT[m.t].nome); G.dois.largaObra(); } }); if (G.mede) G.mede.observe(document.querySelector(".oPainel")); } salva(); const era = { gasto: P.gasto || 0, ids: new Set(P.moveis.map(m => m.id)) }; G.obra.era = era; G.obra.entra(); }
// o pedaço do terreno que interessa: a casa; sem casa, o terreno
function area(){ let r = null; if (P.solo || G.vida && G.vida.e.onde && G.vida.e.onde.casa === "praca") return [LOTE.x0 + 1, LOTE.z0 + 1, LOTE.x1 - 1, LOTE.z1 - 1]; const L = lote(), c = P.tem[VISTA.a] ? VISTA.a : 0, dz = (VISTA.a - c) * UP; P.piso.forEach((s, k) => { if (!s || folhaDaLinha(k / NI | 0) !== c) return; const x = OX + k % NI * Q, z = OZ + (k / NI | 0) * Q + dz; r = r ? [Math.min(r[0], x), Math.min(r[1], z), Math.max(r[2], x + Q), Math.max(r[3], z + Q)] : [x, z, x + Q, z + Q]; }); return r || [L.x0 + 1.5, L.z0 + 1.5, L.x1 - 1.5, L.z1 - 2]; }

// ---- tamanho da tela, qualidade e enquadramento
function tamanho(ja){ const w = innerWidth, h = innerHeight; G.w = w; G.h = h; if (!G.cam) return; const ob = emObra(), f = document.querySelector(ob ? ".oPainel" : ".familia").getBoundingClientRect(), tel = w < 560 || (w <= 700 && h > 500); G.cam.tamanho(w, h); if (naRua()) G.bairro.tamanho(ja); G.cam.margens(tel ? { l: 0, r: 0, t: ob ? 72 : 66, b: Math.max(0, h - f.top) } : { l: 0, r: 60, t: ob ? 40 : 56, b: Math.max(0, h - f.top) * (ob ? 1 : .62) }, ja); resolucao(); G.suja = Math.max(G.suja || 0, 5); }
function resolucao(){ const N = NIVEIS[G.nivel || "media"], px = Math.min(devicePixelRatio || 1, N.px) * (G.escala || 1); if (Math.abs(px - (G.px || 0)) > .004 || G.rw !== G.w || G.rh !== G.h){ G.px = px; G.rw = G.w; G.rh = G.h; G.r.setPixelRatio(px); G.r.setSize(G.w, G.h, false); } }
function aplicaNivel(n, e){
  const N = NIVEIS[n], s = G.luz.sol; G.nivel = n; G.escala = e; if (G.w) resolucao(); s.castShadow = !!N.sombra; if (N.sombra && s.shadow.mapSize.x !== N.sombra){ s.shadow.mapSize.set(N.sombra, N.sombra); if (s.shadow.map){ s.shadow.map.dispose(); s.shadow.map = null; } } G.r.shadowMap.autoUpdate = N.viva; G.r.shadowMap.needsUpdate = true; G.sombraT = 0; for (const b of G.bonecos.values()) sombraDe(b); G.suja = 10;
}
function centro(ja){ const tel = G.w <= 700 && G.h > G.w; if (ja){ G.cam.gaz = tel ? 1.12 : .62; G.cam.gel = tel ? .86 : .78; } const [a, b, c, d] = area(); G.cam.enquadra(tel ? [a + .2, b + .2, c - .2, d + .4] : [a - .6, b - .4, c + .8, d + .8], ja); }
function segue(liga){ G.cam.seguir = liga ? () => G.vida.de.get(G.sel) : null; if (liga && G.cam.gd > 20) G.cam.gd = 15; }
function escolhe(id, botao){ const p = G.vida.quem(id); if (!p || !p.nosso) return; if (!posso(id)) return naoPosso(id); if (p.longe){ G.sel = id; guardado.grava("quem", id); G.pintar = 1; return; } const igual = id === G.sel; G.sel = id; guardado.grava("quem", id); if (!naVista(p.z)) vista(andarDe(p.z)); const v = G.cam.naTela(G.v3.set(p.x, p.y + .8, p.z)); if ((igual && botao) || v[0] < 30 || v[0] > G.w - 30 || v[1] < 60 || v[1] > G.h - G.cam.margem.b){ const s = G.cam.seguir; G.cam.gx = p.x; G.cam.gz = p.z; if (igual && botao) G.cam.gd = Math.min(G.cam.gd, 14); G.cam.seguir = s; } G.pintar = 1; G.suja = 5; }
function manda(c){ if (MEUS.has(c.t) && c.p && !posso(c.p)) return naoPosso(c.p); if (G.dois && G.dois.dono && G.dois.ocupada(c)) return false; const k = G.vida.aplicar(c); G.pintar = 1; G.suja = 5; return k; }
function salva(){ if (!G.vida || G.semSalvar || G.teste || (G.dois && !G.dois.dono)) return; const ob = emObra(), e = G.vida.e, vel = e.vel; if (ob){ e.vel = G.obra.vel; G.obra.salva(); } const t = G.vida.salva(); guardado.grava("familia", t); if (G.dois) G.dois.guarda(t); e.vel = vel; } // construindo, o relógio está parado só por enquanto

// ---- quem está embaixo do dedo: gente, móvel ou chão
function pega(px, py, dedo){
  const ra = G.cam.raio(px, py), fo = dedo ? .1 : .02; let r = null, t = 1e9;
  for (const p0 of G.vida.gente){ let p = p0; if (p.some || p.esc < .5 || aSos(p)) continue; const ds = ondeSeVe(p); if (!ds) continue; if (ds[0]) p = Object.create(p0, { z: { value: p0.z + ds[0] }, y: { value: p0.y + ds[1] } }); if (p.idade === "bebe"){ const v = G.vida.visual(p0), k = caixa(ra, { x: v.x, z: v.z + ds[0], ry: 0 }, .5 + fo, p.vaga ? .5 : .62, .5 + fo, v.y + ds[1] + (p.vaga ? .5 : 0)); if (k != null && k - .7 < t){ t = k - .7; r = { pessoa: p.id }; } continue; } if (nadando(p0)){ const q = G.vida.visual(p0); p = Object.create(p, { x: { value: q.x }, z: { value: q.z + ds[0] } }); } const po = p.vaga ? p.vaga.pose : "pe", h = (p.idade === "bebe" ? .72 : p.idade === "crianca" ? 1.18 : p.idade === "jovem" ? 1.62 : 1.72) * (po === "senta" || po === "balanco" ? .82 : po === "chao" ? .55 : 1), k = po === "deita" ? caixa(ra, { x: p.x, z: p.z, ry: p.ry }, .75, .5, 1.7, p.y + .45) : caixa(ra, { x: p.x, z: p.z, ry: p.ry }, .5 + fo, h, .5 + fo, p.y); if (k != null && k - .5 < t){ t = k - .5; r = { pessoa: p.id }; } }
  if (!G.vida.e.onde) for (const q of G.vida.e.bpos || []){ const f = bichinho(G.vida, q[0]), ds = ondeSeVe({ x: q[1], z: q[2], y: q[3] }); if (!f || !ds) continue; const gt = f.e === "gato", k = caixa(ra, { x: q[1], z: q[2] + ds[0], ry: q[4] }, (gt ? .26 : .32) + fo * 1.5, gt ? .36 : .46, (gt ? .46 : .6) + fo, q[3] + ds[1]); if (k != null && k - .3 < t){ t = k - .3; r = { bicho: q[0] }; } }
  const cr = VISTA.a !== PORAO && G.garagem.lugar, kr = cr && caixa(ra, { x: cr.x, z: cr.z + VISTA.a * UP, ry: 0 }, cr.w + fo, 1, cr.d + fo, -ALTURA[VISTA.a]); if (kr != null && cr && kr < t){ t = kr; r = { carro: 1 }; }
  for (const m of P.moveis){ const c = CAT[m.t]; if (c.chao || c.parede || SUMIDOS.has(m.id) || !naVista(m.z)) continue; const k = m.t === "arvore" ? caixa(ra, m, 1.9, 2.7, 1.9, m.y + .9) : caixa(ra, m, m.w + fo, m.h, m.d + fo, m.y); if (k != null && k < t){ t = k; r = { movel: m.id }; } }
  let [kc, x, z] = noChao(ra); if (VISTA.a && lugar(x, z) < 0 && !temPiso(x, z)){ if (VISTA.a === PORAO) return tapado(ra, t, G.casa.cortes) ? null : r; [kc, x, z] = naAltura(ra, CHAO_FORA - ALTURA[VISTA.a]); z -= UP * VISTA.a; if (lugar(x, z) >= 0) return tapado(ra, t, G.casa.cortes) ? null : r; if (kc < t) return tapado(ra, kc, G.casa.cortes) ? null : x > LOTE.x0 && x < LOTE.x1 && z > LOTE.z0 && z < LOTE.z1 ? { chao: [x, z] } : null; return r; } const LT = lote(); if (kc < t){ t = kc; r = x > LT.x0 && x < LT.x1 && z > LT.z0 && z < LT.z1 ? { chao: [x, z] } : null; }
  return tapado(ra, t, G.casa.cortes) ? null : r;
}
function toque(x, y, e){
  if (G.teste) return; const T = G.tela, V = G.vida, a = pega(x, y, e.tipo !== "mouse"); if (!a) return T.fechaMenu(); if (V.de.has(G.sel) && V.de.get(G.sel).idade === "bebe"){ const q = V.nossos().filter(q => q.idade !== "bebe" && posso(q.id)).sort((a, b) => (b.idade === "adulto") - (a.idade === "adulto") || a.dormindo - b.dormindo)[0]; if (q) escolhe(q.id); } const p = V.de.get(G.sel), faz = o => ({ nome: o.nome, ic: o.ic, pode: o.pode, motivo: o.motivo, certeza: o.certeza, sim: o.sim, fn: () => o.a === "asos" ? chamaPraNamorar(bilhetes(), p.id, o.com) : (JUNTOS[o.a] || 0).janela ? escreveBilhete(bilhetes(), p.id, o.com) : o.a === "roupa" && !V.e.onde ? trocaRoupa(p.id, o.m) : manda({ t: "fazer", p: p.id, a: o.a, m: o.m, com: o.com, b: o.b }) });
  if (!p){ const w = V.onde(G.sel); return T.menu(V.nome(G.sel), [...(V.ficha(G.sel) && V.e.p[G.sel] ? irJunto({ id: G.sel, f: V.ficha(G.sel) }) : []), ...V.nossos().filter(q => posso(q.id)).map(q => ({ nome: "Comandar " + q.nome, ic: "certo", fn: () => escolhe(q.id) }))], x, y, { so: 1, sub: w ? w.nome + ". " + w.volta : "", diz: V.vazia() ? "Todo mundo saiu. O tempo corre até alguém voltar." : "" }); }
  if (a.chao){ const vai = () => manda({ t: "ir", p: p.id, x: a.chao[0], z: a.chao[1] }); if (e.botao === 2) return vai(); G.preso = null; const V2 = pertoDe(V, a.chao[0], a.chao[1]) ? V.opcoes(p.id, { eu: 1 }).filter(o => o.a === "varrer").map(faz) : []; return T.menu("Chão", [...V2, { nome: p.nome + " vem pra cá", ic: "pes", fn: vai }], x, y); }
  if (a.carro) return T.menu("Nosso carro", [...(V.e.onde ? [] : [{ nome: "Dar uma volta", ic: "carro", fn: () => abreCarro(doCarro()) }]), ...V.opcoes(p.id, { carro: 1 }).map(faz), ...(V.e.onde ? [] : [{ nome: "Pintar ou vender", ic: "pincel", fn: () => abreCarro(doCarro()) }])], x, y, { sub: V.e.saiu ? naRuaDoCarro(V) : V.e.carro.suj > 55 ? "Bem sujinho" : "" });
  if (a.bicho){ const f = bichinho(V, a.bicho); return T.menu(f.nome, [...V.opcoes(p.id, { bicho: f.id }).map(faz), { nome: "Como está " + f.nome, ic: "pata", fn: () => abreBicho(dosBichos(), f.id) }], x, y, { sub: dizBicho(f) }); }
  if (a.pessoa){ const q = V.de.get(a.pessoa); if (q === p) return T.menu(p.nome, [...(V.e.onde || p.idade === "crianca" && !V.e.bic ? [] : [{ nome: (V.e.bic || []).length ? "Nossos bichinhos" : "Adotar um bichinho", ic: "pata", fn: () => abreBichos(dosBichos()) }]), ...(V.e.onde || p.idade !== "adulto" ? [] : [{ nome: V.e.carro ? "Nosso carro" : "Comprar um carro", ic: "carro", fn: () => abreCarro(doCarro()) }]), ...noTurno(p).map(faz), ...sonhar(p), diaDe(p), ...trabalho(p), ...estudar(p), ...irJunto(p), lembrar(p), daFamilia(p.id), ...(temBilhete(V, p.id) ? [{ nome: "Bilhetes guardados", ic: "carta", fn: () => abreBilhetes(bilhetes(), p.id) }] : []), { nome: "Mudar a aparência", ic: "espelho", fn: () => mudaGente(p.id) }, ...V.opcoes(p.id, { eu: 1 }).map(faz)], x, y, { sub: dizTurno(p) || dizIdade(V, p.id) }); const ops = V.opcoes(p.id, { pessoa: q.id }); return T.menu(q.nome, q.idade === "bebe" ? q.nosso ? [daFamilia(q.id), { nome: "Mudar a aparência", ic: "espelho", fn: () => mudaGente(q.id) }] : [] : q.nosso ? [...(posso(q.id) ? [{ nome: "Comandar " + q.nome, ic: "certo", fn: () => escolhe(q.id) }] : []), daFamilia(q.id)] : V.conhece(p, q) && !q.f.servico && !q.f.lugar ? [lembrar(q), daFamilia(q.id)] : [], x, y, Object.assign(quemE(p, q), { abas: ABAS.map(([id, nome]) => [id, nome, ops.filter(o => o.cat === id).map(faz)]).filter(a => a[2].length) })); }
  const m = V.mv.get(a.movel), ops = V.opcoes(p.id, { movel: m.id }); G.preso = m.n; T.menu(nomeDe(m), [...ops.map(faz), ...(m.t === "lago" && V.e.peixes ? [{ nome: "Ver o caderno de peixes", ic: "peixe", fn: () => abreCaderno({ vida: V }) }] : [])], x, y, { sub: { quebrado: "Precisa de conserto", queimado: "Queimou", fogo: "Pegando fogo!", semluz: "Sem luz: tem conta atrasada" }[em(V, m.id)] || "" });
}
const doCarro = () => ({ vida: G.vida, manda, posso, quem: G.sel, fotoCarro });
const dosBichos = () => ({ vida: G.vida, manda, fotoBicho });
const sonhar = p => sonha(G.vida, p.id) ? [{ nome: sonhoDe(G.vida, p.id) ? "Ver o sonho de vida" : "Escolher um sonho", ic: "estrela", fn: () => abreSonho({ vida: G.vida, manda, foto }, p.id) }] : [];
const daFamilia = id => ({ nome: "Árvore da família", ic: "arvoregen", fn: () => abreArvore({ vida: G.vida, foto }, id) });
const diaDe = p => ({ nome: "Desejos e habilidades", ic: "sol", fn: () => abreDia({ vida: G.vida, manda, foto }, p.id) });
const lembrar = p => ({ nome: p.nosso ? "O que pensa e lembra" : "O que vocês sabem de " + p.nome, ic: "nuvem", fn: () => abreLembrancas({ vida: G.vida, foto }, p.id) });
const estudar = p => p.idade === "adulto" && !G.vida.e.onde ? [{ nome: facul(G.vida, p.id) ? "Ver a faculdade" : "Fazer faculdade", ic: "livro", fn: () => abreFaculdade({ vida: G.vida, manda }, p.id) }] : [];
function trabalho(p){
  const V = G.vida; if (!V.e.din || p.idade !== "adulto" || p.f.fase === "idoso") return []; const m = falta(V, p.id), t = V.e.trab[p.id], L = [{ nome: t ? "Ver o emprego" : "Procurar emprego", ic: "carta", fn: () => abreCarteira({ vida: V, manda, foto, loja }, t ? null : p.id) }]; if (t && m != null && m < 240) L.push({ nome: "Faltar ao trabalho hoje", ic: "cama", fn: () => manda({ t: "faltar", p: p.id }) }); if (temLoja(V) && (dentro(V) || t && t.c === "loja")) L.unshift({ nome: "Ver as contas da loja", ic: "sacola", fn: loja }); return L;
}
// durante o turno, as tarefas do serviço ficam no topo do menu da própria pessoa
function noTurno(p){ const V = G.vida, on = V.e.onde, v = {}; if (!on || !(on.turno || {})[p.id]) return []; for (const m of P.moveis) for (const o of V.opcoes(p.id, { movel: m.id })) if (o.pode && !v[o.a] && doTurno(o.a)) v[o.a] = o; return Object.values(v); }
function dizTurno(p){ const on = G.vida.e.onde, t = on && (on.turno || {})[p.id]; if (!t) return ""; const n = Math.floor(t.f), h = Math.floor(t.ate / 60 % 24), m = Math.round(t.ate % 60); return (estuda(p.f) ? "Na aula" : "No turno") + " até " + h + "h" + (m ? String(m).padStart(2, 0) : "") + ". " + (n ? n + (n > 1 ? " tarefas feitas" : " tarefa feita") : "Nenhuma tarefa feita ainda"); }
// acompanhar o turno por dentro: o mesmo dia de trabalho ou de aula, só que com vocês escolhendo as tarefas
function irJunto(p){ const V = G.vida; if (!V.e.din || V.e.onde) return []; const l = lugarDoTrabalho(V, p.id), t = l && turnoDe(V, p.id), H = V.hora(); if (!t || H < t[0] - 3 || H > t[1] - 1) return []; const m = podeTurno(V, p.id); return [{ nome: estuda(p.f) ? "Ir junto pra aula" : l === "loja" ? "Ir junto pra loja" : "Ir junto pro trabalho", ic: "porta", pode: !m, motivo: m, fn: () => manda({ t: "visitar", casa: l, quem: [p.id], turno: p.id }) }]; }
// o que aparece embaixo do nome de alguém: o que ela é de quem você comanda, e o que já se sabe dela
function quemE(p, q){
  const V = G.vida, R = V.rel(p, q), pa = V.parente(p, q), conhece = V.conhece(p, q), laco = pa ? pa[0].toUpperCase() + pa.slice(1) + " de " + p.nome : R.nam ? "Namorico com " + p.nome : dizLaco(R, p.nome, q.f), L = [["Amizade", R.am, "#3fb98f"]]; if (R.casal || R.ro > .5) L.push(["Amor", R.ro, "#e2588a"]);
  const sabe = !q.nosso && V.rua ? V.rua.sabe(q.id).map(t => jeito(q.f, t)) : []; return { sub: conhece ? laco : "Ainda não se conhecem", idade: q.f.servico ? "" : dizIdade(V, q.id), diz: sabe.length ? sabe.join(", ").replace(/, ([^,]*)$/, " e $1").toLowerCase().replace(/^./, c => c.toUpperCase()) : "", laco: conhece ? L : null, lembra: conhece ? sobre(V, q.id, p.id) : "", ferida: guarda(V, q.id, p.id) };
}
function teclado(){
  addEventListener("keydown", e => { const T = e.target; if ($("ajustes").open || $("junto").open || $("trabalho").open || G.criando || G.teste || (T.closest && T.closest("input, textarea"))) return; if (naRua()) return G.bairro.tecla(e); const ob = emObra(); if (ob && G.obra.tecla(e)) return; if (e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key.toLowerCase(), emBotao = T.closest && T.closest("button"), c = G.cam; if (k === "m") return G.tela.mudaSom(); if (k === "b") return ob ? G.obra.sai() : constroi(); if (ob && " 0123fnr".includes(k)) return; if (k === "r") return rua(); if (k === "c") return fotografia(); if (k === " " && !emBotao){ e.preventDefault(); manda({ t: "vel", v: G.vida.e.vel ? 0 : G.velAnt || 1 }); } else if (k === "1" || k === "2" || k === "3") manda({ t: "vel", v: +k }); else if (k === "0") manda({ t: "vel", v: 0 }); else if (k === "q") c.gira(-.4); else if (k === "e") c.gira(.4); else if (k === "+" || k === "=") c.zoom(.85); else if (k === "-") c.zoom(1.18); else if (k === "pageup" || k === "pagedown"){ e.preventDefault(); const n = (k === "pageup" ? acima : embaixo)(VISTA.a); if (n >= 0 && vePiso(n)) vista(n); } else if (k === "f") segue(!c.seguir); else if (k === "n"){ const g = G.vida.daqui().filter(p => posso(p.id)), i = g.findIndex(p => p.id === G.sel); escolhe(g[(i + 1) % g.length].id); } else if (!emBotao && ["arrowup", "arrowdown", "arrowleft", "arrowright"].includes(k)){ e.preventDefault(); c.arrasta(k === "arrowleft" ? 60 : k === "arrowright" ? -60 : 0, k === "arrowup" ? 60 : k === "arrowdown" ? -60 : 0); } });
}

// O three só recalcula o esqueleto uma vez por número de quadro, e a sombra do desenho anterior já gastou o número atual: sem somar 1 aqui, a pessoa sai na pose (e no lugar) de antes.
function desenha(cam){ G.r.info.render.frame++; G.r.render(G.cena, cam); }

// ---- retratos: a própria pessoa fotografada num cantinho da tela, antes do quadro aparecer. L = [[id, canvas, humor de 0 a 1]]
function fotografa(L){
  const r = G.r, cena = G.cena, cam = G.camR || (G.camR = new PerspectiveCamera(15, 200 / 236, .5, 30)), bg = cena.background, W = 200, H = 236, au = r.shadowMap.autoUpdate, px = r.getPixelRatio(); if (G.w * px < W || G.h * px < H) return false; const min = G.min; G.luz.atualiza(10.5 * 60, 0, 1); const lamp = U.uLamp.value; U.uLamp.value = 0; r.shadowMap.autoUpdate = false; cena.background = null; r.setClearColor(0, 0);
  for (const [id, cv, h] of L){
    const b = corpoDe(id), g = b.grupo, solto = !g.parent; if (solto) cena.add(g); const vis = cena.children.map(c => [c, c.visible]); for (const c of cena.children) c.visible = c.isLight || c === g; const A = b.A.slice(), sv = b.sombra.visible, it = b.item, P = [g.position.x, g.position.y, g.position.z, g.rotation.y, g.scale.x]; b.sombra.visible = false; g.scale.setScalar(1); b.pose({ pose: "pe", x: 6, y: 5, z: 6, ry: .32, vel: 0, humor: h }); g.updateMatrixWorld(true);
    const x = b.ficha.idade, y = 5 + (x === "bebe" ? .47 : x === "crianca" ? .87 : x === "jovem" ? 1.29 : 1.4); cam.position.set(6.1, y + .1, x === "bebe" ? 8.6 : 9.05); cam.lookAt(6, y, 6); cam.updateMatrixWorld(); r.setViewport(0, 0, W / px, H / px); r.setScissor(0, 0, W / px, H / px); r.setScissorTest(true); r.setClearAlpha(0); r.clear(); desenha(cam);
    const c = cv.getContext("2d"); c.clearRect(0, 0, W, H); try { c.drawImage(r.domElement, 0, r.domElement.height - H, W, H, 0, 0, W, H); } catch (e){} b.A.set(A); b.segura(it); g.position.set(P[0], P[1], P[2]); g.rotation.y = P[3]; g.scale.setScalar(P[4]); b.aplica(1); b.sombra.visible = sv; for (const [c, v] of vis) c.visible = v; if (solto) cena.remove(g);
  }
  cena.background = bg; U.uLamp.value = lamp; r.shadowMap.autoUpdate = au; r.setScissorTest(false); r.setViewport(0, 0, G.w, G.h); if (min != null) G.luz.atualiza(min, 0); r.shadowMap.needsUpdate = true; G.suja = Math.max(G.suja || 0, 5); return true;
}
// a câmera do jogo: fotografa a casa como está na tela, sem os painéis, e abre a janela pra guardar no álbum
async function fotografia(){
  if (G.teste || G.morto || G.criando || emObra() || naRua() || G.vida.pede || G.clicou) return; G.clicou = true; try { const A = await import("./album.js?v=32"); if (emObra() || naRua() || G.vida.pede || G.morto) return; const f = A.tiraFoto(G, { brilho: U.uSelF, desenha, volta: () => { G.px = 0; resolucao(); desenha(G.cam.cam); G.des.pula(); } }); A.mostraNova(G, f); } catch (e){ console.warn("foto", e); G.tela.aviso("raio", "A foto não saiu. Tente de novo"); } finally { G.clicou = false; }
}
// a foto do carro pra janela
function fotoCarro(t, c, cv){
  const r = G.r, cena = G.cena, cam = new PerspectiveCamera(16, 300 / 190, .5, 40), bg = cena.background, W = 300, H = 190, au = r.shadowMap.autoUpdate, px = r.getPixelRatio(); if (G.w * px < W || G.h * px < H) return false; const min = G.min, lamp = U.uLamp.value, g = G.garagem.faz(t, c, false), vis = cena.children.map(c => [c, c.visible]); G.luz.atualiza(10.5 * 60, 0, 1); U.uLamp.value = 0; r.shadowMap.autoUpdate = false; cena.background = null; r.setClearColor(0, 0); for (const c of cena.children) c.visible = !!c.isLight; g.position.set(6, 5, 6); g.rotation.y = .95; cena.add(g); g.updateMatrixWorld(true);
  cam.position.set(6, 6.9, 13.2); cam.lookAt(6, 5.44, 6); cam.updateMatrixWorld(); r.setViewport(0, 0, W / px, H / px); r.setScissor(0, 0, W / px, H / px); r.setScissorTest(true); r.setClearAlpha(0); r.clear(); desenha(cam); const x = cv.getContext("2d"); x.clearRect(0, 0, W, H); try { x.drawImage(r.domElement, 0, r.domElement.height - H, W, H, 0, 0, W, H); } catch (e){}
  G.garagem.solta(g); for (const [c, v] of vis) c.visible = v; cena.background = bg; U.uLamp.value = lamp; r.shadowMap.autoUpdate = au; r.setScissorTest(false); r.setViewport(0, 0, G.w, G.h); if (min != null) G.luz.atualiza(min, 0); r.shadowMap.needsUpdate = true; G.suja = Math.max(G.suja || 0, 5); return true;
}
// a foto de um bichinho, com a mesma luz dos retratos. f = { e, c, k }
function fotoBicho(f, cv){
  const r = G.r, cena = G.cena, cam = G.camR || (G.camR = new PerspectiveCamera(15, 200 / 236, .5, 30)), bg = cena.background, W = 200, H = 236, au = r.shadowMap.autoUpdate, px = r.getPixelRatio(); if (G.w * px < W || G.h * px < H) return false; const min = G.min, lamp = U.uLamp.value, b = G.bichos.modelo(f), g = b.grupo, gt = f.e === "gato", vis = cena.children.map(c => [c, c.visible]); G.luz.atualiza(10.5 * 60, 0, 1); U.uLamp.value = 0; r.shadowMap.autoUpdate = false; cena.background = null; r.setClearColor(0, 0); for (const c of cena.children) c.visible = !!c.isLight; cena.add(g); g.updateMatrixWorld(true);
  const y = 5 + (gt ? .225 : .3); cam.position.set(6.12, y + .1, gt ? 8.32 : 8.85); cam.lookAt(6.02, y, 6.06); cam.updateMatrixWorld(); r.setViewport(0, 0, W / px, H / px); r.setScissor(0, 0, W / px, H / px); r.setScissorTest(true); r.setClearAlpha(0); r.clear(); desenha(cam); const c = cv.getContext("2d"); c.clearRect(0, 0, W, H); try { c.drawImage(r.domElement, 0, r.domElement.height - H, W, H, 0, 0, W, H); } catch (e){}
  b.tira(); for (const [c, v] of vis) c.visible = v; cena.background = bg; U.uLamp.value = lamp; r.shadowMap.autoUpdate = au; r.setScissorTest(false); r.setViewport(0, 0, G.w, G.h); if (min != null) G.luz.atualiza(min, 0); r.shadowMap.needsUpdate = true; G.suja = Math.max(G.suja || 0, 5); return true;
}
const DEVE = new Set(), molhado = id => /[*~]$/.test((G.bonecos.get(id) || {}).roupa || ""); // quem está no banho não troca de retrato: espera sair e se vestir
function retratos(so){ const F = G.tela.fichas.filter(f => { if (so && f.p.id !== so) return false; if (!molhado(f.p.id)){ DEVE.delete(f.p.id); return true; } DEVE.add(f.p.id); return f.h === undefined; }), h = p => G.vida.humor(p) / 100; if (F.length) fotografa(F.map(f => [f.p.id, f.cv, Math.max(.2, h(f.p))])); for (const f of F) f.h = String(faixa(h(f.p) * 100)); }
// a foto de um vizinho: tirada uma vez só, serve pra porta, pra lista da rua e pras novidades
function foto(id, cv){ let c = G.fotos.get(id); if (!c){ c = document.createElement("canvas"); c.width = 200; c.height = 236; if (!fotografa([[id, c, .75]])) return; G.fotos.set(id, c); } const x = cv.getContext("2d"); x.clearRect(0, 0, 200, 236); x.drawImage(c, 0, 0); }

const SOMBRINHAS = ["", "#ef7f6d", "#5a8fd6", "#f2b441", "#5fc4b5", "#8d74c4", "#f0648c"];
// ---- cada quadro
function atualizaCasa(dt, ja){
  perde(); if (torra()){ G.moveis.refaz(P.moveis, P.lampadas); G.r.shadowMap.needsUpdate = true; G.luzT = 0; } const v = G.vida, ob = emObra(), noite = ob ? G.obra.noite : G.teste && G.teste.min != null, min = ob ? (noite ? 21 : 11) * 60 : noite ? G.teste.min : v.e.min; G.min = min; G.luzT = (G.luzT || 0) - dt; if (G.luzT <= 0 || ja){ G.luzT = .3; G.luz.acende(noite ? new Set(P.lampadas.map(l => l.id)) : ob ? new Set() : v.luzes()); } if (G.ceu.atualiza(ja || ob ? 0 : v.travado ? 0 : v.fator() ? dt : 0, v, G.luz, G.nivel, ob ? null : G.efeitos, ob)){ G.r.shadowMap.needsUpdate = true; G.suja = Math.max(G.suja || 0, 12); } G.luz.atualiza(min, ja ? 0 : dt); G.cena.background.copy(G.luz.fundo); if (G.casa.fundo) G.casa.fundo.material.color.copy(G.luz.fundo);
  if (ob){ const s = G.obra.sel; for (const p of G.casa.portas) p.fechada = !!s && s.vao === p.v; G.casa.atualiza(G.cam.az, ja ? 0 : dt, []); G.moveis.atualiza(dt, G.t || 0, G.luz, null, G.casa.cortes); return; }
  const tr = v.trancados(); for (const p of G.casa.portas) p.fechada = tr.size > 0 && (tr.has(p.a) || tr.has(p.b)); G.casa.atualiza(G.cam.az, ja ? 0 : dt, v.e.bic && G.bichos ? v.gente.concat(G.bichos.lista) : v.gente); G.moveis.atualiza(dt, G.t || 0, G.luz, v, G.casa.cortes);
}
// fumacinha, prato na mesa, poça: só o que é do andar da tela
function filtra(g){ for (const c of g.children){ if (c.isGroup && !c.position.x && !c.position.z) filtra(c); else { const l = naVista(c.position.z) ? 0 : 1; c.traverse(o => o.layers.set(l)); } } }
function quadro(agora){
  if (G.morto) return; requestAnimationFrame(quadro); if (document.hidden) return; if (!G.ant){ G.ant = agora; return; } const ms = agora - G.ant; if (ms < 10.5) return; G.ant = agora; const t0 = performance.now(), dt = Math.min(ms / 1000, .1), v = G.vida; G.t = (G.t || 0) + dt; if (v.e.vel) G.velAnt = v.e.vel; if (G.dois) G.dois.passo(dt); som.passo(dt, G.teste ? "teste" : emObra() || naRua() ? "calma" : "vida");
  if (G.criando){ if (G.dois){ v.passo(dt); G.dois.recolhe(); } G.des.pula(); return; } if (G.teste) passoTeste(dt, ms); if (emObra()) return quadroObra(dt, ms, t0); if (v.pede && !G.teste) bairro().viaja(); if (naRua() && G.dois && G.bairro.fase === "rua" && !v.pede){ v.passo(dt); G.dois.recolhe(); if (v.versao !== G.vv) arrumaGente(); } if (naRua() && quadroRua(dt)) return; if (G.bairro && G.bairro.fase === "sobe") G.bairro.sobe(dt); const fator = v.travado ? 0 : v.fator() || (v.e.pula ? 1 : 0); v.passo(dt); if (G.dois) G.dois.recolhe(); if (v.versao !== G.vv) arrumaGente(); if (G.cam.seguir && !G.teste){ const p = G.cam.seguir(); if (p && !naVista(p.z) && Math.abs(p.y) < .1) vista(andarDe(p.z)); } const mexe = G.cam.atualiza(dt); if (mexe || fator) G.suja = Math.max(G.suja || 0, 12);
  // mouse parado em cima de alguma coisa
  if (G.mouse && !G.teste){ const m = G.mouse; G.mouseT = (G.mouseT || 0) - dt; if (G.mouseT <= 0){ G.mouseT = .06; const a = pega(m[0], m[1]); const n = a && a.movel ? v.mv.get(a.movel) : null; G.sobre = n && (CAT[n.t].vagas.length || CAT[n.t].cadeira || v.de.has(G.sel) && v.opcoes(G.sel, { movel: n.id }).length) ? n.n : null; cv.classList.toggle("mira", G.sobre != null || !!(a && (a.pessoa || a.bicho || a.carro))); G.tela.etiqueta($("menu").hidden ? a && a.carro ? "Nosso carro" : a && a.bicho ? bichinho(v, a.bicho).nome : a && a.pessoa ? v.de.get(a.pessoa).nome : G.sobre != null ? CAT[n.t].nome : null : null, m[0], m[1]); } } else G.sobre = null;
  const alvo = G.preso != null ? G.preso : G.sobre; if (alvo != null) U.uSel.value = alvo; const f0 = U.uSelF.value; U.uSelF.value = perseguir(f0, alvo != null ? 1 : 0, 14, dt); if (Math.abs(f0 - U.uSelF.value) > .004) G.suja = Math.max(G.suja || 0, 3);
  G.pintaT = (G.pintaT || 0) - dt; if (G.pintaT <= 0 || G.pintar){ G.pintaT = .16; G.pintar = 0; G.tela.pinta(G.sel, G.casa.modo, !!G.cam.seguir, G.des.juizo()); pintaCarteira(); pintaLoja(); pintaSonho(); pintaDia(); pintaAgenda(); if (!G.teste && (G.t || 0) - (G.fotoT || 0) > 1) for (const f of G.tela.fichas) if (f.h !== f.porta.dataset.h && !molhado(f.p.id)){ G.fotoT = G.t || 0; retratos(f.p.id); break; } }
  G.salvaT = (G.salvaT || 0) + dt; if (G.salvaT > 8){ G.salvaT = 0; salva(); }
  if (!(G.suja > 0)){ G.des.pula(); return; } G.suja--; // tempo parado e câmera quieta: não gasta bateria redesenhando a mesma coisa
  if (G.cortinas.atualiza(fator ? dt : 0, v)) G.r.shadowMap.needsUpdate = true;
  atualizaCasa(dt); for (const p of v.gente){
    const b = G.bonecos.get(p.id), e = v.visual(p); if (aSos(p)){ e.sc = 1; posa(v, p, e); } const agua = !!p.vaga && !p.desliza && (p.vaga.pose === "banheira" || !!p.vaga.g.agua), esp = !!p.vaga && !p.desliza && (p.vaga.pose === "banheira" && !p.vaga.g.agua || !!p.faz && !!p.faz.banho && (p.faz.t || 0) > .7), k = (p.s.roupa || 0) + (esp ? "*" : agua ? "~" : ""); if (k !== b.roupa){ const ap = veste(p.f, p.s.roupa), foto = parseInt(b.roupa) !== (p.s.roupa || 0) || DEVE.has(p.id) && !esp && !agua; b.roupa = k; b.monta(esp ? deEspuma(ap) : agua ? deBanho(ap) : ap); b.malha.castShadow = NIVEIS[G.nivel].viva; if (foto) retratos(p.id); }
    e.vel *= fator; if (p.vaga && p.vaga.mesa && e.item && !p.desliza) e.item = e.item.startsWith("prato") || e.item === "fatia" ? "garfo" : e.item === "sanduba" ? null : e.item; if (e.item === "violao"){ const s = p.passos && p.passos[p.k], m = s && s.liga && v.mv.get(s.liga), c = m && corDe(m, "mad"); if (c) e.item += c.slice(c.indexOf("#")); }
    if (!e.item && !e.empurra && guardaChuva(v, p)) e.item = "guardachuva" + SOMBRINHAS[b.sombrinha || (b.sombrinha = 1 + hash(p.id) % (SOMBRINHAS.length - 1))];
    const ds = ondeSeVe(p); b.grupo.visible = p.esc > .02 && !!ds && !(aSos(p) && G.cortinas.tapado(p)); if (!b.grupo.visible && aSos(p)){ p.mudou = 1; continue; } if (!ds){ p.mudou = 1; continue; } if (p.esc_) e.chaoY = e.y; if (ds[0]){ e.z += ds[0]; e.y += ds[1]; e.chaoY = (e.chaoY || 0) + ds[1]; if (e.olha){ e.olha[2] += ds[0]; e.olha[1] += ds[1]; } } b.grupo.scale.setScalar(Math.max(.02, p.esc * (aSos(p) ? e.sc : 1))); b.atualiza(p.mudou ? 1 : fator ? dt : 0, e, fator); p.mudou = 0; // levantou no susto (o móvel saiu do lugar): já aparece na pose nova
  }
  if (G.garagem.atualiza(fator ? dt : 0, v, G.efeitos)) G.r.shadowMap.needsUpdate = true;
  G.bichos.atualiza(fator ? dt : 0, v, NIVEIS[G.nivel].viva, G.efeitos, G.bonecos);
  G.efeitos.atualiza(fator ? dt : 0, G.t, v, G.sel, G.bonecos, fator, dt); const mais = P.tem.lastIndexOf(true) > 0; if (mais || G.filtrou){ const m = G.efeitos.mim; if (m && m.carro.parent !== G.casa.baixo) G.casa.baixo.add(m.carro); filtra(G.efeitos.grupo); G.filtrou = mais; } if (G.enfeites.atualiza(fator ? dt : 0, v, G.efeitos)){ G.r.shadowMap.needsUpdate = true; G.suja = Math.max(G.suja || 0, 20); }
  if (!G.r.shadowMap.autoUpdate && G.nivel !== "leve"){ G.sombraT -= dt; if (G.sombraT <= 0){ G.sombraT = .4; G.r.shadowMap.needsUpdate = true; } }
  desenha(G.cam.cam); for (const p of v.gente){ const b = G.bonecos.get(p.id), q = G.cam.naTela(b.topo(G.v3)); G.tela.balao(p, q[0], q[1], q[2] < 1 && q[1] > 40 && p.esc > .6 && b.grupo.visible); } G.tela.aSos(v.gente.filter(p => aSos(p) && tapa(p.faz) && p.faz.lado > 0 && p.faz.onde && v.de.has(p.faz.com)).map(p => { const f = p.faz, q = G.cam.naTela(G.v3.set(f.onde[0], nivel(f.onde[0], f.onde[1]) + (ALTO[f.oculto] || 2.6), f.onde[1])); return { id: p.id, a: p, b: v.de.get(f.com), k: Math.min(1, (f.t || 0) / (f.min || 20)), x: q[0], y: q[1], ve: q[2] < 1 }; })); G.des.quadro(ms, performance.now() - t0);
}
// a rua aberta, ou a família a caminho: o tempo espera. Enquanto o telhado cai ainda é a casa que aparece; depois, só a miniatura
function quadroRua(dt){
  const B = G.bairro, mexe = B.passo(dt); G.tela.avisa(); G.des.pula(); if (!B.on) return false; if (mexe) G.suja = Math.max(G.suja || 0, 2);
  if (B.fase !== "desce"){ const L = B.k === "viagem" && B.L[B.n], c = tempoAgora(G.vida, G.vida.e.min, L ? L.id : ""); for (const [u, x] of [[U.uNeve, c.neve], [U.uMolha, c.molhado]]) if (Math.abs(u.value - x) > .004){ u.value = perseguir(u.value, x, 7, dt); G.suja = Math.max(G.suja || 0, 2); } } // cada destino com o tempo de lá
  if (!(G.suja > 0)) return true; G.suja--; if (B.fase === "desce"){ G.cam.atualiza(dt); atualizaCasa(dt); desenha(G.cam.cam); } else B.maq.desenha(G.r); return true;
}
// construindo: a família espera fora de cena e só a casa é desenhada
function quadroObra(dt, ms, t0){
  const o = G.obra; if (G.cam.atualiza(dt)) G.suja = Math.max(G.suja || 0, 8); o.passo(dt); G.tela.pintaLado(G.casa.modo, { cima: !!o.deCima, noite: o.noite }); G.salvaT = (G.salvaT || 0) + dt; if (G.salvaT > 8){ G.salvaT = 0; salva(); }
  if (!(G.suja > 0)){ G.des.pula(); return; } G.suja--; G.bichos.esconde(true); atualizaCasa(dt); if (!G.r.shadowMap.autoUpdate && G.nivel !== "leve"){ G.sombraT = Math.min(G.sombraT, o.mao ? .12 : .4) - dt; if (G.sombraT <= 0){ G.sombraT = .4; G.r.shadowMap.needsUpdate = true; } } const foto = o.vt.fila.length; o.vt.fotos(); desenha(G.cam.cam); if (foto) G.des.pula(); else G.des.quadro(ms, performance.now() - t0); // tirando foto da vitrine não é hora de medir
}
G.v3 = new Vector3();

// ---- o teste de 15 segundos: a casa toda girando, um cômodo de perto e a noite com as luzes acesas
const PARTES = [{ nome: "A casa inteira", seg: 5, d: 1 }, { nome: "De pertinho", seg: 5, d: .34, comodo: 1 }, { nome: "De noite, luzes acesas", seg: 5, d: .62, min: 21 * 60 }];
function meioDe(p){ const g = p.comodo && P.comodos.filter(c => !andarDe(c.r[1])).reduce((a, c) => !a || c.area > a.area ? c : a, null), [a, b, c, d] = g ? g.r : area(); return [(a + c) / 2, (b + d) / 2]; }
function testa(){ vista(0); const c = G.cam; salva(); G.teste = { i: -1, t: 0, q: [], todos: [], partes: [], cam: { x: c.gx, z: c.gz, az: c.gaz, el: c.gel, d: c.gd, s: c.seguir }, vel: G.vida.e.vel, d0: G.w <= 700 ? 44 : 36, tudo: 0 }; if (!G.vida.e.vel) G.vida.e.vel = 1; c.seguir = null; G.des.preso = true; G.tela.teste(0, "Preparando o teste"); }
function passoTeste(dt, ms){
  const T = G.teste, c = G.cam, total = PARTES.reduce((s, p) => s + p.seg, 0); G.suja = 20; T.t += dt; T.tudo += dt; const p = PARTES[T.i]; if (p && T.t > .7) T.q.push(ms); if (!p ? T.t > .4 : T.t > p.seg){ if (p){ T.partes.push({ nome: p.nome, c: Desempenho.conta(T.q) }); T.todos.push(...T.q); } T.i++; T.t = 0; T.q = []; const n = PARTES[T.i]; if (!n) return fimTeste(); T.min = n.min; c.gd = c.d = T.d0 * n.d; [c.gx, c.gz] = meioDe(n); c.x = c.gx; c.z = c.gz; c.gel = c.el = .8; }
  c.gaz = c.az = T.cam.az + T.tudo * .52; const n = PARTES[T.i]; G.tela.teste(clamp((T.tudo - .4) / total, 0, 1), n ? n.nome : "Preparando o teste");
}
function fimTeste(){
  const T = G.teste, c = G.cam; G.teste = null; G.des.preso = false; Object.assign(c, { gx: T.cam.x, gz: T.cam.z, gaz: T.cam.az, gel: T.cam.el, gd: T.cam.d, seguir: T.cam.s }); c.jaVai(); G.vida.e.vel = T.vel; G.tela.teste(null); G.luzT = 0; const R = Desempenho.conta(T.todos) || { fps: 0, baixo: 0, engasgos: 0, v: "pesado" }, pior = T.partes.filter(p => p.c).sort((a, b) => a.c.fps - b.c.fps)[0]; if (pior && pior.c.fps < 50 && R.v === "liso") R.v = "meio"; const N = NIVEIS[G.nivel].nome.toLowerCase(), px = Math.round(G.w * G.px) + " × " + Math.round(G.h * G.px), gpu = G.placa.replace(/^ANGLE \((.*)\)$/, "$1").replace(/ Direct3D.*| \(0x.*?\)|, or similar/g, "").slice(0, 80);
  R.linhas = [...T.partes.map(p => [p.nome, p.c ? Math.round(p.c.fps) + " quadros por segundo" : "não deu pra medir"]), ["Pior momento", Math.round(R.baixo) + " quadros por segundo"], ["Engasgadas", String(R.engasgos)], ["Qualidade", N + ", desenhando em " + px], ["Placa de vídeo", gpu || "não informada"], ["Navegador", aparelho()]]; R.texto = "Teste da Casinha 3D\nResultado: " + JUIZO[R.v].nome.toLowerCase() + " (média de " + Math.round(R.fps) + " quadros por segundo)\n" + R.linhas.map(([a, b]) => a + ": " + b).join("\n"); G.ultimo = R; G.tela.ajustes(R);
}

abre().catch(e => { console.error(e); window.casinhaErro("Deu um erro ao montar a casa. Recarregue a página; se continuar, me avise com um print desta tela. (" + (e && e.message || e) + ")"); });
G.monta = monta; window.casinha = G; // pra testar de fora
