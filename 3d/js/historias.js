// Casinha 3D · as histórias da rua: cada uma é de um vizinho, anda um pouco por dia e muda conforme o que a família escolhe. Só regra, sem desenho.
//  · e.his = { at: [{ h: qual, q: { a, b }, p: passo, em: quando entrou, prox: quando anda, ve: [passos], n: [com quem já falou], ok }], ja: { história: dia em que acabou }, fim: [últimas], prox }
//  · passo com op = um cartão espera a escolha · passo com faz = um pedido, com prazo · passo com vai = anda sozinho depois de uns dias · passo com fim = acabou
//  · ninguém perde nada por não ligar: sem resposta, a história segue o rumo dela e a vida continua
import { par, genero, quimica } from "./lacos.js?v=26";
import { clamp } from "./base.js?v=26";
import * as SA from "./saberes.js?v=26";

const DIA = 1440, JUNTAS = 2, VOLTA = 24, hoje = v => Math.floor((v.e.min - 300) / DIA), um = (v, L) => L[Math.floor(v.sorte() * L.length)];
const adulto = f => f.idade === "adulto", velho = f => f.fase === "idoso", crianca = f => f.idade === "crianca", tem = (f, ...t) => f.tracos.some(x => t.includes(x));
// x = quem está na história, pronto pra virar frase: x.a e x.b são nomes, x.A("o", "a") concorda com quem é a, x.B com quem é b
const frases = (v, q) => ({ a: q.a ? v.nome(q.a) : "", b: q.b ? v.nome(q.b) : "", A: (o, a) => q.a && genero(v.ficha(q.a)) === "a" ? a : o, B: (o, a) => q.b && genero(v.ficha(q.b)) === "a" ? a : o });

