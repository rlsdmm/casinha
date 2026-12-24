"use strict";
// Casinha · v59: interface
//  1. Ícones de pixel: todo emoji da tela (botões, painéis, avisos, balões) aparece em pixel art 16x16, igual em qualquer
//     aparelho. O texto continua no DOM (dentro do span .e47), então quem lê textContent segue funcionando.
//     Desenhados à mão: DES47 (setas, coração, casa, moeda, necessidades…). O resto sai do emoji do próprio aparelho,
//     reduzido pra 16x16 com contorno (pixelar47). Aparelho que não deixa ler o canvas fica com o emoji normal.
//  2. Texto no canvas grande (nomes, balões, placas): emoji também vira ícone; balões e plaquinhas com canto em degrau.
//  3. Cabeçalho numa linha: moradores com rostinho.
//  4. Faixa do boneco colada embaixo da casa: retrato, humor, o que está fazendo, dinheiro e as cinco necessidades.
//  5. Palco: no celular a casa usa a altura que sobra da tela; no computador, casa de um lado e painéis do outro.
//     (a conta da altura fica no resize do 42-visual, que chama livre47)
// Estilos: fim do css/estilo.css ("v59").

// ---------------------------------------------------------------------
// 1. Ícones de pixel
// ---------------------------------------------------------------------
const RE47 = /\p{Extended_Pictographic}(?:\uFE0F|\p{Emoji_Modifier})?(?:\u200D\p{Extended_Pictographic}(?:\uFE0F|\p{Emoji_Modifier})?)*\uFE0F?|[\u2713\u232B]/gu;
const TEM47 = /[\p{Extended_Pictographic}\u2713\u232B]/u;
const RED47 = new RegExp(RE47.source + "|[★☆♪↻▲▼]", "gu"), TEMD47 = /[\p{Extended_Pictographic}\u2713\u232B★☆♪↻▲▼]/u; // só nos textos da página (no canvas esses sinais seguem como letra)
const FORA47 = /^[©®™‼⁉ℹ↔↕↖↗↘↙♀♂]/;
const CONT47 = [30, 20, 44]; // contorno
const SETA47 = { C: "#FFF3DC", c: "#D9BE98" };
const DES47 = {
  "♥": [["..HHH..HHH..", ".HWWHHHHHHH.", "HWWHHHHHHHHh", "HWHHHHHHHHHh", "HHHHHHHHHHHh", ".HHHHHHHHHh.", "..HHHHHHHh..", "...HHHHHh...", "....HHHh....", ".....Hh....."], { H: "#F0707A", h: "#C2485A", W: "#FFD3DA" }],
  "✓": [["..........GG", ".........GGG", "........GGGg", "GG.....GGGg.", "GGG...GGGg..", ".GGG.GGGg...", "..GGGGGg....", "...GGGg.....", "....Gg......"], { G: "#7FE0B8", g: "#3F9F7E" }],
  "⬆": [[".....CC.....", "....CCCC....", "...CCCCCC...", "..CCCCCCCC..", ".CCCCCCCCCC.", "....CCCC....", "....CCCC....", "....CCCC....", "....CCCC....", "....cccc...."], SETA47],
  "⬇": [["....CCCC....", "....CCCC....", "....CCCC....", "....CCCC....", "....CCCC....", ".CCCCCCCCCC.", "..CCCCCCCC..", "...CCCCCC...", "....cccc....", ".....cc....."], SETA47],
  "▶": [["CC........", "CCCC......", "CCCCCC....", "CCCCCCCC..", "CCCCCCCCCC", "CCCCCCCCcc", "CCCCCCcc..", "CCCCcc....", "CCcc......", "cc........"], SETA47],
  "⌫": [[".......PPPP.", "......PPPPPP", ".....PPPPPPP", "....PPPPPPPp", "...WPPPPPPp.", "..WWWPPPPp..", ".WWWWWPPp...", "WWWWWWWp....", "wWWWWWw.....", ".wWWWw......", "..www......."], { P: "#F28CB0", p: "#C45E86", W: "#FFF6E6", w: "#D8C4A4" }],
  "↩": [["...C........", "..CC........", ".CCCCCCCC...", "CCCCCCCCCC..", ".CCccccCCCC.", "..CC....CCC.", "...c.....CC.", "........CCC.", "...CCCCCCC..", "...ccccccc.."], SETA47],
  "★": [[".....Y.....", "....YYY....", "....YWY....", "YYYYWYYYYYy", ".YYYYYYYYy.", "..YYYYYYy..", "..YYYYYYy..", ".YYYYyYYYy.", ".YYy...yYy.", ".y.......y."], { Y: "#FFD257", y: "#D9942E", W: "#FFF6D0" }],
  "☆": [[".....Y.....", "....YYY....", "....YYY....", "YYYYYYYYYYy", ".YYYYYYYYy.", "..YYYYYYy..", "..YYYYYYy..", ".YYYYyYYYy.", ".YYy...yYy.", ".y.......y."], { Y: "#8E7FB0", y: "#6E5F92" }],
  "♪": [["...CCCCCC", "...CCCCCC", "...CC..CC", "...CC..CC", "...CC..CC", "...CC..CC", ".CCCC.CCC", "CCCCCCCCC", "CCCC.CCCC", ".cc...cc."], SETA47],
  "↻": [["...CCCC..CC", ".CCCCCCCCCC", ".CCc..cCCCC", "CCc...CCCCC", "CC.........", "CC.......CC", "CCc.....cCC", ".CCc...cCC.", ".CCCCCCCCc.", "...cccccc.."], SETA47],
  "▲": [[".....G.....", "....GGG....", "...GGGGG...", "..GGGGGGG..", ".GGGGGGGGG.", "GGGGGGGGGGG", "ggggggggggg"], { G: "#7FE0B8", g: "#3F9F7E" }],
  "▼": [["RRRRRRRRRRR", "RRRRRRRRRRR", ".RRRRRRRRr.", "..RRRRRRr..", "...RRRRr...", "....RRr....", ".....r....."], { R: "#F28C94", r: "#B84A58" }],
  "⬜": [["BBBBBBBBBBBB", "BLLLLLLLLLLB", "BLFFFFFFFFFB", "BLFFFFFFFFFB", "BLFFFFFFFFFB", "BLFFFFFFFFFB", "BLFFFFFFFFFB", "BLFFFFFFFFFB", "BLFFFFFFFFFB", "BLFFFFFFFFFB", "BLFFFFFFFFFB", "BBBBBBBBBBBB"], { B: "#C3B8DC", L: "#0F0A1A", F: "#241B3A" }], // caixinha vazia (a cheia é o ✅)
  // necessidades e dinheiro (chaves internas, usadas pela faixa)
  "n:fome": [["......MMMM..", "....MMMMMMM.", "...MMLLMMMMm", "...MLLMMMMMm", "...MMMMMMMMm", "...MMMMMMMm.", "....MMMMMm..", "...WmmMmm...", "..WWw.......", "WWWw........", "WwWw........", ".Ww........."], { M: "#E08A3C", L: "#FFC98A", m: "#A8572A", W: "#FFF6E6", w: "#D8C4A4" }],
  "n:energia": [["......YYYY", ".....YYYY.", "....YYYY..", "...YYYY...", "..YYYYYYY.", ".YYYYYYy..", "....YYYy..", "...YYYy...", "...YYy....", "..YYy.....", "..Yy......"], { Y: "#FFE066", y: "#E0A93A" }],
  "n:diversao": [["..PPPP....PPPP..".slice(1, 15), "PPPPPPPPPPPPPP", "PPPWPPPPPPRPPP", "PPWWWPPPPRPBPP", "PPPWPPPPPPBPPP", "PPPPPPPPPPPPPP", "pPPPPppppPPPPp", "pPPPp....pPPPp", ".ppp......ppp."], { P: "#F08AA8", p: "#B84A70", W: "#FFFFFF", R: "#FFE066", B: "#8FD0EE" }],
  "n:social": [["..GGGGGGGG..", ".GWWGGGGGGG.", "GGWGGGGGGGGg", "GGKKGKKGKKGg", "GGKKGKKGKKGg", "GGGGGGGGGGGg", ".GGGGGGGGGg.", "..gGGGgggg..", "..GGGg......", "..GGg.......", "..g........."], { G: "#6FDCB8", g: "#3F9F7E", W: "#D8FFF0", K: "#23584A" }],
  "n:higiene": [["....BB....", "....BB....", "...BBBB...", "...BBBB...", "..BBBBBB..", ".BBWBBBBB.", ".BWWBBBBb.", "BBWBBBBBbb", "BBBBBBBBbb", ".BBBBBBbb.", "..BBBbbb..", "...bbbb..."], { B: "#7FC4F2", b: "#4A8CC8", W: "#EAF8FF" }],
  "n:moeda": [["...YYYYYY...", "..YWWYYYYy..", ".YWYYyyYYYy.", ".YWYyYYYYYy.", ".YYYYyyYYYy.", ".YYYYYYyYYy.", ".YYYYyyYYYy.", ".YYYYYYYYYy.", "..YYYYYYyy..", "...yyyyyy..."], { Y: "#FAC775", y: "#B8782E", W: "#FFF3CF" }]
};
// a aba e o título do painel usam o mesmo desenho
for (const [e, k] of [["🏠", "casa"], ["✨", "eu"], ["🎮", "diversao"], ["⚙", "ajustes"]]) if (ICONES42[k]) DES47[e] = ICONES42[k];
DES47["◀"] = [DES47["▶"][0].map(r => [...r].reverse().join("")), SETA47];
// v59: os que saíam escuros ou sem dar pra reconhecer quando feitos do emoji do aparelho (e que ficam iguais em qualquer celular)
Object.assign(DES47, {
  "🎵": [["....CCCCCCCCC", "....CWWWWWWWC", "....CCCCCCCCC", "....CC.....CC", "....CC.....CC", "....CC.....CC", "....CC.....CC", "....CC.....CC", ".CCCCC..CCCCC", "CWWCCC.CWWCCC", "CWCCCc.CWCCCc", ".CCCc...CCCc."], { C: "#B79CF7", c: "#7E62CC", W: "#EDE4FF" }],
  "🎶": [["........PP....", "........PPP...", "........PPPP..", "..CC....PP.PP.", "..CCC...PP..P.", "..CCCC..PP....", "..CC.CC.PP....", "..CC..C.PP....", "..CC..PPPP....", ".CCC.PWPPP....", "CWCC.PPPPp....", "CCCc..PPp.....", ".Cc..........."], { C: "#F08AA8", c: "#B84A70", W: "#FFFFFF", P: "#B79CF7", p: "#7E62CC" }],
  "📞": [["..GG........", ".GWGG.......", "GWGGGG......", "GGGGGG......", "GGGGG.......", "GGGg........", ".GGGg.......", ".GGGGg..GG..", "..GGGGgGGGG.", "...GGGGGGGGG", "....GGGGGGGG", ".....gGGGGGg", ".......gGGg."], { G: "#6FDCB8", g: "#3F9F7E", W: "#D8FFF0" }],
  "🛒": [["CC......GG....", ".CC.RR.GGGYY..", "..CBBBBBBBBBBB", "..CBaBaBaBaBaB", "..CBBBBBBBBBBB", "...BaBaBaBaBB.", "...BBBBBBBBBB.", "...C..........", "...CCCCCCCCC..", "..............", "....KK....KK..", "....KK....KK.."], { C: "#D8DEEA", B: "#7FC4F2", a: "#3F78B4", K: "#E0A04B", R: "#F0707A", G: "#7FE0B8", Y: "#FFD257" }],
  "🧺": [["....HHHHH....", "..HHH...HHH..", ".HH.......HH.", ".H.........H.", "RWRWRWRWRWRWR", "WRWRWRWRWRWRW", "BBBBBBBBBBBBB", "BBbBBBbBBBbBB", ".bBBBbBBBbBB.", ".BBbBBBbBBBb.", ".bBBBbBBBbBB.", "..bbbbbbbbb.."], { B: "#E8B468", b: "#A8702E", H: "#C98A42", R: "#F0707A", W: "#FFF3DC" }],
  "🎬": [["..........WWR.", "......WWRRWWRR", "..WWRRWWRRW...", "RRWWRRW.......", "RR............", "RRWWRRWWRRWWRR", "BBBBBBBBBBBBBB", "BLLLLLLLLLLLLB", "BLWWWWLLWWWWLB", "BLLLLLLLLLLLLB", "BLWWWLLWWWWWLB", "BLLLLLLLLLLLLB", "BBBBBBBBBBBBBB"], { R: "#F0707A", W: "#FFF3DC", B: "#8C9AE6", L: "#3C4680" }],
  "🔊": [[".....SS.......", "....SSS...GG..", "...SSSS.....G.", "SSSSSSS.GG..GG", "SWSSSSS...G..G", "SWSSSSS...G..G", "SSSSSSS...G..G", "SSSSSSs.GG..GG", "...SSSs.....G.", "....SSs...GG..", ".....ss......."], { S: "#D8DEEA", s: "#8F9CC0", W: "#FFFFFF", G: "#7FE0B8" }],
  "🔇": [[".....SS.......", "....SSS.......", "...SSSS.......", "SSSSSSS.RR..RR", "SWSSSSS..RRRR.", "SWSSSSS...RR..", "SSSSSSS..RRRR.", "SSSSSSs.RR..RR", "...SSSs.......", "....SSs.......", ".....ss......."], { S: "#D8DEEA", s: "#8F9CC0", W: "#FFFFFF", R: "#F0707A" }],
  "🎡": [["......RR......", "....WWRRWW....", "..YYW.ww.WBB..", "..YYw.ww.wBB..", "..W..wwww..W..", ".GG..wKKw..PP.", ".GGwwwKKwwwPP.", "..W..wwww..W..", "..BBw.LL.wYY..", "..BBW.LL.WYY..", "....WLRRLW....", "....LLRRLL....", "...LL....LL...", "..LL......LL.."], { W: "#EDE4FF", w: "#8E7FC8", K: "#FFD257", L: "#C9D3E6", R: "#F0707A", Y: "#FFD257", B: "#7FC4F2", G: "#7FE0B8", P: "#F08AC8" }],
  "🎓": [["......NN......", "....NNNNNN....", "..NNNWWNNNNN..", "NNNNNNNNNNNNNN", "..NNNNNNNNNN.Y", "...nNNNNNNn..Y", "...nnNNNNnn..Y", "...nnnnnnnn..Y", "....nnnnnn..YY", "............YY"], { N: "#7C8BE0", n: "#4C5AA8", W: "#C6D0FF", Y: "#FFD257" }],
  "📺": [["...L......L...", "....L....L....", ".....L..L.....", "TTTTTTTTTTTTTT", "TSSSSSSSSSTTTT", "TSWSSSSSSSTKKT", "TSWSSSSSSSTKKT", "TSSSSSSSSSTTTT", "TSSSSSSSSSTYTT", "TSSSSSSSSSTTTT", "TTTTTTTTTTTTTT", "tttttttttttttt", "..tt......tt.."], { T: "#C98258", t: "#8A5238", S: "#7FD0E8", W: "#E4FAFF", K: "#5C3324", Y: "#FFD257", L: "#C9D3E6" }],
  "🔌": [["..SS....SS..", "..SS....SS..", "..SS....SS..", "PPPPPPPPPPPP", "PWPPPPPPPPPp", "PWPPPPPPPPPp", "PPPPPPPPPPPp", ".PPPPPPPPpp.", "..PPPPPPpp..", "....PPpp....", ".....CC.....", ".....CC.....", "......CC...."], { P: "#F0A04B", p: "#B86A2A", W: "#FFE3B8", S: "#D8DEEA", C: "#A08FD0" }],
  "⏹": [["RRRRRRRRRR", "RWWRRRRRRR", "RWRRRRRRRR", "RRRRRRRRRR", "RRRRRRRRRR", "RRRRRRRRRR", "RRRRRRRRRR", "RRRRRRRRRR", "RRRRRRRRRR", "rrrrrrrrrr"], { R: "#F0707A", r: "#B8424F", W: "#FFD3DA" }],
  "📱": [[".FFFFFFFF.", "FFFFffFFFF", "FSSSSSSSSF", "FSPPSPPSSF", "FPPPPPPPSF", "FSPPPPPSSF", "FSSPPPSSSF", "FSSSPSSSSF", "FSSSSSSSSF", "FSSSSSSSSF", "FFFFFFFFFF", "FFFFWWFFFF", ".ffffffff."], { F: "#A9B4DC", f: "#6E7BAE", S: "#33406E", P: "#F0707A", W: "#FFF3DC" }],
  "📲": [["......FFFFFFFF", "......FFFffFFF", "......FSSSSSSF", "..Y...FSSSSSSF", "..YY..FSSSSSSF", "YYYYY.FSPSPSSF", "YYYYYYFPPPPPSF", "YYYYY.FSPPPSSF", "..YY..FSSPSSSF", "..Y...FSSSSSSF", "......FFFFFFFF", "......FFFWWFFF", "......ffffffff"], { F: "#A9B4DC", f: "#6E7BAE", S: "#33406E", P: "#F0707A", W: "#FFF3DC", Y: "#7FE0B8" }],
  "💼": [[".....KKKK.....", "....KK..KK....", "....K....K....", "BBBBBBBBBBBBBB", "BLLLLLLLLLLLLB", "BLBBBBBBBBBBBB", "BBBBBBYYBBBBBB", "bbbbbbYYbbbbbb", "BBBBBBBBBBBBBB", "BLBBBBBBBBBBBB", "BBBBBBBBBBBBBB", "bbbbbbbbbbbbbb"], { B: "#C98258", L: "#EDB48A", b: "#8A5238", Y: "#FFD257", K: "#A8683E" }],
  "🐾": [["...PP..PP...", "..PPP..PPP..", "..PPP..PPP..", "PP.PP..PP.PP", "PPP......PPP", "PPP.PPPP.PPP", ".P.PPPPPP.P.", "..PPWPPPPP..", "..PWPPPPPp..", "..PPPPPPPp..", "...PPppPp..."], { P: "#EDBE92", p: "#B47C52", W: "#FFEBD2" }],
  "🎆": [["......P......", ".Y....P....Y.", "..Y...P...Y..", "...Y..p..Y...", "....y.p.y....", ".....WWW.....", "PPPppWWWppPPP", ".....WWW.....", "....y.p.y....", "...Y..p..Y...", "..Y...P...Y..", ".Y....P....Y.", "......P......"], { P: "#F08AC8", p: "#FFC4E4", Y: "#FFD257", y: "#FFE9A8", W: "#FFFFFF" }],
  "🧳": [["....KKKKKK....", "....K....K....", "....K....K....", "TTTTTTTTTTTTTT", "TLLLLLLLLLLLTt", "TLTTTTTTTTTTTt", "TLTYYTTTTTTTTt", "TLTYYTTTRRTTTt", "TLTTTTTTRRTTTt", "TLTTTTTTTTTTTt", "TTTTTTTTTTTTTt", "tttttttttttttt", "..KK......KK.."], { T: "#4FB6C0", L: "#A8ECEA", t: "#2F7A88", Y: "#FFD257", R: "#F0707A", K: "#C9D3E6" }],
  "💒": [["....PP..PP....", "....PPPPPP....", ".....PPPP.....", "......PP......", "......RR......", ".....RRRR.....", "....RRRRRR....", "...RRRRRRRR...", "RRRRWWYYWWRRRR", "RRRRWWYYWWRRRR", ".WWWWWWWWWWWW.", ".WYYWWDDWWYYW.", ".WYYWDDDDWYYW.", ".WWWWDDDDWWWW."], { P: "#F26D9A", R: "#B77AD0", W: "#FFF3DC", Y: "#8FD0EE", D: "#8A4B38" }],
  "🏡": [[".....RR.......", "....RRRR.GGG..", "...RRRRRGGGGG.", "..RRRRRRRGGGGG", ".RRRRRRRRRGGGG", "RRRRRRRRRRRgG.", ".WWWWWWWWWWT..", ".WBBWWDDWWWT..", ".WBBWWDDWWWT..", ".WWWWWDDWWWT..", "gGgGGGDDGGgGGg", "GGGGGGGGGGGGGG"], { R: "#8F7CF0", W: "#F0A6B8", B: "#CDEBFA", D: "#8A5238", G: "#74C862", g: "#4E9A48", T: "#9A6A3E" }],
  "🏘": [["...OO.........", "..OOOO...RR...", ".OOOOOO.RRRR..", "OOOOOOORRRRRR.", ".YYYYYRRRRRRRR", ".YBBYYYPPPPPP.", ".YBBYYYPBBPPP.", ".YYYYYYPBBPDD.", ".YYDDYYPPPPDD.", ".YYDDYYPPPPDD.", "GGGGGGGGGGGGGG"], { O: "#F0A04B", R: "#8F7CF0", Y: "#FFE3A8", P: "#F0A6B8", B: "#7FC4F2", D: "#8A5238", G: "#74C862" }],
  "🎙": [["...SSSS...", "..SWSSSs..", "..SsSsSs..", "..SWSSSs..", "..SsSsSs..", "C.SWSSSs.C", "C.SSSSSs.C", "C..ssss..C", "CC......CC", ".CCCCCCCC.", "....CC....", "....CC....", "..CCCCCC.."], { S: "#D8DEEA", s: "#8F9CC0", W: "#FFFFFF", C: "#B79CF7" }],
  "💤": [[".......ZZZZZZ", "..........ZZ.", ".........ZZ..", "........ZZ...", ".......ZZZZZZ", "zzzzz........", "...zz........", "..zz.........", ".zz..........", "zzzzz........"], { Z: "#CDBCFF", z: "#9C86E8" }],
  "👤": [["....LLLL....", "...LWLLLL...", "...LLLLLL...", "...LLLLLL...", "...LLLLLl...", "....LLll....", ".....LL.....", "..LLLLLLLL..", ".LLLLLLLLLL.", "LLLLLLLLLLLl", "LLLLLLLLLLLl"], { L: "#B7A9E0", l: "#7E6FB0", W: "#E4DBFF" }],
  "📷": [["....BBBBBB....", "...BBBBBBBB...", "CCCCCCCCCCCCCC", "CLCCCKKKKCCRRC", "CLCCKAAAAKCCCC", "CCCKAWAAAAKCCC", "CCCKAWAAAAKCCC", "CCCKAAAAAAKCCC", "CCCCKAAAAKCCCc", "CCCCCKKKKCCCCc", "cccccccccccccc"], { C: "#B9C2DC", L: "#EEF2FC", c: "#7F8BB0", K: "#3C4470", A: "#5FB8E8", W: "#E4FAFF", R: "#F0707A", B: "#8F9CC0" }],
  "📸": [["...Y..Y..Y....", "....Y.Y.Y.....", ".....YWY......", "....YWWWY.....", "...BBBWBBBB...", "CCCCCCCCCCCCCC", "CLCCCKKKKCCRRC", "CLCCKAAAAKCCCC", "CCCCKWAAAKCCCC", "CCCCKAAAAKCCCC", "CCCCKAAAAKCCCc", "CCCCCKKKKCCCCc", "cccccccccccccc"], { C: "#B9C2DC", L: "#EEF2FC", c: "#7F8BB0", K: "#3C4470", A: "#5FB8E8", W: "#FFFBE6", R: "#F0707A", B: "#8F9CC0", Y: "#FFD257" }],
  "🤸": [[".F........F.", ".FF.HHHH.FF.", "..FHHHHHHF..", "..SHFKFKHS..", "..SSFFFFSS..", "...SSSSSS...", "....SSSS....", "....PPPP....", "...PPPPPP...", "..PPP..PPP..", ".FF......FF.", "RR........RR"], { F: "#E8AE80", H: "#8A5238", S: "#FFD257", P: "#6FB6EE", K: "#3C2A3C", R: "#F0707A" }],
  "🌆": [[".....AA.......", "....AAAA......", "....AWWA......", "....AAAABBBB..", "CCCCAWWABWWB..", "CWWCAAAABBBB..", "CCCCAWWABWWBDD", "CWWCAAAABBBBDD", "CCCCAWWABWWBWD", "CWWCAAAABBBBDD", "CCCCAWWABWWBWD", "CCCCAAAABBBBDD", "gggggggggggggg"], { A: "#9C8AF4", B: "#6FA8E8", C: "#F0A6B8", D: "#F0A04B", W: "#FFEBAE", g: "#6A5C96" }],
  "🌃": [[".....AA...YYY.", "..s.AAAA..YYYY", "....AWWA..YYY.", "s...AAAABBBB..", "CCCCAWWABWWB.s", "CWWCAAAABBBB..", "CCCCAWWABWWBDD", "CWWCAAAABBBBDD", "CCCCAWWABWWBWD", "CWWCAAAABBBBDD", "CCCCAWWABWWBWD", "CCCCAAAABBBBDD", "gggggggggggggg"], { A: "#6F62C8", B: "#4F7CC0", C: "#9A78C4", D: "#7A6AB8", W: "#FFE07A", g: "#54487E", Y: "#FFF3CF", s: "#FFFFFF" }],
  "🚶": [["....HHHH....", "...HHHHHH...", "...HHFFKF...", "...HFFFFF...", "....FFFF....", "....SSSS....", "...SSSSSS...", "..SSSSSSSS..", "..F.SSSS.F..", "....PPPP....", "...PPPPPP...", "..PPP..PPP..", ".RRR....RRR."], { F: "#E8AE80", H: "#8A5238", S: "#7FE0B8", P: "#6FA8E8", K: "#3C2A3C", R: "#F0707A" }],
  "🏃": [["......HHHH..", ".....HHHHHH.", ".....HHFFKF.", ".....HFFFFF.", "......FFFF..", "..SSSSSSS...", ".F.SSSSSSSFF", "F..SSSSS....", "...PPPPPP...", "RPPPP..PPP..", "RR......PP..", "........RRR."], { F: "#E8AE80", H: "#8A5238", S: "#FFD257", P: "#6FA8E8", K: "#3C2A3C", R: "#F0707A" }]
});
const IGUAL47 = { "❤": "♥", "✔": "✓", "🔄": "↻", "🎤": "🎙", "🌇": "🌆" };

