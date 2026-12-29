// Casinha 3D · o que uma pessoa é da outra: parentesco, química e o nome que o laço ganha. Só contas, sem desenho e sem mexer em nada.
import { hash, clamp } from "./base.js?v=20";
import { DE_FORA } from "./vizinhos.js?v=20";

export const par = (a, b) => a < b ? a + "|" + b : b + "|" + a;
export const genero = f => f.g || (f.ap && f.ap.corpo === "m" ? "o" : "a"); // só pra concordar as palavras
const flexao = (f, o, a) => genero(f) === "a" ? a : o;

// ---- parentesco. ficha(id) devolve a ficha ou nada
const pais = (ficha, id) => { const f = ficha(id); return f && f.pais || DE_FORA[id] || []; };
const acima = (ficha, id) => { const r = new Map(); let l = [id]; for (let n = 1; n <= 3; n++){ l = l.flatMap(x => pais(ficha, x)); for (const x of l) if (!r.has(x)) r.set(x, n); } return r; };
// o que b é de a: "mãe", "filho", "avó", "irmã"... ou nada
export function parentesco(ficha, a, b){
  const B = ficha(b), A = acima(ficha, a), C = acima(ficha, b); if (!B || a === b) return ""; const s = (o, f) => flexao(B, o, f);
  if (A.get(b) === 1) return s("pai", "mãe"); if (A.get(b) === 2) return s("avô", "avó"); if (A.get(b) === 3) return s("bisavô", "bisavó"); if (C.get(a) === 1) return s("filho", "filha"); if (C.get(a) === 2) return s("neto", "neta"); if (C.get(a) === 3) return s("bisneto", "bisneta");
  let m = null; for (const [x, n] of A) if (C.has(x)){ const k = [n, C.get(x)]; if (!m || k[0] + k[1] < m[0] + m[1]) m = k; } if (!m) return "";
  return m[0] === 1 && m[1] === 1 ? B.gem === a ? s("irmão gêmeo", "irmã gêmea") : s("irmão", "irmã") : m[1] === 1 ? s("tio", "tia") : m[0] === 1 ? s("sobrinho", "sobrinha") : s("primo", "prima");
}
// um viu o outro criança, já sendo adulto (idades.js): vira amizade, nunca romance
export const viuCrescer = (A, B) => !!(A && B) && ((A.viu || []).includes(B.id) || (B.viu || []).includes(A.id));
// adultos sem parentesco: qualquer um pode gostar de qualquer um
export const podeAmar = (ficha, a, b) => a !== b && !viuCrescer(ficha(a), ficha(b)) && ficha(a).idade === "adulto" && ficha(b).idade === "adulto" && !parentesco(ficha, a, b);

// ---- química: de -1 (não bate) a 1 (bate muito). A mesma dupla tem sempre a mesma
const BRIGAM = [["organizado", "bagunceiro"], ["preguicoso", "aventureiro"], ["rabugento", "brincalhao"], ["rabugento", "sociavel"], ["ciumento", "paquerador"], ["timido", "fofoqueiro"], ["dorminhoco", "organizado"]];
export function quimica(A, B){
  let s = (hash(par(A.id, B.id) + "quimica") % 1000 / 1000 - .5) * 1.1; for (const t of A.tracos) if (B.tracos.includes(t)) s += .2; for (const [x, y] of BRIGAM) if ((A.tracos.includes(x) && B.tracos.includes(y)) || (A.tracos.includes(y) && B.tracos.includes(x))) s -= .24; if ((A.fase || "") !== (B.fase || "")) s -= .3; return clamp(s, -1, 1);
}

// ---- o nome do laço
export const novoLaco = () => ({ am: 0, ro: 0, casal: false, mag: 0 });
export const lacoDe = R => R.laco || (R.casal ? "casados" : null); // família guardada antes de existir namoro: casal é casado
// o que B é de quem se chama nome: "Casado com Lia", "Melhor amiga de Lia", "Clima no ar com Lia"
export function dizLaco(R, nome, B){
  const s = (x, y) => flexao(B, x, y), l = lacoDe(R), m = R.am, de = " de " + nome, mal = m <= -20 ? ", mas estão de mal" : "";
  if (l === "casados") return s("Casado", "Casada") + " com " + nome + mal; if (l === "noivos") return s("Noivo", "Noiva") + de + mal; if (l === "namoro") return s("Namorado", "Namorada") + de + mal;
  if (R.ro >= 60) return s("Apaixonado", "Apaixonada") + " por " + nome; if (l === "ex") return "Ex" + de + (mal && ", e estão de mal"); if (R.ro >= 22) return "Clima no ar com " + nome;
  return m >= 80 ? s("Melhor amigo", "Melhor amiga") + de : m >= 50 ? s("Amigo", "Amiga") + de : m >= 20 ? "Colega" + de : m <= -60 ? s("Inimigo", "Inimiga") + de : m <= -20 ? "Não se bica com " + nome : R.con || m ? s("Conhecido", "Conhecida") + de : "Ainda não se conhecem";
}