const H = {
  caderno: { nome: "O caderno de receitas", ic: "livro", a: f => adulto(f) && (velho(f) || tem(f, "cozinheiro")), b: () => 1, p: {
    ini: { t: x => `${x.a} perdeu o caderno de receitas da família e já virou a casa do avesso`, op: [["Ajudar a procurar", "procura", { a: 4 }], ["Dizer que logo aparece", "sozinho"]] },
    procura: { t: x => `Vocês prometeram ajudar ${x.a} a achar o caderno`, faz: "vizinhos", n: 2, dias: 3, diz: () => "Perguntar do caderno pra dois vizinhos", sim: "achou", nao: "sozinho" },
    achou: { t: x => `O caderno estava com ${x.b}, que levou por engano no meio de umas revistas`, op: [["Contar com quem estava", "verdade"], ["Devolver sem dizer quem foi", "quieto"]] },
    verdade: { fim: 0, t: x => `${x.a} ganhou o caderno de volta e ficou uma semana sem falar com ${x.b}`, am: { a: 9, b: -5, ab: -16 }, dom: "cozinha" },
    quieto: { fim: 1, t: x => `O caderno voltou pra ${x.a} embrulhado em papel de pão. ${x.b} não esquece o favor`, am: { a: 7, b: 12 }, dom: "cozinha" },
    sozinho: { t: x => `${x.a} continua sem o caderno`, dias: 2, vai: [[1, "refez"], [1, "gaveta"]] },
    refez: { fim: 1, t: x => `${x.a} escreveu todas as receitas de novo, de cabeça. Diz que ficaram até melhores` }, gaveta: { fim: 1, t: x => `O caderno estava na gaveta das meias. ${x.a} pediu pra ninguém comentar` } } },

  cancao: { nome: "A música nova", ic: "nota", a: f => adulto(f) && tem(f, "artista", "romantico"), p: {
    ini: { t: x => `${x.a} está compondo uma música e travou no refrão. Quer uma ideia`, op: [["Fala da nossa rua", "rua"], ["Fala de amor", "amor"], ["Fala de saudade", "saudade"]] },
    rua: { t: x => `${x.a} está botando a rua inteira na música, até o carteiro`, dias: 1, vai: "convite", am: { a: 4 } }, amor: { t: x => `${x.a} rasgou três folhas e chorou em uma`, dias: 1, vai: "convite", am: { a: 4 } }, saudade: { t: x => `${x.a} passou a tarde olhando foto antiga e escrevendo`, dias: 1, vai: "convite", am: { a: 4 } },
    convite: { t: x => `A música de ${x.a} ficou pronta e vocês vão ser os primeiros a ouvir`, faz: "recebe", dias: 4, diz: x => `Receber ${x.a} em casa pra ouvir a música`, sim: "ouviu", nao: "janela" },
    ouviu: { fim: 1, t: x => `${x.a} tocou a música na sala de vocês e ela gruda na cabeça`, am: { a: 12 }, dom: "musica", sente: ["Fizeram uma música com a nossa ideia", 9, 1440] },
    janela: { fim: 1, t: x => `${x.a} tocou a música nova pela janela. A rua já sabe o refrão` } } },

  bilhete: { nome: "O bilhete sem assinatura", ic: "carta", a: (f, id, v, R) => livre(v, R, id), b: (f, id, v, R, a) => livre(v, R, id) && v.podeAmar(v.ficha(a), f) && quimica(v.ficha(a), f) > -.1, p: {
    ini: { t: x => `${x.a} achou um bilhete na caixa de correio: “gosto do seu jeito”. Sem assinatura`, op: [["Ajudar a descobrir de quem é", "investiga", { a: 3 }], ["Dizer pra responder", "responde"], ["Deve ser brincadeira", "esfria"]] },
    investiga: { t: x => `Tem alguém na rua que fica vermelh${x.B("o", "a")} quando falam em ${x.a}`, faz: "conversa", dias: 3, com: "b", diz: x => `Conversar com ${x.b}`, sim: "revela", nao: "responde" },
    revela: { t: x => `Foi ${x.b} quem escreveu o bilhete, e pediu segredo`, op: [["Dar coragem pra contar", "conta", { b: 6 }], ["Guardar o segredo", "responde", { b: 9 }]] },
    responde: { t: x => `${x.a} deixou uma resposta debaixo de uma pedra. No dia seguinte, sumiu`, dias: 2, vai: [[3, "conta"], [1, "esfria"]] }, conta: { t: x => `${x.a} e ${x.b} marcaram de se encontrar na praça`, dias: 1, vai: (v, q) => quimica(v.ficha(q.a), v.ficha(q.b)) + v.sorte() * .7 > .25 ? "casal" : "amigos" },
    casal: { fim: 1, t: x => `${x.a} e ${x.b} estão namorando, e o bilhete está na porta da geladeira`, am: { a: 6, b: 6 }, efeito: "namoro" }, amigos: { fim: 0, t: x => `${x.a} e ${x.b} conversaram três horas e decidiram ser grandes amigos`, am: { a: 4, b: 4, ab: 24 } },
    esfria: { fim: 0, t: x => `Nenhum bilhete novo apareceu. ${x.a} guardou aquele dentro de um livro` } } },

  proposta: { nome: "A proposta de longe", ic: "sacola", a: (f, id, v, R) => livre(v, R, id) && !velho(f) && R.moradores().length > 7 && !R.dependentes(id).length && f.cresceu == null && !temLoja(v, id), p: {
    ini: { t: x => `${x.a} recebeu uma proposta de trabalho em outra cidade e não sabe se vai`, op: [["Dizer pra ir", "vai", { a: 3 }], ["Pedir pra ficar", "fica", { a: 6 }], ["A escolha é só sua", "pensa", { a: 4 }]] },
    pensa: { t: x => `${x.a} fez uma lista de motivos pra ir e outra pra ficar. Deu empate`, dias: 2, vai: [[1, "vai"], [1, "ficou"]] }, fica: { t: x => `${x.a} pediu mais uns dias pra responder`, dias: 2, vai: (v, q, R) => R.melhor(q.a).am + v.sorte() * 40 > 32 ? "ficou" : "vai" },
    vai: { t: x => `${x.a} aceitou a proposta e já está encaixotando a louça`, faz: "conversa", dias: 2, com: "a", diz: x => `Se despedir de ${x.a}`, sim: "abraco", nao: "partiu" },
    abraco: { fim: 0, t: x => `${x.a} se mudou pra outra cidade. Levou uma foto de vocês`, efeito: "muda", sente: ["Saudade de quem se mudou", -4, 1440] }, partiu: { fim: 0, t: x => `${x.a} se mudou pra outra cidade e deixou um bilhete em cada portão`, efeito: "muda" },
    ficou: { fim: 1, t: x => `${x.a} recusou a proposta. Disse que aqui já tem tudo`, am: { a: 12 } } } },

  jardim: { nome: "O concurso de jardins", ic: "flor", a: f => adulto(f) && tem(f, "jardineiro", "organizado"), b: (f, id, v, R, a) => adulto(f) && R.casaDe(id) !== R.casaDe(a), p: {
    ini: { t: x => `Vai ter concurso de jardim no bairro, e ${x.a} e ${x.b} pararam de se cumprimentar`, op: [[x => "Torcer por " + x.a, "torcea", { a: 8, b: -5 }], [x => "Torcer por " + x.b, "torceb", { b: 8, a: -5 }], ["Sugerir um jardim só", "juntos"]] },
    torcea: { t: x => `${x.a} acordou às cinco pra conversar com as roseiras`, dias: 2, vai: [[3, "venceua"], [2, "venceub"]] }, torceb: { t: x => `${x.b} comprou um anão de jardim e deu nome pra ele`, dias: 2, vai: [[2, "venceua"], [3, "venceub"]] },
    juntos: { t: x => `${x.b} até topa juntar os jardins, mas quer ouvir isso de vocês`, faz: "conversa", dias: 3, com: "b", diz: x => `Convencer ${x.b}`, sim: "empate", nao: "torcea" },
    venceua: { fim: 1, t: x => `${x.a} ganhou o concurso de jardins. ${x.b} aplaudiu bem devagar`, am: { ab: -8 }, dom: "jardim" }, venceub: { fim: 1, t: x => `${x.b} ganhou o concurso de jardins. ${x.a} pediu recontagem`, am: { ab: -8 }, dom: "jardim" }, empate: { fim: 1, t: x => `O jardim de ${x.a} e ${x.b} ganhou o concurso, com um banquinho bem no meio dos dois`, am: { a: 9, b: 9, ab: 34 }, dom: "jardim" } } },

  muro: { nome: "A briga do barulho", ic: "raio", a: f => adulto(f) && tem(f, "rabugento", "caseiro", "dorminhoco", "timido"), b: (f, id, v, R, a) => adulto(f) && R.casaDe(id) !== R.casaDe(a) && !v.parente(id, a), p: {
    ini: { t: x => `${x.a} diz que ${x.b} faz barulho até tarde. ${x.b} diz que ${x.a} reclama até do vento`, op: [["Ouvir os dois lados", "ouve"], [x => `Dar razão pra ${x.a}`, "ladoa", { a: 9, b: -8 }], [x => `Dar razão pra ${x.b}`, "ladob", { b: 9, a: -8 }]] },
    ouve: { t: x => `Só falta alguém sentar com ${x.a} e com ${x.b}, um de cada vez`, faz: "ambos", dias: 3, diz: x => `Conversar com ${x.a} e com ${x.b}`, sim: "paz", nao: "frio" }, ladoa: { t: x => `${x.b} passou a varrer a calçada cantando alto`, dias: 2, vai: [[1, "frio"], [1, "cansou"]] }, ladob: { t: x => `${x.a} comprou tampões de ouvido e usa até na padaria`, dias: 2, vai: [[1, "frio"], [1, "cansou"]] },
    paz: { fim: 1, t: x => `${x.a} e ${x.b} combinaram um horário e selaram a paz com café`, am: { a: 10, b: 10, ab: 36 }, dom: "conversa" }, frio: { fim: 0, t: x => `${x.a} e ${x.b} agora só se falam por bilhete`, am: { ab: -14 } }, cansou: { fim: 1, t: x => `${x.a} e ${x.b} cansaram da briga e nem lembram como ela começou`, am: { ab: 14 } } } },

  telhado: { nome: "Passos no telhado", ic: "lua", a: f => adulto(f), p: {
    ini: { t: x => `${x.a} ouve passos no telhado toda noite e já não dorme direito`, op: [["Ir ver com uma lanterna", "gamba", { a: 6 }], ["Espalhar que é fantasma", "fantasma"], ["Deve ser o vento", "vento"]] },
    vento: { t: x => `O vento de ${x.a} agora derruba telha e come banana`, dias: 1, vai: "gamba" }, gamba: { t: x => `Era uma gambá com três filhotes morando no forro da casa de ${x.a}`, op: [["Deixar até os filhotes crescerem", "familia", { a: 3 }], ["Levar com cuidado pro mato", "mato", { a: 5 }]] },
    familia: { fim: 1, t: x => `Os filhotes de gambá cresceram e foram embora. ${x.a} diz que a casa ficou quieta demais`, am: { a: 6 }, sente: ["Ajudamos uma família de gambás", 7, 1440] }, mato: { fim: 1, t: x => `A família de gambás já mora no mato, e ${x.a} dormiu onze horas seguidas`, am: { a: 8 } },
    fantasma: { t: x => `A rua inteira passou a atravessar a calçada na frente da casa de ${x.a}`, dias: 2, vai: "ingresso", am: { a: -4 } }, ingresso: { fim: 1, t: x => `${x.a} gostou da fama e agora conta a história do fantasma pra quem passar. Cada vez tem um andar a mais`, am: { a: 6 } } } },

  foguete: { nome: "O foguete da feira", ic: "estrela", a: crianca, p: {
    ini: { t: x => `${x.a} quer levar um foguete de garrafa pra feira de ciências, mas falta material`, op: [["Dar o material, R$ 40", "material", { a: 8 }, 40], ["Ajudar a montar", "monta", { a: 4 }], ["Desejar boa sorte", "sozinho"]] },
    material: { t: x => `${x.a} já gastou dois rolos de fita e ninguém acha a tesoura`, dias: 2, vai: [[3, "voou"], [2, "fumaca"]] }, sozinho: { t: x => `${x.a} está fazendo o foguete com o que achou na garagem`, dias: 2, vai: [[1, "voou"], [2, "fumaca"]] },
    monta: { t: x => `${x.a} está esperando ajuda pra colar as asas do foguete`, faz: "conversa", dias: 3, com: "a", diz: x => `Passar um tempo com ${x.a}`, sim: "voou", nao: "fumaca" },
    voou: { fim: 1, t: x => `O foguete de ${x.a} passou da caixa-d'água da escola e ganhou o primeiro lugar`, am: { a: 10, pais: 7 } }, fumaca: { fim: 1, t: x => `O foguete de ${x.a} fez muita fumaça e nenhum voo. Ganhou o prêmio de mais divertido`, am: { a: 5 } } } },

  doces: { nome: "A barraca de doces", ic: "sorvete", din: 1, a: (f, id, v) => adulto(f) && !temLoja(v, id), p: {
    ini: { t: x => `${x.a} quer vender doce na feira e pediu R$ 300 emprestados pra começar`, op: [["Emprestar R$ 300", "abre", { a: 12 }, 300], ["Emprestar R$ 100", "pouco", { a: 6 }, 100], ["Agora não dá", "sem"]] },
    abre: { t: x => `A barraca de ${x.a} abriu com brigadeiro, cocada e fila`, dias: 4, vai: [[7, "deu"], [3, "chuva"]] }, pouco: { t: x => `${x.a} começou pequeno, com uma mesinha e quatro sabores`, dias: 3, vai: "pouco2" }, pouco2: { fim: 1, din: 130, t: x => `${x.a} vendeu tudo e devolveu R$ 130, com um troco de agradecimento` },
    deu: { fim: 1, din: 390, am: { a: 8 }, t: x => `A barraca de ${x.a} deu certo: devolveu R$ 390, com lucro` }, chuva: { t: x => `Choveu nos dois dias de feira e ${x.a} só consegue devolver R$ 120`, op: [["Aceitar e esquecer o resto", "perdoa"], ["Cobrar o resto", "cobra"]] },
    perdoa: { fim: 0, din: 120, am: { a: 18 }, t: x => `${x.a} devolveu R$ 120 e nunca vai esquecer a gentileza` }, cobra: { t: x => `${x.a} pediu uns dias pra juntar o resto`, dias: 3, vai: "pagou" }, pagou: { fim: 0, din: 300, am: { a: -16 }, t: x => `${x.a} pagou os R$ 300 inteiros e não ficou pra conversar` },
    sem: { fim: 0, t: x => `${x.a} entendeu e vai juntar o dinheiro aos poucos` } } },

  arvore: { nome: "A árvore da praça", ic: "arvore", a: f => adulto(f) && tem(f, "jardineiro", "fofoqueiro", "sociavel", "rabugento", "aventureiro"), p: {
    ini: { t: x => `Querem cortar a árvore grande da praça pra fazer vaga de carro. ${x.a} está juntando assinaturas`, op: [["Ajudar com as assinaturas", "assina", { a: 5 }], ["Assinar e só", "espera", { a: 2 }], ["Ficar de fora", "espera"]] },
    assina: { t: x => `Faltam quatro assinaturas pro abaixo-assinado de ${x.a}`, faz: "vizinhos", n: 4, dias: 4, diz: () => "Conversar com quatro vizinhos e pegar as assinaturas", sim: "salva", nao: "espera" }, espera: { t: x => `${x.a} se sentou embaixo da árvore com uma cadeira de praia e não sai de lá`, dias: 2, vai: "poda" },
    salva: { fim: 1, t: () => "O abaixo-assinado deu certo e a árvore da praça fica. A rua inteira comemorou", am: { a: 10, todos: 6 }, sente: ["A rua salvou a árvore da praça", 9, 1440] }, poda: { fim: 1, t: () => "A prefeitura só podou um galho e desistiu das vagas. A árvore da praça fica" } } },

  carta: { nome: "O amigo de longe", ic: "saudade", a: f => velho(f), p: {
    ini: { t: x => `${x.a} espera há meses a carta de um velho amigo, e o carteiro nunca traz`, op: [["Chamar pra jantar", "jantar", { a: 5 }], ["Ajudar a achar o amigo", "busca", { a: 5 }], ["Deixar quieto", "quieto"]] },
    jantar: { t: x => `${x.a} já escolheu até a roupa pra ir na casa de vocês`, faz: "recebe", dias: 3, diz: x => `Receber ${x.a} em casa`, sim: "noite", nao: "quieto" }, busca: { t: x => `Um sobrinho do amigo de ${x.a} respondeu a mensagem de vocês`, dias: 2, vai: "achado" },
    noite: { fim: 1, t: x => `${x.a} contou histórias até tarde na casa de vocês e disse que nem lembrou da carta`, am: { a: 14 }, sente: ["Uma visita que valeu a noite", 7, 900] }, achado: { fim: 1, t: x => `O amigo de ${x.a} mora a três bairros daqui, e também achava que tinha sido esquecido`, am: { a: 14 } }, quieto: { fim: 1, t: x => `A carta de ${x.a} chegou. O carteiro tinha entregado na casa errada` } } },

  surpresa: { nome: "A festa surpresa", ic: "presente", a: (f, id, v, R) => adulto(f) && R.melhor(id).am > -10, b: (f, id, v, R, a) => adulto(f) && ((v.e.rel[par(a, id)] || {}).am || 0) > -5, p: {
    ini: { t: x => `${x.b} quer fazer uma festa surpresa pra ${x.a} e não tem onde`, op: [["Oferecer a nossa casa", "festa", { b: 8 }], ["Só guardar o segredo", "simples", { b: 2 }]] },
    festa: { t: x => `${x.a} não desconfia de nada`, faz: "festa", dias: 5, com: "a", diz: x => `Dar uma festa em casa e convidar ${x.a}`, sim: "amou", nao: "simples" }, amou: { fim: 1, t: x => `${x.a} chorou, riu e chorou de novo na festa surpresa`, am: { a: 16, b: 10, ab: 14 } }, simples: { fim: 1, t: x => `${x.b} fez a surpresa pra ${x.a} na calçada mesmo, com bolo e cadeira de praia`, am: { ab: 10 } } } },

  trocada: { nome: "A carta trocada", ic: "carta", a: f => adulto(f), p: {
    ini: { t: x => `Veio parar na caixa de vocês uma carta que era pra ${x.a}`, op: [["Entregar em mãos", "maos"], ["Abrir e ler", "leu"], ["Devolver ao carteiro", "carteiro"]] },
    maos: { t: x => `A carta de ${x.a} está em cima da mesa de vocês`, faz: "conversa", dias: 2, com: "a", diz: x => `Entregar a carta pra ${x.a}`, sim: "entregue", nao: "carteiro" }, leu: { t: x => `Era um convite pra ${x.a} receber um prêmio do bairro. E era pra responder logo`, op: [["Contar tudo e pedir desculpa", "conta"], ["Colar de novo e entregar", "cola"]] },
    cola: { t: x => `${x.a} achou o envelope meio grudento`, dias: 1, vai: [[1, "percebeu"], [1, "entregue"]] }, conta: { fim: 1, t: x => `${x.a} riu da confissão e levou vocês na entrega do prêmio`, am: { a: 5 } }, percebeu: { fim: 0, t: x => `${x.a} reconheceu a cola de vocês no envelope`, am: { a: -10 } },
    entregue: { fim: 1, t: x => `A carta era um prêmio do bairro. ${x.a} pendurou o diploma na sala`, am: { a: 9 } }, carteiro: { fim: 1, t: x => `A carta deu a volta na cidade e chegou em ${x.a} três dias depois` } } },

  tesouro: { nome: "A caixa enterrada", ic: "ideia", a: f => velho(f), p: {
    ini: { t: x => `${x.a} contou que enterrou uma caixa na praça quando era criança`, op: [["Ir procurar na praça", "praca", { a: 5 }], ["Pedir pra contar de novo", "conto", { a: 4 }]] },
    praca: { t: x => `Segundo ${x.a}, são dez passos do banco pro lado do sol`, faz: "lugar", dias: 4, com: "praca", diz: () => "Ir até a praça", sim: "achou", nao: "conto" }, achou: { t: () => "Na caixa tinha três bolinhas de gude, uma foto e um bilhete: “quem achar, divida”", op: [[x => "Devolver tudo pra " + x.a, "tudo"], ["Ficar com uma bolinha", "uma"]] },
    tudo: { fim: 1, t: x => `${x.a} segurou a foto um tempão sem dizer nada, e depois não parou mais de falar`, am: { a: 16 }, sente: ["Achamos um tesouro de verdade", 9, 1440] }, uma: { fim: 1, t: x => `${x.a} dividiu as bolinhas de gude, do jeito que o bilhete mandava`, am: { a: 11 }, sente: ["Achamos um tesouro de verdade", 9, 1440] }, conto: { fim: 1, t: x => `${x.a} contou a história da caixa de novo. Agora eram duas caixas e um cachorro`, am: { a: 6 } } } },

  pedido: { nome: "O pedido", ic: "alianca", par: 1, a: (f, id, v) => { const q = v.parDe(id); return !!q && !v.e.fam.includes(q) && (v.e.rel[par(id, q)] || {}).laco === "namoro"; }, p: {
    ini: { t: x => `${x.a} quer pedir ${x.b} em casamento e está sem coragem`, op: [["Um jantar à luz de velas", "jantar", { a: 5 }], ["Na frente da rua toda", "rua", { a: 5 }], ["Esperar mais um pouco", "espera"]] },
    jantar: { t: x => `${x.a} queimou o primeiro jantar e está fazendo o segundo`, dias: 1, vai: (v, q) => casalDe(v, q).ro + v.sorte() * 30 > 58 ? "sim" : "tempo" }, rua: { t: x => `${x.a} encomendou uma faixa. Erraram o nome de ${x.b}`, dias: 1, vai: (v, q) => casalDe(v, q).ro + v.sorte() * 46 > 72 ? "sim" : "tempo" }, espera: { t: x => `${x.a} anda com a caixinha no bolso pra cima e pra baixo`, dias: 3, vai: [[2, "sim"], [1, "tempo"]] },
    sim: { fim: 1, t: x => `${x.b} disse sim! ${x.a} e ${x.b} vão se casar`, am: { a: 10, b: 6 }, efeito: "noivos" }, tempo: { fim: 0, t: x => `${x.b} pediu um tempo pra pensar. ${x.a} guardou a caixinha na gaveta`, am: { a: 3 } } } },

  figurinha: { nome: "A figurinha rara", ic: "blocos", a: crianca, b: (f, id, v, R, a) => crianca(f) && R.casaDe(id) !== R.casaDe(a), p: {
    ini: { t: x => `${x.a} e ${x.b} brigaram por causa de uma figurinha brilhante`, op: [["Conversar com os dois", "ouve"], ["Dar um pacotinho, R$ 15", "pacote", { a: 5, b: 5 }, 15], ["Eles se entendem", "sos"]] },
    ouve: { t: x => `${x.a} e ${x.b} não sentam mais juntos no recreio`, faz: "ambos", dias: 3, diz: x => `Conversar com ${x.a} e com ${x.b}`, sim: "socios", nao: "sos" }, pacote: { t: x => `Tinha uma figurinha brilhante no pacotinho, igualzinha à primeira`, dias: 1, vai: "socios" }, sos: { t: x => `${x.a} e ${x.b} passaram a tarde de bico, cada um numa ponta da calçada`, dias: 2, vai: "voltou" },
    socios: { fim: 1, t: x => `${x.a} e ${x.b} agora têm um álbum só, metade de cada um`, am: { a: 8, b: 8, ab: 30 } }, voltou: { fim: 1, t: x => `${x.a} e ${x.b} voltaram a brincar. Ninguém sabe onde foi parar a figurinha`, am: { ab: 10 } } } }
};
export const HISTORIAS = H;
const casalDe = (v, q) => v.e.rel[par(q.a, q.b)] || { ro: 0 }, temLoja = (v, id) => !!(v.e.neg && v.e.neg.func.some(f => f.id === id));
const livre = (v, R, id) => { const f = v.ficha(id); return adulto(f) && !v.parDe(id) && R.melhor(id).ro < 30; };

