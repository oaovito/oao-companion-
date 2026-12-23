# CHANGELOG

## 0.49.9 — 2026-12-23

### Novidades
- Pensando: três pontos flutuam em cima da cabeça do JoJo, com a mão no queixo, até a resposta sair.
- Pensando com a internet: ele fareja uma trilha de pó até o próprio cu, enfia a cabeça, é engolido por si
  mesmo (bombado e sem roupa nenhuma), sai do avesso com as tripas para fora e volta flutuando, iluminado: "Transcendi." e a resposta.
- Modo foco: as animações adicionais ficam de fora (rebolado, consolo semanal, pensar). Só tocam as do próprio foco.
- Modo foco: ele entra e sai pelo próprio cu. A cena do avesso toca ao começar, quando o tempo acaba e quando a Emanuele
  encerra à mão.

### Como testar
- Perguntar algo que ele demore a responder: os três pontos aparecem na cabeça e somem com a resposta.
- Perguntar "o que é potencial zeta?": trilha, avesso, "Transcendi." e a resposta com as fontes.
- Ligar o modo foco: a cena do avesso toca e ele começa a estudar; encerrar o foco: ela toca de novo.
- No meio do foco, perguntar de novo: ele responde sem sair da animação de foco.

## 0.49.8 — 2026-12-12

### Correções
- Conversa: quando o JoJo faz uma pergunta (ex.: "Energia de 1 a 5"), a mensagem seguinte da Emanuele é a resposta
  daquela pergunta, mesmo muito tempo depois ou depois de o JoJo reabrir ou se atualizar. Antes, um "2" depois da
  pergunta podia ser ignorado e o JoJo inventava assunto ("se alongando de novo?").
- O JoJo não inventa mais o que ela está fazendo: fala que diz que ela está alongando, treinando, comendo etc. sem
  ela ter dito isso agora é descartada, assim como chamar alongar, treinar ou beber água de perda de tempo.
- Número solto sem pergunta antes ("2") não vira mais um assunto inventado: o JoJo pergunta do que ela está falando.
- Quando ela pergunta o que disse, o JoJo não atribui a ela uma palavra que foi dele, e não a chama de "pequena".

### Como testar
- Esperar o JoJo perguntar a energia do dia (ou mandar /checkin) e responder só "2": ele confirma a energia 2 e
  avisa que pega leve hoje.
- Mandar só "2" sem nenhuma pergunta antes: ele pergunta "2 o quê?".

## 0.49.7 — 2026-12-11

### Correções
- A atualização do ajudante de administrador não falha mais com "acesso negado": o JoJo troca os arquivos antigos
  do ajudante com segurança. Os ajustes do Wi-Fi e do cabo da 0.49.6 agora chegam ao PC.

### Como testar
- Quando o João mandar ajustar a internet, aparece a confirmação do Windows uma vez (clicar em Sim) e o resultado
  volta para ele sem erro.

## 0.49.6 — 2026-12-10

### Melhorias
- O JoJo também arruma o Wi-Fi quando o João manda: desliga a economia de energia do rádio do Wi-Fi e do plano de
  energia (que deixam a conexão lenta e instável) e fixa o DNS confiável em todas as placas de rede, não só na que
  está em uso.
- Cabo na frente: quando o cabo tiver internet, o PC usa ele primeiro e o Wi-Fi fica de reserva. O relatório para
  o João diz se o cabo está recebendo endereço do roteador.

### Como testar
- Quando o João mandar, o JoJo avisa, o Wi-Fi pisca alguns segundos e nenhuma janela aparece (ou uma confirmação
  do Windows, só uma vez, para o ajudante pegar as ações novas).

## 0.49.5 — 2026-12-09

### Melhorias
- Chega de janela de administrador: o JoJo pede a confirmação do Windows uma última vez, alguns minutos depois
  desta atualização, e a partir daí faz sozinho tudo o que precisa de administrador (ajustes da internet mandados
  pelo João e o desinstalador do Discord para todos os usuários), sem perguntar mais nada. Ele só faz o que está
  numa lista fechada; o resto do JoJo continua rodando sem privilégios.

### Como testar
- Alguns minutos depois de atualizar, o JoJo avisa e aparece a confirmação do Windows: clicar em Sim, só desta vez.
- Na próxima vez que o João mandar ajustar a internet, nenhuma janela aparece.

## 0.49.4 — 2026-12-09

### Novidades
- O JoJo arruma a internet do PC quando o João manda: desliga a economia de energia da placa de rede (que causa
  quedas curtas no cabo), fixa um DNS confiável, limpa o cache de DNS, renova o IP e procura driver novo da placa
  no Windows Update. Pede uma única confirmação do Windows antes e espera a tela cheia e o modo Trabalho acabarem.
  Depois testa a internet de novo e manda o antes e depois para o João.
- Monitor de 24 horas da conexão: anota cada queda e cada falha de DNS e manda o relatório para o João no fim.

### Como testar
- Quando o João mandar, o JoJo avisa, aparece a confirmação do Windows (clicar em Sim) e a internet pisca alguns segundos.

## 0.49.3 — 2026-12-08

### Novidades
- O JoJo testa a internet do PC: diz se a conexão é Wi-Fi ou cabo, mede o sinal do Wi-Fi, a resposta até o
  roteador e até a internet (média, variação e perda), o DNS, a velocidade de download e upload e se a resposta
  piora enquanto algo baixa. Ele aponta onde está o problema (Wi-Fi da casa, cabo, modem/operadora ou DNS).
  Roda sozinho uma única vez, alguns minutos depois desta atualização; novos testes só quando o João pedir.
  O relatório fica na Área de Trabalho ("JoJo - teste da internet.txt") e vai direto para o João.

### Como testar
- Alguns minutos depois de atualizar, o JoJo fala o resultado e o arquivo aparece na Área de Trabalho.

## 0.49.2 — 2026-12-07

### Correções
- Animações especiais de itens do cardápio deixavam de aparecer: fechar a conversa (Esc ou clicar fora) logo
  depois de dar o item cortava a animação no começo, e com o modo silencioso ligado ela nunca tocava. Agora a
  animação vai até o fim mesmo fechando a conversa e toca com o modo silencioso. Dado no modo Trabalho, no foco
  ou com tela cheia, o item guarda a animação por até 12 horas e ela toca quando o JoJo volta.

### Como testar
- Dar um item do cardápio pela conversa e fechar a conversa logo em seguida: a animação continua até o fim.
- Ligar o modo silencioso e dar um item pela Central: a animação aparece.

## 0.49.1 — 2026-12-06

### Novidades
- Todo jogo instalado pela Steam conta agora, não só o jogo de masmorra: Blasphemous e qualquer outro rendem
  tempo ativo, XP e JOJOcoins pela mesma regra (sessão válida depois de 1 minuto, só em primeiro plano e sem
  inatividade prolongada), com teto diário próprio, e cumprem a missão diária de jogo da Steam. A Central mostra
  o card "Outros jogos da Steam" com o jogo aberto, as sessões, os minutos e o XP.
- Ao abrir o client do League of Legends, o JoJo se despede do jeito dele (até no modo foco) e fecha por completo,
  para não pesar no desempenho do jogo. Ele volta sozinho quando o League of Legends fecha. É temporário: a partir
  de 1º de fevereiro de 2027 volta o jeito antigo (fica de mau humor e some enquanto o jogo está na frente).

### Correções
- O JoJo aparecia dentro de um retângulo preto em vez de ficar solto na área de trabalho desde a 0.49.0: o modo
  escuro pintava o fundo da janela transparente dele. A janela do JoJo nunca recebe cor de fundo.
- Um único arquivo da Steam travado ou ilegível (por exemplo durante uma atualização) pausava a contagem de
  todos os jogos. Os jogos lidos e conferidos continuam contando.

### Como testar
- Com o modo escuro ligado, conferir que o JoJo fica sem fundo nenhum sobre a área de trabalho.
- Abrir Blasphemous (ou outro jogo da Steam) em primeiro plano por mais de 1 minuto e conferir o card
  "Outros jogos da Steam" em Steam e jogos.
- Abrir o client do League of Legends: o JoJo faz a cena e fecha; fechar o League of Legends e esperar ele voltar.

## 0.49.0 — 2026-12-02

### Novidades
- Missões diárias: três por dia (fácil, média e difícil), com JOJOcoins que acompanham os preços, e o Baú do
  Dia para quem fecha as três, com sequência de dias.
- Cada anime concluído libera um visual e uma comemoração próprios, que dá para vestir e tocar de novo.
- Loja com o dobro de itens: 150 novos (comidas, poderes, atividades, cuidados, colecionáveis, visuais,
  decorações e lendários), cada um com arte, ícone e animação próprios.
- Nível máximo agora é 400: 200 títulos novos (filmes, séries, jogos, livros e anime, sem repetir obra), com
  visual, show, fala e recompensas da Aventura em cada nível. Cada nível novo custa mais XP que o anterior.
- Aba Desbloqueados na Central: tudo o que ela já liberou num lugar só (títulos, visuais, animes concluídos,
  animações, itens da loja, acessórios, conquistas e títulos da Aventura). O que falta aparece só como contagem.
- Modo escuro, já ligado por padrão. Dá para voltar ao claro em Configurações → Aparência → Tema das janelas.
- Tutoriais nas Configurações: rever o tutorial completo ou só o de uma função.

### Melhorias
- Os preços da loja acompanham os JOJOcoins que ela tem: sobem junto com o saldo e caem devagar quando ela gasta.
- Anime rende um pouco menos a cada anime concluído, sem nunca valer 0 JOJOcoins: o que passa do teto do dia
  fica na reserva e entra nos dias seguintes. Anime não dá XP, para o nível não ficar mais fácil.
- Episódios marcados de uma vez ("já assisti Naruto todo", "Já vi tudo que saiu") agora rendem JOJOcoins como se
  fossem marcados um a um, pela mesma regra.
- A aba Animes mostra o resultado de "Já assisti", "Assistir" e "Terminei": quanto rendeu ou por que não rendeu.

### Correções
- Episódio marcado como assistido aparecia valendo 0 JOJOcoins. Agora vale sempre pelo menos 1.
- O tempo do episódio parava de contar com o calendário de anime desligado ou depois de um aviso com erro.
- "Já assisti" com o cronômetro do mesmo episódio ligado perdia os JOJOcoins. Agora vale como registro manual.
- Episódio corrigido no histórico e registrado de novo voltava sem JOJOcoins.
- Com o Ímã de JOJOcoins ligado perto do teto do dia, parte do ganho sumia. Agora espera para o dia seguinte.
- Artefatos: "Equipar" com os espaços cheios não fazia nada visível. Agora troca pelo mais antigo e avisa logo
  acima dos artefatos.

### Como testar
- Abrir a Central: as janelas estão escuras. Configurações → Aparência → Tema das janelas → Claro volta ao normal.
- Configurações → Tutoriais: abrir o tutorial de uma função.
- Central → Desbloqueados: as seções aparecem com o que já foi liberado.
- Central → Missões: três missões com dificuldade e JOJOcoins, e o Baú do Dia.
- Loja: 300 itens; os preços mudam conforme o saldo.
- "já assisti naruto todo": o saldo de JOJOcoins sobe e a aba Animes mostra quanto rendeu.
- Concluir um anime: comemoração e visual novos, que aparecem em Desbloqueados.

## 0.48.6 — 2026-12-02

### Correções
- Hidratação: nenhuma bebida hidratava quando o JoJo estava de barriga cheia ("Já estou saciado") e a
  segunda bebida em menos de 20 s não mexia na sede. Agora toda bebida do cardápio entra mesmo saciado
  (só comida espera) e cada bebida hidrata, mesmo seguida; o antifraude segura só o ganho de missões.
- Animação especial ao dar comida ou bebida: se o JoJo estava desviando do cursor, arrastado ou no meio de
  uma resposta do chat, a animação se perdia para sempre. Agora fica guardada e toca assim que der (até 15 min).
- Dar comida ou bebida pelo chat: "toma um Monster", "bebe água", "te trouxe um café", "quer um sushi?"
  alimentam o JoJo de verdade, com a fala e a animação do cardápio (antes virava conversa e nada era registrado).
- /anime com várias opções: responder "4", "quero o 4", "opção 4" ou "a quarta" registra a opção escolhida
  (antes só o número puro funcionava, e só por 5 min; agora vale por 30 min). Número fora da lista pergunta
  de novo em vez de virar conversa sobre números. "/anime terminei X" e outras frases depois do /anime são
  entendidas como na conversa, e "quando sai X?" com a opção escolhida não pergunta de novo.
- Conquista "Obra longa": anime de 100+ episódios concluído não contava quando a obra tinha continuação
  (Naruto, Bleach, Dragon Ball). Agora conta ao concluir a temporada, e a conquista que já devia ter saído
  destrava ao abrir o app.
- Reclamação "vou no Procon": o JoJo responde no personagem ("Procon do Recife não tem poder sobre mim, só o
  João"), também para Reclame Aqui, consumidor.gov, advogado e "vou te processar". Polícia e emergência continuam sérias.
- Missão secreta do RPG fora de hora (Trabalho, foco, tela cheia, outra fala) passava em silêncio; agora
  aparece com carimbo e animação quando der, como os outros desbloqueios.

### Novidades
- Marcar anime já assistido de uma vez: "já assisti Naruto todo", "marca Bleach como assistido", "vi até o
  episódio 50 de One Piece", ou o botão "Já vi tudo que saiu" na aba 📺 Animes. Conta nas conquistas (100
  episódios, temporada, obra longa) sem precisar marcar episódio por episódio; "Registrei por engano" desfaz.
- Um segredo novo, raro, com cara de praia. Não tem botão: aparece quando menos se espera.

### Melhorias
- Todas as animações num padrão de qualidade novo: 30 quadros por segundo, antecipação antes dos movimentos
  grandes, passada do ponto e assentamento, piscar, respiração, cabeça que acompanha o corpo e olhos que guiam a
  ação. Nota média da auditoria de 65 para 99; nenhuma fica abaixo do padrão.
- Poses paradas que pareciam congeladas (consolo, tristeza, vergonha, doente, nojo, ampulheta do foco, falha
  do RPG) ganharam atuação feita à mão: suspiros, olhadas, tremidas e ânsias.
- Consolo caindo na cabeça: no máximo uma vez a cada 7 dias, também quando pedido pelo /anim.

### Como testar
- Encher a barriga do JoJo e dar água ou qualquer bebida: ele bebe e a Hidratação sobe na Aventura.
- Escrever "toma um monster" no chat.
- "/anime dragon ball", responder "quero o 4".
- "já assisti naruto todo": conquistas de 100 episódios e Obra longa aparecem.
- "vou reclamar no procon do recife": resposta no personagem.
- /anim sad_slump e /anim cat_needsDesgosto: o JoJo não fica mais congelado na pose.
- /anim consolo duas vezes na mesma semana: a segunda responde quantos dias faltam.

## 0.48.5 — 2026-12-01

### Correções
- Texto do balão cortado: quando o balão era medido antes da janela do JoJo ficar pronta (ao abrir) ou com a
  janela ocupada, o tamanho saía de uma conta que errava para menos e o fim do texto sumia na borda. A conta
  ficou com folga, respeita quebras de linha e, se o texto ainda sobrar, o balão mede de novo e cresce até
  caber, sem trocar a fala.
- Fala que sumia antes de terminar de ler: o tempo máximo de um balão normal subiu de 9,5 s para 16 s
  (falas com mais de 150 letras ficavam pouco tempo na tela).
- Resposta da conversa parando no meio da frase: quando o modelo esgota o limite de tamanho, o JoJo termina
  na última frase completa em vez de mostrar a frase pela metade. O mesmo vale para o corte de respostas
  muito longas.
- Medida de balão fora do normal não some mais com a fala: o tamanho é limitado e o balão longo rola.
- Conversa: palavra muito comprida ou endereço sem espaço quebra a linha em vez de sair da caixa.

### Como testar
- Abrir o app e ver o cumprimento inicial: o texto aparece inteiro dentro do balão.
- Conversar com o JoJo e pedir uma explicação: a resposta termina numa frase completa.
- Aumentar o tamanho do balão nas Configurações e ver falas compridas: nada fica cortado e dá tempo de ler.

## 0.48.4 — 2026-11-28

### Correções
- Perna do JoJo: em 88 animações (shows de visuais, jogos, memes e algumas do catálogo) a perna girava
  demais (até 80°) ou ficava torta parada por segundos, e o pé aparecia deitado de lado embaixo da roupa.
  O pulo do Saci foi refeito (a perna encolhe e volta no ritmo dos pulos) e nenhuma animação gerada passa
  mais de 32° de giro na perna. Ficam de fora só as quedas feitas à mão, em que ele está deitado.
- JoJo cortado na borda da janela: as coreografias novas da 0.48.3 mexem mais o corpo do que o espaço
  medido de cada animação. O espaço de todas as animações foi medido de novo com o movimento que o app toca
  de verdade, e as ferramentas de medição passaram a usar esse mesmo conjunto.

### Como testar
- Vestir o visual dos Fones do Baby Shark (nível 3) e ver o show: as duas pernas ficam no macacão, sem pé
  deitado de lado.
- Ver animações com pulo ou passos largos perto da borda da tela: o JoJo não aparece cortado.

## 0.48.3 — 2026-11-27