const G47 = 16, icones47 = new Map();
const novaTela47 = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return c; };
// navegador que embaralha a leitura do canvas (modo antirrastreamento): fica com os emojis do sistema
const LE47 = (() => { try { const c = novaTela47(2, 2), g = c.getContext("2d"); g.fillStyle = "#E04080"; g.fillRect(0, 0, 2, 2); const d = g.getImageData(1, 1, 1, 1).data; return Math.abs(d[0] - 224) < 12 && Math.abs(d[1] - 64) < 12 && Math.abs(d[2] - 128) < 12; } catch (e){ return false; } })();
function contorno47(o, G){
  const cheio = (x, y) => x >= 0 && y >= 0 && x < G && y < G && o[(y * G + x) * 4 + 3] === 255, l = [];
  for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) if (!o[(y * G + x) * 4 + 3] && (cheio(x - 1, y) || cheio(x + 1, y) || cheio(x, y - 1) || cheio(x, y + 1))) l.push((y * G + x) * 4);
  for (const i of l){ o[i] = CONT47[0]; o[i + 1] = CONT47[1]; o[i + 2] = CONT47[2]; o[i + 3] = 254; }
}
function desenhar47([rows, pal]){
  const w = Math.max(...rows.map(r => r.length)), h = rows.length, G = Math.max(G47, w + 2, h + 2), o = new Uint8ClampedArray(G * G * 4), ox = (G - w) >> 1, oy = (G - h) >> 1;
  rows.forEach((r, y) => [...r].forEach((q, x) => { const cor = pal[q]; if (!cor) return; const i = ((y + oy) * G + x + ox) * 4; [o[i], o[i + 1], o[i + 2]] = hexRGB(cor); o[i + 3] = 255; }));
  contorno47(o, G); const c = novaTela47(G, G); c.getContext("2d").putImageData(new ImageData(o, G, G), 0, 0); return c;
}
// emoji do aparelho -> 16x16: média de cada quadradinho, contraste, degraus de cor e contorno; os muito escuros clareiam
function pixelar47(e){
  const S = 64, G = G47, a = novaTela47(S, S), g = a.getContext("2d", { willReadFrequently: true });
  g.font = "46px 'Apple Color Emoji','Segoe UI Emoji','Noto Color Emoji',sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#FFFFFF"; g.fillText(e, S / 2, S / 2 + 3);
  const d = g.getImageData(0, 0, S, S).data; let x0 = S, y0 = S, x1 = -1, y1 = -1;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) if (d[(y * S + x) * 4 + 3] > 40){ if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 < 0) return null;
  const w = x1 - x0 + 1, h = y1 - y0 + 1, k = (G - 2) / Math.max(w, h), WW = Math.max(1, Math.round(w * k)), HH = Math.max(1, Math.round(h * k));
  const cs = [], ox = (G - WW) >> 1, oy = (G - HH) >> 1; let lum = 0;
  for (let y = 0; y < HH; y++) for (let x = 0; x < WW; x++){
    let r = 0, v = 0, b = 0, al = 0, n = 0; const ax = x0 + x * w / WW, bx = x0 + (x + 1) * w / WW, ay = y0 + y * h / HH, by = y0 + (y + 1) * h / HH;
    for (let yy = Math.floor(ay); yy < by; yy++) for (let xx = Math.floor(ax); xx < bx; xx++){ const i = (yy * S + xx) * 4, q = d[i + 3] / 255; r += d[i] * q; v += d[i + 1] * q; b += d[i + 2] * q; al += q; n++; }
    if (al / n < .42) continue;
    r /= al; v /= al; b /= al; lum += r * .3 + v * .59 + b * .11; cs.push([((y + oy) * G + x + ox) * 4, r, v, b]);
  }
  if (!cs.length) return null; lum /= cs.length;
  const o = new Uint8ClampedArray(G * G * 4), cl = lum < 92 ? Math.min(.5, (100 - lum) / 110) : 0;
  const q = (v, alvo) => { v += (alvo - v) * cl; v = (v - 128) * 1.12 + 128; return Math.round(clamp(v, 0, 255) / 24) * 24; };
  for (const [i, r, v, b] of cs){ o[i] = q(r, 206); o[i + 1] = q(v, 196); o[i + 2] = q(b, 232); o[i + 3] = 255; }
  contorno47(o, G); const c = novaTela47(G, G); c.getContext("2d").putImageData(new ImageData(o, G, G), 0, 0); return c;
}
function icone47(e){
  let k = e.replace(/\uFE0F/g, ""); if (IGUAL47[k]) k = IGUAL47[k];
  if (icones47.has(k)) return icones47.get(k);
  let r = null;
  try { const c = DES47[k] ? desenhar47(DES47[k]) : LE47 ? pixelar47(k.length === 1 ? k + "\uFE0F" : k) : null; if (c) r = { c, url: "url(" + c.toDataURL() + ")" }; } catch (_){}
  icones47.set(k, r); return r;
}
// <span class="e47">🏠</span> com o desenho no fundo e o emoji escondido (mas no lugar)
function spanIcone47(e, cls){
  const i = icone47(e); if (!i) return null;
  const s = el("span", "e47" + (cls ? " " + cls : ""), e.startsWith("n:") ? null : e); s.style.backgroundImage = i.url; if (e.startsWith("n:")) s.setAttribute("aria-hidden", "true"); return s;
}
const PULA47 = /^(SCRIPT|STYLE|TEXTAREA|OPTION|TITLE|SELECT)$/;
function vestirTexto47(n){
  const p = n.parentNode, t = n.data; if (!p || !t || !TEMD47.test(t) || p.nodeType !== 1 || PULA47.test(p.nodeName) || p.namespaceURI !== "http://www.w3.org/1999/xhtml" || p.classList.contains("e47")) return;
  let i = 0, mudou = false; const f = document.createDocumentFragment();
  for (const m of t.matchAll(RED47)){
    if (FORA47.test(m[0])) continue; const s = spanIcone47(m[0], m[0] === "✅" && m.index === 0 ? "sim47" : ""); if (!s) continue;
    if (m.index > i) f.append(t.slice(i, m.index)); f.append(s); i = m.index + m[0].length; mudou = true;
  }
  if (!mudou) return; if (i < t.length) f.append(t.slice(i)); n.replaceWith(f);
}
function vestir47(raiz){
  if (!raiz.textContent || !TEMD47.test(raiz.textContent)) return;
  const w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT), l = []; while (w.nextNode()) l.push(w.currentNode);
  for (const n of l) vestirTexto47(n);
}
new MutationObserver(ms => {
  for (const m of ms){ if (m.type === "characterData") vestirTexto47(m.target); else for (const n of m.addedNodes) if (n.nodeType === 3) vestirTexto47(n); else if (n.nodeType === 1 && !(n.classList && n.classList.contains("e47"))) vestir47(n); }
}).observe(document.body, { childList: true, subtree: true, characterData: true });
vestir47(document.body);