// ---- começar uma história: escolhe entre as que ainda não aconteceram (ou já faz tempo) e têm gente pra acontecer
export function inicia(v){ const e = v.e; if (!e.his) e.his = { at: [], ja: {}, fim: [], prox: Math.round(e.min + DIA * .9) }; return e.his; }
export function elenco(v, h){
  const R = v.rua, E = H[h], S = inicia(v), ocup = new Set(S.at.flatMap(x => Object.values(x.q))), L = R.moradores().filter(id => !ocup.has(id) && v.ficha(id) && v.ficha(id).idade !== "bebe"), P = L.filter(id => E.a(v.ficha(id), id, v, R)); if (!P.length) return null;
  P.sort(() => v.sorte() - .5).sort((x, y) => R.melhor(y).con - R.melhor(x).con); // de preferência, quem a família já conhece
  for (const a of P){ if (E.par){ const b = v.parDe(a); if (L.includes(b)) return { a, b }; continue; } if (!E.b) return { a }; const B = L.filter(id => id !== a && E.b(v.ficha(id), id, v, R, a)); if (B.length) return { a, b: um(v, B) }; } return null;
}
export function comeca(v, h, q){ const S = inicia(v), E = H[h]; q = q || elenco(v, h); if (!E || !q) return false; const o = { h, q, p: "", ve: [], em: 0, prox: 0 }; entra(v, o, "ini"); v.e.his = Object.assign({}, S, { at: [...S.at, o] }); return true; }
function nova(v){
  const S = v.e.his, d = hoje(v), L = Object.keys(H).filter(h => !S.at.some(x => x.h === h) && !(d - (S.ja[h] == null ? -99 : S.ja[h]) < VOLTA) && !(H[h].din && !v.e.din)); // as que nunca aconteceram vêm primeiro
  for (const h of L.sort(() => v.sorte() - .5).sort((a, b) => (S.ja[a] != null) - (S.ja[b] != null))) if (comeca(v, h)) return true; return false;
}

