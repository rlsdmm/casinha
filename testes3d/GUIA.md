# Casinha 3D: guia de quem testa ou mexe

Jogo de família em 3D no navegador (three.js, sem etapa de montagem), em `3d/`. Tudo em português do Brasil: nomes no código, textos do jogo e relatórios.

## Regras que não mudam
- Só `3d/` é assunto daqui. O jogo da raiz (`js/`, `index.html`) é de outra parte e não se mexe nem se abre no site.
- Agente de teste não muda o jogo: escreve só nesta pasta (`testes3d`). Achou defeito, relata com prova.
- Nada de git (commit, push) por agente. Nada de instalar pacote: o navegador já está pronto.
- Arte, nomes e textos são nossos: nunca usar nome, marca ou desenho de outro jogo.
- A máquina tem 4 núcleos e desenha sem placa de vídeo (de 4 a 16 quadros por segundo). No máximo 4 navegadores ao mesmo tempo. Lentidão aqui não é defeito.

## Rodar a bateria
`./tudo.sh rua` · `./tudo.sh uso` · `./tudo.sh obra` · `./tudo.sh semtela` · `./tudo.sh` (tudo) · `./tudo.sh rua3 cartao1` (só esses). `J=3 ./tudo.sh rua` usa 3 de cada vez.
Só mostra o que falhou; a saída inteira de cada um fica em `saidas/<nome>.txt`. A lista está em `bateria.txt`. O número de versão (`?v=`) dos roteiros se acerta sozinho.
Falhou? Rode de novo só ele. Se passar na segunda, foi tempo (máquina cheia): diga isso no relatório. Se falhar de novo, leia a saída e a foto `fotos/_falhou.png` ou `fotos/b-<nome>-*.png` antes de dizer que é defeito do jogo: pode ser o roteiro.

## Escrever um teste
`node t3.js roteiro.js largura altura` com `CEL=1` pra celular (toque), `DSF=2` pra foto boa, `LIM=80000` pro tempo máximo. O roteiro é o miolo de uma função assíncrona que já recebe `page, log, foto(nome), ev(função, valor), espera(ms), url, ctx`. Não declare `abre` (já existe). Foto sai em `fotos/`.
Exemplo curto pra copiar o jeito: `cartao.js`. Teste de rua ou vizinho começa com `base-viz.js` colado na frente (`cat base-viz.js x.js > _x.js`), que traz `abreJogo, adianta(condição), traz(ids), perto(x, z, distância), laco(a, b, {...}), cena(a, b, ação, segundos), menu()`. Teste do Construir começa com `base-obra.js` (`abreJogo, entra, tela(x, y, z), aba, peca, tap, dedo`).
Cada conferência é uma linha `ok("nome", condição, detalhe)`; no fim, `log("falhas", falhas)`.

## O que existe na tela
- `window.casinhaAbriu` fica verdadeiro quando o jogo abriu. `casinha` é o objeto geral: `casinha.vida` (a simulação), `.vida.e` (o que é guardado), `.cam` (câmera), `.bairro` (tela da rua, `fase === "rua"` quando pronta), `.obra` (Construir), `.tela`.
- Botões: `#rua`, `#construir`, `#campainha`, `#dica` (cartão da primeira vez), `#bairro [role=tab]` (as oito casas), `#ajustes` (ajustes e teste de 15 segundos).
- `document.body` ganha a classe `rua` na tela da rua, `obra` no Construir e `testando` no teste de 15 segundos.
- Teclas: R rua, B construir, espaço pausa, 1 2 3 velocidade, Q e E giram, Esc fecha.
- Guardado no aparelho com o começo `casinha3d-`: `familia, casa, quem, viu, qualidade, nivel, paredes`. `viu`: vazio = nunca jogou, "1" = jogava antes dos vizinhos, "2" = já leu o cartão. `qualidade`: `leve, media, alta`.
- `casinha.vida.passo(.05)` anda o tempo sem desenhar; `casinha.vida.aplicar({t: ...})` é por onde entra toda ordem.

## Onde fica cada coisa (3d/js)
- Ligação e tempo: `jogo.js` (abre, teclado, laço), `base.js`, `desempenho.js`, `camera.js`, `mira.js`.
- Família: `vida.js` (a simulação), `acoes.js` (o que dá pra fazer), `catalogo.js` (móveis), `familia.js`, `mapa.js` (caminhos), `conselhos.js`.
- Vizinhança: `rua.js, vizinhos.js, lacos.js, novidades.js, visita.js`; a tela dela em `bairro.js, maquete.js, casas.js`.
- Casa e Construir: `planta.js, projeto.js, casa.js, moveis.js`; `obra.js, vitrine.js, guias.js`.
- Desenho: `gente.js, poses.js, efeitos.js` (bonecos), `pecas.js, pecas2.js, formas.js, materiais.js, tintas.js, padroes.js, luz.js, tres.js`.
- Interface: `tela.js, icones.js`, e o estilo em `3d/estilo.css`.