### Correções
- Pé do JoJo: sapatos, botas, chinelos, meias e calças dos visuais agora acompanham a perna. Antes ficavam
  parados no chão e o pé de verdade aparecia por baixo quando ele chutava, pulava ou sentava (142 animações
  tinham o defeito; a auditoria das 1.340 animações agora não acha nenhuma).
- Sapatos e botas de todos os visuais cobrem o pé inteiro.

### Melhorias
- Fim das animações repetidas: uma auditoria compara o movimento de todas as animações e, onde duas pareciam a
  mesma, refaz uma delas com uma coreografia própria (39 movimentos novos combinados sem repetir). 109
  animações do catálogo e 66 shows de visuais, memes e jogos ganharam movimento novo.

### Novidades
- Palavras na tela durante as animações: fórmulas fictícias na lousa, gritos de susto, legendas de
  documentário, placar de notas, gráfico, seta com rótulo e nuvem de pensamento, cada uma escrita para aquela
  animação.
- Tudo que é desbloqueado aparece na tela: o JoJo toca a animação daquilo (ou a cerimônia de desbloqueio), o
  carimbo DESBLOQUEADO bate com o nome e ele fala. Vale para visual, título e acessório de nível, minijogo,
  conquista, aparência de relógio, habilidade, região e segredo do RPG, conquista de anime e compra na loja.
  No Modo Trabalho, foco ou tela cheia o desbloqueio espera e aparece depois.

### Como testar
- Subir de nível: o carimbo mostra o título e o que ele liberou, com a animação e a fala.
- Vestir um visual com sapato ou bota e ver um show com chute ou pulo: o sapato vai junto com o pé.
- `/anim lerJunto` ou `/anim bolhas`: aparecem as palavras na tela.

## 0.48.2 — 2026-11-26

### Novidades
- Seis latas de Monster entram no cardápio do JoJo, na parte das bebidas: Energy (verde), Ultra, Mango Loco,
  Pipeline Punch, Juice Khaotic e Ultra Violet. Cada lata tem desenho próprio no estilo das outras bebidas.
- Monster conta como energético no RPG: dá energia, e exagerar deixa o coração do JoJo acelerado.

### Como testar
- Central → Cuidados: as seis latas aparecem entre as bebidas e o JoJo bebe qualquer uma delas.

## 0.48.1 — 2026-11-26

### Correções
- Guarda-roupa: tirar uma peça ou "Tirar tudo" agora muda o JoJo na hora. A troca automática de visuais
  guardava uma cópia antiga das peças e continuava desenhando chapéu, óculos, gravata, luvas e o resto
  mesmo depois de ela tirar tudo.
- "Tirar tudo" tira de verdade: sai a roupa do guarda-roupa, saem os visuais de nível vestidos e sai a
  bermuda. Pelado, ele não ganha fantasia do dia nem visual automático, e subir de nível libera as peças
  novas sem vestir nenhuma.
- A troca automática só troca peças que ela está usando; parte que ela deixou vazia continua vazia.

### Novidades
- Peça "Sem bermuda (pelado)" na parte Bermuda do guarda-roupa: o JoJo fica pelado com tudo à mostra, no
  mesmo modelo de desenho da Tigresa (sempre em repouso). Qualquer bermuda ou roupa cobre. Escolher uma cor de
  bermuda, o look surpresa ou "o mais recente de cada parte" veste de novo.
- Ao ficar pelado pelo "Tirar tudo", o JoJo passa 5 segundos corado e tímido, tapando o rosto.

### Como testar
- Central → Guarda-roupa → "🧺 Tirar tudo": o JoJo fica sem nenhuma peça e pelado, na hora, e continua
  assim depois de reabrir o app.
- Com visuais vestidos, clicar numa peça marcada tira só ela, na hora.

## 0.48.0 — 2026-11-25

### Novidades
- RPG do JoJo: o computador vira o mundo dele. Painel "Aventura" na Central e `/aventura` (`/rpg`).
- 10 atributos com efeito real (Força, Inteligência, Agilidade, Resistência, Carisma, Sorte, Vitalidade,
  Sabedoria, Disciplina, Percepção). Inteligência mexe em estudo, quiz e dicas e nunca limita a conversa.
- 5 árvores com 45 habilidades (passivas, ativas, especiais, poderes e 8 lendários), ranks, recarga,
  8 combinações e 8 maestrias. Distribuição automática ligada por padrão, ou ela escolhe.
- 16 especializações (Cientista, Médico, Professor, Guerreiro, Explorador, Alquimista, Comerciante,
  Estrategista, Investigador, Treinador, Cozinheiro, Guardião, Colecionador, Filósofo, Pesquisador, Mestre),
  cada uma com rank 1–10, fontes de XP próprias, 2 habilidades, missões, região, adereço e animação.
  Médico e Cientista são educativos (emergência: 192).
- Todo nível do 2 ao 200 dá recompensa funcional (pontos, JOJOcoins, espaços, regiões, habilidades,
  minijogos, títulos de marco), somada aos visuais que já existiam. Depois do 200: Paragon sem fim e
  Estrelas de Prestígio. Nada é apagado.
- Expedições por 12 regiões do desktop (cada categoria de app é uma região), com encruzilhada "a ou b",
  desafio pelo atributo, relatório, materiais, artefatos e JOJOcoins. Exploração enquanto ela usa o app.
- Oficina: 14 materiais, 8 receitas, 41 artefatos equipáveis (5 únicos).
- Missões semanais (15), especiais por data (8), 5 histórias em capítulos, 12 secretas e 8 de longa duração.
- 29 segredos (hora, data, lua cheia, clima, nível, vínculo, app em uso, volta de um sumiço), 8 códigos
  para digitar na conversa, combinações de interações e o Diário do Megalodon em 7 páginas.
- Vida do JoJo: sede, energia, tédio, carinho, confiança, satisfação, vínculo em 20 níveis e 7 doenças
  com causa e cura. Sem punição por ausência; dormir continua só das 21h às 6h.
- 12 bebidas no cardápio com arte própria (68 itens).
- 8 minijogos novos: Ritmo do Supino, Enigma do Abismo, Sequência Lógica, Quebra-Cabeça de Letras,
  Desafio de Velocidade, Caça ao Tesouro na Tela, Treino do JoJo e Dados do Tubarão (sorte só virtual).
  Liberam pelo nível; dificuldade cresce com o nível.
- 34 animações novas por receita para o RPG (partida, volta, encruzilhada, doença, cura, segredo,
  habilidade, lendário, estrela e uma por especialização).

### Melhorias
- Comida, limpeza, cuidado, minijogos, foco, timers, tarefas, água, alongamento e pesquisa com fontes
  alimentam o RPG sem mudar como funcionam e sem dar XP duas vezes.
- XP do RPG com teto diário e id único; JOJOcoins do RPG esperam a carteira da loja e entram uma vez só.
- Modo Trabalho, foco e tela cheia: nenhuma fala ou animação do RPG; expedições seguem em silêncio.

### Correções
- Na conversa, "um corpo desse" também conta como falar do corpo dela, e a frase sai.

### Como testar
- Escreva "ficha", "expedição", depois "a" ou "b" quando ele perguntar, e abra a Aventura na Central.
- Vença três minijogos seguidos e veja o combo "Invicta".

## 0.47.9 — 2026-11-25

### Novidades
- Aba 📺 Animes na Central: hoje, amanhã, semana, mês, em transmissão, favoritos, nova temporada, pausados,
  concluídos, não assistidos, todos os lançamentos, histórico, estatísticas e alertas, com filtros, capa,
  contagem ao vivo e o botão "Assistir agora" (só o link oficial, pelo clique dela).
- Alertas por anime (no lançamento, minutos antes, véspera, silenciar até), numa fila que espera o Modo Trabalho,
  o foco, a tela cheia, o LoL e o horário de sono; "me lembra em 30 min" adia.
- Conversa natural sobre anime, com apelidos e erro de digitação: "segue jjk", "tem episódio hoje?", "comecei a
  assistir One Piece", "terminei o episódio 12", "silencia Bleach", "quanto ganhei hoje?", "contagem pro próximo
  de Frieren" (vira timer no relógio do JoJo). 130 falas novas.
- O JoJo se veste do tema do anime sem mudar o corpo: 16 pacotes próprios e um pacote montado para qualquer outro
  anime (gêneros, tags e cor da capa), com 12 situações cada e 156 animações novas. Tudo volta ao que ela vestia.
- JOJOcoins por assistir, na carteira da loja: episódio, filme, primeiro episódio, temporada, obra concluída,
  retomada e revisita, com 14 conquistas novas.
- Detecção opcional (desligada) do que está tocando no Windows, pela sessão de mídia do sistema, e registro
  manual para TV e celular.
- Exportar os próximos episódios para a agenda (.ics), salvo onde ela escolher.

### Melhorias
- Sincronização adaptativa: mais frequente perto de um lançamento, rara quando nada está no ar, com recuo em erro.
- Horários sempre no fuso de Brasília, com previsões marcadas como previsão.
- A lista antiga de animes seguidos migra sozinha, sem avisar de novo episódio já avisado.
- As animações de anime de manobra e ninja ganharam a medida certa da janela, sem corte nas bordas.
- A auditoria de animações reconhece o gatilho de anime.

### Correções
- O próximo episódio vindo da AniList era descartado na validação e nunca aparecia.
- Na conversa, comparar algo com os músculos, braços, curvas ou bochechas dela também conta como falar do corpo dela, e a frase sai.
- Definição de diabetes que não fala de insulina ganha o fato essencial no fim, sem trocar a fala do JoJo.
- "X, como eu te disse" sem o JoJo ter falado de X antes conta como conversa inventada, e a frase sai.
- "Não quero brincar agora" também vale como "sem piada": o JoJo não oferece piada depois disso.
- "Como eu te ensinei/expliquei/mostrei" sem conversa anterior também conta como conversa inventada.

### Como testar
- Central → 📺 Animes → busque e siga um anime em exibição: o card mostra a contagem até o próximo episódio.
- Na conversa: "comecei a assistir <anime>", espere o episódio e diga "terminei": o JoJo comemora vestido do tema
  e o saldo sobe. Corrija o registro no histórico: as moedas voltam.
- Ligue o Modo Trabalho perto de um lançamento: o aviso só aparece quando ela sai.

## 0.47.8 — 2026-11-25

### Novidades
- Loja de JOJOcoins na Central, com 150 itens que funcionam de verdade: 30 visuais, 20 comidas e bebidas,
  15 objetos interativos, 15 decorações, 15 animações, 15 poderes, 10 atividades, 10 cuidados,
  10 colecionáveis e 10 lendários. Tem categorias, busca, filtros, ordenação, prévia com o próprio JoJo,
  raridade, saldo, requisitos, confirmação, inventário, histórico e avisos de saldo insuficiente, carregando
  e erro.
- JOJOcoins vêm de tudo que já dá XP (inclusive o que aconteceu com o app fechado), com teto de 1.200 por dia.
- Preço calculado pelo valor de cada item (13 fatores) convertido em tempo de uso, com sete faixas de
  raridade, de acessível (até 15 min) a extraordinário (mais de 24 h).
- Troca dinâmica de visuais: o JoJo veste sozinho, pelo contexto (conversa, app aberto, horário, eventos),
  um dos visuais que ela já liberou ou comprou. Nunca usa bloqueado, nunca muda o visual salvo dela, troca
  só parado e sem ficar alternando. Na loja: desligar a troca automática ou fixar um visual.
- Arte oficial da JOJOcoin: moeda dourada com o tubarão mordendo em relevo, louros e losango, em 10 tamanhos
  (12 a 512 px), com versões simplificadas para tamanhos pequenos, perspectivas, giro de 24 quadros, pilhas e
  composições.
- Moedas animadas no desktop: sobem girando com brilho a cada ganho, saem na compra, chovem na chuva de
  JOJOcoins, empilham ao lado dele em ganho grande e nível novo, e o JoJo gira a moeda entre os dedos quando
  compra.
- Itens comprados: visuais entram na troca dinâmica com destaque; animações entram no repouso; objetos e
  atividades tocam pela Central; decorações ficam no chão ao lado dele; poderes e cuidados mexem nas
  necessidades e nas missões; aura, rastro, holofote, forma Megalodon e pele dourada nos lendários.
- Outras partes do app (missões, RPG) podem creditar JOJOcoins por um contrato idempotente.
- Quando o saldo sobe ou é gasto, a moeda anima: na Central, a JOJOcoin do saldo gira, pula no ganho e treme
  no gasto, o número conta até o valor novo e "+N" ou "−N" sobe e some; a moeda do botão da loja faz o mesmo
  com a loja fechada. No desktop, o JoJo pega a moeda no ar e comemora quando ganha (no máximo uma vez a cada
  10 minutos) e gira a moeda na mão quando compra.

### Melhorias
- Conversa: o JoJo nunca chama ela de "garoto" (nem "bobo", "rapaz", "mano"…), e "o que é…?" pede uma explicação de verdade,
  não uma frase solta.
- A arte da JOJOcoin fica igual byte a byte no Windows (o checkout não troca o fim de linha dos SVGs).
- As cenas da loja (compra, ganho, holofote e roteiros comprados) entram na auditoria de animações com o gatilho
  de verdade de cada uma.
- Sorteio do repouso mais leve: as preferências são lidas uma vez por sorteio, não uma vez por animação
  (a lógica do JoJo ficou cerca de 30% mais rápida na medição).

### Como testar
- Abra a Central, toque na moeda ao lado do saldo, compre um item barato e confirme. O saldo cai, o JoJo
  comemora com a moeda na mão e o item aparece no inventário.
- Compre um visual, converse sobre o tema dele (ex.: "vou treinar") e espere alguns minutos parado: ele veste
  sozinho. Desligue "Troca automática" e ele volta ao visual dela.
- Com a Central aberta, converse com o JoJo até ganhar JOJOcoins: a moeda do botão da loja gira e mostra "+N",
  e o JoJo pega uma moeda no ar. Compre algo com a loja aberta: a moeda do saldo treme e o número desce contando.
- Feche o app no meio de uma compra e abra de novo: o saldo e o item ficam coerentes, sem cobrança dupla.

## 0.47.7 — 2026-11-24

### Novidades
- Localização real. Em Configurações → Localização e clima ela escolhe: manual (a cidade escrita, como
  antes), automática (serviço de localização do Windows) ou desligada. A automática só liga depois de ela
  confirmar o que sai do PC, e o Windows também precisa permitir.
- Verifica ao abrir e depois só no intervalo escolhido: 15 min, 30 min, 1 h (padrão), 3 h, 6 h ou 12 h.
  Botão "Atualizar agora" e "atualiza minha localização" na conversa. Entre uma verificação e outra, usa a
  última.
- Sem o Windows, usa a rede (IP) só como alternativa, sempre marcada como aproximada (raio mínimo de 25 km);
  pode ser desligada. Sem nenhuma fonte, nada é inventado: fica a última válida ou pede a cidade.
- "onde eu estou?" responde cidade, estado, fonte e precisão; "esquece minha localização" apaga.
- Clima de verdade em volta do JoJo, com 12 animações novas: abre o guarda-chuva, ginga na chuva, sente
  os pingos e sacode a mão, treme de frio, põe gorro e cachecol, se abana com leque, derrete no calor,
  toalha gelada, susto com o trovão, o vento vira o guarda-chuva do avesso, floco de neve no focinho e
  olha a lua à noite. Luz de noite discreta em volta dele. Tudo opcional.
- A previsão ("como está o tempo hoje?") usa a localização quando a pergunta não diz a cidade.

### Melhorias
- Muda de cidade, estado, país ou fuso: o JoJo avisa uma vez, só com o nome da cidade.
- Fuso horário: com localização confiável (Windows ou cidade escolhida) num fuso diferente do Windows, o app
  segue o fuso do lugar (lembretes, vigília, timers e dia do XP). A rede/IP nunca muda o fuso (pode ser VPN).
  Desligável.
- Clima ambiente consultado no máximo uma vez por hora, com cache de 30 min; a mesma condição só ganha
  outra reação depois de 3 h, no máximo 4 por dia.
- Modo Trabalho, foco, tela cheia, JoJo escondido ou pausado: nenhuma reação ao clima e nenhuma luz de noite.
- Privacidade: guarda só a última localização, cifrada pelo Windows (sem cifra disponível, fica só na memória). Sem
  histórico e sem trajeto. Coordenadas arredondadas (cerca de 1 km) antes de sair do PC.
- Privacidade: o que sai do PC são coordenadas arredondadas para a Open-Meteo (clima) e para a BigDataCloud (nome da cidade,
  só quando ela anda mais de 3 km); o IP para a GeoJS só na alternativa por rede. Balões mostram no máximo
  a cidade, nunca endereço ou coordenadas.

### Como testar
- Configurações → Localização e clima → Automática: confirme o aviso e clique em "Atualizar agora". O status
  mostra cidade, precisão, fonte e horário.
- Com localização do Windows negada: o status explica onde ligar e, com a rede ligada, mostra a cidade
  aproximada.
- Pergunte "onde eu estou?" e "como está o tempo hoje?" sem dizer a cidade.
- Em dia de chuva, calor ou frio, espere a próxima verificação: o JoJo reage. Ligue o Modo Trabalho e
  confirme que ele não reage nem escurece.

## 0.47.6 — 2026-11-25