// ---- andar
const passo = o => H[o.h].p[o.p];
export const conta = (v, o, p = o.p) => H[o.h].p[p].t(frases(v, o.q)); // a frase desse passo
function entra(v, o, p){
  const X = H[o.h].p[p]; o.p = p; o.ve = [...o.ve, p]; o.em = Math.round(v.e.min); o.n = []; o.ok = 0; o.prox = Math.round(v.e.min + (X.op ? 1.6 : X.dias || 0) * DIA); const t = conta(v, o, p), ids = Object.values(o.q); if (X.am) laços(v, o.q, X.am);
  if (!X.op){ v.rua.noticia(H[o.h].ic, t, ids); v.avisa(H[o.h].ic, t, null); }
}
function anda(v, o, p){ entra(v, o, p); if (passo(o).fim != null) acaba(v, o); else v.e.his = Object.assign({}, v.e.his, { at: v.e.his.at.map(x => x === o ? Object.assign({}, o) : x) }); }
function acaba(v, o){
  const S = v.e.his, X = passo(o), e = v.e, q = o.q; if (X.din && e.din) e.din = { g: e.din.g + X.din }; if (X.sente) for (const p of v.nossos()) v.sente(p, ...X.sente); if (X.dom) for (const p of v.nossos()) if (adulto(p.f)) SA.treina(v, p, X.dom, 12); if (X.efeito) EFEITO[X.efeito](v, q);
  v.e.his = Object.assign({}, S, { at: S.at.filter(x => x !== o), ja: Object.assign({}, S.ja, { [o.h]: hoje(v) }), fim: [{ h: o.h, q, ve: o.ve, d: hoje(v), nomes: { a: v.nome(q.a), b: q.b ? v.nome(q.b) : "" } }, ...S.fim].slice(0, 12), prox: Math.max(S.prox, Math.round(e.min + (1 + v.sorte()) * DIA)) });
}
const EFEITO = {
  namoro(v, q){ const R = v.rel(q.a, q.b); if (!livre(v, v.rua, q.a) || !livre(v, v.rua, q.b)) return; Object.assign(R, { casal: true, laco: "namoro", con: 1, ro: Math.max(R.ro, 58), am: Math.max(R.am, 40), desde: Math.round(v.e.min) }); },
  noivos(v, q){ const R = v.rel(q.a, q.b); if (R.casal) Object.assign(R, { laco: "noivos", ro: Math.max(R.ro, 70), desde: Math.round(v.e.min) }); },
  muda(v, q){ const M = v.rua.r.mora; for (const c in M) if (M[c].includes(q.a)) M[c] = M[c].filter(id => id !== q.a); }
};
// quanto cada um passa a gostar mais (ou menos): a e b com a família, ab entre eles, pais de a, e todos os vizinhos
function laços(v, q, am){
  const mexe = (x, y, n) => { const R = v.rel(x, y); R.am = clamp(R.am + n, -100, 100); R.con = 1; R.um = Math.round(v.e.min); }, com = (id, n) => { const K = v.e.fam.filter(f => v.ficha(f).idade !== "bebe" && v.rel(id, f).con), L = K.length ? K : [v.e.fam.find(f => adulto(v.ficha(f))) || v.e.fam[0]]; for (const f of L) mexe(id, f, n); };
  if (am.a) com(q.a, am.a); if (am.b && q.b) com(q.b, am.b); if (am.ab && q.b) mexe(q.a, q.b, am.ab); if (am.pais) for (const id of v.ficha(q.a).pais || []) if (v.rua.moradores().includes(id)) com(id, am.pais); if (am.todos) for (const id of v.rua.moradores()) if (id !== q.a && v.ficha(id).idade !== "bebe" && v.rua.melhor(id).con) com(id, am.todos);
}
// o que uma pessoa da história virou pode acabar com ela: mudou, entrou na família, começou a namorar outra pessoa
function vale(v, o){ const M = v.rua.moradores(), E = H[o.h]; if (!Object.values(o.q).every(id => M.includes(id))) return false; if (E.par) return v.parDe(o.q.a) === o.q.b && v.rel(o.q.a, o.q.b).laco === "namoro"; return !["bilhete", "proposta"].includes(o.h) || Object.values(o.q).every(id => livre(v, v.rua, id)); }
export function tique(v){ // uma vez por minuto do jogo
  if (!v.rua || v.longe) return; const e = v.e, S = inicia(v), H0 = v.hora();
  for (const o of [...S.at]){
    if (!vale(v, o)){ v.e.his = Object.assign({}, v.e.his, { at: v.e.his.at.filter(x => x !== o), prox: Math.max(v.e.his.prox, Math.round(e.min + DIA * .5)) }); continue; } const X = passo(o);
    if (X.faz){ if (X.faz === "recebe" && !e.onde && v.rua.deVisita(v.de.get(o.q.a) || { s: {} }) && ++o.ok > 45) o.ok = -1; if (X.faz === "lugar" && e.onde && e.onde.casa === X.com && ++o.ok > 14) o.ok = -1; if (o.ok < 0 && !(o.ok = 0)){ anda(v, o, X.sim); continue; } }
    if (e.min < o.prox || H0 < 8 || H0 > 21) continue; if (X.op){ const sem = X.op[X.op.length - 1]; anda(v, o, sem[1]); continue; } if (X.faz){ anda(v, o, X.nao); continue; }
    const p = typeof X.vai === "string" ? X.vai : typeof X.vai === "function" ? X.vai(v, o.q, v.rua) : sorteia(v, X.vai); if (H[o.h].p[p].efeito === "muda" && v.de.has(o.q.a)){ o.prox = Math.round(e.min + 90); continue; } anda(v, o, p); // quem está na casa de vocês não some no meio da visita
  }
  if (e.min >= v.e.his.prox && H0 > 8.5 && H0 < 19 && !e.onde && !e.fogo){ const T = v.e.his, n = T.at.length < JUNTAS && nova(v); v.e.his = Object.assign({}, v.e.his, { prox: Math.round(e.min + (n ? 2 + v.sorte() * 1.6 : .5) * DIA) }); }
}
const sorteia = (v, L) => { let s = 0; for (const x of L) s += x[0]; s *= v.sorte(); return (L.find(x => (s -= x[0]) <= 0) || L[0])[1]; };