// o V das caixinhas de marcar é o mesmo ícone
{ const v = icone47("✓"); if (v) document.documentElement.style.setProperty("--chk47", v.url); }

// ---------------------------------------------------------------------
// 2. Canvas grande: ícones no meio do texto, balões e plaquinhas em pixel
// ---------------------------------------------------------------------
{
  const g = canvas.getContext("2d"), P0 = CanvasRenderingContext2D.prototype, ft = P0.fillText, st = P0.strokeText, mt = P0.measureText;
  const corpo = c => parseFloat((/([\d.]+)px/.exec(c.font) || [0, 16])[1]), lado = (ic, px) => Math.max(1, Math.round(px * 1.15 / ic.c.width)) * ic.c.width, vao = px => Math.max(1, Math.round(px * .08));
  // a medida conta o tamanho do ícone desenhado, e não o da letra do sistema: as plaquinhas ficam certas em qualquer aparelho
  g.measureText = function(t){
    t = String(t); if (!TEM47.test(t)) return mt.call(this, t);
    let w = 0, i = 0; const px = corpo(this);
    for (const m of t.matchAll(RE47)){ const ic = FORA47.test(m[0]) ? null : icone47(m[0]); if (!ic) continue; w += (m.index > i ? mt.call(this, t.slice(i, m.index)).width : 0) + lado(ic, px) + vao(px) * 2; i = m.index + m[0].length; }
    return { width: w + (i < t.length ? mt.call(this, t.slice(i)).width : 0) };
  };
  const escrever = (nat, enche) => function(t, x, y, larg){
    t = String(t);
    if (!TEM47.test(t)) return larg === undefined ? nat.call(this, t, x, y) : nat.call(this, t, x, y, larg);
    const tot = this.measureText(t).width, f = larg !== undefined && tot > larg ? larg / tot : 1, al = this.textAlign, bl = this.textBaseline, px = corpo(this);
    this.save(); this.translate(x, y); if (f !== 1) this.scale(f, 1); this.textAlign = "left"; this.imageSmoothingEnabled = false;
    let cx = al === "center" ? -tot / 2 : al === "right" || al === "end" ? -tot : 0, i = 0;
    const txt = s => { if (s){ nat.call(this, s, cx, 0); cx += this.measureText(s).width; } };
    for (const m of t.matchAll(RE47)){
      const ic = FORA47.test(m[0]) ? null : icone47(m[0]); if (!ic) continue;
      txt(t.slice(i, m.index)); i = m.index + m[0].length;
      const n = lado(ic, px), w = n + vao(px) * 2, meio = bl === "middle" ? 0 : bl === "bottom" ? -px * .5 : bl === "top" || bl === "hanging" ? px * .5 : -px * .34;
      if (enche) this.drawImage(ic.c, Math.round(x + cx + (w - n) / 2) - x, Math.round(y + meio - n / 2) - y, n, n);
      cx += w;
    }
    txt(t.slice(i)); this.restore();
  };
  g.fillText = escrever(ft, true); g.strokeText = escrever(st, false);
}
// "pixel" das caixas do canvas grande: meio pixel da cena
const px47 = () => Math.max(1, Math.round(canvas.width / (W * T) * .5));
// caixa com canto em degrau
function placa47(g, x, y, w, h, cor, borda){
  const p = px47(); x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
  g.fillStyle = borda; g.fillRect(x + p, y, w - 2 * p, h); g.fillRect(x, y + p, w, h - 2 * p);
  g.fillStyle = cor; g.fillRect(x + 2 * p, y + p, w - 4 * p, h - 2 * p); g.fillRect(x + p, y + 2 * p, w - 2 * p, h - 4 * p);
}
// balão de fala: caixa clara, contorno escuro e rabinho em degraus (sentido 1 = pra baixo, -1 = pra cima)
const BAL47 = { cor: "#FFFBF2", borda: "#3A2440", tinta: "#2E2140" };
function balao47(g, x, y, w, h, rabo, sentido){
  const p = px47(); x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
  placa47(g, x, y, w, h, BAL47.cor, BAL47.borda);
  g.fillStyle = "#E4D6DA"; g.fillRect(x + 2 * p, y + h - 2 * p, w - 4 * p, p);
  if (rabo == null) return;
  const t = Math.round(clamp(rabo, x + 4 * p, x + w - 4 * p)), y0 = sentido < 0 ? y : y + h - p, s = sentido < 0 ? -p : p;
  g.fillStyle = BAL47.cor; g.fillRect(t - 2 * p, y0, 4 * p, p);
  g.fillStyle = BAL47.borda; g.fillRect(t - 3 * p, y0 + s, 6 * p, p); g.fillStyle = BAL47.cor; g.fillRect(t - 2 * p, y0 + s, 4 * p, p);
  g.fillStyle = BAL47.borda; g.fillRect(t - 2 * p, y0 + 2 * s, 4 * p, p); g.fillStyle = BAL47.cor; g.fillRect(t - p, y0 + 2 * s, 2 * p, p);
  g.fillStyle = BAL47.borda; g.fillRect(t - p, y0 + 3 * s, 2 * p, p);
}
const fonteFala47 = px => "700 " + Math.round(px) + "px Nunito, sans-serif";