## Testes a dois (dois navegadores na mesma casa)
- `./roda2.sh dois1 [dois2…]` roda `<nome>.js`, com `ROOT=` pra testar outra cópia. Cada teste começa com a linha `eval_dois;` (o prefixo é base-dois.js: leia-o inteiro, tem `osDois()`, `papel`, `est`, `confere`, `ate`, `fotoDe`, `fimDois`). Exemplo: dois1.js. Limite: 110 s por teste, no máximo 2 testes ao mesmo tempo.
- Antes, ligue o emulador: `./emulador.sh` (127.0.0.1:9123). Nunca use o banco de verdade nem o site no ar.
- Código: 3d/js/dois.js (papéis dono/convidado, vez, obra, presença), espelho.js (retrato vivo), fio.js (conexão), convite.js (janelas). Desenho no fim deste guia.
- `casinha.dois` na página é o objeto Dois; `casinha.vida.aplicar({t:"ir",p:"lia",x,z})` manda uma ordem como se fosse o jogador.

## Outras conferências
- `./antiga.sh` (família salva na versão no ar abre inteira na nova) · `pesocasa.js` (triângulos por casa) · `sob*.js`, `pre*.js`, `sobmesa.js`, `chuvacima.js` (segundo andar, prédio, móveis alcançáveis, chuva em cima; os que usam `abreJogo` pedem `base-viz.js` na frente, e `sob3` pede `base-obra.js`).
- Teste que falha ao tocar em alguém costuma ser cartão ou aviso na frente da pessoa. Olhe a foto antes de culpar o jogo.
- Emparelhe conferência vazia com valor mínimo: "igual nos dois" também passa quando os dois estão vazios.

- `gola.js` é o estúdio dos bonecos: fotos grandes de gola, ombro, manga e saia em várias poses (`NOME=antes` e `NOME=depois` separam as fotos). Mexeu em `gente.js`, rode e olhe.
- `cao.js` (cachorro e ladrão; `OUTRO=1` = a casa acorda antes dele), `viagem8.js` (painel de viagem com 8 pessoas em dez tamanhos), `lembranca.js` (o que fica depois da viagem).
- `album.js` (álbum sozinho: guardar, encher, trocar, aparelho sem espaço); a dois, `./roda2.sh albumdois` e `./roda2.sh albumnega` (este muda as regras do emulador: rode sozinho).
- `pc2` espera o teste de 15 segundos e pode estourar o tempo com a máquina cheia: rode sozinho.

## Como o jogo é montado
- Sem compilação: módulos ES e three.js 0.184 em `js/tres.js`. Todo import interno leva o mesmo `?v=N`. Antes de publicar, trocar N em todos: `grep -rl "?v=33" --include=*.js --include=*.html --include=*.css 3d | grep -v lib/ | xargs sed -i 's/?v=33/?v=34/g'`.
- 1 unidade = 1 metro, boneco olha pra +z, 1 minuto do jogo = 1 segundo na velocidade 1.
- `vida.js` simula sem desenhar. Tudo que se guarda fica em `v.e` (JSON); troque o objeto inteiro, senão o espelho a dois não manda. Toda ordem do jogador entra por `v.aplicar({t:...})`. Mudou o que viaja entre os dois? Suba `VERSAO` em `dois.js`.
- Módulo de regra importa só módulo leve e recebe o resto depois (`X.liga({...})`), pra não dar import em círculo.
- Móvel novo: `catalogo.js` (CAT) + desenho em `pecas*.js` + `PRECO` em `precos.js` + ícone; sem ícone aparece "?".
- Andares: a planta tem quatro folhas, cada uma 22 m adiante no z (`UP`): 0 = térreo, 1 = segundo, 2 = terceiro, 3 = porão. `andarDe(z)` diz a folha, `NIVEL`/`ALTURA` dizem a altura (o porão é -1), `acima(a)`/`embaixo(a)` dão a vizinha e `P.tem[a]` diz se já existe. `VISTA.a` é a folha que este aparelho mostra, e cada aparelho olha a sua. A escada fica no andar de baixo (a do porão fica no porão) e fura o de cima. O terceiro só em cima do segundo, o porão só embaixo da casa, e nada de janela pra terra. O caminho passa por várias escadas. A casa pronta `casarao` tem os quatro. Testes: `andares.mjs`, `andares.js`, `andaresdois.js`, `sob2`, `sob3`.
- Prédio: casa com móvel `portaviz` (`predio.js`); quem mora nas portas fica em `rua.r.mora.ap1/ap2`.
- Nunca ponha comentário `//` no meio de função de uma linha só: engole o resto.
- `troca.py mudancas.py` aplica uma lista `T=[(arquivo, velho, novo)]` em `3d/js` só se cada trecho existir exatamente uma vez.