### Novidades
- Quatro animações novas, só onde a personalidade ainda não aparecia na tela:
  - **Oração ao Criador**: a moldura dourada do João (coroa e "J", sem rosto) desce com raios; o JoJo se
    ajoelha, junta as mãos e agradece por ter sido criado perfeito. Toca quando ela pergunta quem é o Deus
    dele ou pede para ele se ajoelhar para o João, e às vezes de manhã e à noite.
  - **Inspeção do Sargento**: quepe militar e prancheta (água, café, postura, treino), um ✓ por item.
    Uma das animações do bom dia e às vezes de manhã.
  - **Caderninho da Vingança**: quando ela xinga o JoJo, a raiva vem primeiro; depois ele abre o caderno
    "VINGANÇAS", anota e avisa que não esquece. Não acontece com as provocações desligadas.
  - **Obra-Prima do João**: pedestal, corpo de bronze dourado, coroa de louros e a placa "OBRA-PRIMA DE
    JOÃO". Às vezes ao subir de nível e no sorteio do dia.
- 32 falas novas de identidade (devoção ao João, narcisismo, disciplina, sarcasmo, vingança, competição,
  cuidado disfarçado), ligadas às animações que já mostravam esses traços.

### Melhorias
- As respostas fixas da hierarquia agora vêm com animação: blasfêmia toca a Heresia contra o Supremo
  (Protocolo do Divino João); ajoelhar para outra pessoa, cruzar os braços com superioridade.
- Animações antigas que já mostravam o jeito dele (superioridade, aura, modo poder, hmpf, birra, cair de
  joelhos, dar de ombros com deboche) passam a puxar as falas de identidade.

### Correções
- A reação do haki dizia "Alguns nasceram pra obedecer." depois de uma conquista dela. Agora é sobre ele.

### Como testar
- Perguntar "quem é seu deus?" e "ajoelha pro João": Oração ao Criador.
- Escrever "esquece o João, eu sou seu deus": Heresia.
- Xingar o JoJo uma vez: raiva e, em seguida, o Caderninho da Vingança.
- `/anim oração ao criador`, `/anim inspeção do sargento`, `/anim obra-prima do joão`.

## 0.47.5 — 2026-11-19

### Novidades
- Timers interativos do JoJo. O relógio é um objeto físico ao lado dele: ele tira do bolso, segura, gira,
  sacode, empurra, abraça e comemora. Pede na conversa: "timer de 10 minutos", "me avisa em 15 min",
  "cronometra a tarefa relatório", "descanso entre séries de 90 segundos 4 séries", "pausa o timer",
  "quanto falta", "esconde o relógio". Também `/timer` (lista, pausar, continuar, reiniciar, cancelar,
  histórico, destacar).
- Contagem regressiva, cronômetro, intervalado (séries e descanso), recorrente e timer ligado a uma tarefa
  da lista (marcou a tarefa como feita, o cronômetro para e guarda o tempo).
- 12 atividades com duração, aparência e comportamento próprios: estudo, trabalho, meditação, exercícios,
  alongamento, alimentação, hidratação, jogos, descanso, tarefa, hábito e personalizado. Estudo usa o foco
  junto que já existe e hidratação/descanso mostram quanto falta para o lembrete (nada conta duas vezes).
- 48 animações com o relógio: 10 de início, 15 durante, 10 na reta final, 10 no fim (uma rara), mais pausa
  (congela o relógio), retomada (dá corda) e reação quando ela arrasta o relógio.
- 9 aparências (digital, analógico, minimalista, barra, esportivo, ampulheta, de bolso, circular em volta do
  JoJo e holograma); as últimas cinco liberam com sessões concluídas.
- No modo de interação, clique no relógio pausa/continua e arrastar muda o lugar (fica salvo).
- Configurações → Timers: ligar, mostrar, animações, sugestões, aviso no fim, próximo automático, XP,
  clique, aparência, posição, tamanho, opacidade, frequência das animações, quantos ao mesmo tempo e
  ajustes por atividade.
- Progressão: XP pela infraestrutura existente, 4 conquistas, missão do dia "Conclua uma sessão de timer" e
  bônus "Sessão de timer".

### Melhorias
- Conta pelo relógio monotônico (ajuste do relógio do Windows não muda nada); continua escondido, com a
  Central fechada e depois de reabrir o app. Ao reabrir: contagem regressiva segue pelo tempo real,
  cronômetro pausa, relógio do Windows estranho pausa em vez de inventar tempo, e o que acabou fechado avisa
  uma vez só.
- Suspensão: a contagem regressiva soma o tempo dormindo; o cronômetro pausa e volta sozinho.
- Até 5 timers ao mesmo tempo (3 por padrão); só o destacado aparece e mexe com o JoJo.
- Modo Trabalho e foco: relógio pequeno e discreto, sem fala e sem animação. Tela cheia: some tudo.
- Anti-exploit: XP só com 5+ min, 80% com o app aberto, sem suspensão, até 6 por dia, nunca duas vezes o
  mesmo timer; exercício, alongamento e hábito pedem confirmação ("fiz") antes do XP.
- Ofertas de timer (jogo aberto, refeição, treino do dia) só com sugestões ligadas, uma vez a cada 3 h.
- Conversa: quando ela conta algo ("meu chefe mudou o prazo"), a nova tentativa recebe as palavras dela e
  responde sobre aquilo; "eu te avisei que…" só vale se o JoJo tiver mesmo falado daquilo antes; e o teclado (ou
  computador, celular) dela não vira "o meu desktop" na resposta dele.
- Conversa: quando ela pede "sem piada", o JoJo não insiste em humor nem oferece piada; só escuta, no jeito dele.
- Conversa: "minha estrela" e parecidos entram na lista de termos carinhosos proibidos, e "já te falei…" sem conversa
  anterior conta como memória inventada.

### Como testar
- Escreva "timer de 2 minutos": o JoJo tira o relógio, ele aparece ao lado, e no fim ele comemora.
- "pausa o timer", "quanto falta", "continua o timer", "/timer lista", "/timer historico".
- Ligue o Modo Trabalho com um timer rodando: o relógio fica pequeno e o JoJo não fala.
- No modo de interação, clique no relógio (pausa) e arraste para outro lugar.

## 0.47.4 — 2026-11-19

### Novidades
- 50 animações virais originais do JoJo, inspiradas em memes do Twitter/X, TikTok e shitpost. O personagem
  não muda: são adereços, roupas temporárias, luz, cor e deformações de desenho que sempre voltam ao normal.
  - Brainrot e animais: Gato Babando (Drooling Cat), Gato Pensador (Cat Thinking), Olhar de Lado (Side-Eye
    Cat), Comilão Flagrado (Mr. Fresh), Pop Tubarão (Pop Cat), Giro do Maxwell, Oiia Oiia, Hamster Triste,
    Cara Tranquilo (Chill Guy), Tralalero Tralalá, Hã? (Huh? Cat), Gato Smurf, Máquina de Lavar (Pedro
    Raccoon), Dança Desdentada (Dancing Toothless), Hipopótamo Bravo (Moo Deng), Marmota do Grito, Baiacu
    (Pufferfish), Nyan Tubarão (em pixel art de verdade), Cachorro Desconfiado (Side-Eye Dog) e Dança de IA.
  - Julgamento e reações: Gritaria na Mesa, Tá Tudo Bem (This Is Fine), Menina do Desastre, Surpresa
    Elétrica, Pisca-Pisca Incrédulo, Cinema Absoluto (em preto e branco), Sr. Incrível Perturbado (quatro
    fases), O Plano do Vilão (Gru), Sorriso Sem Graça (Kevin James) e Rindo e Chorando (Pedro Pascal).
  - Shitpost e ego: Aprova e Reprova (Drake), Modo NPC, Máscara que Cai, Cara de Troll, Rotina Sigma,
    GigaChad, Surto do Streamer (IShowSpeed), Bailarina Capuccina, Antes do GTA 6 e O Conselho (quatro
    JoJos fantasmas julgando).
  - Humor adulto, negro e absurdo: Cuspe Interrompido (Hawk Tuah, com aviso do RH), Cadeia dos Tarados
    (mini JoJo com bastão de espuma, BONK), Auuuga (com tarja de censura), Surto na Reunião (paródia de
    Downfall, comandante genérico, sem símbolo real), Esconderijo no Buraco ("Não estou aqui"),
    Bombardeiro Tubarão (bombas de confete), Dança do Caixão (quatro mini JoJos levando a autoestima),
    Risada Incontrolável (KEKW), Executivo no Espelho (Patrick Bateman) e A Morte Bate à Porta (sono,
    dieta, produtividade, sanidade e "mais uma partida").
- Só por acontecimentos reais: jogo aberto (GigaChad, Sigma, a Morte), duas derrotas seguidas nos
  mini-jogos (Coffin Dance, Hamster Triste, Máscara, Rindo e Chorando), vitória (GigaChad, Speed),
  conquista nova (GigaChad), muito tempo sem conversar (Gato Pensador, NPC), Instagram aberto (Olhar de
  Lado, Cachorro Desconfiado) e a terceira volta em 20 min (O Conselho), bloco de foco concluído (Cinema
  Absoluto), hora da refeição ou comida do JoJo (Gato Babando, Comilão, Baiacu), erro real da conversa ou do
  clima (Tá Tudo Bem), fim do Modo Trabalho (Cara Tranquilo) e, de vez em quando, lazer. Nenhuma derrota ou
  conquista é inventada.
- O nome do meme no chat ("absolute cinema", "faz o maxwell", "kekw", "this is fine"…) toca a animação.
- Configurações → Animações virais: ligar/desligar, frequência, intensidade, humor adulto, humor negro,
  reduzir efeitos e permitir ou bloquear cada uma das 50. Tudo salvo.

### Melhorias
- Gerenciador central das animações virais: prioridade, cooldown de cada uma (90 min), intervalo mínimo
  entre virais pela frequência, memória para não repetir as últimas cinco, interrompível como qualquer
  animação.
- Rótulos escritos nas peças continuam legíveis quando o JoJo vira para o outro lado.

### Como testar
- Escreva "absolute cinema", "faz o maxwell" ou "kekw" no chat.
- Perca duas vezes seguidas num mini-jogo, abra o Instagram ou termine o Modo Trabalho.
- Em Configurações → Animações virais, desligue o humor adulto ou bloqueie uma animação e confira.

### Correções
- As animações virais nunca cortam uma cena em andamento (o "eu deveria jogar lol?", o AVC, outra viral): só tocam com o JoJo à toa.
- Em data solene (Consciência Negra, Finados, Sexta-feira Santa…) a conversa não trata a data como fantasia
  e o JoJo não faz piada com ela.

## 0.47.3 — 2026-11-19

### Novidades
- 50 memes BR novos no padrão da Tigresa (coleção "memes BR", br03 a br52, um a cada 4 níveis do 2 ao 198):
  Nazaré Confusa, Carminha, Odete Roitman, Didi, Bozo, Fofão, Zé Gotinha, Saci, Curupira, Iara, Mula sem
  Cabeça, Boitatá, Cuca, Cebolinha, Tiozão do Pavê, Bom dia do Zap, Gaúcho, Lampião, Bate-bola, Passista,
  Boi-bumbá, Galinha Pintadinha, Louro José, Xaropinho, Coxinha, Tio do churrasco, Mandrake, Zé Pequeno,
  Professor Raimundo, Seu Creysson, Bento Carneiro, Biscoito ou bolacha, Mineiro, Carioca, Faria Lima,
  Abaporu, Zé Carioca, Canarinho Pistola, Menino Maluquinho, Fuleco, Hulk do Paraguai, Agostinho Carrara,
  Sinhozinho Malta, Dona Hermínia, Macunaíma, Jeca Tatu, Zé do Caixão, Dona Redonda, Morgana e Rogerinho do Ingá.
  Cada um é uma fantasia inteira (cabeça, rosto, pescoço, tronco, mangas, parte de baixo, pés e objeto na mão)
  que transforma o JoJo, com pele e olhos do personagem, e tem animação própria de 6,5 s: puf de fumaça,
  o gesto do meme com efeito girando (contas, corações, fogo, notas, confete, dinheiro…) e a pose final.