// ----- nomes e falas em cima da gente: ninguém escreve em cima de ninguém -----
// o que já foi escrito neste quadro, em pixels do canvas grande: retângulos [x0, x1, y0, y1, de quem]
const T47 = { dy: 0, nomes: [], falas: [], gente: [], tampas: [], tampasEm: -1e9, lugar: new Map(), falando: new Map(), medidas: new Map() };
function comecarTextos47(dy){ T47.dy = dy || 0; T47.nomes.length = T47.falas.length = T47.gente.length = 0; }
const janelaT47 = () => { const J = janela42(); return { x0: J.x0, x1: J.x1, y0: J.y0 - T47.dy, y1: J.y1 - T47.dy }; };
const cruza47 = (r, x0, x1, y0, y1) => x0 < r[1] && x1 > r[0] && y0 < r[3] && y1 > r[2];
if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener("loadingdone", () => T47.medidas.clear());
// botões e avisos que ficam por cima da cena (os balões desviam), contados a partir do canto do pedaço visível
function tampas47(){
  const t = performance.now(); if (t - T47.tampasEm < 600) return T47.tampas; T47.tampasEm = t; T47.tampas = [];
  const s = $("stage").getBoundingClientRect(), k = canvas.width / (canvas.getBoundingClientRect().width || 1);
  for (const e of document.querySelectorAll("#stage>:is(.fotoBtn,.zoom42btn,.obra47btn,.fila12,.andarUI,.banner,.conversa29)")){ const r = e.getBoundingClientRect(); if (r.width > 3 && r.height > 3) T47.tampas.push([(r.left - s.left) * k - 6, (r.right - s.left) * k + 6, (r.top - s.top) * k - 6, (r.bottom - s.top) * k + 6]); }
  return T47.tampas;
}
// lugar de um nome (x no meio, y embaixo): esbarrou em outro, sobe uma linha; sem espaço em cima, desce. Perto da borda ou dos
// botões, escorrega pro lado e fica inteiro na tela. Com "max" (vizinhos numa festa cheia), o nome que ia parar longe do dono não aparece
function lugarNome47(g, K, fs, txt, x, y, dono, max){
  const J = janelaT47(), m = g.measureText(txt).width / 2 + 3 * Math.min(window.devicePixelRatio || 1, 3), alto = fs * .95, teto = J.y0 + fs * 1.15;
  const perto = x > J.x0 - 5 * K && x < J.x1 + 5 * K && y + 25 * K > J.y0 && y < J.y1 + 4 * K;
  const desvia = q => { let c = clamp(x, J.x0 + m, Math.max(J.x0 + m, J.x1 - m)); for (const r of tampas47()) if (cruza47(r, c - m - J.x0, c + m - J.x0, q - alto - J.y0, q - J.y0)){ const n = (r[0] + r[1]) / 2 > (J.x1 - J.x0) / 2 ? J.x0 + r[0] - m : J.x0 + r[1] + m; if (Math.abs(n - x) < m * 1.5) c = n; } return c; };
  if (perto){ y = Math.max(y, teto); x = desvia(y); }
  const bate = q => T47.nomes.find(r => cruza47(r, x - m, x + m, q - alto, q));
  let z = y, r; for (let i = 0; i < 6 && (r = bate(z)); i++) z = r[2] - fs * .07;
  if (perto && z < teto){ z = y; for (let i = 0; i < 6 && (r = bate(z)); i++) z = r[3] + alto + fs * .07; }
  if (max && (Math.abs(z - y) > max * fs || bate(z))) return null;
  T47.nomes.push([x - m, x + m, z - alto, z, dono]); return { x, y: z };
}
function escreverNome47(g, K, txt, x, y, cor){ g.lineJoin = "round"; g.lineWidth = Math.max(3, K * 1.1); g.strokeStyle = "rgba(18,14,28,.9)"; g.strokeText(txt, x, y); g.fillStyle = cor; g.fillText(txt, x, y); }
function nome47(g, K, fs, txt, x, y, cor, dono, max){ const p = lugarNome47(g, K, fs, txt, x, y, dono, max); if (p) escreverNome47(g, K, txt, p.x, p.y, cor); return p || { x, y }; }
// fala: a frase comprida quebra em linhas parecidas (antes encolhia em casa e atravessava a tela na rua)
function medeFala47(g, fs, txt){
  txt = String(txt); const J = janela42(), larg = Math.round(Math.min(fs * 12.5, (J.x1 - J.x0) * .54)), ch = fs + "|" + larg + "|" + txt; let f = T47.medidas.get(ch); if (f) return f;
  const fb = Math.round(fs * 1.02), pad = Math.round(fb * .6), lh = Math.round(fb * 1.16); g.font = fonteFala47(fb);
  const mede = s => g.measureText(s).width, quebra = l => {
    const ls = []; let at = "";
    for (let w of txt.trim().split(/\s+/)) while (w){
      const tenta = at ? at + " " + w : w; if (mede(tenta) <= l){ at = tenta; break; }
      if (at){ ls.push(at); at = ""; continue; }
      const cs = [...w]; let n = 1; while (n < cs.length && (mede(cs.slice(0, n + 1).join("")) <= l || /^[\u200d\ufe0f\u{1f3fb}-\u{1f3ff}]$/u.test(cs[n]) || cs[n - 1] === "\u200d")) n++; // palavra maior que a linha (kkkkkkk…)
      if (n >= cs.length){ at = w; break; } ls.push(cs.slice(0, n).join("")); w = cs.slice(n).join("");
    }
    if (at) ls.push(at); return ls;
  };
  let ls = quebra(larg); for (let l = larg * .95; ls.length > 1 && l > larg * .5; l *= .95){ const q = quebra(l); if (q.length > ls.length) break; ls = q; }
  f = { ls, fb, lh, w: Math.ceil(Math.max(0, ...ls.map(mede))) + pad * 2, h: Math.round(fb * 1.6) + (ls.length - 1) * lh };
  if (T47.medidas.size > 80) T47.medidas.clear(); T47.medidas.set(ch, f); return f;
}
// lugar do balão, do mais perto pro mais longe: em cima da cabeça (subindo), depois embaixo dos pés; em cada altura no meio, um pouco pra direita e pra esquerda
const LUGARES47 = []; for (const [s, n] of [[1, 10], [-1, 4]]) for (let k = 0; k < n; k++) for (const d of [0, .36, -.36]) LUGARES47.push([d, k, s]);
function lugarBalao47(fs, f, x, topo, pe, dono){
  const J = janelaT47(), vao = 3 * px47() + 3, passo = fs * .7, tam = tampas47(), lim = v => clamp(v, J.x0 + 2, Math.max(J.x0 + 2, J.x1 - f.w - 2)), meio = lim(x - f.w / 2), t = performance.now();
  const onde = ([d, k, s]) => ({ x: lim(meio + d * f.w), y: s > 0 ? topo - vao - f.h - k * passo : pe + vao + k * passo, s }), cabe = r => (r.s > 0 || pe != null) && r.y >= J.y0 + 2 && r.y + f.h <= J.y1 - 2;
  const cola = tam.map(r => [r[0] + J.x0, r[1] + J.x0, r[2] + J.y0, r[3] + J.y0]), outros = T47.nomes.filter(r => !(dono != null && r[4] === dono));
  const acha = (q, corpos) => { const r = onde(q), a = [r.x - 2, r.x + f.w + 2, r.y - 2, r.y + f.h + 2], bate = o => cruza47(o, ...a); return cabe(r) && !outros.some(bate) && !T47.falas.some(bate) && !cola.some(bate) && !(corpos && T47.gente.some(bate)) ? r : null; };
  const custo = r => { let c = 0; for (const [l, p] of [[outros, 3], [T47.falas, 4], [cola, 5], [T47.gente, 1.5]]) for (const o of l) c += p * Math.max(0, Math.min(o[1], r.x + f.w) - Math.max(o[0], r.x)) * Math.max(0, Math.min(o[3], r.y + f.h) - Math.max(o[2], r.y)); return c; };
  // não fica pulando: guarda o lugar da mesma fala por um segundo (a não ser que alguém entre na frente)
  const an = dono != null && T47.lugar.get(dono); let q = null, r = null, em = t;
  if (an && an.f === f && t - an.em < 1000 && (r = acha(an.q))){ q = an.q; em = an.em; }
  if (!r) for (q of LUGARES47) if (q[1] < 5 && (r = acha(q, true))) break; // primeiro, sem tampar ninguém
  if (!r) for (q of LUGARES47) if ((r = acha(q))) break;
  const ok = !!r; if (!r){ // cena cheia: o lugar que tampa menos
    let mn = 1e12; r = { x: meio, y: clamp(topo - vao - f.h, J.y0 + 2, Math.max(J.y0 + 2, J.y1 - f.h - 2)), s: 1 }; q = LUGARES47[0];
    for (const c of LUGARES47){ const o = onde(c); if (!cabe(o)) continue; const v = custo(o) + c[1] * fs * fs * .2; if (v < mn){ mn = v; r = o; q = c; } }
  }
  if (dono != null) T47.lugar.set(dono, { q, f, em });
  r.ok = ok; r.fio = r.s > 0 && topo - r.y - f.h > vao + 6 ? topo - 3 : 0; r.rabo = x; r.f = f; return r;
}
const ocupaBalao47 = b => { T47.falas.push([b.x, b.x + b.f.w, b.y, b.y + b.f.h]); return b; };
// balão que subiu: um fio até o nome, sem riscar os nomes que estão no caminho
function fioBalao47(g, b){
  if (!b.fio) return; const p = px47(), x = Math.round(clamp(b.rabo, b.x + 4 * p, b.x + b.f.w - 4 * p)) - p; let y = Math.round(b.y + b.f.h); g.fillStyle = BAL47.borda;
  for (const r of T47.nomes.filter(r => x + 2 * p > r[0] && x < r[1] && r[2] > y && r[2] < b.fio).sort((a, c) => a[2] - c[2])){ if (r[2] > y) g.fillRect(x, y, p * 2, Math.round(r[2]) - y); y = Math.max(y, Math.round(r[3]) + 2); }
  if (b.fio > y) g.fillRect(x, y, p * 2, Math.round(b.fio) - y);
}
function desenharBalao47(g, b){
  const f = b.f; balao47(g, b.x, b.y, f.w, f.h, b.rabo, b.s);
  g.save(); g.font = fonteFala47(f.fb); g.fillStyle = BAL47.tinta; g.textAlign = "center"; g.textBaseline = "middle"; f.ls.forEach((l, i) => g.fillText(l, Math.round(b.x) + f.w / 2, Math.round(b.y) + f.fb * .83 + i * f.lh)); g.restore();
}
// balão solto (reações, "buá!", emojis): rabinho em (sx, sy); o que é só emoji não aparece quando não sobra lugar
bolha9 = function(mctx, fs, sx, sy, txt){ const b = lugarBalao47(fs, medeFala47(mctx, fs, txt), sx, sy + 3 * px47(), null, null); if (b.ok || /\p{L}/u.test(txt)){ ocupaBalao47(b); fioBalao47(mctx, b); desenharBalao47(mctx, b); } mctx.font = fonteJogo(fs); };
// falas de quem está na cena, depois de todos os nomes: { x, topo (em cima do nome), pe, txt, dono, at }
function falas47(g, K, fs, lista){
  const J = janelaT47(), t = performance.now(), bs = []; for (const [id, v] of T47.falando) if (t - v.em > 900) T47.falando.delete(id);
  for (const L of lista){
    if (!L.txt || L.x < J.x0 - 5 * K || L.x > J.x1 + 5 * K || L.pe < J.y0 || L.topo > J.y1) continue; // fora do pedaço visível: a fala aparece só no canto (29-conversa)
    bs.push(ocupaBalao47(lugarBalao47(fs, medeFala47(g, fs, L.txt), clamp(L.x, J.x0, J.x1), L.topo, L.pe, L.dono))); if (L.at) T47.falando.set(L.dono, { at: L.at, em: t });
  }
  for (const b of bs) fioBalao47(g, b); for (const b of bs) desenharBalao47(g, b); // os fios passam por trás dos balões
  g.font = fonteJogo(fs);
}
// passeio e férias: { id, x, y (base do nome, em pixels da cena), nome }
function nomesViagem47(g, K, fs, lista){
  const tm = Date.now(), falas = []; g.textAlign = "center"; g.textBaseline = "bottom";
  for (const L of lista.sort((a, b) => b.y - a.y || a.x - b.x)){
    const q = nome47(g, K, fs, L.nome, L.x * K, L.y * K, L.id === pid ? "#FFFFFF" : "#E6DEFF", L.id), pe = (L.y + 24) * K, txt = falaViva47(jogadores[L.id], tm); T47.gente.push([(L.x - 8) * K, (L.x + 8) * K, L.y * K, pe]);
    if (txt) falas.push({ x: L.x * K, topo: q.y - fs * .95, pe, txt, dono: L.id, at: jogadores[L.id].falaAt });
  }
  falas47(g, K, fs, falas);
}
const falaViva47 = (j, tm) => j && j.fala && j.falaAt && tm - j.falaAt < 7000 && tm - j.falaAt > -60000 ? String(j.fala) : "";