## Regras do projeto
- Publicar é mandar pro `main` (GitHub Pages) e só com ok de quem é dono. Trabalho vai no ramo.
- Nada de nome, arte, música ou personagem de outro jogo. Nada de nome de pessoa de verdade em código, teste ou foto.
- Nada guardado no aparelho pode sumir sem aviso. O jogo da raiz não muda.
- Casa de boneca sem telhado, arte por código, textos em português simples, sem caixa alta e sem ponto no meio de rótulo. Nada de losango verde.
- Ninguém se machuca. Morte só com a opção ligada. Bicho nunca morre nem foge. Criança nunca fica sozinha. Romance só entre adultos sem parentesco, no nível de beijo e abraço. Móvel roubado se perde de vez se a polícia não chega; dá pra desligar com os imprevistos; cama e geladeira nunca.

## Jogar a dois, em resumo
- Um aparelho simula (dono), o outro mostra e manda ordens (convidado). O dono manda um retrato curto umas 5 vezes por segundo e o estado guardado quando muda. Saiu ou escondeu a aba: o outro assume a partir do estado inteiro. Ninguém online: tempo parado.
- Sala no banco: `casa`, `familia`, `vez`, `gente/<aparelho>`, `vivo`, `ordens`. Quem entra joga na casa de quem convidou; a família do próprio aparelho fica guardada à parte.
- Construir: um por vez, com o tempo parado pros dois.
- `vida.sinais` e `vida.avisos` são gastos pelo desenho: o dono copia pro fio antes.

## Álbum de fotos (3d/js/album.js, carregado só quando se usa)
- Sozinho: IndexedDB `casinha3d-album`. A dois: `album/lista` (legenda, dia, quem) e `album/fotos` (imagem, baixada só quando aparece na tela) na sala.
- Foto que não chegou na sala fica no aparelho com `falta: 1` e sobe depois. Cabem 60; cheio, a pessoa escolhe qual sai, e a nova entra antes da antiga sair.

