// Casinha 3D · as idades da vida, num lugar só. Serve pra ficha (f) e pra pessoa em cena (p): as duas têm idade.
//  · bebe, crianca, jovem, adulto. Idoso é adulto com fase "idoso". O corpo do jovem é o de adulto, um pouco menor (ap.jovem)
export const ehBebe = f => f.idade === "bebe", ehCrianca = f => f.idade === "crianca", ehJovem = f => f.idade === "jovem", ehAdulto = f => f.idade === "adulto";
export const menor = f => f.idade === "bebe" || f.idade === "crianca"; // não fica em casa sem um adulto
export const estuda = f => f.idade === "crianca" || f.idade === "jovem";
export const pequeno = f => f.idade === "bebe" || f.idade === "crianca"; // corpo de criança
export const topo = f => f.idade === "bebe" ? .56 : f.idade === "crianca" ? .95 : f.idade === "jovem" ? 1.38 : 1.48; // altura dos olhos
// quem pode fazer uma ação: A.quem = a idade certa, A.jovem = adolescente também
export const serve = (A, p) => p.idade !== "bebe" && (!A.quem || A.quem === p.idade || (p.idade === "jovem" && !!A.jovem));
export const diz = (f, a) => f.idade === "bebe" ? "Bebê" : f.idade === "crianca" ? "Criança" : f.idade === "jovem" ? "Adolescente" : f.fase === "idoso" ? "Idos" + a : "Adult" + a;

const COMIGO = new Set(["hospital", "creche", "festa", "carro"]); export const foraComigo = f => COMIGO.has(f.k); // fora de casa por conta de bebes.js e jovens.js, não do emprego