// ---- o que a família faz e conta pra história
export function fez(v, id, a, com){ // uma coisa entre duas pessoas acabou bem
  const S = v.e.his; if (!S || !com || !v.e.fam.includes(id) || v.e.fam.includes(com)) return; for (const o of [...S.at]){ const X = passo(o); if (!X.faz) continue;
    if (X.faz === "conversa" && com === o.q[X.com]) anda(v, o, X.sim); else if (X.faz === "ambos" && Object.values(o.q).includes(com) || X.faz === "vizinhos" && com !== o.q.a && v.rua.casaDe(com) && v.ficha(com).idade !== "bebe"){ if (o.n.includes(com)) continue; o.n = [...o.n, com]; if (o.n.length >= (X.n || 2)) anda(v, o, X.sim); else { v.e.his = Object.assign({}, v.e.his, { at: [...v.e.his.at] }); v.avisa(H[o.h].ic, H[o.h].nome + ": " + (X.faz === "vizinhos" ? o.n.length + " de " + X.n : "falta conversar com " + v.nome(Object.values(o.q).find(i => !o.n.includes(i)))), null); } } }
}
export function festejou(v, ids){ const S = v.e.his; if (S) for (const o of [...S.at]){ const X = passo(o); if (X.faz === "festa" && ids.includes(o.q[X.com])) anda(v, o, X.sim); } }