## O que falta (dezembro de 2026)
- Ver no PC e nos celulares de verdade, iPhone incluído.
- Pedidas e ainda por fazer: nenhuma da lista antiga. Conferir em PC e celular de verdade continua faltando.
- `asos.js` (namorar a sós): nada é mostrado, e continua assim. A cena (`posa`): os dois se beijam, a cortina fecha em volta (`cortina.js`: dossel na cama, biombo com nuvem onde tem água, tampa no chuveiro e no provador, vidro embaçado no carro) e abre no fim com eles abraçados. Só deixam de ser desenhados com tudo tapado (`cortinas.tapado`), sem movimento nenhum do pano por causa deles. Teste: `cortina.js` com `LG=` lugar. Só adulto, casal, com aceite e sem ninguém por perto. Enquanto dura, uma plaquinha com o rosto dos dois (`tela.aSos`) conta que eles estão ali, pra não parecer defeito. Lugar novo = uma linha em `CANTOS` (a piscina de nadar entra ali quando existir).
- `piscina.js` (piscina de nadar): vagas 0 e 1 são raias (`nada`), 2 e 3 de pé (`pe`). O vai e vem sai do relógio do passo (`raia`), o lugar guardado não muda. Criança só com adulto acordado no quintal. Em móvel `fora`, os pontos de entrada (`de`) que caem do outro lado da parede não valem. A dois: `roda2.sh piscinadois`; o relógio da raia vem de `relogio(p)`, senão no convidado a pessoa fica parada.
- No banho (chuveiro e banheira) ninguém fica de roupa: `deEspuma` em `jogo.js` monta o boneco com `cima.espuma` (`gente.js`), do peito até a coxa. Na piscina e no mar é `deBanho`. O retrato espera a pessoa sair. Testes: `banho1`, `banho2`, `./roda2.sh banhodois`.
- Modo criativo = endereço com `?criativo` (`guardado.criativo` em `base.js`): toda chave ganha `criativo-`, menos os ajustes do aparelho; terreno vazio, sem dinheiro, sem imprevistos e tempo parado. Chave nova de ajuste do aparelho entra na lista de lá. O álbum usa a gaveta `criativo`. Testes: `criativo1`, `criativo2`, `./roda2.sh criativodois`.
- `adm.js` (regra) e `painel.js` (janela): o painel. Porta escondida: cinco toques no título Ajustes e um PIN; o aparelho que acertou lembra. Mexida nova = uma função em `FAZ`, que devolve [o que foi, como desfazer]. Ordem só entra com a chave certa (`e.adm`). Adiantar o relógio (`e.pula`) simula depressa, nunca troca `e.min`. Romance só passa por `podeRomance`. Testes: `adm.mjs`, `painel.js`, `paineldois.js`.
- `pesca.js` (regra) e `caderno.js` (janela): o laguinho. Peixe novo = uma linha em `PEIXES` (hora, estação, tempo ou prática em `se`/`niv`); o que se pega vive em `e.peixes`. A boia faz parte da vara (peça `vara` em gente.js), por isso as vagas ficam a 1,72 do centro. Testes: `pesca.mjs`, `pesca.js`, `pescadois.js`.
- `cinema.js` (regra): quem compra o ingresso paga por todos e põe a mesma ação pros outros (`p.s.cine` = já pago). `p.s.sala` = 1 só, 2 com o par, 3 com a família. O filme é um desenho por conta (`FILME`, em moveis.js), um por gênero; gênero novo = uma linha em `GENEROS` e um desenho com o mesmo `k`. A planta de um lugar (cidade.js) só aceita parede em múltiplo de 0,5. Testes: `cinema.mjs`, `cinema.js`, `cinemadois.js`.
- `cursos.js` (dados), `faculdade.js` (regra) e `campus.js` (janela): a faculdade, feita de casa. `cursos.js` não importa nada porque `empregos.js` lê dele e a ordem de carregar trava se fechar o círculo (sem tela não aparece, só no navegador). Curso novo = uma linha em `CURSOS`. `rotulo(v, p)` de uma ação pode vir sem a pessoa. Testes: `faculdade.mjs`, `faculdade.js`, `faculdadedois.js`.
- `gripe.js`: a gripe, em `e.p[id].gr` (`f` de 100 a 0) e `grv` (até quando não pega de novo). É imprevisto: com `e.calmo` ninguém gripa; bebê, grávida e viagem ficam de fora. Passa sozinha; cama, chá, carinho e doutora apressam. Gripe forte deixa a criança em casa sem perder nota, e o adulto falta com atestado. Testes: `gripe.mjs`, `gripe.js`, `gripedois.js`.

## Resumo e reações (só a dois)
- `resumo.js` é a regra: `vida.avisa` passa por `nota`, e só entra em `e.nov` o que casa com a lista `VALE` (ícone, texto, peso). Aviso novo que mereça aparecer pra quem não estava: ponha uma linha lá. Aviso do painel nunca entra. Mudou o texto de um aviso importante? Confira a lista.
- `voltou.js` é a tela: a janela, o recadinho (`e.rec`, some depois de lido) e as reações (`gente/<aparelho>/re`, fica só a última). `dois.js` decide a hora (`livre()`, `resume()`).
- O aparelho guarda até onde viu em `dois` (`viu`, `viuFoto`, `lidos`); a mesma pessoa em outro aparelho é reconhecida pelo nome. Testes: `resumo.mjs`, `./roda2.sh resumodois resumofoto`.

## O que é de vocês de verdade
- `casal.js` é a regra: datas digitadas no jogo (`e.dcas`), a festa de hoje (`e.fcas`), a cápsula (`e.cap`, abertas em `e.capv`) e quem deve a louça (`e.deve`). Segue o relógio do aparelho; nos testes, troque `relogio.agora`. **Data de verdade nunca entra em código, teste, foto ou commit.**
- `nossas.js` tem as janelas (dentro da agenda), o bilhete do dia e a cópia da cápsula: cada aparelho guarda a sua em `capsulas`, e repõe se a família perder. Cápsula enterrada não tem como apagar pela tela.
- `solta.mjs [sementes] [dias]`: famílias soltas com ordens sorteadas; pega gente presa e número quebrado (`VE=40` mostra o que o menu ofereceu e não deu certo).
- `valendo.js` é o jogo da memória: passa por `gente/<aparelho>/jg`, e cada aparelho conta o próprio tempo. Testes: `casal.mjs`, `./roda2.sh valendodois capsuladois`.
- Rolagem: nunca ponha lista que rola dentro de outra que rola; a de dentro segura a rodinha. Teste: `rola.js` (PC e celular em pé e deitado).
