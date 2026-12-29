// Casinha 3D · a vida que segue na rua sem ninguém mandar: quem começa a namorar, casa, briga, se separa, muda de casa, ganha um filho.
// Roda uma vez por dia, quando amanhece. Quem está de namoro (ou quase) com alguém da casa de vocês fica de fora: esse romance é de vocês.
import * as PD from "./predio.js?v=26";
import { clamp } from "./base.js?v=26";
import { geraPessoa } from "./vizinhos.js?v=26";
import { par, genero, quimica, novoLaco, lacoDe } from "./lacos.js?v=26";

const CHEIA = 16; // quanta gente cabe na rua inteira
const junta = l => l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " e " + l[l.length - 1], umdos = (r, l) => l[Math.floor(r() * l.length)];
// recados pequenos, pra rua parecer rua. De cada um, e depois por jeito, pra gente nova também ter história
const DELES = {
  cida: ["Dona Cida ganhou o concurso de bolo do bairro. De novo", "Dona Cida pôs a cadeira na calçada e já sabe de tudo"], osvaldo: ["Seu Osvaldo pescou um peixe enorme. A foto ninguém viu", "Seu Osvaldo reclamou do barulho de um passarinho"], teo: ["Téo passou de fase e a rua inteira ouviu o grito", "Téo trocou a lição de casa por três figurinhas"], caio: ["Caio desenhou um foguete no muro de Dona Cida, e Dona Cida gostou", "Caio levou um caracol pra escola. Voltou com dois"],
  marcos: ["Marcos terminou a música nova e está tocando pra quem quiser ouvir", "Marcos afinou o violão da rua inteira"], paula: ["Paula redesenhou a fachada da casa azul. Só no papel, por enquanto", "Paula consertou o poste da esquina sem avisar a prefeitura"], livia: ["Lívia cuidou de um gambá machucado e já soltou no mato", "Lívia falou meia hora com o gato do telhado"], rafa: ["Rafa chamou a rua toda pra correr às seis. Foi sozinho", "Rafa almoçou duas vezes na mesma padaria"], bia: ["Bia terminou um livro ilustrado às quatro da manhã", "Bia dormiu até o carteiro desistir"], hideo: ["Hideo arrumou o mercadinho por cor. Ficou lindo, ninguém acha nada", "Hideo podou a cerca com régua"]
};
const DE_JEITO = {
  jardineiro: "% plantou girassol na frente de casa", cozinheiro: "% fez sopa demais e distribuiu pela rua", bagunceiro: "% perdeu a chave de casa dentro de casa", dorminhoco: "% dormiu no ônibus e foi parar no ponto final", aventureiro: "% voltou de uma trilha com lama até o joelho", comilao: "% zerou o rodízio de pizza", artista: "% pintou a caixa de correio", nerd: "% montou um telescópio no quintal", organizado: "% arrumou a garagem e achou três guarda-chuvas", rabugento: "% deixou um bilhete bravo em cada portão", fofoqueiro: "% jura que viu alguém entrando escondido numa casa da rua",
  brincalhao: "% passou trote em meia rua", sociavel: "% já sabe o nome de todo mundo da rua, até do carteiro", timido: "% escreveu um bilhete de boas-vindas e não assinou", caseiro: "% não põe o pé na rua desde domingo", romantico: "% chorou vendo casamento na TV", preguicoso: "% pediu comida pra não levantar do sofá", paquerador: "% pegou o telefone de metade da rua", ciumento: "% fechou a cara na padaria e ninguém sabe por quê"
};
const DISCUTEM = ["% discutiram por causa do lixo na calçada", "% não se cumprimentaram na padaria", "% brigaram pelo último pão de queijo", "% discutiram por causa de uma vaga de carro"];