// ---- pra tela
const rot = (v, o, w) => typeof w[0] === "function" ? w[0](frases(v, o.q)) : w[0];
export function cartao(v){ // a primeira história esperando uma escolha
  const S = v.e.his; if (!S || v.e.onde) return null; for (const o of S.at){ const X = passo(o); if (X.op) return { id: o.h + o.p, h: o.h, quem: Object.values(o.q), nome: H[o.h].nome, t: conta(v, o), op: X.op.filter(w => !w[3] || v.e.din).map(w => ({ r: rot(v, o, w), i: X.op.indexOf(w), pode: !w[3] || v.saldo >= w[3] })) }; } return null;
}
export function lista(v){ const S = v.e.his; if (!S) return []; return S.at.map(o => { const X = passo(o), x = frases(v, o.q), d = Math.max(0, Math.ceil((o.prox - v.e.min) / DIA - .1)); return { h: o.h, nome: H[o.h].nome, ic: H[o.h].ic, quem: Object.values(o.q), ve: o.ve.map(p => conta(v, o, p)), pede: X.faz ? X.diz(x) + (X.n ? " (" + o.n.length + " de " + X.n + ")" : "") : "", prazo: X.faz ? d <= 1 ? "Até amanhã" : "Vocês têm " + d + " dias" : "", op: !!X.op, segue: !X.op && !X.faz }; }); }
export const acabadas = v => (v.e.his ? v.e.his.fim : []).map(o => ({ nome: H[o.h].nome, ic: H[o.h].ic, t: v.ficha(o.q.a) && (!o.q.b || v.ficha(o.q.b)) ? conta(v, o, o.ve[o.ve.length - 1]) : "", d: o.d })).filter(x => x.t);
export function aplicar(v, c){ // { t: "historia", h, p, v: qual escolha }
  const S = v.e.his, o = S && S.at.find(x => x.h === c.h), X = o && passo(o); if (!X || !X.op || (c.p && c.p !== o.p)) return false; const w = X.op[c.v | 0]; if (!w) return false; if (w[3]){ if (!v.e.din || v.saldo < w[3]) return false; v.e.din = { g: v.e.din.g - w[3] }; } if (w[2]) laços(v, o.q, w[2]); anda(v, o, w[1]); return true;
}