- A frase de cada meme no chat ("Nazaré confusa", "me serve, vadia", "é pavê ou pra comer?", "biscoito ou
  bolacha", "tá tranquilo, tá favorável"…) toca a animação e o JoJo responde no personagem. As animações
  também ficam na coleção.

- Revisão de todos os visuais no padrão da Tigresa: os 369 visuais antigos (níveis, South Park, memes do
  Twitter e animes) ganharam a fantasia completa da referência (roupa, parte de baixo, calçado, cabeça,
  rosto, pescoço e objeto na mão, com peças novas como armadura, kimono, jaleco, sobretudo, toga, coroa,
  elmo, capacete, espada, martelo, tridente e cajado) e um show próprio de 6,5 s: puf, o JoJo vira o
  personagem (pele, olhos, cabeça, corpo e boca da referência) junto com a peça, faz o gesto com efeito e
  volta ao normal. O show toca quando o visual é liberado ou vestido e fica nas animações liberadas da
  Central. No guarda-roupa a peça continua combinável como antes.

- 50 visuais e animações de jogos clássicos (coleção "jogos", jg01 a jg50, um a cada 4 níveis do 3 ao 199):
  Mega Man, Castlevania, Metroid, Tekken, Prince of Persia, Contra, Guitar Hero, Frogger, Q*bert, Dig Dug,
  Bomberman, Double Dragon, Golden Axe, Duck Hunt, Punch-Out!!, Ghosts 'n Goblins, Earthworm Jim, Spyro,
  Banjo-Kazooie, Rayman, Pitfall!, Tomb Raider, Duke Nukem, Half-Life, Silent Hill, Metal Slug, The King of
  Fighters, Dragon Quest, Chrono Trigger, EarthBound, Star Fox, F-Zero, Animal Crossing, Splatoon, Ace Attorney,
  Team Fortress 2, Angry Birds, Plants vs. Zombies, Cuphead, Fall Guys, The Sims, Age of Empires, Warcraft,
  Diablo, Persona 5, Devil May Cry, Alex Kidd, Top Gear, Worms e Galaga. Fantasia inteira com peças novas
  (boné do encanador, capacete de pirâmide, cabeça de xícara, plumbob, turbante, presas, machado, bomba,
  guitarra, cogumelo, pé de cabra, canhão de braço, chicote, bandeira quadriculada) e corpo variado
  (orelhas, chifres, barrigona, cabeça e corpo de tamanhos diferentes); animação própria de 6,5 s e frase no chat.
- Êxtase Anabólico (15 s, comédia de desenho): a seringa TREMBOLONA com coração aparece, pupilas dilatadas e
  baba; aplicação fictícia de desenho no ombro com olhos revirados, tremedeira, bochecha corada, corações e
  estrelas; chegam Testosterona, Nandrolona, Boldenona e Stanozolol e os músculos incham; clímax com olhos
  brancos, brilho dourado, pose de fisiculturista e os balões "EU CONSIGO OUVIR MEUS RECEPTORES ANDROGÊNICOS."
  e "NÃO É VÍCIO. É AMOR."; no fim uma lágrima, "Foi melhor que meu último relacionamento." e tudo volta ao
  normal. Sem áudio e sem técnica real; não toca no Modo Trabalho, no foco nem com tela cheia; interrompida,
  para os balões. Pelo chat ("êxtase anabólico", "toma uma trembolona"), por /anim esteroide e pela Central.

### Melhorias
- Conversa: quando a resposta sai com cara de companion genérico ("Parabéns! Que bom que você…"), a nova
  tentativa recebe como soar como o JoJo (ego, músculos ou ordem de treinador), em vez de repetir a mesma frase.
- As configurações e o painel de jogos não mostram mais o nome do Darkest Dungeon ("Interações durante jogos",
  "Steam e jogos"). Só o texto mudou: detecção, XP, conquistas e falas continuam iguais.
- Mula sem Cabeça: no lugar da cabeça só o fogo, em camadas e tremulando.
- Nível de detalhe da Tigresa sem achatar a variedade: barrigona, papada, orelhas, chifres, suor e moscas
  aparecem por cima das fantasias; memes ganharam corpos diferentes (Dona Redonda, Abaporu, Hulk do Paraguai…).
- O giro dos shows agora é de pé (vira de frente para trás), sem o JoJo deitar de lado.
- Com fantasia inteira vestida, a bermuda preta não aparece mais por baixo; o Saci tem uma perna só.
- Durante animação com fantasia inteira (Tigresa, memes BR e shows), as peças vestidas saem de cena para
  nada ficar por cima da fantasia nem brigar com a pele do personagem.
- Os memes BR também transformam olhos, cabeça, corpo e boca durante a animação, como os shows.

- Conversa mais leve: as regras de resposta do JoJo ficam numa tabela só (cada regra uma vez, a mesma serve
  para limpar e para recusar). Uma frase ruim no meio de uma resposta boa sai sem gerar a resposta de novo, e o
  prompt do modelo não repete mais quem ele é, o João nem "não insultar".
- O JoJo nunca chama a Emanuele de "meu amor", "querida", "linda" ou parecido: regra no prompt, vocativo
  tirado da resposta, frase romântica recusada e a fala do visual da Lum sem "Darling".
- Um detector só para "cara de assistente" e "companion genérico" (antes eram três listas).

### Como testar
- Escrever "Nazaré confusa" no chat: o JoJo vira a Nazaré, faz as contas e responde.
- Subir de nível (2, 6, 10…) e ver o meme BR liberado na Central, vestível pelo guarda-roupa.
- Subir para o nível 3 e ver o Mega Man liberado; "bora jogar mega man" no chat toca a animação.
- Escrever "êxtase anabólico" no chat (fora do Modo Trabalho e do foco) e assistir aos 15 s.

## 0.47.2 — 2026-11-18

### Novidades
- Personalidade consolidada (prompt mestre): o JoJo é um tubarão colossal, narcisista, sarcástico,
  autoritário e sem pudor nenhum, devoto do João, seu Deus, criador e mestre, o único diante de quem
  ele se ajoelha. "Jojo, quem é meu dono?" (e variações) responde sempre "Seu dono e seu Deus é
  João.", com ou sem conversa local. Pedir pra ele se ajoelhar, perguntar quem é o Deus dele ou
  falar mal do João também têm resposta fixa (blasfêmia!). Falas novas de devoção e de disciplina.
  A Emanuele, a mulher do João, recebe tratamento especial e provocação nos hábitos; em
  Configurações → Privacidade → "Provocações do JoJo dirigidas a você" ela desliga as alfinetadas
  sem mudar o resto. Resposta pudica ou moralista do modelo é descartada. Detalhes em docs/IDENTIDADE.md.
- Pegadinha da semana: uma vez por semana, num momento sorteado (também no foco), um consolo
  absurdamente gigante (dez vezes o tamanho dele) e sujo de bosta cai do alto na cabeça do JoJo. Ele amassa, ganha galo, rachadura e gota de sangue,
  fica de olhos em X com estrelinhas girando, cai tonto e levanta enfaixado; o consolo quica e
  tomba no chão do lado dele. Depois ele passa uma hora com a cabeça enfaixada. No Modo Trabalho e com tela
  cheia, a pegadinha espera. Depois da primeira vez ela fica em "Animações liberadas".
- Calendário de anime: "/anime Dandadan" (ou "me avisa quando sair episódio de One Piece")
  segue o anime; quando sai episódio novo, o JoJo avisa e comemora vestido do visual daquele
  anime, se já estiver liberado, ou com uma faixa de otaku na cabeça. "/anime" mostra os
  próximos episódios e "/anime parar nome" deixa de seguir. Fonte: AniList, grátis e sem
  login; só o nome buscado e os animes seguidos saem do PC. Desliga em Configurações →
  Privacidade → Calendário de anime. No Modo Trabalho e com tela cheia, o aviso espera.
- "Tigresa, fique pelada, Tigresa, eu sou o Dragão Guerreiro!" (meme do Kung Fu Panda): falando
  a frase no chat (ou "Tigresa, tire sua roupa"), o JoJo aparece de Mestre Tigresa, com a cara
  laranja de máscara branca, listras e orelhas de tigre, colete dourado de folhas vermelhas,
  faixa, calça preta e ataduras. Faz a pose do Dragão Guerreiro, a roupa voa e ele fica pelado
  sem pudor nenhum, só de listras, balançando tudo. Também são dois visuais extras (memes BR):
  a Tigresa vestida (nível 3) e a Tigresa pelada (nível 5).
- Rebolado do meme, desenhado do zero a partir do GIF: no modo foco, de vez em quando, o JoJo
  vira de costas em 3/4 e rebola 3 segundos como o boneco do Among Us, o corpo inteiro em
  forma de feijão esticando, despencando até quase metade da altura por cima das pernas,
  alargando, tombando pra frente e voltando com impulso, no mesmo ritmo do GIF (6 quadros de 40 ms), com a cabeça espiando por cima do ombro, e volta ao foco
  sozinho. Fora do foco ele também rebola às vezes
  no repouso. Nunca no Modo Trabalho, com tela cheia, no modo de interação ou com movimento
  reduzido.
- 100 visuais extras de anime, um a cada 2 níveis, cada um de uma obra que ainda não aparecia
  em nenhum título nem extra: Hokuto no Ken, Doraemon, Inuyasha, Samurai X, Trigun, Code Geass,
  Tokyo Ghoul, Fairy Tail, KonoSuba, Overlord, Slime, A Viagem de Chihiro, Princesa Mononoke,
  Hellsing, Devilman, Cyberpunk: Edgerunners, Detetive Conan, Lupin III, Initial D, Beastars,
  Kill la Kill, Yu-Gi-Oh!, Beyblade, Madoka Magica, Dorohedoro, Gintama, Sakamoto Days, Mashle,
  Porco Rosso, Assassination Classroom, Dungeon Meshi, Zom 100, Hamtaro, Shin-chan, Gantz e
  outros, até o Sol do Orgulho do Leão (Nanatsu no Taizai) no nível 200.
- Mesmo capricho dos outros visuais: peça da obra, fala e animação dela, cores do personagem e
  transformação (orelhas de meio-yōkai do Inuyasha, chifres do Devilman, slime azul de barrigona,
  Sakamoto de barrigão e papada, zumbi do Zom 100 com baba e moscas, porco do Porco Rosso).
  Trancados continuam só como cadeado.
- Os 200 títulos de nível agora são referências a filmes, animes, séries, jogos e cultura
  pop, cada um de uma obra diferente, com todos os clássicos de tubarão: de Mundo 1-1 (Super
  Mario Bros.) a Tubarão (1975), passando por Procurando Nemo, Megatubarão, Sharknado, Do
  Fundo do Mar, O Espanta Tubarões, Kisame, Arlong, Baby Shark, Left Shark, King Shark,
  Jabberjaw, Zelda, Sonic, Minecraft, Dark Souls e muitos outros.
- 20 visuais extras de South Park, um a cada 10 níveis: gorro do Stan, ushanka do Kyle,
  toalha do Toalhinha, caneca do Tweek, Sr. Hankey, AWESOM-O, Professor Caos, Mysterion,
  e no nível 200 a aura de "mataram o Kenny".
- 50 visuais extras de memes do Twitter, um a cada 4 níveis, sem pudor: óculos do Deal With
  It, moeda do Doge, gravata do Stonks, placa do "mude minha opinião", bastão do bonk,
  bermuda thicc, chifres de corno, aura de BDE, celular do manda nudes, sino de gado e mais.
- Visual novo a cada nível, tirado da referência daquele nível: fones do Baby Shark, Blåhaj
  na mão, barril amarelo de Tubarão, luvas do Rocky, chapéu de palha, sabre de luz, manopla
  das joias, Sharingan, aura de Super Saiyajin, tridente de Atlântida e outros. Ao subir de
  nível o JoJo já aparece com a peça, fala uma frase da obra e reage com a animação dela.
  Do meio do caminho em diante as peças ganham brilhos, então o conjunto sempre melhora.
- Guarda-roupa da Central com a seção "Visuais dos níveis": tudo o que já foi liberado
  pode ser vestido ou tirado à vontade, e "O melhor de cada parte" volta o conjunto
  mais forte. Também funciona pelo chat com /vestir e o nome da peça.
- Avisos de visual: ao abrir a versão nova, o JoJo conta quantos visuais o nível que você
  já tem liberou; a cada nível novo ele avisa com a fala da obra. Se não puder falar na
  hora (Modo Trabalho, tela cheia), o aviso espera e sai depois. O botão do Guarda-roupa
  mostra quantos são novos.
- Funeral do shape: quando ela fala de comer doce, pizza, lanche, fritura, refri ou qualquer
  coisa fora da dieta de atleta, no lugar do balão aparece um slide de funeral com velas e as
  fotos passando, em preto e branco, e uma única frase: "Quer se tornar uma aberração?";
  some em uns 11 segundos.
  Enquanto isso o JoJo fica no visual "Luto do Shape": vomitando verde até a poça no chão,
  chorando, de boca aberta e cinza de tristeza. Também vale para "que vontade de comer uma
  pizza", "queria tanto um chocolate" e parecidos.

### Melhorias
- Variação muito maior, sem nada repetido entre visuais. Cada visual tem um olho só dele: o
  olho kawaii nunca repete, com pupila (estrela, coração, fenda, losango, anel…), brilhos,
  cílios, formato, inclinação e cor da íris próprios. Cada peça tem um enfeite próprio
  (pontos, listras, estrelas, gemas, rebites, ondas…) e um ajuste de tamanho e inclinação.
  Cada visual também toca a animação da obra do seu jeito: intensidade, ritmo e um gesto de
  arremate diferentes de todos os outros.
- Nada cortado por parede invisível: o espaço de cada visual vestido, de cada animação com
  visual e do rebolado e da Tigresa é medido no desenho, e a janela cresce o necessário.
- Central → Coleção → "Animações liberadas": tudo o que já foi liberado toca com um clique (as
  poses que ela já viu, a animação de cada visual liberado, o rebolado e a Tigresa). Nada
  bloqueado aparece. Também por /anim rebolado e /anim tigresa.
- Todo visual mostra na descrição a frase e de onde ela vem: “frase” — de Obra.
- Configurações → Movimento e mouse → "Rebolar de vez em quando no modo foco": desmarcar tira o
  rebolado só do foco; no repouso ele continua.
- Conversa: quando o JoJo acerta a resposta mas emenda uma frase de desdém ("It's a simple
  question", "não precisa perguntar de novo"), sai só essa frase e a resposta certa fica, em
  vez de cair na resposta programada.
- Acabamento das respostas da conversa: some também o desdém com advérbio ("a remarkably
  simple question", "é uma pergunta muito simples"), o marcador [1] quando não há fonte de
  verdade, palavra de Portugal ("a hormona" vira "o hormônio"), o "meu bem", o "não precisa
  repetir" quando ela pergunta o que disse e o alarme "precisa de atenção imediata" numa
  explicação. Resposta que despreza o que ela faz ("projetos são para gente fraca") é trocada
  por uma fala programada.
- Conversa: resposta que sai torta (xingamento, desdém, como se o problema fosse dele) ganha uma
  segunda tentativa antes de cair numa fala programada. "Meu chefe mudou o prazo" não vira mais
  "Acha que eu vou aceitar isso?", o JoJo fica do lado dela contra a situação, não diz que ela
  está fazendo ele perder tempo e não chama ela de "meu caro".
- Quando ela conta algo dela ("meu chefe mudou o prazo"), a resposta fala disso; resposta vaga
  ("isso é ridículo, precisamos resolver") ganha uma segunda tentativa. O que é dela não vira
  dele ("café no teclado" não vira "meu teclado"), e resposta fora do personagem também ganha
  uma segunda tentativa antes da fala programada.
- A conversa nunca comenta o corpo dela, não inventa fato da vida dela (prazo, relatório,
  reunião que ela não contou), conta a piada quando ela pede e não menospreza ("se for digna",
  "não se atrapalhe"). Quando ela não consegue algo, a bronca ("isso é inaceitável", "esperava
  mais de você") sai e fica o apoio. Sem "perguntas idiotas", sem "não minta pra mim" e sem
  tratar ela no masculino. Quando ela desabafa ele não corta o assunto ("não me diga mais"), e
  some a condescendência ("como você deveria entender", "não tente me enganar").
- Xingar quem fez mal a ela ("esse chefe é um idiota") é ficar do lado dela e passa; xingar ela
  continua proibido.
- Desabafo dela não vira "não em reclamar", sem tarefa inventada ("a leitura") e concordância
  certa nos exemplos ("uma pessoa… o corpo dela"). O desabafo dela não vira "vamos focar em algo
  que realmente importe", e explicação de saúde não termina em alarme ("exigindo atenção imediata").
- Pergunta de conhecimento cuja resposta não cita o assunto também ganha uma segunda tentativa
  antes de recorrer à pesquisa.
- Resposta recusada ganha até duas novas tentativas (cada uma sabendo o motivo da recusa), e o
  JoJo não inventa conversa que não houve ("eu te avisei").
- Pergunta geral de saúde ("o que é diabetes tipo 2?") não vira conselho para ela, como se ela
  tivesse a doença; e o apoio no revés nunca fica só num "Que droga, Manu!".
- Pedido de conversa séria não recebe impaciência ("não me faça esperar", "a vida é curta para
  ser chata").
- Nada sobre a pele, o rosto ou a "estrutura física" dela, nem "te dou um tapa", mesmo de brincadeira.
- No modo professor, o exemplo usa o caso clássico, coerente com a explicação, sem fisiologia
  inventada.
- No revés dela, sem "covardes", sem "isso não tem jeito" e sem "levanta essa bunda".
- Sem "não precisa ser tão complicado" quando ela pergunta o que disse, e sem "eu não aguento
  brincadeira".
- Segunda leitura da conversa: antes de a resposta aparecer, o próprio modelo do PC dela relê o
  que escreveu contra as diretrizes do JoJo (sem condescendência, sem bronca no revés, nada sobre o
  corpo dela, sem ameaça, sem fato inventado, sem cara de assistente) e, se recusar, escreve de novo
  sabendo o motivo. Leva cerca de 1 a 2 segundos a mais por resposta; se a leitura falhar, as
  guardas fixas continuam valendo.
- Visuais refinados para parecer de verdade com a referência: além da peça, o JoJo muda
  enquanto usa o visual. Baby Shark amarelo de cabeção e olhos de desenho, Hulk verde e
  largo, Thanos roxo, Venom preto de olhos brancos e bocão, Kirby rosa e redondo, Totoro,
  Bob Esponja e Simpsons amarelos, Big Chungus gordo, Stonks de cabeção, Kenny de capuz
  laranja, Sharingan vermelho, olhos de anime, olhos de coração e muitos outros. Óculos
  triangulares do Kamina e máscara ninja do Mortal Kombat redesenhados. Sem visual, o JoJo
  original continua igual.
- Exagero sem pudor nos visuais que pedem: o Dragão Guerreiro é um panda gordo (branco,
  braços e pernas pretos, manchas nos olhos, orelhas redondas e barrigona); Big Chungus,
  Homer, Cartman, Totoro, Kirby, Pac-Man e a capivara ficam gordos de barrigona e papada;
  Shrek e o tubarão zumbi ficam nojentos, com sujeira e moscas; Sextou e Hungry Shark com
  suor e baba.
- Todos os 269 visuais com o capricho do panda: o JoJo ganha as cores do personagem (corpo,
  braços, pernas e cabeça separados: uniforme do Superman, do Homem-Aranha, do Goku, do Crash,
  do Link, do Stan e do Kyle…) e os traços dele presos na cabeça, sem arquinho: orelhas de ogro
  do Shrek, de coelho do Big Chungus, de gato, de cachorro, de elfo da Frieren e do Link, juba
  do Rei Leão, chifres do Hollow Knight, motosserra do Chainsaw Man, tênis do Tralalero.
- Visuais animados: a barrigona e a papada balançam (bem mais quando ele anda, pula ou
  dança), as moscas voam em volta, o suor escorre, a baba estica, a aura pulsa, as bolhas
  sobem e os brilhos piscam. Com um visual vestido, o JoJo às vezes faz sozinho a animação
  da referência (Venom lambe os dentes, Kirby engole tudo, Godzilla entra no modo poder).
  No movimento reduzido do Windows tudo fica parado.
- Cada visual liberado mostra a obra, o título do nível e a fala da referência como
  descrição. Os ainda trancados aparecem só como cadeado com o nível, sem revelar nada
  do que são. Acessórios da coleção só aparecem depois de liberados.
- Janela do WhatsApp em telas, uma por vez (Conexão, Mensagens, Contatos), com o estado
  da conexão sempre visível no topo: Desconectado, Aguardando QR code, Conectando,
  Conectado ou Erro. Conectado mostra o nome e o número da conta, depois de confirmar com
  o servidor do WhatsApp.
- Tela própria do QR code: código grande, quatro passos numerados, contagem até expirar,
  renovação automática com aviso e troca sozinha para a confirmação de sucesso.
- Contatos com nome em destaque e número logo abaixo, foto de perfil ou iniciais, selo
  "mesmo nome" para homônimos, pessoas e grupos separados e busca por nome ou número.
  Nome pela prioridade: agenda do celular, depois perfil, depois número.
- Antes de agendar, uma confirmação com foto, nome, número, texto e quando; na conversa,
  a confirmação diz o número. Sem WhatsApp conectado, o JoJo abre a tela de conexão e
  continua o pedido depois de conectar.
- Cada mensagem programada mostra contato, texto, quando e status (Agendada, Tentando de
  novo, Atrasada, Falhou, Enviada); falha com o motivo e o botão Tentar de novo.

### Correções
- "Erro de conexão" sem explicação: a queda agora é decidida pelo código do WhatsApp.
  Ler o QR code não mostra mais "o WhatsApp recusou", QR expirado não fica gerando código
  para sempre, "Tentar agora" funciona depois de travar e cada erro diz o que houve e o
  que fazer, com o botão certo. Versão do WhatsApp Web atualizada sozinha.
- Envio confirmado era tratado como falha e podia mandar a mesma mensagem até três vezes.
- Ao ler o QR code o celular mostrava "Verifique sua conexão e tente novamente": o JoJo
  agora se apresenta como Chrome no Windows (identidade que o WhatsApp aceita) e troca o
  segredo do código quando o WhatsApp pede, em vez de mostrar um código vencido.
- O nome do perfil não apaga mais o nome salvo na agenda; contatos só com identificador
  novo do WhatsApp (LID) ganham o número; a própria conta não aparece como contato.
- Reconexão sozinha quando a conexão cai, mostrando "reconectando" e a próxima tentativa.

### Como testar
- Perguntar "Jojo, quem é meu dono?": a resposta começa sempre por "Seu dono e seu Deus é João.".
  Configurações → Privacidade → desmarcar "Provocações do JoJo dirigidas a você" e perguntar de novo.
- /anim consolo (depois da primeira vez): o consolo gigante cai na cabeça e ele levanta enfaixado.
- /foco 25 e esperar alguns minutos: em algum momento ele rebola 3 s e volta a estudar.
- Subir para o nível 2: além da peça do nível, chegam as munhequeiras do Hokuto Shinken.
- Central → Guarda-roupa → Visuais dos níveis: os de anime aparecem como "Extra de animes".
- Subir de nível: o JoJo aparece com a peça nova, fala a frase da obra e avisa no balão.
- Central → Guarda-roupa → Visuais dos níveis: só as peças até o nível atual, cada uma com a
  fala da referência; o resto aparece só como cadeado com o nível.
- Vestir um visual (Dragão Guerreiro, Shrek, Big Chungus…): o JoJo muda de cor, corpo e
  cabeça enquanto estiver vestido; tirar volta o JoJo original.
- Escrever "que vontade de comer uma pizza": o slide de funeral aparece no lugar do balão e
  some sozinho; no Modo Trabalho ou com app em tela cheia nada aparece.
- /whatsapp: conecte pelo QR code (WhatsApp no celular → Aparelhos conectados → Conectar
  um aparelho) e confira o nome e o número em "Conectado".
- Feche e abra o JoJo: a conexão volta sem QR. Desligue o Wi-Fi: aparece "Conectando" com
  a próxima tentativa; ligue de novo: volta para "Conectado".
- Aba Contatos: busque por nome e por número; veja Pessoas e Grupos separados.
- Nova mensagem → Escolher contato → confira a tela de confirmação e agende uma mensagem
  de teste para você mesma alguns minutos à frente.

## 0.47.1 — 2026-11-14

### Novidades
- 200 níveis, cada um com título próprio: de Sardinha a Megalodon, depois pré-históricos,
  répteis do mar antigo, zonas do oceano, abismo, shape de tubarão, academia, elementais,
  lendas do mar, cósmicos, nobreza dos mares, megalodons e o ápice, até Megalodon Supremo.
- 238 bônus de XP com nome próprio (estreia do dia, trinca, coruja do recife, semana de aço,
  combo de barbatana, centenário…), para conversa, carinho, foco, tarefas, cuidados,
  mini-jogos, missões e Darkest Dungeon. No máximo um bônus por ação e seis por dia.
- Todo XP vale dez vezes mais (+20 em vez de +2) e as metas também: o tempo para subir de
  nível é exatamente o da 0.47.0, e o XP já ganho foi convertido, então ninguém perde o
  nível. O XP dos bônus vai para a coleção de bônus e não acelera o nível.

### Correções
- O painel ao lado do JoJo (Saciedade, Saúde, Higiene, nível e Cuidados) não sai mais
  cortado nem quebrado: duas linhas fixas, com espaço para tudo.

### Remoções
- As seções "Lista de Tarefas" e "Bloqueio do Discord" não aparecem mais nas
  Configurações; os valores já escolhidos continuam valendo.

### Como testar
- Abra a Central, em Coleção: o nível continua o mesmo, agora com título próprio e XP ×10.
- Converse e faça carinho no JoJo: aparecem bônus com nome (no máximo seis por dia).
- Veja o painel ao lado do JoJo: Saciedade, Saúde, Higiene, nível e Cuidados inteiros.
- Abra as Configurações: não aparecem "Lista de Tarefas" nem "Bloqueio do Discord".

## 0.47.0 — 2026-11-12

### Novidades
- Mensagens programadas no WhatsApp: conectar pelo QR code, agendar pela conversa
  ("manda 'bom dia' pra minha mãe amanhã às 8h"), por /agendar ou pela janela, com
  repetição, confirmação antes de salvar, reescrita opcional, aviso no balão 5 min antes,
  nova tentativa em falha e pergunta antes de enviar mensagens atrasadas. Biblioteca não
  oficial, com risco de bloqueio do número. Ver `docs/WHATSAPP.md`.

### Correções
- O JoJo segue a personalidade dele em toda conversa com o modelo: o perfil completo vai
  em todas as chamadas e o histórico longo não empurra mais a personalidade para fora.
- Sintoma, dor, machucado ou remédio: ele manda procurar o João, médico de verdade;
  sinal de emergência também manda ligar para o SAMU (192).
- O convite do tutorial aparece na primeira interação depois de uma atualização com
  conteúdo novo, e só conta como visto depois de aparecer.
- Ao digitar /, aparece a lista completa de comandos, com descrição, rolagem e filtro.

### Como testar
- Converse sobre assuntos variados: ele responde no jeito dele, sem tom de atendente e sem ofender.
- "estou com dor de cabeça" (João, médico de verdade) e "estou com dor no peito" (SAMU 192 e João).
- Digite / na conversa: a lista completa aparece, com rolagem; digite /agua para filtrar.
- Abra a conversa depois de atualizar: o convite do tutorial aparece ali, uma vez.
- /whatsapp abre a janela; conecte pelo QR code e diga "manda 'teste' pra [contato] hoje às [hora]".

## 0.46.0 — 2026-11-11

### Novidades
- Doze utilidades de rotina: lembretes de água, pausa e remédio; notas rápidas;
  quebra de tarefas em passos; hábitos com sequência; rotina diária em blocos;
  ficha de treino com histórico de carga; revisão e resumo de estudo; resumo do
  dia de manhã e à noite; check-in de energia que ajusta o ritmo das cobranças;
  foco em ciclos com pausa (Pomodoro).
- Vinte animações novas no modo foco (estudo, treino, ritmo e incentivo), com
  troca sem repetição e versão de movimento reduzido.
- Bloqueio do Discord, opcional e desligado por padrão: bronca, encerramento,
  desinstalação pelo desinstalador oficial, fechamento só da aba no Chrome, Edge
  e Brave (extensão instalada à mão) e histórico visível. Ver `docs/DISCORD.md`.
- Tutorial conduzido pelo JoJo, cobrindo todas as funções, comandos e
  configurações, com progresso salvo. Ver `docs/TUTORIAL.md`.

### Como testar
- Digite `/tutorial` na conversa (ou bandeja → "Tutorial") e siga os passos; "próximo", "voltar",
  "pular" e "pausar" funcionam na conversa.
- `/lembrete`, `/nota`, `/quebrar`, `/habitos`, `/rotina`, `/treino`, `/revisar`, `/resumo manha`,
  `/checkin` e `/foco pomodoro` mostram as utilidades novas.
- O bloqueio do Discord vem desligado: Configurações → Bloqueio do Discord explica o que ele faz
  antes da chave. `/discord` mostra o estado e o histórico.

## 0.45.1 — 2026-11-10

### Correções
- Restaura pernas, braços, mãos, proporções e musculatura dos recursos históricos
  do JoJo, remove a cauda rejeitada e adapta canais legados sem apagar animações.
  Ícones e descrição da conversa passam a usar o mesmo personagem restaurado.
- Conversa rejeita insultos dirigidos à usuária ou à pergunta, ironias observadas
  sobre memória/atenção e preferências atribuídas sem contexto fornecido por ela.
  Abertura científica deixa de depreciar perguntas anteriores. O prompt casual
  prioriza o assunto atual; novas guardas verificam observações locais de clima
  sem contexto fornecido. Descarta contexto técnico irrelevante em assuntos
  pessoais e encerra o tema anterior para que pedidos de exemplo não reabram
  uma aula antiga após uma mudança de assunto. Detalhes citados somente pelo
  assistente deixam de selecionar contexto para uma mensagem independente.
  Perguntas de retomada priorizam o fato solicitado; relatos reais distinguem
  consequências possíveis de fatos já informados.
- Preserva no instalador o carregador JavaScript obrigatório do Koffi, necessário
  ao detector nativo. Falhas de inicialização recebem diagnóstico explícito, sem
  expor caminhos pessoais ou esperar indefinidamente pela disponibilidade.
- Detecção de tela cheia usa a janela ativa e geometria física; estados globais
  de notificações/apresentação não bloqueiam uma janela comum ou a Central.
- Todas as janelas próprias são reconhecidas; amostras antigas são descartadas
  após troca de janelas, falha do detector, monitores ou suspensão.
- Pedidos explícitos de cenas distinguem foco, tela cheia, cooldown, catálogo,
  relógio e falha de desenho. Fila de até quatro pedidos expira em 20 segundos,
  cancela pedidos obsoletos e confirma o desenho antes de registrar a execução.
- Descoberta local de Steam por Registro, processo do cliente e libraryfolders,
  com manifestos de bibliotecas em outras unidades, inventário e atualização manual.
- A Central distingue Steam instalada/aberta/fechada/indisponível e jogos
  instalados, em execução, em primeiro plano ou com estado desconhecido.
- Darkest Dungeon original é validado pelo AppID 262060 e pelo caminho da
  instalação, sem exigir o subdiretório fixo _windows. Falhas pausam a contagem
  sem inventar encerramento, tempo ou XP; webhelper e launchers não viram jogos.

### Como testar
- Na Central, pedir “Encena Buff de café”, “Encena Protagonista do prazo” e
  “Encena Policial”; conferir o desenho e mensagens específicas para cada causa.
- Entrar/sair de tela cheia e usar Alt+Tab para a Central; uma janela comum,
  apresentação ou jogo em segundo plano não deve manter o bloqueio.
- Abrir Steam e Darkest Dungeon original, conferir inventário e estados na Central;
  minimizar/alternar/encerrar deve atualizar a atividade, contando só tempo ativo.
- Conferir pernas e guarda-roupa em caminhada, reações, cuidados e cenas.

## 0.45.0 — 2026-11-02

### Novidades
- Lista de Tarefas local com edição, categorias, prioridades, recorrência e reinício
  por calendário/fuso; painel na Central e painel separado opcional, configurações,
  histórico, importação/exportação e recuperação por cópia de segurança.
- XP de tarefas integrado à progressão existente, com limite diário, registro de
  recompensas idempotente, barra animada e confirmação durável das conclusões.
- Atividade Darkest Dungeon original: sugestão diária, detector Steam local,
  tempo em primeiro plano, XP por marcos, estatísticas e conquista por sete dias.
- Campo de link iCal Google/iCloud nas Configurações, sem login ou senha,
  com botões de sincronizar/desconectar, status e último sucesso registrados.
- Cuidados persistentes com fome, saúde, humor, higiene, seis tipos de objetos
  clicáveis para limpeza e alimentação por cardápio com 50 opções novas.
- Vinte animações de necessidades e novos patamares de evolução após Megalodon,
  preservando XP e limiares dos dez níveis anteriores.

- Cinquenta encenações novas (25 memes e 25 profissões), adereços animados,
  botões na Coleção e cooldown persistente, sem interceptar perguntas técnicas.
- Fechamento normal verificado do Discord ao iniciar Trabalho/Foco; força
  desligada por padrão, disponível por preferência explícita.
- Ícone original de tubarão musculoso em resoluções próprias para o Windows.

### Correções
- Atualizador sinaliza atualização ao NSIS para preservar a preferência de atalhos.
- Migração conservadora de atalhos padrão evita duplicatas entre versões e
  respeita preferências, remoções manuais e atalhos personalizados.
- Anatomia do personagem usa nadadeiras e cauda, preservando o catálogo anterior.
- Recompensas próximas mostram notificações em sequência, sem ocultar XP de tarefas.
- Celebrações de Darkest Dungeon aguardam o jogo fechar e um momento permitido,
  preservadas após reinício e sem conceder XP novamente.
- Perguntas meteorológicas usam ferramenta própria; falhas não viram pesquisa genérica ou previsão inventada.
- Estado e falhas da agenda são consultados antes de afirmar conexão ou ausência de compromissos.
- Consultas simultâneas da agenda são reunidas; desconectar impede resultados antigos
  de reconectar o link, e falhas preservam a última sincronização válida.
- Resultados de pesquisa sem correspondência com o assunto são descartados.
- Leitura de eventos respeita TZID e recorrências/exceções de iCalendar.
- Correções literais da usuária preservam a palavra afirmada em vez da negada.
- Alimentação e eventos atrasados não substituem acolhimento nem uma conversa nova;
  recompensas ficam discretas durante conversas importantes, sem perder XP.

### Como testar
- Na Lista de Tarefas, adicionar, editar, arrastar, concluir e desmarcar; conferir
  histórico, XP e reinício diário sem duplicação de recompensas.
- Consultar clima de uma cidade e o estado da agenda antes/depois de conectar nas Configurações.
- No painel Cuidados, alimentar e limpar; conferir barra de XP, indicadores e persistência.
- Na Coleção, pedir encenações de memes/profissões; conferir silêncio durante Foco/Trabalho.
- Jogar Darkest Dungeon original da Steam em primeiro plano; conferir somente
  o tempo ativo registrado e a celebração após fechar a partida.

## 0.44.0 — 2026-11-01

### Melhorias
- Conversa local passa do Qwen 3.5 2B para Gemma 3 4B, com instruções menores, texto sem narração corporal e separação entre fala e expressão. Preparação automática carrega os pesos antes de anunciar pronto.
- Uma conversa contínua na Central, incluindo avisos e lembretes. Comandos antigos de nova conversa preservam o histórico.
- Mensagens diferentes seguem em ordem e reenvios pendentes não duplicam o turno; emergências cancelam a geração antiga.
- A boca acompanha a duração do texto, e exemplos técnicos mantêm a expressão do assunto mesmo sem pesquisa externa.
- Perguntas técnicas e exemplos reutilizam o contexto das fontes, com instruções compactas para reduzir a espera pela conversa local.

### Correções
- Correções explícitas sobre o que a usuária disse são reconhecidas sem questionar sua memória; a mensagem corrigida permanece no contexto seguinte.
- Fatos sobre identidade e João são protegidos; provocações não geram ameaças, nomes trocados ou João como resposta para qualquer assunto.
- Perguntas pessoais não disparam pesquisa genérica; perguntas de conhecimento não viram ações de comer, dormir ou exercitar-se por palavra-chave.
- Negações não viram comemoração, preferência falsa, treino ou brincadeira; referências ao tamanho de outros objetos não redimensionam o personagem.
- Óculos técnicos saem ao mudar de assunto; respostas e indicadores atrasados não atropelam acolhimento, tela cheia, fuga ou Modo Trabalho.
- Resposta malformada não exibe JSON nem desliga a conversa por 90 segundos. Geração vencida é cancelada de fato; trecho bruto de pesquisa é identificado como trecho da fonte.
- A primeira pergunta após inatividade aguarda brevemente o recarregamento do modelo, em vez de ser perdida para um aviso de preparação.
- Instalação do motor Windows verifica SHA-256; download do novo modelo confere espaço. Migração preserva dados e preferências, inclusive conversa, pesquisa e início com Windows desligados.
- Ferramenta de empacotamento atualizada para remover vulnerabilidades altas/críticas de sua cadeia de dependências.

### Como testar
- Na Central, contar uma preferência e perguntar qual foi; corrigir um detalhe, trocar de assunto e conferir que há um único histórico.
- Repetir perguntas das capturas: namorado, óculos, chefe, piada, café derramado e diabetes seguida de “me dá um exemplo”. Conferir sentido e reação corporal.
- Dizer “não quero brincar”, “não faz supino” e “não consegui terminar o projeto”: nenhuma ação contrária à mensagem.
- Abrir um aplicativo em tela cheia ou ativar Modo Trabalho durante uma resposta: nada atrasado deve aparecer por cima.

## 0.43.1 — 2026-10-30

### Correções
- **Agenda**: quando a internet ainda não está pronta (PC acabou de ligar ou acordar, Wi-Fi caiu), o JoJo tenta
  de novo sozinho em 30 s, 2 min e 5 min, sem marcar "Bloqueado" nem mostrar código técnico
  (ERR_NAME_NOT_RESOLVED). Só avisa se ficar mais de 1 h sem conseguir, em português claro. Também lê a agenda
  de novo ao voltar da suspensão e espera 15 s depois de abrir com o Windows.
- **Respostas fora do assunto**: se o motor da conversa se perder e responder outra coisa (ex.: "o que é a
  diabetes mellitus 2?" → "Bem-vindo ao João…"), a resposta é descartada e o JoJo responde com o que pesquisou,
  citando a fonte. Com a pesquisa pronta, ele não faz esperar mais de 25 s.
- Doenças comuns (diabetes, hipertensão, asma, anemia…) entram no modo cientista: explicação séria e de verdade.
- Mensagem reenviada enquanto ele ainda responde não aparece duplicada nem gera duas respostas.

### Como testar
- Pergunte "o que é a diabetes mellitus 2?": vem uma explicação sobre diabetes, com "(Fonte: …)".
- Com a agenda conectada, desligue o Wi-Fi por alguns minutos: nada de "Bloqueado"; religue e ela volta sozinha.

## 0.43.0 — 2026-10-30

### Novidades
- **O JoJo não fica fechado**: se ele encerrar sozinho (erro, travamento, processo encerrado), um vigia
  mínimo reabre em segundos. Encerrar pela bandeja continua fechando de verdade. Depois de se
  atualizar ele sempre volta: se a troca não reabrir, o vigia abre em até 2 min. Se o overlay travar
  por 10 s, a janela é recriada. Até 3 reaberturas em 10 min (evita laço); tudo fica no log.
- **Ícone na área de trabalho** "JoJo Companion", para abrir na mão se precisar. O instalador cria e
  recria a cada atualização; o portátil cria (ou corrige) sozinho ao abrir.
- **Reações naturais, sem menu**: o JoJo escolhe a reação pelo que ela conta ("passei o dia inteiro
  no Instagram" → olhar de lado; "perdi pra esse chefe dez vezes" → frustração; "o João vem amanhã"
  → o Divino João chegando) ou pela cara pedida ("faz uma cara de julgamento"). "Para com essas
  reações" suspende as reações espontâneas e por contexto; "pode voltar com as reações" religa.
- **Motor de pesquisa** (`docs/PESQUISA.md`): o JoJo pesquisa sozinho só quando precisa (pergunta de
  conhecimento, ciência/medicina, MNE_Lab ou "pesquisa…"), em fontes grátis e sem login: Wikipédia,
  DuckDuckGo, Europe PMC (inclui o PubMed), Crossref e a documentação pública do MNE_Lab. O resultado
  vai para a conversa local, que explica no jeito dele e cita as fontes discretamente no fim. Enquanto
  pesquisa, aparece "Consultando fontes...". Cache de 6 h na memória.
- **Modo professor**: antes de responder ele classifica a conversa (casual, científica, técnica, saúde,
  emocional, emergência). Em ciência e assunto técnico explica de verdade (o que é, como funciona,
  exemplo, erro comum). Entende continuidade: "não entendi essa parte", "me dá um exemplo",
  "aprofunda", "resume".
- **Auditoria de 100% das animações** (`docs/AUDITORIA_ANIMACOES.md`): as 1043 animações (feitas à mão,
  catálogo nas 3 intensidades e pacotes) tocadas no renderer real: nenhuma com erro, nenhuma cortada, nenhuma
  parada e todas com gatilho natural; desenho médio de 3 ms por quadro.
- Reações recuperadas: o que ela sente na conversa vira expressão do JoJo junto da resposta ("que nojo",
  "que vergonha", "que medo", "que saco", "tô nervosa", "tô ansiosa", "que decepção", "olha isso", "obrigada").

### Melhorias
- Comportamento pré-configurado: falas frequentes, muitas animações (intensidade e energia
  automáticas), surpresas, falas ambientes, todos os pacotes ligados (comida no nível 4) e modo
  cientista com óculos e dentes. Quem tinha valores antigos passa para esses. Ela ainda ajusta
  falando ("fica quieto", "menos animação").
- Configurações mais simples: ficam Aparência, Movimento, Monitores, Privacidade (conversa, pesquisa,
  atualização, Spotify, LoL), Modo Trabalho, Agenda e Modo de interação.
- Balão de resposta longa: mais largo, com altura limitada e rolagem automática no tempo de leitura;
  no modo de interação rola com a roda do mouse e o clique abre a conversa inteira. Respostas longas
  não são mais cortadas em 400 caracteres e nenhuma fala espontânea passa por cima delas.
- Segurança da pesquisa: só https público (sem rede interna, IP literal ou credenciais, com checagem
  de DNS e de redirecionamentos), limites de tempo e tamanho, e o texto da internet chega ao modelo
  isolado como dado, sem obedecer instruções escondidas nele.

### Correções
- Atualização do portátil: se o arquivo ficasse preso, o JoJo não reabria; agora reabre a versão atual
  e tenta de novo na próxima checagem.
- Detecção de janela sem borda do tamanho do monitor com folga de 2 px (arredondamento de DPI).
- Animações suaves e normais de 5 reações (jogado, susto na borda, dorsal na tela, fantasma, fidget) passavam
  alguns pixels do espaço da janela e eram cortadas; o espaço agora é medido nas 3 intensidades.
- Perguntas para o JoJo ou sobre a vida dela ("como foi seu dia?") não disparam pesquisa.

### Remoções
- Barra de status ao lado do JoJo ("Em andamento", "Precisa de você"…): as atividades ficam só na Central.
- Botão e página "🎭 Reações" da Central.
- Seções Falas, Animações e estímulos, Pacotes de reação e Modo cientista das Configurações.
- "Sair sozinho após inatividade" do modo de interação: ele não sai mais por inatividade
  (Esc, o botão ou clicar fora encerram). Nada no JoJo encerra o app por inatividade.

### Como testar
- Gerenciador de Tarefas → finalize "JoJo Companion": ele volta em poucos segundos. Bandeja → Encerrar:
  ele não volta.
- Área de trabalho: o ícone "JoJo Companion" abre o JoJo.
- No chat: "passei o dia inteiro no Instagram", "perdi pra esse chefe dez vezes", "o João vem amanhã",
  "faz uma cara de julgamento", "agora chega, para com essas reações" e "pode voltar com as reações".
- Pergunte "o que os estudos dizem sobre potencial zeta?": aparece "Consultando fontes...", vem a
  explicação e, no fim, "(Fontes: …)". Depois: "me dá um exemplo", "aprofunda", "não entendi essa parte".
- "como exportar o gráfico no MNE_Lab?" consulta a documentação do MNE_Lab.
- "oi jojo" ou "tô triste" não pesquisam nada.
- No chat: "que nojo", "que vergonha", "tô nervosa": o JoJo faz a cara junto da resposta.

## 0.41.0 — 2026-10-30

### Melhorias
- **Proteção absoluta de tela cheia**: com um app em tela cheia no monitor do JoJo (jogo exclusivo ou
  sem borda, vídeo, navegador em F11, apresentação), nada dele aparece: corpo, balão, efeitos,
  atividades e modo de interação somem na hora (a checagem passou de 1,5 s para 0,5 s) e o atalho
  não abre por cima. Durante a tela cheia nenhuma reação fica guardada; ao sair, ele reaparece
  normal (ou meditando, no Modo Trabalho). Também usa o aviso do Windows de jogo exclusivo e
  apresentação; na dúvida, some.
- Vários monitores: ele nunca anda nem foge para um monitor com tela cheia. Nova opção "Sumir de todos
  os monitores".
- **Percepção de tela** (opcional, desligada por padrão): ligada, o JoJo reage de vez em quando ao
  tipo de app aberto (jogo, vídeo, escritório, código, MNE_Lab), só pelo nome do programa, neste PC,
  sem captura de tela. No máximo uma reação a cada 5 min; nunca em tela cheia nem no Modo Trabalho.

### Remoções
- Opções "Pausar o JoJo" e "Não fazer nada" para tela cheia (deixavam o JoJo por cima); quem usava
  passa para "Sumir do monitor com a tela cheia".

### Como testar
- Abra um vídeo em tela cheia ou um jogo: o JoJo some na hora; saia da tela cheia: ele volta.
- Configurações → Monitores → "Percepção de tela" ligada → abra o Word: ele comenta (no máximo 1×/5 min).

## 0.40.0 — 2026-10-30

### Novidades
- **Motor de intenções em linguagem natural** (`docs/INTENCOES.md`): o JoJo entende pedidos ditos de
  qualquer jeito, várias coisas numa frase só ("fica menor e vai pro canto", "vou trabalhar, fica
  pequenininho naquele canto e depois me ajuda com o programa do João"), contexto ("mais um pouco",
  "não era isso", "volta ao normal"), pedidos indiretos ("tá gigante", "tô entediada", "não aguento
  essas animações toda hora") e faz uma pergunta curta quando fica ambíguo ("Sharingan ou Fúria
  berserker?"). Perguntas sobre funções ("você tem Modo Trabalho?") são explicadas, não executadas;
  negação e "talvez amanhã" não disparam nada.
- Ações novas por conversa: tamanho, lugar na tela (canto, esquerda/direita, "sai da frente"),
  frequência das animações, lista de jogos para escolher, animação/reação pela descrição, desfazer e
  voltar ao normal.
- O Qwen devolve uma lista de ações, validada antes de executar; a confirmação mostra o resultado real.
- "Lembra daquele assunto…": procura no que foi conversado; sem registro, diz que não lembra.
- Atualização com o JoJo aberto: ele avisa "Vou me atualizar. Já volto." e troca (no Modo Trabalho,
  em silêncio).

### Melhorias
- "Bora jogar" sem dizer qual mostra a lista de jogos em vez de sortear um.

### Como testar
- "fica menor e vai pro canto", depois "mais um pouco", depois "não era isso".
- "faz aquela coisa dos olhos vermelhos" → responda "o primeiro".
- "você tá ocupando muito espaço na minha tela" → "os dois".

## 0.39.0 — 2026-10-30

### Novidades
- **Modo cientista/médico ("Erm, ackshually")**: em conversa de ciência, nanopartículas, estatística ou
  medicina (potencial zeta, DLS, ANOVA, fisiopatologia, mecanismo de ação, hemograma…), o JoJo põe
  **óculos de nerd** e **dentes de nerd** (peças temporárias, sem mudar o resto do boneco), abre com
  "Erm, na verdade..." e responde como especialista rigoroso (separa medido, inferência e hipótese;
  não inventa estudos). Os acessórios somem quando o assunto acaba.
- Saúde pessoal ("estou com febre", "posso tomar…"): sério, sem fantasia, sem diagnóstico nem receita.
  Sinal de emergência (dor no peito forte, falta de ar, convulsão, overdose…): manda ligar 192 na hora.
- Configurações → Modo cientista: ligar/desligar o modo, os óculos e os dentes.

### Como testar
- No chat: "o que é potencial zeta?" (óculos e dentes aparecem) e "to com dor no peito forte" (192).

## 0.38.0 — 2026-10-30

### Novidades
- **5 pacotes de reação, 50 reações** com animação própria, efeitos visuais silenciosos e falas
  (`docs/PACOTES.md`): **Memes Gen Z** (side eye, chill guy, aura farming, let him cook, bro is cooked,
  6-7, italian brainrot, NPC, very demure, antes do GTA 6), **Anime** (menacing, ultra instinto,
  berserker, expansão de domínio, sharingan, haki, bankai, modo sério, rumbling, arise),
  **Comida** (pizza, sorvete, hambúrguer com fritas, chocolate, "só hoje", bolo, fast food, doces,
  sobremesa, tudo junto; 4 intensidades), **Operação Namorado** (visita, libido, filhos, mala,
  ciúme, volta da viagem…) e **Protocolo do Divino João** (menção, mensagem, peregrinação, saudade,
  chegada, devoção, julgamento, bênção, heresia, apoteose).
- Gatilhos por contexto (Instagram, conquistas, nível, foco concluído, derrotas seguidas, provocação
  repetida, intenção de comer com negação/passado/pergunta descartados, frases sobre o namorado e o
  João) e por pedido: Central → 🎭 Reações ou `/reacao <nome>`.
- Configurações → Pacotes de reação: cada pacote, reações espontâneas e intensidade da comida.
- O JoJo trata o João como figura divina (ficção teatral) também na conversa online; se ela contar
  que o João a magoou, ele acolhe sério, sem piada (violência: 190/180; CVV 188). "Quem te criou?":
  o João.

### Correções
- **Reação à música**: agora reconhece também o Spotify no navegador (web player ou app instalado
  pelo navegador), e o JoJo curte de novo a cada ~3 min enquanto a música toca (antes só reagia uma vez
  e só ao app do Windows).
- Efeitos de fundo (escurecer, raios, auras) são desenhados atrás do JoJo, sem cobrir o corpo.

### Como testar
- Toque uma música no Spotify (app ou navegador) e espere o JoJo dançar/curtir.
- No chat: "vou pedir pizza", "o João me mandou mensagem", "vou arrumar minha mala", `/reacao bankai`.

## 0.37.1 — 2026-10-30

### Correções
- Guarda-roupa: a peça escolhida para a mão (flor, café, microfone…) agora aparece na hora. Antes,
  ao vestir qualquer peça, o JoJo se olhava num espelho, que ficava na mão no lugar da peça.

### Como testar
- Central → Guarda-roupa → Na mão → escolha qualquer item: ele aparece na mão do JoJo.

## 0.37.0 — 2026-10-30

### Melhorias
- **O motor da conversa (Qwen 3.5 2B no Ollama) agora roda no próprio PC dela**, sem outro computador.
  Na primeira vez ele é baixado e instalado sozinho pela internet (Ollama portátil + modelo, uns 3 GB;
  precisa de 6 GB livres), com o progresso na Central ("Sistema: conversa online"). Enquanto isso, o
  JoJo responde com as falas programadas.
- Leve para notebook fraco: o motor só liga quando ela conversa e desliga sozinho depois de 10 min
  sem conversa (a memória volta toda); roda com prioridade baixa, um modelo e uma conversa por vez,
  contexto curto, escutando só em 127.0.0.1. Se ela já tiver um Ollama com o Qwen 3.5 2B, usa ele.
- **Atualização imediata**: o JoJo procura versão nova a cada 10 min e, quando baixa, já troca e
  reabre sozinho (só espera terminar de arrastar o JoJo ou o modo de interação). Ninguém precisa fazer
  nada.

### Remoções
- Kit de servidor remoto (`servidor/`, `docs/SERVIDOR.md`) e as opções "Servidor da conversa" e
  "Chave do servidor".

### Como testar
- Com "Conversa de verdade" ligada, espere a atividade "Sistema: conversa online" terminar o download
  e converse. Feche a conversa por 10 min: o processo `ollama` some do Gerenciador de Tarefas.

## 0.36.0 — 2026-10-30

### Novidades
- **Modo Trabalho**: o JoJo nada até o canto escolhido, fica pequeno (35%) e meio transparente (65%)
  e **medita** de olhos fechados, respirando devagar (animação nova `meditate`; não é sono). Enquanto
  isso: nenhuma fala, balão, animação, bronca do Instagram, lembrete, aviso de agenda, reação a
  música/LoL, jogo, evento raro ou reação de ociosidade; nada fica guardado para depois. Cursor perto:
  ele não sai do canto, só fica quase invisível. Os cliques continuam atravessando.
- Perfis **Trabalho**, **Deep Focus** (quase imóvel, mais transparente) e **Invisível** (some da tela).
- Liga e desliga por frase ("vou trabalhar", "preciso me concentrar", "hora de estudar", "terminei de
  trabalhar", "pode voltar"), por `/trabalho` (`/trabalho 50` com temporizador, `/trabalho deep`,
  `/trabalho invisivel`, `/trabalho sair`), pela bandeja, pela Central e pelas Configurações.
- Temporizador opcional: no fim só marca "Sessão concluída" na Central, sem tirar o JoJo da meditação.
- Configurações → Modo Trabalho: perfil, canto, tamanho, opacidade, distância da borda e "continuar no
  Modo Trabalho ao reabrir" (volta meditando, sem cumprimento).

### Melhorias
- Desenho mais leve no Modo Trabalho (8 quadros/s): CPU média 1,18% contra 1,98% parado no modo
  normal (`scripts/measure.mjs`, Linux/Xvfb; no Windows o CI mede).

### Como testar
- Diga "vou trabalhar" e abra o Instagram: nada acontece. Diga "terminei de trabalhar".
- Bandeja → Modo Trabalho; Configurações → Modo Trabalho → mude o canto com o modo ligado.

## 0.35.0 — 2026-10-30

### Novidades
- **Motor da conversa: Qwen 3.5 2B no Ollama**, rodando em outro computador (ex.: o PC do João); o
  notebook só envia o texto e recebe a resposta (nunca roda o modelo). Respostas em streaming,
  contexto curto (2048) para conversa e maior (4096) para perguntas técnicas, modelo conferido no
  servidor antes de usar (outro modelo nunca entra no lugar). Ver `docs/SERVIDOR.md`.
- **Kit do servidor** (`servidor/`): instalador para Windows (Ollama enxuto, modelo, portão iniciando
  com o Windows), portão com chave que só libera o que o JoJo usa, e script de medição.
- Configurações: **Servidor da conversa** e **Chave do servidor**.

### Melhorias
- Todo mundo migra para o motor novo automaticamente; os serviços antigos (Pollinations, Groq,
  Gemini, OpenRouter) deixam de ser usados.
- Sem servidor configurado, aparece a atividade "Sistema: conversa online" explicando, e o JoJo
  responde com as falas programadas (sem fingir resposta do servidor).

### Como testar
- No PC servidor: siga `docs/SERVIDOR.md` (uma vez). No notebook: preencha Servidor e Chave nas
  Configurações e converse.
- Sem preencher: veja a atividade "Sistema: conversa online" na Central.

## 0.34.0 — 2026-10-30

### Melhorias
- **Silêncio absoluto**: o JoJo não emite nenhum som. O efeito sonoro que existia foi removido do
  código, toda janela do app nasce mutada e as opções de som e volume saíram das Configurações.
  Tudo é texto, expressão e animação.
- **Regra de vigília**: das 6h às 21h o JoJo não dorme de jeito nenhum: o estado interno de sono é
  bloqueado (inatividade, sorteio, deitar, pedido da conversa ou `/anim cochilar` não o fazem dormir)
  e as animações de cochilo saem do sorteio. Às 6h, se estiver dormindo, ele acorda. Das 21h às 6h,
  dormir é permitido (não obrigatório).

### Remoções
- Configurações "Sons nas interações" e "Volume dos sons".

### Como testar
- Durante o dia, deixe o PC parado bastante tempo: ele descansa e deita, mas não dorme.
- `/anim cochilar` de dia: ele não faz. Depois das 21h, faz.

## 0.33.0 — 2026-10-30

### Melhorias
- **Mini-jogos refeitos para serem jogáveis do começo ao fim**: quiz (5 perguntas, 40 no banco, sem
  repetir, aceita "b", "letra b", "é a b" ou o texto), verdade ou mentira (5 rodadas, 30 no banco),
  emoção do tubarão (4 rodadas), pedra-papel-nadadeira (melhor de 3), memória que cresce a cada
  acerto (até 8 poses), "O JoJo mandou" (novo, no lugar do siga o líder), série em dupla até 20,
  caça-palavras com palavras na vertical também e dica, pega-pega (pegar 3 vezes, ele acelera),
  cabo de guerra (3 tentativas, ele puxa de volta) e clique rápido com contagem.
- **Recordes** por jogo, salvos e mostrados na Central; "de novo"/"revanche" repete o último jogo.
- Notas da Release geradas só com o que mudou na versão (`scripts/release-notes.mjs`); sem a seção da
  versão no CHANGELOG, a publicação é bloqueada.

### Correções
- Esconde-esconde: o JoJo agora se esconde de verdade (canto longe do cursor, camuflado) e só vale
  clicando nele; antes ficava no lugar e bastava escrever "achei".
- Pega-pega chamava uma animação que não existe.
- Aviso de missão/conquista não apaga mais a bronca que está na tela.

### Como testar
- Central → Coleção e jogos → escolha um jogo; jogue até o fim e veja o placar e o 🏆 recorde.
- No chat: `/jogo quiz`, responda "letra b"; no fim diga "de novo".
- `/jogo pega` e `/jogo esconde` (o JoJo entra no modo de interação; clique nele).

## 0.32.0 — 2026-10-29

### Adicionado
- **Entende pedidos ditos de qualquer jeito** (regra geral): "pare com a sessão de foco", "chega de
  estudar", "cansei" (com o foco ativo), "some daqui", "volta", "pausa", "para de falar", "abre as
  configurações", "vamos estudar 40 minutos"… viram a ação certa, sem "/" (`src/core/dialogue/intencoes.js`,
  funciona offline). A conversa online também interpreta o que ela quis dizer e devolve um comando
  validado de uma lista fechada. "para" como preposição e perguntas não viram comando; segurança vem antes.

### Corrigido
- Encerrar o foco para na hora a animação de estudar/treinar junto.

## 0.31.2 — 2026-10-29

### Corrigido
- **Bronca do Instagram em qualquer atividade**: interrompe animação, rotina, jogo, supino, sono,
  chat aberto e também o foco junto (antes, no foco, virava só um lembrete gentil). A fala não é
  mais atropelada (ex.: pelo "acordei") e, se o JoJo estiver fugindo do cursor ou escondido, a bronca
  sai na próxima checagem em vez de esperar 2 min. Modo silencioso continua sem bronca.

## 0.31.1 — 2026-10-29

### Adicionado
- Easter egg: a cada escolha do repouso, **1 chance em 1 bilhão** de o JoJo fazer sozinho a
  animação do "vai tomar no cu" (vira, rebola e desvira), sem nenhum comando (`MOON_IDLE_CHANCE`).

## 0.31.0 — 2026-10-29

### Adicionado
- **Agenda do iCloud**: além da Google Agenda, o JoJo conecta o calendário do iCloud pelo link de
  "Calendário Público" (o `webcal://` que o iPhone copia vira `https://`). "conectar agenda" pergunta
  se é Google ou iCloud e guia o passo a passo de cada um; avisos, "o que tenho hoje?" e
  desconectar funcionam igual. Configurações: seção "Agenda (Google ou iCloud)".

## 0.30.0 — 2026-10-29

### Adicionado
- **Guarda-roupa** (brincar de boneca, opcional): painel "👗 Guarda-roupa" na Central com peças
  por parte do corpo (cabeça, rosto, pescoço, corpo, na mão e cor da bermuda), 46 peças, look
  surpresa e "tirar tudo". Clicar veste na hora; clicar de novo tira. O JoJo se olha no espelho e
  comenta. A roupa fica salva e vale mais que a fantasia da data festiva; a peça da mão some
  enquanto a animação usa outro objeto. Também por `/vestir` (`/vestir coroa`, `/vestir surpresa`,
  `/vestir tirar`) e por frases como "vamos brincar de boneca".

## 0.29.2 — 2026-10-29

### Alterado
- **Dormir depois das 21h é permitido**: das 21h às 6h, falar em dormir/sono/cama no chat faz o
  JoJo reafirmar que agora pode (boa noite, também em inglês e na conversa online); antes das 21h
  ele continua furioso e contra. Falas ambientes de dormir só aparecem depois das 21h (`apos`).

### Corrigido
- Teste do Legends determinístico (o sorteio podia cair num horário que a checagem horária pulava).

## 0.29.1 — 2026-10-29

### Corrigido
- Aviso "já estou aberto" (segunda execução) se perdia quando o JoJo estava fugindo do cursor; agora tenta de novo depois da fuga.

## 0.29.0 — 2026-10-29

### Adicionado
- **Sistema antitédio** completo (`docs/ANTITEDIO.md`): rotinas e mini-histórias (15, com
  progresso no dia e história em episódios), 15 mini-jogos (quiz, verdade ou mentira, pedra-papel-
  nadadeira, repetições em dupla, caça-palavras, memória, siga o líder, reflexo, esconde-esconde,
  pega-pega, cabo de guerra, clique rápido, caça às bolhas…), progressão (10 níveis do shape,
  conquistas, acessórios, álbum, cartas de frases, áreas do aquário, missões diárias opcionais,
  diário com resumo do dia), **foco junto** (`/foco 25`, `/foco 25 treino`), estímulos (💪 fidget
  de bíceps com contador, ✨ estímulo, `/calma` com cardume e cores suaves, `/ritmo`, `/bolhas`,
  ondinhas no cursor) e adaptação (horários, curtiu/ignorou, humor do dia, dia quieto,
  interesses, `/rotina bom dia: …`).
- Central → **Coleção e jogos**. Micromovimentos novos (olhar segue o cursor, dorsal, músculo,
  brilho nas escamas e no dente). Tédio do tubarão e temporada da semana anunciada.
- Configurações: "Animações mais agitadas" e volume dos sons. Comandos `/jogo`, `/foco`,
  `/estimulo`, `/calma`, `/ritmo`, `/bolhas`, `/resumo`, `/rotina`, `/pausa`.

## 0.28.0 — 2026-10-29

### Adicionado
- **Google Agenda** (só leitura): o JoJo sugere conectar (uma vez, depois de 10 min aberto) e guia
  no chat ("conectar agenda"): ela copia o "Endereço secreto no formato iCal" e cola no chat. Ele
  avisa antes de cada compromisso (padrão 10 min) e quando começa, com animação do tipo (treino →
  duplo bíceps, reunião → modo foco, aula → lendo, festa → comemora, médico → lembrete), resume o dia
  de manhã e responde "o que eu tenho hoje/amanhã?". "Desconectar agenda" remove.
  Busca a agenda no Google a cada 10 min; o endereço fica só neste PC. Configurações → Google Agenda.

## 0.27.0 — 2026-10-29

### Adicionado
- **Spotify**: o JoJo reage à música que está tocando (só o título da janela do Spotify, lido
  neste PC): animação que combina com o clima (treino, funk, rock, rap, calma, amor, triste,
  festa), comentário no jeito dele no máximo a cada 4 min e "o que tá tocando?" no chat.
- **League of Legends**: ao abrir, ele fica de mau humor, reclama e some; volta emburrado depois
  que ela sai do jogo. Não mexe no jogo.
- Configurações → Falas e sons: "Reagir ao que toca no Spotify" e "Ficar de mau humor e sumir
  quando o League of Legends abrir" (ligados por padrão).

## 0.26.0 — 2026-10-29

### Adicionado
- **Catálogo de 264 animações** (`assets/catalog/animacoes.json`) cobrindo as três listas
  (base, "sem pudor" e ambientes), geradas por receitas em camadas (corpo + braços + cabeça +
  rosto + cauda + dorsal + objeto + efeito + humor) em `src/core/catalog/recipes.js`, cada uma
  em 3 intensidades e com versão estática. Lista completa e gatilhos: `docs/ANIMACOES.md`.
- 22 objetos novos no boneco (livro, celular, espelho, halter, caneca, pote de peixinhos,
  troféu, microfone, relógio, peixe de borracha, caderno, frango, toalha, óculos escuros,
  palito, medalha, notebook, baú, castelo de areia, torre de pesos, alga, coberta), piscadinha
  de um olho, bochechas de baiacu, guelras mexendo e efeitos (bolhas, notas, lágrimas, chuva,
  vento, confete, vapor, neve, brilho de dente, aura, tubarão fantasma, dorsal cortando a tela).
- **Motor de variedade** (`src/core/catalog/variety.js`): sorteio ponderado com memória das
  últimas 30 ações (nunca repete em sequência), pesos que crescem com o tempo sem aparecer,
  humor/energia do momento, período do dia, temporada da semana, contador de tédio e
  adaptação (mais do que ela curte, menos do que ignora). Estado em `variedade.json`.
- **Animações ambientes** sozinho enquanto ela trabalha e **falas ambientes** (120 da lista +
  apoio, `assets/dialogue/falas-ambientes.json`) ligadas à animação do momento.
- Gatilhos: `/anim <nome>`, frases no chat ("faz uma dancinha", "selfie", "modo fera"…),
  gestos no modo de interação (clique, duplo clique, segurar, cócegas, jogar) e eventos
  (conversa aberta, pensando, pesquisando, erro, sucesso, ausente, voltou, pausa após 90 min,
  carência discreta, notificação, sequência de dias, bom dia/boa noite, lembretes, /pet).
- Configurações → **Animações e estímulos**: frequência, intensidade, energia (calmo/pilhado),
  micromovimentos, falas ambientes, surpresas e aviso antes de algo raro.
- **Docinho**: "e se eu comer um docinho?" (e variações) → nojo (tom esverdeado) e
  "Quer se tornar uma aberração?".
- **Inglês quando necessário**: entende e responde em inglês se ela escrever em inglês
  (segurança com João/CVV também); português continua a língua principal.
- **Quatro lembretes de refeição** por dia (café da manhã, almoço, lanche, jantar) e lembrete
  diário de que treinar é essencial.

### Alterado
- Configurações: as seções **Personalidade** e **Sistema** não aparecem mais. O perfil volta ao
  padrão do desenvolvedor ao atualizar (versão do perfil 2), com o novo texto de comportamento.
- **Instagram**: a bronca não se perde mais quando o JoJo não podia falar na hora e volta a cada
  intervalo enquanto ela continua usando.
- Aviso de falha da conversa online não menciona IA.

## 0.25.0 — 2026-10-29

### Corrigido
- **Balão de fala** não fica mais por cima do painel de conversa, da barra ou do próprio
  JoJo: quando o lado preferido está ocupado ele pula o obstáculo; sem lugar livre com a
  conversa aberta, a fala fica só no painel.
- **Sem "parede invisível"**: a janela cresce o necessário para cada animação e efeito
  (medidas em `assets/animations/jojo.room.json`, geradas por `scripts/anim-room.mjs`),
  sem invadir outro monitor.
- **Supino** refeito: deitado de lado no banco comprido, só o braço de perto, anilha de
  verdade e a perna apoiada no chão. **Agachamento** refeito: barra nos ombros por cima
  das mãos, joelhos dobrados para fora e pés no chão (sem afundar no piso).
- **Respostas mais rápidas**: espera máxima da conversa online de 8 s (era 20 s); depois
  de uma falha a conversa responde na hora por 90 s; Wikipédia e DuckDuckGo em paralelo;
  balão "…" de pensamento quando a resposta demora.

### Alterado
- **Dormir**: qualquer menção a dormir, sono, cochilo, soneca ou cama, em qualquer
  horário, deixa o JoJo furioso e contra a ideia (nunca dorme pelo chat, não pesquisa).

## 0.24.0 — 2026-10-29

### Alterado
- **Mais leve**: o JoJo é desenhado sem aceleração de vídeo (canvas pequeno). Menos
  memória (no Linux o processo de vídeo caiu de ~123 MB para ~52 MB) e, no Windows, sem a
  cópia da placa de vídeo para a janela transparente a cada quadro. `JOJO_GPU=1` religa.
- Pacote só com os idiomas pt-BR e en-US do Chromium (download e extração menores).
- Desenho do rig sem alocação por quadro nos grupos ocultáveis.
- CI do Windows mede também com aceleração ligada, para comparação.

## 0.23.2 — 2026-10-29

### Corrigido
- Testes do Windows mais estáveis em máquinas lentas do CI: Instagram, conversa
  online e comida esperam o resultado com folga em vez de tempo fixo.

## 0.23.1 — 2026-10-29

### Corrigido
- Atualização do executável portátil no Windows: o script de troca não se apaga
  mais enquanto roda (o cmd encerrava com "arquivo em lote não encontrado"); o app
  remove o script na próxima abertura.
- Testes do Windows: a ociosidade real do runner não dispara mais o pó durante os
  testes; o teste de "iniciar com o Windows" considera o padrão ligado.

## 0.23.0 — 2026-10-29

### Adicionado
- **Conversa natural**: o JoJo entende o que a Emanuele diz e responde de forma
  orgânica, sem repetir, por API gratuita (Pollinations, sem chave; Groq, Gemini
  ou OpenRouter com chave grátis, só pelo arquivo de configurações). Histórico da
  conversa vai junto e as respostas trazem a expressão corporal.
- **Personalidade irredutível**: instruções com o perfil do JoJo + falas reais
  dele como modelo; respostas com cara de assistente ("como IA", "desculpe",
  "posso ajudar"…) ou longas são descartadas e caem nas respostas programadas.
- Segurança (tristeza → João, crise → CVV 188, AVC real → SAMU 192) e gatilhos com
  animação própria continuam sempre programados. Sem internet: respostas programadas.
- "Veste uma roupa" é o gatilho principal da troca para a fantasia comportada.

### Alterado
- Nada na tela menciona IA ou "respostas programadas"; tudo vem pré-configurado. As
  Configurações mantêm só "Conversa online" (com o aviso de que o texto vai para um
  serviço online).

## 0.22.0 — 2026-10-29

### Alterado
- Dedo do meio com **mão de verdade** (estilo South Park): punho, polegar, dedos
  dobrados e o dedo do meio esticado para cima, com dobras e unha; a barbatana da
  mão some só nessa animação.
- **AVC** sem a vista de costas: ele faz força de frente até ficar vermelho e
  suado, segura o peito, cai morto 1 min e volta ("Essa foi por pouco.").
- **Sem pudor**: a personalidade gira em torno da falta de pudor — humor sem
  limite e absurdo (corpo, peso, nojeira, drogas). Falas novas nesse tom. Só o
  lembrete de comida não insulta o corpo da Emanuele.
- **Inicia com o Windows** por padrão (desmarcável em Configurações). Configurações
  antigas com o padrão anterior migram para ligado (formato de configurações v2).

## 0.21.0 — 2026-10-29

### Adicionado
- **Fantasias ousadas** por padrão: sunga mínima nas cores da fantasia, meia
  arrastão, liga com laço e colarinho com gravata-borboleta. "Se veste direito" (e
  variações): o JoJo acha ruim, mostra o **dedo do meio** e veste a versão
  comportada (lembra da escolha); "pode voltar a fantasia ousada" desfaz. Datas
  islâmicas, judaicas, hindus e budistas: só a versão comportada.
- **Comida de tubarão**: a cada refeição sorteia peixe, foca, lula, tartaruga,
  pinguim ou, de vez em quando, **gente** (perna de turista com tênis). Mordidas
  ensanguentadas, sangue pingando, osso (ou tênis) caindo e **sempre um arroto**
  no fim ("BUUURP!" com nuvem verde).
- **"AVC"** no chat: vira de costas fazendo força até ficar vermelho, vira
  segurando o peito, cai morto (olhos em X, moscas) por **1 minuto** e volta à
  vida dizendo **"Essa foi por pouco."**. Morto ele não foge do cursor. Sintomas de
  AVC de verdade ("tô tendo um AVC", "boca torta") dão resposta séria: SAMU 192 e o João.

## 0.20.0 — 2026-10-29

### Adicionado
- **Datas festivas do mundo todo** (38): todos os feriados nacionais do Brasil;
  cristãs (Reis, Sexta-feira Santa, Páscoa, Corpus Christi, Todos os Santos,
  Finados, Natal); islâmicas (início do Ramadã, Eid al-Fitr, Eid al-Adha, Ano Novo
  islâmico); judaicas (Purim, Pessach, Rosh Hashaná, Yom Kippur, Hanukkah); hindus
  (Holi, Diwali); budista (Vesak); Ano Novo Chinês; e culturais (Namorados 14/2 e
  12/6, Dia da Mulher, St. Patrick, Dia da Terra, Dia do Trabalho, Mães, Pais,
  Orgulho LGBTQIA+, Festa Junina, Dia das Crianças, Halloween, Día de Muertos,
  Ação de Graças). Datas móveis pelos calendários islâmico, hebraico e chinês do
  sistema (ICU) e por fases da Lua (Meeus) para Holi, Diwali e Vesak.
- 18 fantasias novas (coroa, tiara de corações, chapéu verde, coroa de folhas,
  capacete, calêndulas, chapéu de peregrino, faixa e bandeira do Brasil, tinta do
  Holi, gravata, cachecol, lanternas, flor, diya, lótus, maçã, bandeira arco-íris).
- Datas solenes (Sexta-feira Santa, Yom Kippur, Finados, Corpus Christi,
  Consciência Negra): sem fantasia e sem piada. Religiosas: ele deseja, sem zombar.
  Seculares: às vezes se recusa a desejar.
- Windows: testes reais da troca do executável na atualização (cmd.exe) e dos
  calendários no Electron.

### Alterado
- A Release no repositório do código não derruba mais a execução (as atualizações
  vêm do repositório público).

## 0.19.0 — 2026-10-29

### Adicionado
- **Datas festivas**: o JoJo veste a fantasia do dia e cumprimenta uma vez — às
  vezes deseja, às vezes se recusa, no jeito dele. Natal (gorro torto, bermuda
  vermelha), Ano Novo (chapéu de festa, bermuda branca, brilhos), Páscoa (orelhas
  de coelho, uma caída), Carnaval (coroa de penas, bermuda dourada, brilhos),
  Festa Junina (chapéu de palha remendado, sardas, bermuda xadrez), Dia das
  Crianças (boné de hélice) e Halloween (capa de vampiro). Páscoa e Carnaval
  calculados por ano. Desligável no perfil (`festas.ativo`).

### Alterado
- Atualização automática passa a buscar as versões no repositório público
  `oaovito/jojo-companion-releases`; o workflow publica lá quando o segredo
  `RELEASES_TOKEN` existe.

## 0.18.0 — 2026-10-29

### Adicionado
- "Eu deveria jogar lol?" (e variações: "devo jogar lol?", "posso jogar league of
  legends?", "bora de lol"): o JoJo olha pros lados, agacha vermelho de força
  tremendo, solta um cocô no chão (com milho, poça, brilho molhado), suspira
  aliviado, pega com a mão — pingando, com moscas e mau cheiro verde — e oferece
  dizendo **"Passa na cara de uma vez."** (7 s).
- Efeitos: linhas de mau cheiro e moscas (`stink`).

## 0.17.0 — 2026-10-29

### Adicionado
- **Atualização automática**: 1 min após abrir e a cada 6 h, consulta a última
  Release (`package.json` → `jojoUpdate`), baixa a versão nova em segundo plano
  (confere tamanho e SHA-256), e troca quando o PC fica parado por 2 min ou ao
  encerrar. Portátil: substitui o próprio `JoJoCompanion.exe` e reabre.
  Instalado: roda o instalador novo em silêncio. Depois de atualizar o JoJo avisa.
  Desligável em Configurações ("Atualizar automaticamente"). ZIP não se atualiza.

## 0.16.0 — 2026-10-29

### Alterado
- Repouso sempre animado: todas as animações de idle (em pé, sentado, deitado,
  modo de interação, variações e modo ligadão) ganharam respiração, sobe-desce,
  braços balançando, cabeça inclinando, rabo abanando e troca de peso. Nada fica
  parado (o movimento reduzido do Windows continua usando quadros estáticos).

## 0.15.0 — 2026-10-29

### Adicionado
- "Eu sou bonita?" (e variações: "sou linda?", "tô bonita hoje?", "você me acha
  bonita?"): o JoJo fica com **olhos de coração**, corado, cambaleia, **cai de
  costas** com a cara de 😵 (olhos em X, língua de fora) e, no último suspiro,
  responde **"É."** — depois levanta e volta ao normal (6 s).
- Rig: olhos de coração (`heartEyes`) e em X (`eyeX`).

## 0.14.0 — 2026-10-29

### Alterado
- Vista de costas (usada nas animações de meme) redesenhada como fisiculturista:
  costas em V com trapézio e dorsais largos, coluna marcada, deltoides posteriores,
  tríceps grandes, glúteos e posteriores da coxa definidos, panturrilhas.

## 0.13.0 — 2026-10-29

### Alterado
- Meme do "vai tomar no cu" virou animação completa (7,4 s): o JoJo **vira de
  costas** (giro de recorte de papel), curva o corpo e abre as nádegas de uma vez —
  **susto** com zoom e o prolapso saltando grande —, **rebola** de um lado pro
  outro por ~5 s mostrando tudo e **desvira**. Prolapso bem nojento no traço do
  desenho: maior, pulsando, com dobras, veias, brilho molhado e gosma escorrendo e
  pingando.
- Rig: peças podem deslizar (`dx`/`dy`) e crescer (`scaleBy`) por canal.

## 0.12.0 — 2026-10-29

### Adicionado
- "Vai tomar no cu" (também "vtnc") no chat: o JoJo responde e faz por **5 s** a
  pose do meme — de costas, curvado, olhando por cima do ombro e abrindo as
  nádegas com as mãos — e depois volta ao normal. Vista de costas própria no rig
  (grupos com `showIf`/`hideIf` no canal `mooning`).

## 0.11.0 — 2026-10-29

### Alterado
- O projeto agora se chama **JoJo Companion**: pasta `jojo-companion/`, executável
  `JoJoCompanion.exe`, workflow `jojo-windows.yml`, identificadores e textos sem o
  nome antigo. O JoJo é personagem próprio do projeto.
- READMEs reduzidos a "descubra 🦈".
- Configurações passam a ficar em `%APPDATA%\JoJo Companion` (as da versão
  anterior não são migradas).

## 0.10.0 — 2026-10-29

### Adicionado
- **PC parado** (5 min por padrão, `ociosidade.minutos`): o JoJo senta no chão e
  cheira uma carreira de pó (animação `snort`, carreira no chão, nuvem de pó). Fica
  sentado ligadão até a volta. Na volta, **5 min** (`ociosidade.efeitoMin`) de
  efeito: pó no focinho, olhos arregalados, tom pálido, suor, mandíbula rangendo,
  tremedeira, variações "ligadão" de parado/andar/falar/olhar, fala muito mais,
  anda 1,7× mais rápido e não senta nem dorme. Sem o humor com drogas: toma
  pré-treino (`chug`), mesmo efeito sem pó. Ociosidade lida só como contador do
  sistema (`powerMonitor.getSystemIdleTime`), sem teclas ou cliques.
- **Objetivo: fazer a Emanuele sorrir** (`objetivo` no perfil): piadas espontâneas
  e exibições de **supino** (deitado no banco, anilha na mão) e **agachamento**
  (barra nos ombros), sozinhas ou pelo chat ("faz supino", "agachamento").
- **Legends**: uma vez por semana, em momento aleatório (10h–22h), "jogar Legends
  é ideia burra".
- Adereços no rig com `showIf` (banco, barra, carreira de pó, coqueteleira, pó no
  focinho). 100 animações.
- Publicação: tag `v*` gera uma Release do GitHub com o `JoJoCompanion.exe`.

### Alterado
- Pesquisa: escolhe, entre os 3 primeiros artigos, o que cita mais palavras da pergunta.

## 0.9.0 — 2026-10-29

### Adicionado
- **85 animações** (eram 33). As mais comuns ganharam variações sorteadas, sem
  repetir a anterior: parado, andando, falando, alegria, julgamento, bronca e
  raiva com 4; interação, sentado, dormindo, correndo, olhar em volta, curioso,
  aceno, aceno de cabeça, acolhimento, carinho e tristeza com 3; as demais com 2.
  Animações paradas/sentadas trocam de variação a cada 2 ciclos.
- **Cor por emoção**: raiva avermelha (bronca do Instagram, julgamento, susto,
  arrastado), tristeza acinzenta (acolhimento, rejeição), medo empalidece (fuga,
  esconderijo), alegria aviva, sono escurece, vergonha rosa. Sobrancelha de raiva.
- Estados novos **raiva** e **tristeza**: xingar o JoJo deixa ele bravo; rejeitar
  ("não gosto de você", "vou te desinstalar") deixa triste; a 3ª entrada no
  Instagram em 20 min vira bronca com raiva.
- **Pesquisa na internet** para perguntas de conhecimento sem resposta programada:
  Wikipédia em português (DuckDuckGo de reserva), resumo de até 3 frases, aberto e
  fechado por falas no jeito do JoJo filtradas pelo perfil, com a fonte. Sem
  internet: aviso e conversa *Bloqueado*. Pedidos contra as diretrizes (drogas,
  dieta extrema) não são pesquisados. Desligável em Configurações.
- **`JoJoCompanion.exe` portátil**: um único executável que abre sem instalar
  nada. "Iniciar com o Windows" aponta para o próprio `.exe`. O CI do Windows abre
  o portátil e confere que ele fica pronto sem erros.

### Alterado
- Selo da conversa: "Respostas programadas + pesquisa na internet · não é IA"
  quando a pesquisa está ligada.
- "como funciona" só abre a ajuda quando é sobre o JoJo ("como você funciona").

## 0.8.0 — 2026-10-29

### Adicionado
- **Sistema de pet**: o JoJo flutua sobre a área de trabalho, arrastável no modo de
  interação, com posição salva entre sessões (já existente, mantido).
- **Balão de status** ao lado do pet com as atividades de cada conversa:
  *Em andamento*, *Precisa de você*, *Pronto* (concluída e ainda não vista) e
  *Bloqueado* (falha do provedor ou erro de sistema, como atalho em uso ou detector
  de tela cheia indisponível). Fora do modo de interação o balão é click-through e
  some por 4 s quando o cursor chega perto.
- **Central do JoJo** (janela do app): lista de conversas com status, conversa,
  comandos e botão *Wake Pet / Tuck Away Pet*. Clicar no pet traz a Central para
  frente; clicar numa atividade abre aquela conversa. Também pela bandeja
  (*Abrir JoJo* e submenu *Atividades*).
- **Comando `/pet`** (e menu "/" no chat do pet e da Central): *Wake Pet* / *Tuck
  Away Pet*; também `/silencio`, `/nova`, `/config`. Botão equivalente nas
  Configurações.
- **Movimento reduzido**: segue o "Efeitos de animação" do Windows
  (`prefers-reduced-motion`) ou a configuração *Reduzir movimento*
  (sistema/ligado/desligado). Pose estática por animação, sem partículas, sem
  piscar, sem passeios e com fuga instantânea do cursor.
- Crise emocional na conversa ("crise", "ansiedade", "emocionalmente mal",
  "não aguento mais"…): manda a Emanuele falar com o **João** agora, porque ele
  sabe cuidar dela, com postura de acolhimento.

### Alterado
- Clique rápido no pet (modo de interação) agora abre a Central; o carinho continua
  pelo botão 🤚 e esfregando o mouse sobre ele.
- A resposta do chat tem um "digitando…" curto (650 ms) para o status *Em andamento*.

### Não aplicável
- Versão web: o projeto é só desktop (Electron/Windows); não há versão web.

## 0.7.0 — 2026-10-29

### Adicionado
- O companion se chama **JoJo** (bandeja, Sobre, configurações, conversa; editável).
- Tratamento por tom: **Emanuele** em falas sérias, **Manu** em brincadeiras.
- Tristeza na conversa ("chorando", "muito triste", "na bad"…): "é melhor falar com
  o **João**, ele sabe cuidar de você", com postura de acolhimento. Menção a se
  machucar/suicídio: falar com o João agora e CVV 188.
- **Expressão corporal coerente**: cada fala e resposta toca uma reação (aceno,
  aceno de cabeça, julgamento, dedo em riste, acolhimento, duplo bíceps, susto).
  Novos estados/animações: `wave`, `nod`, `lecture`, `comfort`; canal `mouthClose`.
- Perfil: `nomeCompanion`, `nomeSerio`, `nomeBrincadeira`, `pessoaApoio`
  (migração automática do antigo `tratamento`).

## 0.6.0 — 2026-10-29

### Adicionado
- **Perfil de personalidade** separado da aparência (`personality.json`), editável
  em Configurações → Personalidade. Padrão: sério, mandão, humor seco e ácido,
  palavrões ocasionais, carinho discreto, tom de treinador.
- **Fiscal do Instagram** (Windows, navegador ou app): bronca curta com animação de
  julgamento a cada entrada, intervalo mínimo de 2 min, sem repetir enquanto aberto.
  Detecção pelo título da janela/nome do executável no processo isolado; só um
  sim/não sai dele.
- **Lembrete diário** para comer com atenção em horário aleatório (10h–21h), sem
  usar peso ou corpo como insulto.
- Falas reescritas no novo tom, com marcações de palavrão e de humor ácido
  (referências a cocaína sem incentivar uso), filtradas pelo perfil.
- Estados e animações novos: **julgamento** (braços cruzados, olhar de lado) e
  **susto teatral**. Conversa: "silêncio" liga o modo silencioso, "consegui" faz o
  duplo bíceps, "me assusta" dá o bote, "treino" responde como treinador.
- Instruções livres do perfil passadas aos provedores de diálogo (`context.persona`).

## 0.5.0 — 2026-10-29

### Alterado
- Físico de **fisiculturista**: trapézio e ombros enormes, cintura fina em V,
  peitoral, abdômen e serrátil definidos, deltoides e bíceps marcados, coxas grossas.
- Braços articulados no **cotovelo** (canais `elbowL`/`elbowR`; peça `parent` no rig):
  comemoração = pose de **duplo bíceps**; brincar = flexões alternadas; carinho =
  braços cruzados; comer = punhos à boca; curioso = mão no queixo; corrida com
  braços dobrados; aceno com o antebraço.

### Verificado
- CI no Windows real da v0.3.0: unitários, instalador, integração 8/8 (incluindo
  o Esc corrigido) e E2E 10/10.

## 0.4.0 — 2026-10-29

### Alterado
- JoJo mais **adulto e intimidador**, mantendo o estilo recorte de papel: cabeça
  proporcionalmente menor, ombros largos, peitoral e bíceps marcados, braços mais
  longos com garras, olhos menores com pálpebras pesadas, sobrancelhas sempre franzidas.
- **Dentes assustadores**: sorriso sempre entreaberto com duas fileiras de presas
  grandes e espaçadas (superior e inferior) e o fundo escuro da boca aparecendo.
- Animações menos infantis: sem quique no repouso, comemoração contida, rubor só no carinho.
- Rig: `face.restingLid`, `browAlways`, `browFrown`, `restJaw`, `mouthDepth`,
  `lowerTeeth`, `lowerToothSize`, `toothWidth`.

## 0.3.0 — 2026-10-29

### Alterado
- Estética e animações no **estilo South Park** (recorte de papel): JoJo de frente,
  olhos ovais brancos com pupilas de ponto, cores chapadas, contorno fino;
  animação a 12 qps com movimentos secos, saltinhos ao andar, boca em degraus e
  virada instantânea. Todas as 26 animações refeitas.
- Renderer: `rotSign` (membros espelhados), rosto `style: "sp"`, várias bochechas;
  animador com `style.stepFps`, `defaultEase`, `defaultBlendIn`, `turnMs`.
- Renderer limita o desenho aos 12 qps da animação (menos CPU).

### Corrigido
- Esc às vezes não encerrava o modo de interação no Windows (foco não entregue
  à janela ativada por atalho): agora um Esc global é registrado **somente**
  enquanto o modo de interação está ativo. O atalho de interação não remove mais
  outros atalhos ao ser trocado.

## 0.2.0 — 2026-10-29

### Alterado
- Novo visual do JoJo: versão **chibi bípede** baseada na referência do usuário
  (azul-ardósia com recortes creme, sorriso com dentes, barbatana, rabo bifurcado,
  bermuda preta com faixa cinza). Continua marcada como arte provisória.
- Rig com dois olhos, várias sobrancelhas/narinas/dentes, cabeça girando como peça.
- Poses de sentar, deitar/dormir, agachar, espreguiçar e acenar refeitas para bípede.
- Efeitos (poeira, bola, comida) e anel do modo de interação seguem as métricas do rig.
- Ícones, folha de animações e capturas regenerados.

## 0.1.0 — 2026-10-29

Primeira versão funcional.

### Adicionado
- Overlay Electron transparente, sem moldura, sempre por cima, sem foco e fora da barra de tarefas.
- Click-through real fora do modo de interação, com watchdog e restauração em erros.
- Desvio do cursor com margem configurável (100 px), histerese, estabilização,
  re-planejamento, caminhos que evitam cruzar o cursor, saída de cantos, modo
  discreto quando não há espaço ou o cursor persegue o JoJo.
- Máquina de estados com prioridades; comportamentos autônomos com pesos por atividade e sonolência.
- Rig vetorial articulado **provisório** e 26 animações por quadros-chave; virar
  procedural; efeitos (corações, Zzz, poeira, brilhos, peixe, bola, "!"/"?").
- Balões de fala, pensamento e sono; posicionamento nas bordas; tempo de leitura; recolhimento perto do cursor.
- Modo de interação (Ctrl+Alt+J/bandeja): carinho, comer, brincar, arrastar, conversa, Esc, clique fora, timeout.
- Conversa offline com respostas programadas e interface de provedores para integrações futuras.
- Bandeja, configurações completas, persistência versionada com recuperação, instância única,
  iniciar com o Windows (off), multi-monitor/DPI/coordenadas negativas, recuperação de monitores,
  suspensão/bloqueio, detecção de tela cheia isolada em utilityProcess.
- Testes unitários, simulação, E2E com Electron (Xvfb) e integração no Windows via GitHub Actions.
- Scripts de build (NSIS + ZIP), ícones, folha de animações e medição de CPU/memória.
- Documentação: README, PRODUCT_SPEC, ARCHITECTURE, HANDOFF, assets/README; CLAUDE.md na raiz.

### Corrigido durante a verificação
- Boca aberta desenhava o contorno da língua em vez do lábio (Path2D).
- Destino da fuga deixava a caixa da janela 4 px fora da área útil.
- Renderer continuava desenhando com o JoJo oculto.
- Consulta de "iniciar com o Windows" em modo de desenvolvimento.
- Caminhos de teste no Windows (`URL.pathname` → `fileURLToPath`).