// letreiro (nome do hotel, quem está viajando): plaquinha roxa sem rabinho; y = topo
function letreiro47(g, fs, cx, y, txt){
  g.font = fonteJogo(fs); const pad = Math.round(fs * .6), tw = g.measureText(txt).width, w = tw + pad * 2, h = Math.round(fs * 1.7), x = cx - w / 2; T47.nomes.push([x - 4, x + w + 4, y - 4, y + h + 4, "letreiro"]);
  placa47(g, x, y, w, h, "#3A2D5A", "#17111F"); g.fillStyle = "rgba(255,255,255,.12)"; g.fillRect(Math.round(x) + 2 * px47(), Math.round(y) + px47(), Math.round(w) - 4 * px47(), px47());
  const al = g.textAlign, bl = g.textBaseline; g.fillStyle = "#FFF3DC"; g.textAlign = "left"; g.textBaseline = "middle"; g.fillText(txt, x + pad, y + h * .52); g.textAlign = al; g.textBaseline = bl;
}

// ---------------------------------------------------------------------
// 3. Cabeçalho: moradores com rostinho
// ---------------------------------------------------------------------
function rosto47(j){
  const cv = el("canvas", "rosto47"); cv.width = 16; cv.height = 14; cv.setAttribute("aria-hidden", "true");
  try { const x = cv.getContext("2d"); x.imageSmoothingEnabled = false; x.drawImage(avatarSprite(j, "down", 0, "stand").c, 1, 7, 16, 14, 0, 0, 16, 14); } catch (e){}
  return cv;
}
renderPeople = function(){
  const box = $("people");
  const sig = JSON.stringify(Object.entries(jogadores).map(([id, j]) => [id, j.nome, j.online, j.roupa, j.traje, j.cabelo, j.estilo, j.pele, j.corpo, j.acess, j.barba, j.andar || 0, j.visita || 0])) + pid + andarAtual + !!me;
  if (box.dataset.sig === sig) return;
  box.dataset.sig = sig; box.textContent = "";
  const l = Object.entries(jogadores).sort(([a, x], [b, y]) => (b === pid) - (a === pid) || !!y.online - !!x.online);
  for (const [id, j] of l){
    const eu = id === pid, outroAndar = !eu && j.online && me && (j.andar || 0) !== andarAtual;
    const c = el("span", "chip gente47" + (j.online ? "" : " off") + (eu ? " eu47" : "")), nome = j.nome || "Alguém";
    c.append(rosto47(j), el("span", "nm47", nome));
    const mais = (j.visita ? "visita" : "") + (j.online ? (outroAndar ? (j.visita ? " · " : "") + ondeTxt(j.andar || 0) : "") : (j.visita ? " · " : "") + "fora");
    if (mais) c.append(el("small", "on47", mais));
    if (eu) c.append(el("span", "vh", " (você)"));
    c.title = nome + (eu ? " (você)" : "") + (mais ? " · " + mais : ""); box.append(c);
  }
  box.classList.toggle("muitos47", l.length > 2);
};
{ const s = $("people").dataset; s.sig = ""; }

