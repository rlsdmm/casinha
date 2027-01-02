// Casinha 3D · o começo de uma família: terreno vazio com o dinheiro todo, casinha simples com menos, ou casa pronta sem dinheiro nenhum.
//  · só aparece quando este aparelho não tem família guardada. A escolha fica em "comeco": se a página fechar antes da primeira gravação, não pergunta de novo
import { guardado } from "./base.js?v=32";
import { I } from "./icones.js?v=32";
import { CASAS, serializa } from "./planta.js?v=32";
import { PRONTAS } from "./casas.js?v=32";
import { plantinha } from "./vitrine.js?v=32";
import { COMECO, reais } from "./precos.js?v=32";

const novo = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }, casa = id => CASAS.find(c => c.id === id) || PRONTAS.find(c => c.id === id);
const OPCOES = [
  { id: "terreno", casa: "terreno", nome: "Terreno vazio", din: COMECO.terreno, diz: "Levante a casa do zero, do jeito de vocês. Dá pra um cômodo, um banheiro e o básico." },
  { id: "casinha", casa: "simples", nome: "Casinha simples", din: COMECO.casinha, diz: "Um cômodo e um banheiro, já com o básico. O resto vem do trabalho." },
  { id: "predio", casa: "predio", nome: "Apartamento", din: COMECO.predio, diz: "No segundo andar de um prédio, com o básico e vizinhos de porta. Tem aluguel junto com as contas." },
  { id: "livre", casa: "comeco", nome: "Sem dinheiro", din: 0, diz: "Casa pronta, e no Construir tudo é de graça. Ninguém precisa trabalhar." }
];
// onde cada um está na primeira manhã
const LUGAR = { predio: [[4.6, 26.6, 0], [3.4, 27.6, .8], [5.6, 26.2, -.5], [4.4, 29.9, .6], [7.3, 29.6, -.8], [3.9, 26, 0]], terreno: [[6.6, 7.4, 0], [5.3, 6.9, .6], [7.7, 6.6, -.5], [4.3, 7.6, .8], [8.8, 7.4, -.8], [6.4, 6, 0]], casinha: [[6.2, 7.6, -.6], [5.2, 6.2, .8], [7.4, 6.9, -1.6], [6.5, 10.4, 0], [5.4, 10.6, .4], [7.6, 10.6, -.4]] };

export function escolheComeco(){
  const ja = guardado.le("comeco"); if (guardado.criativo){ if (!ja || !guardado.le("casa")){ casa("terreno").faz(); guardado.grava("casa", serializa()); guardado.grava("comeco", "criativo"); } return Promise.resolve("criativo"); } if (OPCOES.some(o => o.id === ja)) return Promise.resolve(ja); const tinha = !!guardado.le("casa");
  return new Promise(ok => {
    const d = document.getElementById("comeco"), h = novo("header"), t = novo("h2", "", "Como vocês querem começar?"), c = novo("section"), fim = o => { if (o.din){ const v = guardado.le("casa"); if (v) guardado.grava("casa-antes", v); casa(o.casa).faz(); guardado.grava("casa", serializa()); } guardado.grava("comeco", o.id); d.close(); ok(o.id); };
    d.textContent = ""; t.id = "tcomeco"; h.append(t); d.append(h, c);
    for (const o of OPCOES){ const b = novo("button", "jeitocasa"), cv = novo("canvas"), x = novo("span"); b.type = "button"; cv.width = 216; cv.height = 144; const nome = novo("b", "", o.nome); x.append(nome); if (o.din) x.append(novo("em", "", reais(o.din))); x.append(novo("small", "", o.diz)); b.append(cv, x); plantinha(cv, o.id === "livre" && tinha ? { faz: casa("comeco").faz } : casa(o.casa)); b.addEventListener("click", () => fim(o)); c.append(b); }
    if (tinha) c.append(novo("p", "nota", "A casa que já está neste aparelho não se perde: sem dinheiro vocês continuam nela, e com dinheiro ela fica em Construir, nas casas prontas."));
    d.oncancel = e => e.preventDefault(); try { d.showModal(); } catch (e){ d.setAttribute("open", ""); }
  });
}
// ---- antes da casa, as pessoas. Devolve { L, lacos } ou nada (a família pronta)
const le = k => { try { const q = JSON.parse(guardado.le(k)); return q && Array.isArray(q.L) && q.L.length && Array.isArray(q.lacos) ? q : null; } catch (e){ return null; } };
export async function escolheGente(){
  const ja = guardado.le("comeco"); if (ja === "criativo" || OPCOES.some(o => o.id === ja)) return le("personagens"); const antes = le("personagens-antes"); let feita = le("personagens");
  for (;;){
    const r = feita ? "continua" : await new Promise(ok => {
      const d = document.getElementById("comeco"), h = novo("header"), t = novo("h2", "", "Quem vai morar na casinha?"), c = novo("section"); d.textContent = ""; t.id = "tcomeco"; h.append(t); d.append(h, c);
      for (const [id, ic, nome, diz] of [["cria", "camiseta", "Criar a família", "Rosto, cabelo, roupa, jeito de ser e o que cada um é do outro. Até 6 pessoas."], ["pronta", "dois", "Lia, Bento e Cacá", "Um casal e uma criança, já prontos pra jogar."], ...(antes ? [["antes", "desfazer", "A última família", antes.L.map(f => f.nome).join(", ").replace(/, ([^,]*)$/, " e $1") + ", começando a vida de novo."]] : [])]){ const b = novo("button", "jeitocasa gentenova"), i = novo("i"), x = novo("span"); b.type = "button"; i.innerHTML = I(ic); x.append(novo("b", "", nome), novo("small", "", diz)); b.append(i, x); b.addEventListener("click", () => { d.close(); ok(id); }); c.append(b); }
      d.oncancel = e => e.preventDefault(); try { d.showModal(); } catch (e){ d.setAttribute("open", ""); }
    });
    if (r === "pronta"){ guardado.grava("personagens", null); return null; } if (r === "continua") return feita;
    const { criaFamilia } = await import("./criador.js?v=32"), q = await criaFamilia(r === "antes" ? antes : null); if (q){ guardado.grava("personagens", JSON.stringify(q)); return q; } feita = null;
  }
}
// a família acabou de nascer: põe cada um no lugar e o dinheiro no bolso
export function comeca(estado, id){
  // criativo: terreno vazio, tudo de graça, sem imprevistos, e o tempo parado até a casa ficar pronta
  const o = id === "criativo" ? { livre: 1 } : OPCOES.find(q => q.id === id); if (!o || !o.din && !o.livre) return estado; if (o.livre){ estado.vel = 0; estado.calmo = 1; id = "terreno"; } else { estado.din = { g: o.din }; estado.trab = {}; } estado.fam.forEach((q, i) => { const [x, z, ry] = LUGAR[id][i % 6]; Object.assign(estado.p[q], { x, z, ry }); }); return estado;
}