export function amanhece(R, d){
  const v = R.v, e = v.e, r = v.sorte, M = R.r.mora, F = id => v.ficha(id), N = id => v.nome(id), gente = R.moradores(), nossos = e.fam, laco = (a, b) => e.rel[par(a, b)] || (e.rel[par(a, b)] = novoLaco()), casa = c => R.casa(c).nome.toLowerCase(); let falou = false;
  const conta = (ic, t, ids) => { falou = true; R.noticia(ic, t, ids); v.avisa("jornal", t, null); }, muda = (ids, c) => { for (const k in M) M[k] = M[k].filter(id => !ids.includes(id)); M[c].push(...ids); }, vaga = () => Object.keys(M).find(c => !M[c].length && (!PD.eh(c) || PD.tem())), dela = (a, b) => genero(F(a)) + genero(F(b)) === "aa", dias = x => x.desde == null ? 9 : (e.min - x.desde) / 1440;
  const PAR = new Map(); for (const k in e.rel) if (e.rel[k].casal){ const [a, b] = k.split("|"); PAR.set(a, b); PAR.set(b, a); }
  const nosso = id => { let m = 0, com = null; for (const f of nossos){ const x = e.rel[par(id, f)]; if (x && x.ro > m){ m = x.ro; com = f; } } return [m, com]; }; // quanto ele está caído por alguém da casa de vocês

  // ---- o que ninguém cuida esfria: amizade e paquera com quem é de fora vão sumindo devagar
  for (const k in e.rel){ const x = e.rel[k], [a, b] = k.split("|"); if (!x.casal && nossos.includes(a) !== nossos.includes(b) && e.min - (x.um || 0) > 1700 && !v.parente(a, b)){ x.am *= .95; x.ro *= .9; } }

  // ---- os casais da rua
  for (const [a, b] of [...PAR]){
    if (a > b || nossos.includes(a) || nossos.includes(b) || !R.casaDe(a) || !R.casaDe(b)) continue; const x = laco(a, b), q = quimica(F(a), F(b)), l = lacoDe(x); x.ro = clamp(x.ro + (62 + q * 26 - x.ro) * .12 + (r() - .5) * 5, 0, 100); x.am = clamp(x.am + (58 + q * 26 - x.am) * .1 + (r() - .5) * 6, -100, 100);
    // um deles suspirando por alguém da casa de vocês balança o casal
    const na = nosso(a), nb = nosso(b), quem = na[0] >= nb[0] ? a : b, outro = quem === a ? b : a, [m, rival] = quem === a ? na : nb, traiu = m > 34;
    if (traiu){ x.ro -= m * .28; const y = laco(outro, rival); if (y.am > -40 && r() < .5){ y.am = Math.max(-60, y.am - 24); y.con = 1; conta("raio", `${N(outro)} anda desconfiando de ${N(quem)} com ${N(rival)}`, [outro, quem]); } }
    if (x.ro < 24 || x.am < -24 || (m > 52 && m > x.ro + 12 && r() < .5)){
      Object.assign(x, { casal: false, laco: "ex", desde: Math.round(e.min), ro: Math.min(x.ro, 8), am: Math.min(x.am, traiu ? -30 : 5) }); PAR.delete(a); PAR.delete(b); const c = R.casaDe(a), n = c === R.casaDe(b) && vaga(); let t = N(a) + " e " + N(b) + (l === "casados" ? " se separaram" : " terminaram") + (traiu ? ". Dizem que tem outra pessoa na história" : "");
      if (n){ const vai = [quem, ...M[c].filter(i => { const p = F(i).pais; return p && p.includes(quem) && !p.includes(outro); })]; muda(vai, n); t += `. ${junta(vai.map(N))} ${vai.length > 1 ? "foram" : "foi"} pra ${casa(n)}`; } conta("partido", t, [a, b]);
    } else if (l === "namoro" && dias(x) >= 2.8 && x.ro > 66 && r() < .5){ x.laco = "noivos"; x.desde = Math.round(e.min); conta("alianca", N(a) + " e " + N(b) + " vão se casar", [a, b]); }
    else if (l === "noivos" && dias(x) >= 1.8 && r() < .7){
      x.laco = "casados"; x.desde = Math.round(e.min); let t = N(a) + " e " + N(b) + " se casaram e a rua inteira foi na festa"; const ca = R.casaDe(a), cb = R.casaDe(b), sozinho = id => M[R.casaDe(id)].every(i => i === id || R.dependentes(id).includes(i)), vai = sozinho(a) || !sozinho(b) ? b : a, c = vai === b ? ca : cb, leva = [vai, ...R.dependentes(vai)]; // quem divide a casa com amigo vai morar com quem mora só
      if (ca !== cb && M[c].length + leva.length <= 6){ muda(leva, c); t += `. Agora moram ${dela(a, b) ? "juntas" : "juntos"} na ${casa(c)}`; } conta("alianca", t, [a, b]);
    } else if (l === "casados" && dias(x) >= 4 && F(a).fase !== "idoso" && F(b).fase !== "idoso" && gente.length < CHEIA && d - (R.r.filho || 1) > (e.ida && e.ida.r ? 2 : 5) && r() < (e.ida && e.ida.r ? .5 : .3)){ // filho chega por adoção, já do tamanho de brincar
      const c = R.casaDe(a); if (c === R.casaDe(b) && M[c].length < 4){ const f = nova(R, { idade: "crianca", pais: [F(a), F(b)] }); M[c].push(f.id); R.r.filho = d; for (const p of [a, b]) Object.assign(laco(f.id, p), { am: 66, con: 1 }); conta("casinha", `${N(a)} e ${N(b)} adotaram ${f.nome}. A ${casa(c)} ficou mais animada`, [f.id, a, b]); }
    }
  }

  // ---- os solteiros: cada um olha pra quem mais combina com ele, e aos poucos vira alguma coisa. Sempre sobra alguém solteiro na rua
  const livre = id => F(id).idade === "adulto" && !PAR.has(id) && nosso(id)[0] < 35, mira = new Map(gente.filter(livre).map(id => [id, R.queda(id)]));
  for (const [a, b] of mira){
    const dois = b && mira.get(b) === a; if (!b || !livre(a) || !livre(b) || (dois && a > b)) continue; const x = laco(a, b), q = quimica(F(a), F(b)); x.con = 1; x.ro = clamp(x.ro + (dois ? 4 : 2) + q * 7 + r() * 5, 0, 100); x.am = clamp(x.am + 2 + q * 5 + r() * 3, -100, 100);
    if (dois && x.ro > 48 && x.am > 12 && r() < .6 && (F(a).fase === "idoso" || gente.filter(i => livre(i) && F(i).fase !== "idoso").length > 3)){ Object.assign(x, { casal: true, laco: "namoro", desde: Math.round(e.min) }); PAR.set(a, b); PAR.set(b, a); conta("flores", `${N(a)} e ${N(b)} estão namorando. Foram ${dela(a, b) ? "vistas" : "vistos"} de mãos dadas na praça`, [a, b]); }
  }

  // ---- a rua se renova: quem cresceu arranja o próprio canto, e casa só de idosos, quando já tem muitos na rua, troca a cidade pela praia
  const solo = gente.find(id => { const f = F(id); return f.idade === "adulto" && f.cresceu != null && d - f.cresceu > 2 && !PAR.has(id) && !v.de.has(id) && M[R.casaDe(id)].some(q => (f.pais || []).includes(q) || v.parente(id, q)); }), canto = solo && vaga(); if (canto && r() < .3){ muda([solo], canto); conta("casinha", `${N(solo)} saiu da casa da família e foi morar na ${casa(canto)}`, [solo]); }
  const velhos = gente.filter(id => F(id).fase === "idoso"); if (velhos.length > Math.max(2, gente.length * .3) && r() < .5){
    const c = Object.keys(M).filter(c => M[c].length && M[c].every(id => F(id).fase === "idoso" && !v.de.has(id) && (!PAR.has(id) || M[c].includes(PAR.get(id))) && !nossos.some(f => { const x = e.rel[par(id, f)]; return x && (x.casal || x.am > 45) || v.parente(id, f); })))[0];
    if (c){ const L = [...M[c]]; M[c] = []; conta("sol", `${junta(L.map(N))} ${L.length > 1 ? "se despediram e foram" : "se despediu e foi"} morar na praia`, L); }
  }

  // ---- casa vazia não fica vazia pra sempre
  const c = vaga(); if (!c) R.r.vazia = null; else if (R.r.vazia == null) R.r.vazia = d; else if (d - R.r.vazia >= 2 && gente.length < CHEIA - 2 && r() < .55){
    const s = r(), A = nova(R, {}), L = [A]; if (s < .34){ const B = nova(R, {}); L.push(B); Object.assign(laco(A.id, B.id), { am: 70, ro: 72, casal: true, laco: "casados", desde: Math.round(e.min), con: 1 }); } else if (s < .62){ const B = nova(R, { idade: "crianca", pais: [A] }); L.push(B); Object.assign(laco(A.id, B.id), { am: 78, con: 1 }); }
    M[c].push(...L.map(f => f.id)); R.r.vazia = null; conta("casinha", `Gente nova na ${casa(c)}: ${junta(L.map(f => f.nome))}`, L.map(f => f.id));
  }

  // ---- miudezas: uma discussão ou um recado
  if (falou && r() < .6) return; const maus = Object.keys(e.rel).filter(k => e.rel[k].am < -25).map(k => k.split("|")).filter(([a, b]) => gente.includes(a) && gente.includes(b));
  if (maus.length && r() < .3){ const [a, b] = umdos(r, maus); laco(a, b).am = Math.max(-100, laco(a, b).am - 6); return R.noticia("raio", umdos(r, DISCUTEM).replace("%", N(a) + " e " + N(b)), [a, b]); }
  const usou = R.r.usou || (R.r.usou = []), L = gente.flatMap(id => DELES[id] && F(id).cresceu == null ? DELES[id].map((t, i) => [id + i, t, id]) : F(id).tracos.map(t => [id + t, DE_JEITO[t].replace("%", N(id)), id])).filter(l => !usou.includes(l[0])); if (!L.length) return; const [k, t, id] = umdos(r, L); usou.push(k); if (usou.length > 14) usou.shift(); R.noticia("jornal", t, [id]);
}
// uma pessoa que não existia: a ficha dela vai junto com a família guardada
export function nova(R, o){ const v = R.v, k = R.r.ng = (R.r.ng || 0) + 1, id = "n" + k, agora = [...R.moradores(), ...v.e.fam], f = geraPessoa(id, R.r.sem + k * 7919, Object.assign({ usados: new Set([...agora, ...Object.keys(v.e.fic)].map(i => v.nome(i))), agora: new Set([...agora, "n" + (k - 1), "n" + (k - 2)].map(i => v.nome(i))) }, o)); v.e.fic[id] = f; return f; }