// ---------------------------------------------------------------------
// 4. Faixa do boneco, colunas e botão de construir no palco
// ---------------------------------------------------------------------
const DICA47 = { fome: "Geladeira, fogão ou um lanche no café.", energia: "Cama, sofá ou um cochilo.", diversao: "TV, música, jogos ou um passeio.", social: "Converse, abrace, faça algo junto.", higiene: "Chuveiro, banheira ou ducha." };
const faixa47 = el("section", "card faixa47"); faixa47.id = "faixa47"; faixa47.setAttribute("aria-label", "Você: humor, dinheiro e necessidades");
{
  const hud = $("hud"), meBox = hud.querySelector(".me"), nb = $("needs"), cartEu = meBox.parentNode, cartNe = nb.parentNode, din = el("div", "din47"), fl = $("fila12");
  const moeda = spanIcone47("n:moeda"); if (moeda) din.append(moeda); din.append($("money"));
  // as cinco necessidades: ícone + barra; no celular o nome aparece ao tocar
  for (const n of NEEDS){
    const b = btn("", "need", () => toast(n.nome + ": " + Math.round(me ? me.needs[n.id] : 0) + " de 100. " + (DICA47[n.id] || ""))), r = el("span", "row"), bar = el("span", "bar"), ic = spanIcone47("n:" + n.id);
    r.append(el("span", null, n.nome), el("span", "v")); bar.append(el("i")); if (ic) b.append(ic); b.append(r, bar); b.dataset.id = n.id; nb.append(b);
  }
  faixa47.append(meBox, $("status"), din, nb); $("stage").append(fl); cartEu.remove(); cartNe.remove();
  // esquerda: casa e fala; direita (no celular, embaixo): o resto
  const caixa = $("stage").parentNode, esq = el("div", "esq47"), lado = el("div", "lado47"); lado.id = "lado47";
  caixa.classList.add("jogo47"); const filhosCx = [...caixa.children]; caixa.append(esq, lado);
  for (const f of filhosCx) (f.id === "stage" || f.id === "talk" ? esq : lado).append(f);
  lado.querySelector(".toolbar").after(faixa47); $("say").placeholder = "Falar algo…";
}
// chamado 4x por segundo pelo renderHudLight: necessidade baixa pisca
// ao trocar de casa (visita), a conversa da outra não vem junto
window.addEventListener("hashchange", () => { conversa29.length = 0; });
// na faixa, a linha de cima é o humor; a de baixo é o que a pessoa está fazendo ou, parada, o que mais pesa no humor agora
let onde47 = "", linha47 = "";
const motivo47 = () => { const h = me && meuHumor(); return h && h.lista[0] || null; };
mood = function(){ if (!me) return ""; const h = meuHumor(); return h.n.em + " " + h.n.nome; };
function hud47(){
  for (const w of $("needs").children) w.classList.toggle("baixa47", !!me && me.needs[w.dataset.id] < 25);
  onde47 = document.body.classList.contains("ferias15on") ? "f" : document.body.classList.contains("fora15") ? "r" : "";
  const m = motivo47(), l = onde47 + (m ? m.ic + m.nome : ""); if (l !== linha47){ linha47 = l; $("status").dataset.sig = ""; renderHud(); }
}
// a dica some em tela muito estreita, em vez de ficar cortada
function livre47tx(){ const m = motivo47(); if (m) return el("span", "muted", m.ic + " " + m.nome); const s = el("span", "muted", onde47 === "f" ? "De férias." : "Livre."); s.append(el("span", "dica47", onde47 === "f" ? " Aproveitem!" : onde47 === "r" ? " Toque pra andar." : " Toque em algo!")); return s; }

// fazendo algo: o nome da atividade ocupa a linha de cima (do humor fica a carinha) e a barra vem embaixo, sem cortar o nome
renderHud = (f0 => function(){ const r = f0.apply(this, arguments); faixa47.classList.toggle("agindo47", !!(me && me.acao)); return r; })(renderHud);

const obra47 = btn("", "obra47btn", () => setMode(mode === "build" ? "live" : "build")); $("stage").append(obra47);
function obraBtn47(){
  const on = mode === "build"; obra47.textContent = ""; obra47.classList.toggle("on47", on);
  obra47.append(el("span", "ic", on ? "✓" : "🔨"), el("span", "tx", on ? "Pronto" : "Decorar")); obra47.setAttribute("aria-label", on ? "Pronto: voltar a viver" : "Construir e decorar");
}
{ const f0 = setMode; setMode = function(m){
  f0(m); const on = mode === "build"; faixa47.hidden = on; document.body.classList.toggle("construindo47", on); obraBtn47();
  if (!$("screenGame").hidden) resize(); if (on) window.scrollTo(0, 0);
}; }
obraBtn47();

// ---------------------------------------------------------------------
// 5. Altura do palco
// ---------------------------------------------------------------------
const colunas47 = window.matchMedia ? matchMedia("(min-width:1000px), (min-width:640px) and (max-height:520px)") : { matches: false };
// altura da janela que não muda quando a barra do navegador do celular aparece e some
const regua47 = el("div"); regua47.setAttribute("aria-hidden", "true"); regua47.style.cssText = "position:fixed;top:0;left:0;width:0;height:100vh;height:100svh;visibility:hidden;pointer-events:none"; document.body.append(regua47);
// celular deitado: o menu vira coluna na esquerda e a fala vai pro lado, pra casa usar a altura toda
const deitado47 = window.matchMedia ? matchMedia("(min-width:640px) and (max-height:520px)") : { matches: false };
function lugarFala47(){
  const t = $("talk"), d = deitado47.matches; if (digitando29 || (t.parentNode.id === "lado47") === d) return;
  if (d) faixa47.before(t); else document.querySelector(".esq47").append(t);
}
const visivel47 = e => !!e && !e.hidden && e.getClientRects().length > 0;
// quanto sobra pra casa: janela menos cabeçalho, faixa, fala, cartões da cena e menu de baixo
function livre47(){
  lugarFala47();
  const st = $("stage"), nav = $("nav16"), vh = regua47.offsetHeight || window.innerHeight, topo = st.getBoundingClientRect().top + window.scrollY;
  let baixo = deitado47.matches ? 10 : Math.max(nav ? nav.offsetHeight : 0, 66) + (window.innerWidth >= 700 ? 26 : 8);
  const l = deitado47.matches ? [] : colunas47.matches ? ["talk"] : ["faixa47", "viagemCard", "ruaCard", "feriasCard", "talk"];
  if (mode !== "build") for (const id of l){ const e = $(id); if (visivel47(e)) baixo += e.offsetHeight + 8; }
  return vh - topo - baixo;
}
// a faixa ou o cartão da cena mudou de altura: só o tamanho visível do palco muda (o canvas não é refeito)
if (window.ResizeObserver){
  let pend = 0; const ro = new ResizeObserver(() => { if (pend) return; pend = requestAnimationFrame(() => { pend = 0; if (!$("screenGame").hidden && !digitando29) resize(); }); });
  for (const e of [faixa47, $("talk"), $("viagemCard"), $("ruaCard"), $("feriasCard"), document.querySelector("header"), document.querySelector("#screenGame .toolbar")]) if (e) ro.observe(e);
}
for (const q of [colunas47, deitado47]) if (q.addEventListener) q.addEventListener("change", () => { if (!$("screenGame").hidden) resize(); });
