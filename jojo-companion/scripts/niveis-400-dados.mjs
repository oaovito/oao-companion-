// Níveis 201 a 400 (0.49.0, pedido do João em 29/11/2026: "dobra o nível máximo incluindo
// títulos visuais animações recompensas de qualquer tipo sem facilitar o level up").
// Mesma regra irredutível dos 200 primeiros: todo título é referência de cultura pop, de uma
// obra que não aparece em nenhum título nem extra; a peça, a fala, a animação e o show do
// visual vêm dessa referência. A curva de XP continua a mesma (120·k(k+3)/2 ×10): os níveis
// novos ficam cada vez mais caros, nada fica mais fácil.
//   node scripts/niveis-400-dados.mjs
// Grava `niveis`/`referencias` 201–400 em assets/catalog/progressao.json (sem mexer nos 200
// primeiros) e os shows em src/core/fantasias-niveis-2.js.
// Cada linha: titulo | obra | tipo | parte.forma | peça | cores a,b,g | anim | olhos,pele |
//             fantasia (tronco mangas baixo pés cabeça rosto pescoço mão estampa / gesto efeito) | fala
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export const NIVEIS_2 = `
Pegue o Biscoito|E.T. - O Extraterrestre|filme|mao.lapis|Dedo luminoso do E.T.|#8d6e63,#ff7043,#fff59d|apontar|grandes,#a1887f|camiseta curta calca tenis bone - - - - / apontar estrelas|Telefone, minha casa. Minha casa é a academia.
Ninguém Te Ouve Gritar|Alien, o Oitavo Passageiro|filme|rosto.viseira|Capacete da Nostromo|#455a64,#90a4ae,#76ff03|encararDentes|vazios,#263238|macacao longa macacao bota - - - - - / assusta raios|No espaço ninguém te ouve gritar. Na academia, todo mundo ouve.
Lágrimas na Chuva|Blade Runner|filme|costas.capa|Sobretudo de replicante|#37474f,#00bcd4,#ff4081|suspirar|semicerrados,-|sobretudo longa calca bota - - - - - / explica bolhas|Vi coisas que vocês não acreditariam. Inclusive eu fazendo cardio.
Goonies Nunca Dizem Morrer|Os Goonies|filme|mao.livro|Mapa do Willy Caolho|#8d6e63,#ffd54f,#c62828|olharRedor|-,-|jaqueta longa calca tenis - - - - - / apontar dinheiro|Goonies nunca dizem morrer. Tubarões também não.
Não Molhe Depois da Meia-Noite|Gremlins|filme|cabeca.antenas|Orelhas de Mogwai|#8d6e63,#fafafa,#4caf50|curioso|grandes,#a1887f|pelagem - - descalco - - - - - / confusa bolhas|Três regras: sem luz, sem água, sem comida depois da meia-noite. Falhei nas três.
Morto ou Vivo, Você Vem Comigo|RoboCop|filme|rosto.viseira|Visor do policial ciborgue|#90a4ae,#37474f,#e53935|ajeitarPostura|brilho,#90a4ae|armadura longa calca bota capacete - - - - / apontar raios|Diretiva primária: proteger o shape.
Fim de Linha|Tron|filme|pintura.neon|Circuitos de luz da Grade|#00e5ff,#212121,#ff9800|modoFoco|brilho,#212121|uniforme longa calca bota capacete - - - - / giro raios|Entrei na Grade. Os bits me respeitam.
Não Há Lugar Como o Lar|O Mágico de Oz|filme|mao.varinha|Sapatinhos de rubi|#c62828,#ffd54f,#4caf50|desfile|-,-|vestido - - sapato coque - - - xadrez / giro estrelas|Três batidas de calcanhar e eu volto pro supino.
Mãe no Chuveiro|Psicose|filme|aura.sombras|Cortina do Bates Motel|#eceff1,#212121,#b71c1c|espiarUmOlho|semicerrados,-|sobretudo longa calca sapato - - - - - / assusta bolhas|Um filho tem que cuidar da mãe. E do braço.
Aqui Está o Jojinho|O Iluminado|filme|mao.martelo|Machado do Overlook|#8d6e63,#c62828,#bdbdbd|zombar|vazios,-|camisa longa calca sapato - - - - xadrez / assusta raios|Só treino e nenhuma diversão fazem do JoJo um tubarão bobo.
Royale com Queijo|Pulp Fiction|filme|pescoco.gravata|Gravata preta de terno|#212121,#fafafa,#ffd54f|dancinha|-,-|terno longa calca sapato topete oculosEscuros - - - / samba notas|Royale com queijo. Com o dobro de proteína.
Primeira Regra|Clube da Luta|filme|pintura.cicatriz|Hematoma de porão|#7b1fa2,#c62828,#ffccbc|encarar|semicerrados,-|jaqueta longa calca sapato - oculosEscuros - - - / flexao raios|Primeira regra: não se fala do meu treino. Segunda: não se fala do meu treino.
Corre, Forrest|Forrest Gump|filme|cabeca.quepe|Boné de corredor do Forrest|#c62828,#fafafa,#8d6e63|empolgado|-,-|camiseta curta short tenis bone - - - - / pulo folhas|A vida é como uma caixa de proteína. Você sempre sabe o que vai ganhar.
Bueller? Bueller?|Curtindo a Vida Adoidado|filme|costas.capa|Jaqueta de pele de leopardo|#8d6e63,#3e2723,#ffd54f|piscadinha|-,-|jaqueta longa calca tenis - oculosEscuros - - - / samba confete|A vida passa rápido. Se você não parar pra treinar, perde.
Ficou Sozinho em Casa|Esqueceram de Mim|filme|rosto.mascara|Mãos no rosto do Kevin|#ffccbc,#c62828,#4caf50|surpreso|grandes,-|camisa longa calca tenis - - - - xadrez / assusta estrelas|Fiquei sozinho em casa. Transformei a sala em academia.
Sem Capa!|Os Incríveis|filme|pintura.listras|Uniforme dos Incríveis|#c62828,#212121,#ffd54f|poseEpica|-,-|uniforme longa calca bota - mascaraOlhos - - - / flexao fogo|Sem capa! Capa enrosca no supino.
Gatinha|Monstros S.A.|filme|pintura.listras|Pelagem azul do Sulley|#1e88e5,#7b1fa2,#fafafa|abraco|grandes,#1e88e5|pelagem - - descalco orelhasBicho - - - bolinhas / incha bolhas|Assustar é fácil. Fazer rir rende mais energia.
Qualquer Um Pode Cozinhar|Ratatouille|filme|cabeca.chapeuChef|Chapéu do chef Remy|#fafafa,#3e2723,#ff9800|comer|-,-|avental curta calca sapato - - lencoPescoco espeto - / explica bolhas|Qualquer um pode cozinhar. Só eu cozinho cem ovos.
Eeeva|WALL·E|filme|rosto.lentes|Olhos binoculares do robô|#ffb300,#795548,#90a4ae|olharApaixonado|grandes,#ffb300|macacao - macacao bota - - - - - / confusa estrelas|Compactei o lixo do planeta. Agora vou compactar o seu sedentarismo.
Aventura Lá Fora|Up: Altas Aventuras|filme|aura.bolhas|Balões coloridos da casa|#e53935,#ffd54f,#1e88e5|flutuar|-,-|camisa curta bermuda sapato - oculos gravataBorboleta - - / asas bolhas|Amarrei mil balões. Não subiu. Músculo pesa.
Ilha da Personalidade|Divertida Mente|filme|aura.chamas|Chama da Raiva|#e53935,#ffd54f,#212121|modoFera|semicerrados,#e53935|camisa curta calca sapato careca - gravataBorboleta - - / grito fogo|Raiva na cabine de comando. Ótimo pro treino de peito.
Katchau|Carros|filme|pintura.raioTesta|Raio do relâmpago vermelho|#d32f2f,#ffeb3b,#fafafa|puloOndas|grandes,#d32f2f|macacao - macacao tenis - - - - estrelas / giro raios|Katchau! Velocidade é meu nome. Shape é meu sobrenome.
Eu Me Remexo Muito|Madagascar|filme|cabeca.coroa|Coroa de folhas do rei lêmure|#ffd54f,#4caf50,#ff9800|dancinha|grandes,#424242|tanga - - descalco coroa - colar - - / samba folhas|Eu me remexo muito. Remexo os dorsais também.
Noz Pré-Histórica|A Era do Gelo|filme|mao.fruta|Bolota do Scrat|#8d6e63,#a1887f,#90caf9|esconder|grandes,#a1887f|pelagem - - descalco orelhasBicho - - - - / confusa estrelas|Perdi a minha bolota. Perdi também a paciência.
Fúria da Noite|Como Treinar o Seu Dragão|filme|costas.capa|Asas de Fúria da Noite|#212121,#37474f,#76ff03|sobrancelha|brilho,#212121|colete - calca bota - - - - - / asas fogo|Fúria da Noite. Nunca vi um dragão tão definido.
Banana Bananaaa|Meu Malvado Favorito|filme|rosto.oculosRedondos|Óculos de Minion|#ffeb3b,#1e88e5,#9e9e9e|rirPropriaPiada|grandes,#ffeb3b|macacao - macacao sapato careca oculos - - - / pulo confete|Bello! Banana! Supino!
Rio de Janeiro Azul|Rio (2011)|filme|aura.estrelas|Penas de arara-azul|#1565c0,#ffd54f,#4caf50|dancinhaViral|-,#1565c0|pelagem - - descalco - - - - - / samba penas|Arara-azul do Rio. Voar eu não voo, mas sambo.
Não Falamos do Bruno|Encanto|filme|mao.lapis|Velas mágicas da Casita|#4caf50,#ffeb3b,#7b1fa2|sussurrar|-,-|camisa longa calca sapato - oculos - - flores / explica estrelas|Não falamos do Bruno. Falamos do meu braço.
Lembre de Mim|Viva: A Vida É uma Festa|filme|pintura.sorriso|Pintura de caveira mexicana|#fafafa,#e91e63,#ff9800|cantarDesafinado|vazios,-|terno longa calca sapato - - colar - flores / samba notas|Lembre de mim. Difícil esquecer este peitoral.
Tente Tudo|Zootopia|filme|cabeca.antenas|Orelhas compridas de coelha policial|#90a4ae,#1e88e5,#ffd54f|orgulhoso|grandes,#90a4ae|uniforme curta calca bota - - - - - / apontar estrelas|Tente tudo. Na academia, de preferência.
Reflexo de Guerreira|Mulan|filme|mao.espada|Espada da família Fa|#c62828,#ffd54f,#212121|ajeitarPostura|-,-|armadura longa calca bota coque - - espada - / flexao folhas|Vou fazer um homem de você. Já fiz. Sou eu.
Seja Nosso Convidado|A Bela e a Fera|filme|cabeca.chifres|Chifres da Fera|#5d4037,#1e88e5,#ffd54f|beijoExagerado|-,#5d4037|terno longa calca sapato orelhasBicho - - - - / giro coracoes|Fera por fora, fera por dentro. Educado só no jantar.
Grito da Selva|Tarzan|filme|mao.cajado|Lança de cipó do Tarzan|#4caf50,#8d6e63,#ffd54f|gritarSuperficie|-,-|tanga - - descalco cabeloLongo - - cajado - / grito folhas|Grito da selva. Cipó só aguenta porque é forte.
Santuário!|O Corcunda de Notre Dame|filme|pescoco.sino|Sino da catedral|#8d6e63,#c9a227,#7b1fa2|alongar|-,-|camisa longa calca sapato - - - - - / grito notas|Sino tocado. Postura corrigida. Corcunda, nunca.
Ohana|Lilo & Stitch|filme|cabeca.antenas|Orelhas do Experimento 626|#1e88e5,#ffcc80,#e91e63|lamberDentes|grandes,#1e88e5|camisa curta bermuda descalco - - colar - flores / pulo bolhas|Ohana quer dizer família. Família não fica sem treinar.
Alguém Me Pare|O Máskara|filme|rosto.mascara|Máscara verde de Loki|#76ff03,#ffd54f,#212121|sorrisoCanto|grandes,#76ff03|terno longa calca sapato fedora - gravataBorboleta - - / giro confete|Alguém me pare! Ninguém para. Nem eu.
Tudo Bem|Ace Ventura|filme|cabeca.transformacao|Topete do detetive de animais|#5d4037,#ffeb3b,#e91e63|zombar|-,-|camisa curta calca sapato topete - - - flores / ginga penas|Tudo beeem. Tubarão também é animal, me investiga.
Chance de Uma em um Milhão|Debi & Lóide|filme|pintura.listras|Smoking laranja de casamento|#ff9800,#fafafa,#1e88e5|confuso|semicerrados,-|terno longa calca sapato - - gravataBorboleta - - / confusa estrelas|Então você está dizendo que há uma chance?
Dum Dum|Uma Noite no Museu|filme|cabeca.coroa|Coroa do faraó do museu|#ffd54f,#1e88e5,#8d6e63|desfile|-,-|toga - saia sandalia coroa - colar cajado - / giro estrelas|Dum dum, me dá goma. Me dá whey.
Bem-Vindo à Selva|Jumanji|filme|cinto.cintoUtilidades|Cinto de explorador|#795548,#4caf50,#ffd54f|aplausosImaginarios|-,-|colete - calca bota chapeuPalha - - - - / samba folhas|Bem-vindo à selva. Rolou dois seis: série extra.
Te Vejo no Garrafão|Space Jam|filme|pulsos.munhequeiras|Munhequeira dos Monstars|#ff6f00,#c62828,#1e88e5|pular|-,-|regata - short tenis - - - bola numero10 / pulo estrelas|Enterrada do espaço. Os Monstars pediram música.
Yabba Dabba Doo|Os Flintstones|desenho|pescoco.gravata|Gravata azul de pedra|#1e88e5,#ff9800,#fafafa|comemorar|-,-|pelagem - - descalco - - - martelo bolinhas / pulo confete|Yabba dabba doo! Supino de pedra lascada.
Zoinks|Scooby-Doo|desenho|pescoco.medalhao|Coleira dourada do Scooby|#8d6e63,#1e88e5,#ffd54f|esconderAtras|grandes,#8d6e63|camiseta curta calca tenis - - - - - / assusta estrelas|Biscoito Scooby? Só se for proteico.
O Que Há, Velhinho|Looney Tunes|desenho|mao.fruta|Cenoura do Pernalonga|#ff9800,#4caf50,#9e9e9e|lamberDentes|-,#9e9e9e|pelagem - - descalco orelhasBicho - - - - / ginga estrelas|O que há, velhinho? Músculo, como sempre.
Gato e Rato|Tom e Jerry|desenho|mao.martelo|Frigideira do Tom|#424242,#90a4ae,#c62828|falsaMorte|grandes,#90a4ae|pelagem - - descalco orelhasBicho - - martelo - / assusta estrelas|Levei uma frigideirada. Nem senti.
Ha-ha-ha-HA-ha|Pica-Pau|desenho|cabeca.transformacao|Topete vermelho do Pica-Pau|#c62828,#1e88e5,#fafafa|rirPropriaPiada|grandes,#1e88e5|pelagem - - descalco topete - - - - / ginga penas|Ha-ha-ha-HA-ha! Bico de aço, braço também.
Força de Espinafre|Popeye|desenho|pulsos.braceletes|Âncora tatuada do marinheiro|#1565c0,#fafafa,#4caf50|flexionarBiceps|semicerrados,-|camisa curta calca bota bone - - - - / incha raios|Lata de espinafre. Braço de fisiculturista. Faz sentido.
Eu Tenho a Força|He-Man|desenho|mao.espadaGigante|Espada do Poder|#bdbdbd,#ffd54f,#c62828|modoPoder|-,-|tanga - - bota - - - espada - / grito raios|Pelos poderes de Grayskull... eu já tenho a força.
Olho Que Tudo Vê|ThunderCats|desenho|mao.espadaRei|Espada Justiceira|#c62828,#ffd54f,#212121|gritarSuperficie|-,-|uniforme - calca bota cabeloLongo - - espada - / grito raios|Thunder, thunder, ThunderCats! Uou!
Vingador Nunca Ajudou|Caverna do Dragão|desenho|mao.cajado|Arco de energia do Hank|#4caf50,#c62828,#ffd54f|apontar|-,-|camisa longa calca bota - - - cajado - / apontar raios|O Mestre dos Magos sumiu de novo. Típico.
Esteira do Futuro|Os Jetsons|desenho|rosto.oculos3D|Visor espacial de Órbita|#00bcd4,#fafafa,#ff9800|teleporte|grandes,-|macacao - macacao sapato - - - - - / giro estrelas|Esteira desgovernada! Jane, pare essa coisa!
É Hora de Aventura|Hora de Aventura|desenho|cabeca.antenas|Gorro de urso do Finn|#fafafa,#1e88e5,#ffd54f|empolgado|pontos,-|camiseta curta short tenis orelhasBicho - - espada - / pulo estrelas|Matemático! Pega a espada, Manu.
Ooooh|Apenas um Show|desenho|cabeca.antenas|Cabeça de gaio-azul|#1e88e5,#795548,#fafafa|risada|grandes,#1e88e5|camiseta curta bermuda tenis - - - - - / ginga raios|Ooooh! Trabalhar? Hmm. Treinar? Ooooh!
Confie em Ninguém|Gravity Falls|desenho|cabeca.quepe|Boné de pinheiro do Dipper|#fafafa,#1e88e5,#4caf50|pensando|-,-|colete curta bermuda tenis bone - - - - / explica estrelas|Diário número 3: tubarão musculoso, confiável.
Wubba Lubba Dub Dub|Rick and Morty|série|pintura.neon|Portal verde da arma de portais|#76ff03,#90caf9,#fafafa|sorrisoCanto|semicerrados,-|jaleco longa calca sapato espetado - - - - / giro raios|Wubba lubba dub dub. Tradução: tô no shape.
Boas Notícias, Pessoal|Futurama|desenho|cabeca.antenas|Antena do Bender|#9e9e9e,#ffd54f,#212121|ombrosDeboche|pontos,#9e9e9e|macacao - - sapato - - - caneca - / ginga fogo|Vou fazer minha própria academia. Com blackjack.
Fala Sério, Lois|Uma Família da Pesada|desenho|rosto.oculosRedondos|Óculos do Peter|#4caf50,#fafafa,#8d6e63|risada|-,-|camisa curta calca sapato - oculos - - - / ginga estrelas|Fala sério, que treino incrível. Fala sério.
Desejo Concedido|Os Padrinhos Mágicos|desenho|cabeca.coroa|Coroinha de padrinho mágico|#e91e63,#76ff03,#ffd54f|piscadinha|grandes,-|camiseta curta calca tenis bone - - cajado - / asas estrelas|Desejo concedido: um bíceps a mais.
Hora de Virar Herói|Ben 10|desenho|pulsos.manopla|Omnitrix verde|#212121,#76ff03,#fafafa|evolucao|brilho,-|camiseta curta calca tenis - - - - - / giro raios|Bati no relógio e virei... o mesmo tubarão. Já sou a forma final.
Sugar, Spice|As Meninas Superpoderosas|desenho|aura.raios|Raio rosa de super-heroína|#e91e63,#4caf50,#1e88e5|flutuar|grandes,-|vestido - - sapato - - - - - / asas raios|Açúcar, tempero e tudo que há de bom. Mais creatina.
Meu Laboratório|O Laboratório de Dexter|desenho|rosto.oculosRedondos|Óculos do pequeno gênio|#fafafa,#3e2723,#4caf50|processando|-,-|jaleco longa calca sapato - oculos - - - / explica raios|Dee Dee! Sai do meu laboratório!
Coisas Que Eu Faço|Coragem, o Cão Covarde|desenho|aura.sombras|Sombra do medo|#e91e63,#212121,#7b1fa2|nervoso|grandes,#e91e63|pelagem - - descalco orelhasBicho - - - - / assusta zzz|As coisas que eu faço por amor. Inclusive acordar cedo.
Bonitão|Johnny Bravo|desenho|cabeca.transformacao|Topete loiro do Johnny|#ffeb3b,#212121,#1e88e5|seAcharMaximo|-,-|camiseta curta calca sapato topete oculosEscuros - - - / flexao coracoes|Ei, gatinha. Quer ver o tamanho do meu... topete?
Escudo de Rosa|Steven Universo|desenho|pintura.marcaTesta|Gema rosa do umbigo|#e91e63,#ff5252,#ffd54f|abraco|brilho,-|camiseta curta calca sandalia - - - escudo estrelas / acena estrelas|Somos as Crystal Gems. Eu sou a gema de proteína.
Ferb, Já Sei o Que Vamos Fazer|Phineas e Ferb|desenho|cabeca.capacete|Chapéu de agente do ornitorrinco|#00897b,#ff9800,#3e2723|fingirTrabalhar|semicerrados,#00897b|sobretudo longa - descalco fedora - - - - / apontar estrelas|Ferb, já sei o que vamos fazer hoje: treino de perna.
Qual É a Treta|Kim Possible|desenho|cinto.cintoUtilidades|Cinto de missão da Kim|#212121,#4caf50,#e53935|poseEpica|-,-|regata - calca tenis cabeloLongo - - - - / pulo estrelas|Qual é a treta? A treta sou eu.
Cowabunga|Tartarugas Ninja|desenho|rosto.mascaraNinja|Máscara ninja de tartaruga|#4caf50,#ff9800,#795548|comerPeixinhos|semicerrados,#4caf50|pelagem - - descalco bandana mascaraOlhos - espeto - / giro estrelas|Cowabunga! Pizza depois do treino. Fatia proteica.
Morfar!|Power Rangers|série|rosto.viseira|Capacete de ranger vermelho|#e53935,#fafafa,#212121|poseEpica|-,-|uniforme longa calca bota capacete - - - - / pulo raios|É hora de morfar! Músculo do Tiranossauro!
Fogo no Espaço|Jaspion|série|pintura.cromado|Armadura prateada do Jaspion|#c0c6cf,#e53935,#1e88e5|modoPoder|brilho,#c0c6cf|armadura longa calca bota capacete - - espada - / grito fogo|Daileon, transformar! Gigante guerreiro tubarão!
Força Change|Changeman|série|pintura.listras|Uniforme de esquadrão Change|#c62828,#fafafa,#ffd54f|duploBiceps|-,-|uniforme longa calca bota capacete - - - - / flexao estrelas|Força do dragão! Change Dragon, isso sou eu.
Mestre Ninja|Jiraiya|série|rosto.mascaraNinja|Elmo de ninja metálico|#212121,#c62828,#ffd54f|estalar|semicerrados,-|uniforme longa calca bota capacete - - espada - / giro raios|Ninja do sistema solar. Sombra do supino.
Três Minutos de Luz|Ultraman|série|pintura.reator|Cronômetro colorido do peito|#e53935,#c0c6cf,#29b6f6|modoFoco|brilho,#c0c6cf|uniforme longa calca bota - - - - - / flexao raios|Três minutos. Bastam pra uma série.
Os Bonecos Não Param|TV Colosso|cultura pop|cabeca.antenas|Orelhas de cachorro do Colosso|#ffd54f,#8d6e63,#e53935|dancinha|grandes,#ffd54f|pelagem - - descalco orelhasBicho - gravataBorboleta - - / samba confete|TV Colosso no ar. Atração principal: meu dorsal.
Fim do Mundo em Santana|Tieta|série|cabeca.chapeu|Chapéu de vaqueira da Tieta|#c62828,#ffd54f,#212121|desfile|-,-|vestido - - bota chapeuGaucho - - - flores / ginga folhas|Voltei pra cidade, rica e musculosa.
Cada Mergulho É um Flash|O Clone|série|pescoco.correnteOuro|Colar de moedas da Jade|#c9a227,#e91e63,#7b1fa2|dancarSemRitmo|-,-|vestido - - sandalia - - colar - - / samba dinheiro|Inshallah! Dança do ventre com abdômen trincado.
Onça Pintada|Pantanal|série|pintura.listrasTigre|Pintas de onça da Juma|#ff9800,#212121,#ffd54f|modoFera|semicerrados,#ff9800|tanga - - descalco cabeloLongo - - - - / grito folhas|Viro onça quando me irritam. Me irritaram.
Carrossel de Recreio|Carrossel|série|pescoco.gravata|Gravata de uniforme escolar|#1565c0,#fafafa,#c62828|curioso|grandes,-|uniforme curta bermuda sapato - - - - - / acena estrelas|Professora Helena, a lição de casa foi treino.
Remexe Chiquititas|Chiquititas|série|cabeca.bandana|Laço de orfanato|#e91e63,#ffeb3b,#1e88e5|dancinha|grandes,-|macacao - macacao tenis coque - - - coracao / samba coracoes|Remexe, remexe. O meu remexe com dorsal.
Turma do Recreio|Malhação|série|pescoco.colarFlores|Colar de surfista da Malhação|#1e88e5,#ffeb3b,#fafafa|alongar|-,-|regata - bermuda tenis - - - - - / pulo bolhas|Malhação. O nome da novela já dizia tudo.
Como Vocês Estão?|Friends|série|mao.caneca|Caneca do Central Perk|#ff9800,#4caf50,#e53935|cafeOlhando|-,-|camisa longa calca sapato - - - caneca - / explica bolhas|Pivot! Pivot! PIVOT! Gira o sofá, gira o braço.
É o Que Ela Disse|The Office|série|pescoco.gravata|Gravata de gerente regional|#212121,#1e88e5,#fafafa|olharLado|semicerrados,-|terno longa calca sapato - - - - - / explica bolhas|Melhor chefe do mundo. Tá escrito na caneca.
Sobre Nada|Seinfeld|série|cabeca.transformacao|Penteado do Kramer|#5d4037,#e53935,#212121|surpreso|grandes,-|camisa longa calca sapato topete - - - - / ginga estrelas|Qual é a desse treino? Sério, qual é a dele?
Números Malditos|Lost|série|mao.cartaz|Escotilha com 4 8 15 16 23 42|#455a64,#ffd54f,#212121|processando|-,-|camiseta curta calca tenis - - - - - / confusa estrelas|4 8 15 16 23 42. Repetições por série.
A Verdade Está Lá Fora|Arquivo X|série|rosto.lentes|Lanterna do agente especial|#212121,#90a4ae,#76ff03|espiarUmOlho|semicerrados,-|terno longa calca sapato - - - - - / explica raios|A verdade está lá fora. O shape está aqui dentro.
Café Bom e Torta de Cereja|Twin Peaks|série|mao.caneca|Café preto do agente Cooper|#212121,#b71c1c,#ffd54f|cafeOlhando|-,-|terno longa calca sapato - - - caneca - / explica penas|Café maldito de bom. E uma torta de cereja proteica.
Família é Família|Os Sopranos|série|pescoco.correnteOuro|Corrente de chefão de Jersey|#c9a227,#212121,#fafafa|ombros|semicerrados,-|camisa curta calca sapato careca - corrente - - / ginga dinheiro|Família é família. Mas a dieta é minha.
Por Ordem dos Peaky|Peaky Blinders|série|cabeca.chapeu|Boina com lâmina|#3e2723,#9e9e9e,#c62828|encarar|semicerrados,-|terno longa calca bota fedora - - - - / apontar fogo|Por ordem dos Peaky Blinders. Ninguém pula o treino.
Valhalla Aguarda|Vikings|série|cabeca.chifres|Elmo de jarl nórdico|#9e9e9e,#795548,#ffd54f|gritarSuperficie|semicerrados,-|colete - calca bota elmo barba - martelo - / grito fogo|Odin me espera. Mas primeiro, levantamento terra.
Maior Por Dentro|Doctor Who|série|cabeca.capacete|Cabine azul da TARDIS|#1565c0,#fafafa,#ffd54f|teleporte|-,-|sobretudo longa calca tenis - - gravataBorboleta - - / giro estrelas|É maior por dentro. Como o meu pulmão.
Elementar|Sherlock|série|cabeca.chapeu|Boné de caçador de veados|#795548,#3e2723,#1e88e5|pensando|semicerrados,-|sobretudo longa calca sapato fedora - lencoPescoco - - / explica bolhas|Elementar. Você não treinou hoje: está escrito na sua postura.
Episódio Perturbador|Black Mirror|série|rosto.lentes|Lente de memória implantada|#212121,#00e5ff,#e53935|espelhoInvisivel|brilho,-|camisa longa calca sapato - - - - - / confusa raios|Avalie esse tubarão: cinco estrelas. Sempre.
Sobreviventes|The Walking Dead|série|mao.martelo|Taco com arame farpado|#795548,#9e9e9e,#c62828|poseVilao|semicerrados,-|jaqueta longa calca bota - barba - - - / assusta fogo|Zumbi não treina. Por isso que é lento.
Todo Mundo Mente|Dr. House|série|mao.cajado|Bengala com chamas|#795548,#e53935,#fafafa|revirarOlhos|semicerrados,-|jaleco longa calca tenis - barba - cajado - / explica bolhas|Todo mundo mente. Principalmente quem diz que treinou.
Bel-Air|Um Maluco no Pedaço|série|cabeca.quepe|Boné virado de Bel-Air|#7b1fa2,#76ff03,#ffeb3b|dancinhaViral|-,-|camisa curta calca tenis bone - - - estrelas / samba notas|Em West Philadelphia nascido e criado, na academia eu passo a maior parte do tempo.
Acredite|Ted Lasso|série|cabeca.bandana|Placa ACREDITE do vestiário|#ffd54f,#1565c0,#fafafa|pedirElogios|-,-|jaqueta longa calca tenis - bigode - placa - / acena estrelas|Acredite. Em mim, de preferência.
Sim, Chef|O Urso|série|cabeca.chapeuChef|Avental azul de cozinha|#1565c0,#fafafa,#c62828|digitando|-,-|avental curta calca tenis - - - espeto - / explica bolhas|Sim, chef! Cem ovos cozidos, já!
Que Horas São|Dark|série|mao.livro|Livro dos viajantes do tempo|#3e2723,#ffd54f,#212121|olharRelogio|semicerrados,-|jaqueta longa calca bota - - - - - / confusa zzz|O início é o fim, e o fim é o início. Do treino.
Infecção de Cordyceps|The Last of Us|jogo|aura.dorsais|Placas de fungo de baiacu|#8d6e63,#c62828,#4caf50|espiarUmOlho|vazios,#8d6e63|jaqueta longa calca bota - - - - - / assusta folhas|Endure and survive. Treina e sobrevive.
Piltover e Zaun|Arcane|série|pulsos.luvasBoxe|Manoplas de soco de Zaun|#7b1fa2,#e91e63,#00e5ff|quedaBraco|semicerrados,-|regata - calca bota - - - - - / flexao raios|Manopla de Zaun. Soco com tecnologia hextec.
Prefeito da Cidade|SimCity|jogo|cabeca.capacete|Capacete de obra do prefeito|#ffeb3b,#1e88e5,#9e9e9e|orgulhoso|-,-|camisa longa calca bota - - gravataBorboleta placa - / explica dinheiro|Construí a cidade. Primeira obra: academia municipal.
Só Mais um Turno|Civilization|jogo|cabeca.coroa|Coroa de imperador da civilização|#c9a227,#1565c0,#fafafa|pensando|-,-|toga - saia sandalia coroa - - cajado - / explica estrelas|Só mais um turno. Só mais uma série.
Construa Mais Pilones|StarCraft|jogo|pintura.neon|Cristais de psi|#00e5ff,#7b1fa2,#ffd54f|modoPoder|brilho,-|armadura longa calca bota - - - - - / giro raios|Você precisa construir mais pilones. E mais dorsais.
Bomba Plantada|Counter-Strike|jogo|rosto.oculosEscuros|Óculos de contraterrorista|#424242,#4caf50,#ffd54f|apontar|semicerrados,-|uniforme longa calca bota capacete - - - - / apontar raios|Bomba plantada. Contraterroristas venceram. Eu, no caso.
Rocket Jump|Quake|jogo|pintura.reator|Runa do dano quádruplo|#7b1fa2,#c62828,#ffd54f|pular|brilho,-|armadura longa calca bota capacete - - - - / pulo fogo|Dano quádruplo. Cada soco vale por quatro.
Tempo de Bala|Max Payne|jogo|aura.sombras|Rastro de câmera lenta|#212121,#90a4ae,#c62828|modoFoco|semicerrados,-|sobretudo longa calca sapato - - - - - / assusta raios|Bullet time. O mundo lento, eu rápido.
Código de Barras|Hitman|jogo|pescoco.gravata|Gravata vermelha do agente 47|#c62828,#212121,#fafafa|esconderAtras|semicerrados,-|terno longa calca sapato careca - - - - / explica bolhas|Agente 47. Disfarce: tubarão comum. Ninguém desconfia.
Definição de Insanidade|Far Cry|jogo|pintura.cicatriz|Moicano de pirata da ilha|#c62828,#212121,#ffd54f|zombar|semicerrados,-|regata - calca bota espetado - - - - / grito fogo|Já te contei a definição de insanidade? Pular dia de perna.
Comandante Shepard|Mass Effect|jogo|pintura.listras|Listra N7 da armadura|#c62828,#212121,#fafafa|ajeitarPostura|-,-|armadura longa calca bota - - - - - / apontar estrelas|Comandante Shepard. Essa é a minha academia favorita da Cidadela.
Tesouros e Saques|Borderlands|jogo|rosto.mascara|Máscara de psico|#fafafa,#ff9800,#c62828|risada|vazios,-|colete - calca bota - - - - - / grito fogo|Bazilhões de armas. Uma só me interessa: meu braço.
Infectados na Porta|Left 4 Dead|jogo|mao.martelo|Kit médico de sobrevivente|#c62828,#fafafa,#4caf50|sustoBorda|semicerrados,-|jaqueta longa calca bota - - - - - / assusta fogo|Tank vindo. Eu sou o tank.
Os Heróis Nunca Morrem|Overwatch|jogo|aura.bolhas|Bolha de escudo de barreira|#ff9800,#1e88e5,#fafafa|poseEpica|-,-|armadura longa calca bota - - - escudo - / acena estrelas|Os heróis nunca morrem. Principalmente os musculosos.
Último Esquadrão|Apex Legends|jogo|pescoco.bandoleira|Bandoleira de lenda|#c62828,#424242,#ffd54f|pular|semicerrados,-|jaqueta longa calca bota - - - - - / pulo raios|Campeão da arena. Não foi sorte, foi dorsal.
Spike Plantado|Valorant|jogo|pintura.raioTesta|Habilidade de agente|#ff4655,#0f1923,#ece8e1|estalar|brilho,-|jaqueta longa calca bota - - - - - / apontar raios|Spike plantado. Defuse com uma mão.
Que Gol!|Rocket League|jogo|cabeca.capacete|Capacete de piloto de carro-foguete|#9e9e9e,#1e88e5,#ff9800|comemorar|-,-|macacao - macacao tenis capacete - - bola - / pulo confete|What a save! What a save! What a save!
Fazenda do Vovô|Stardew Valley|jogo|cabeca.chapeuPalha|Chapéu de fazendeiro do vale|#ffd54f,#4caf50,#795548|contente|-,-|macacao - macacao bota chapeuPalha - - - - / acena folhas|Plantei batata-doce. Colheita: carboidrato bom.
Cava e Constrói|Terraria|jogo|mao.espadaGigante|Espada de terra de pixel|#4caf50,#795548,#ffd54f|halteres|-,-|camiseta curta calca bota - - - espada - / pulo estrelas|Cavei até o inferno. Lá também tem academia.
Escalar a Montanha|Celeste|jogo|cabeca.transformacao|Cabelo vermelho de dash|#c62828,#1e88e5,#fafafa|alongar|-,-|jaqueta longa calca bota - - lencoPescoco - - / pulo penas|Respira. Pula. Dash. Escala. É só uma montanha.
Fugir do Submundo|Hades|jogo|cabeca.coroa|Coroa de louros em chamas|#ff7043,#ffd54f,#c62828|modoFera|brilho,-|toga - saia sandalia coroa - - espada - / grito fogo|Fugir do inferno pela milésima vez. Ainda tô de pé.
Corpo Sem Cabeça|Dead Cells|jogo|aura.chamas|Chama no lugar da cabeça|#ff9800,#1e88e5,#212121|ressuscitar|vazios,-|sobretudo longa calca bota - - - espada - / giro fogo|Morri. Voltei. Mais forte. Tá vendo o padrão?
Pá de Pé|Shovel Knight|jogo|mao.cajado|Pá do cavaleiro|#1e88e5,#c0c6cf,#ffd54f|halteres|-,-|armadura longa calca bota capacete - - - - / pulo estrelas|Cavaleiro da pá. Pá de pedreiro, braço de aço.
Espírito da Floresta|Ori and the Blind Forest|jogo|aura.estrelas|Luz do espírito guardião|#fafafa,#29b6f6,#ffd54f|sorrisoSuave|brilho,#fafafa|pelagem - - descalco orelhasBicho - - - - / asas estrelas|A luz da floresta me guia. Pra academia.
Peregrino da Areia|Journey|jogo|costas.capa|Manto vermelho de peregrino|#c62828,#ffd54f,#fafafa|vento|brilho,-|toga - saia descalco - - lencoPescoco - - / asas penas|Uma longa jornada no deserto. Silencioso, como a casa manda.
Pincel Celestial|Okami|jogo|pintura.marcaTesta|Marcas vermelhas da deusa loba|#fafafa,#c62828,#ffd54f|aura|brilho,#fafafa|pelagem - - descalco orelhasBicho - - - - / giro folhas|Pincel celestial. Desenhei um abdômen em mim mesmo.
Colosso Adormecido|Shadow of the Colossus|jogo|mao.espadaRei|Espada de luz ancestral|#c0c6cf,#ffd54f,#795548|poseEpica|-,-|camisa longa calca bota - - - espada - / apontar raios|Escalei o colosso. Nem suei.
Rolar e Grudar|Katamari Damacy|jogo|aura.bolhas|Bola de tudo grudado|#4caf50,#e91e63,#ffd54f|nadarCirculos|grandes,#76ff03|macacao - macacao tenis coroa - - - estrelas / giro confete|Rolei a bola até virar planeta. O Rei gostou.
Kick, Punch|PaRappa the Rapper|jogo|cabeca.gorro|Gorro de rapper cachorro|#e53935,#ff9800,#ffd54f|cantarDesafinado|grandes,#ffd54f|camiseta curta calca tenis bone - - - - / samba notas|Chute, soco, tudo é cabeça. Bíceps também.
Perfect, Perfect|Dance Dance Revolution|jogo|pulsos.munhequeiras|Setas de pista de dança|#e91e63,#1e88e5,#ffd54f|dancinhaViral|-,-|regata - short tenis - - - - estrelas / samba notas|Perfect! Perfect! Combo de duzentas setas.
Coreografia de Sofá|Just Dance|jogo|pulsos.munhequeiras|Luva de dançarino neon|#e91e63,#00e5ff,#ffeb3b|dancarSemRitmo|-,-|regata - calca tenis - - - - brilhos / samba notas|Cinco estrelas no Just Dance. Rebolado certificado.
Boliche na Sala|Wii Sports|jogo|pulsos.munhequeiras|Munhequeira do campeão de boliche|#fafafa,#1e88e5,#c62828|comemorar|grandes,-|camiseta curta calca tenis - - - bola - / pulo estrelas|Strike! A TV sobreviveu. Por pouco.
Lâmina de Shinobi|Sekiro|jogo|mao.espada|Katana com braço prostético|#212121,#9e9e9e,#c62828|estalar|semicerrados,-|gi longa calca sandalia - - - espada - / giro folhas|Morrer duas vezes. Treinar três.
Sangue Pálido|Bloodborne|jogo|cabeca.chapeu|Tricórnio de caçador de Yharnam|#3e2723,#9e9e9e,#c62828|poseVilao|semicerrados,-|sobretudo longa calca bota fedora - lencoPescoco espada - / assusta fogo|Busque o sangue pálido. Eu procuro whey.
Chave Inglesa|Ratchet & Clank|jogo|mao.martelo|Ômni-chave do mecânico|#ff9800,#c0c6cf,#4caf50|girar|grandes,#ffcc80|macacao - calca bota orelhasBicho - - martelo - / giro raios|Ômni-chave na mão. Conserto tudo, menos preguiça.
Boneco de Pano|LittleBigPlanet|jogo|pintura.cicatriz|Costura de boneco de pano|#a1887f,#ffd54f,#e91e63|acenar|grandes,#a1887f|pelagem - - descalco - - - - xadrez / acena estrelas|Boneco de pano com músculo de verdade.
Exura|Tibia|jogo|mao.cajado|Cajado de druida de Thais|#795548,#76ff03,#ffd54f|modoPoder|-,-|toga - calca sandalia - - - cajado - / giro raios|Exura vita. Cura até preguiça.
Poring Rosa|Ragnarök Online|jogo|cabeca.fruta|Poring em cima da cabeça|#f48fb1,#fafafa,#ffd54f|pular|grandes,-|uniforme longa calca bota - - - espada - / pulo bolhas|Peguei um Poring. Ele tá em cima da minha cabeça agora.
Nitro Azul|Need for Speed|jogo|pintura.chamas|Pintura de carro tunado|#1e88e5,#ffeb3b,#e53935|empolgado|-,-|jaqueta longa calca tenis - oculosEscuros - - - / giro fogo|Nitro ativado. Fugi da polícia e do sofá.
Volta Perfeita|Gran Turismo|jogo|rosto.viseira|Capacete de piloto|#fafafa,#c62828,#212121|olharRelogio|-,-|macacao - macacao tenis capacete - - - - / giro raios|Volta perfeita. Tempo recorde. Barriga zero.
Valentão da Escola|Bully|jogo|pescoco.gravata|Gravata do colégio Bullworth|#1565c0,#212121,#fafafa|ombrosDeboche|semicerrados,-|colete - calca tenis - - gravataBorboleta - - / ginga raios|Valentão? Eu sou só popular. E forte.
Rolagem de Iniciativa|Baldur's Gate 3|jogo|mao.livro|Dado de vinte lados|#7b1fa2,#c9a227,#fafafa|apostar|-,-|colete - calca bota - - - - - / confusa estrelas|Rolei vinte natural no supino. Crítico.
Cordeiro Adorado|Cult of the Lamb|jogo|cabeca.coroa|Coroa vermelha do cordeiro|#c62828,#fafafa,#212121|pedirElogios|grandes,#fafafa|toga - - descalco orelhasBicho - - - - / acena folhas|Sigam o cordeiro. Brincadeira, sigam o tubarão.
Glória a Arstotzka|Papers, Please|jogo|cabeca.quepe|Quepe de inspetor de fronteira|#4e342e,#c62828,#c9a227|espiarUmOlho|semicerrados,-|uniforme longa calca bota - bigode - placa - / explica bolhas|Documentos, por favor. Seu passaporte não tem treino de perna.
Vinte e Dois Minutos|Outer Wilds|jogo|cabeca.capacete|Capacete de astronauta de madeira|#ff9800,#795548,#4fc3f7|olharRelogio|grandes,-|macacao longa macacao bota capacete - - - - / giro estrelas|Vinte e dois minutos até o sol explodir. Dá tempo de uma série.
Entregador de Carga|Death Stranding|jogo|costas.capa|Mochila de carga gigante|#455a64,#ff9800,#00bcd4|sustoBorda|-,-|macacao longa macacao bota - - - - - / flexao folhas|Entrega feita. Duzentos quilos nas costas. Facinho.
Lanterna Contra o Escuro|Alan Wake|jogo|mao.lapis|Lanterna do escritor|#ffd54f,#212121,#795548|esconderAtras|semicerrados,-|jaqueta longa calca sapato - - - - - / assusta raios|Não é um lago. É um oceano. Me sinto em casa.
Precisa de Dois|It Takes Two|jogo|mao.pelucia|Bonecos de casal de argila|#a1887f,#ff9800,#1e88e5|abraco|grandes,-|macacao - macacao sapato - - - - - / acena coracoes|Precisa de dois. Ela e o João. Eu sou o terceiro, de bíceps.
Captura Selvagem|Palworld|jogo|mao.prato|Disco de captura de criatura|#1e88e5,#fafafa,#ffd54f|apontar|grandes,-|jaqueta longa calca bota - - - bola - / apontar estrelas|Capturei a criatura. Agora ela me ajuda no treino.
Dragon Slave|Slayers|anime|mao.cajado|Cajado da feiticeira Lina|#c62828,#ffd54f,#7b1fa2|modoPoder|grandes,-|capa - calca bota - - - cajado - / grito fogo|Dragon Slave! Explodi metade do mapa. Calma.
Ncha!|Dr. Slump|anime|rosto.oculosRedondos|Óculos da Arale|#e53935,#ffd54f,#1e88e5|empolgado|grandes,-|macacao - macacao tenis - oculos - - - / pulo estrelas|Ncha! Corri a vila inteira. Ainda tenho fôlego.
Cabelo de Nariz|Bobobo-bo Bo-bobo|anime|cabeca.transformacao|Cabeleira loira gigante|#ffd54f,#212121,#e53935|zombar|semicerrados,-|regata - calca bota topete oculosEscuros - - - / grito estrelas|Golpe do cabelo de nariz! Não pergunta.
Invasão Fofa|Keroro Gunso|anime|cabeca.quepe|Quepe de sargento sapo|#4caf50,#ffd54f,#c62828|fingirTrabalhar|grandes,#4caf50|uniforme - - descalco - - - - estrelas / apontar estrelas|Invadir a Terra? Depois. Agora tô montando maquete.
Livro de Amigos|Natsume Yuujinchou|anime|mao.livro|Livro dos Amigos dos youkai|#a1887f,#ff9800,#fafafa|sorrisoSuave|-,-|camisa longa calca tenis - - - - - / acena folhas|Devolvo os nomes dos youkai. Menos o meu: Megalodon.
Tigre de Bolso|Toradora!|anime|mao.espada|Espada de madeira da Taiga|#795548,#ff9800,#e91e63|hmpf|grandes,-|uniforme longa saia sapato cabeloLongo - - espada - / grito coracoes|Tigre de palmo e meio. Eu sou o tigre de dois metros.
Família de Dango|Clannad|anime|cabeca.fruta|Família de dangos|#e91e63,#fafafa,#76ff03|suspirar|grandes,-|uniforme longa saia sapato - - - - - / acena bolhas|Família dango. Uns em cima dos outros. Igual pilha de anilhas.
Sorte Grande|Lucky Star|anime|cabeca.antenas|Antena de cabelo azul|#5c6bc0,#ff9800,#fafafa|dancinha|grandes,-|uniforme longa saia sapato cabeloLongo - - - - / samba estrelas|Motteke! Sailor fuku! Leva o treino junto.
Pausa pro Chá|K-On!|anime|mao.caneca|Xícara do clube de música leve|#fafafa,#e91e63,#ffd54f|cafeOlhando|grandes,-|uniforme longa saia sapato - - - caneca - / samba notas|Chá e bolinho no clube. Depois, ensaio. Depois, supino.
Cervo no Telhado|Nichijou|anime|pintura.marcaTesta|Chave de corda nas costas|#ffd54f,#fafafa,#1e88e5|surpreso|grandes,-|uniforme longa saia sapato - - - - - / assusta estrelas|Um cervo caiu na rua. Eu segurei com uma mão.
Guitarra Elétrica|FLCL|anime|mao.prancha|Baixo elétrico azul|#1e88e5,#e53935,#ffd54f|cantarDesafinado|grandes,-|jaqueta longa calca bota - oculos - - - / giro raios|Bateu a cabeça com a guitarra. Saiu um robô. Normal.
Estrela Perfeita|Perfect Blue|anime|aura.estrelas|Holofote de ídolo pop|#e91e63,#4fc3f7,#fafafa|espelhoInvisivel|vazios,-|vestido - - sapato - - - microfone - / giro estrelas|Quem é você no espelho? Um tubarão perfeito.
Desfile de Sonhos|Paprika|anime|pintura.neon|Desfile de bonecos do sonho|#c62828,#ffd54f,#1e88e5|desfile|brilho,-|camiseta curta calca tenis cabeloLongo - - - - / samba confete|O desfile dos sonhos passou. Eu ia na frente.
Rei do Fast Food|Hataraku Maou-sama!|anime|cabeca.quepe|Viseira de atendente|#c62828,#ffd54f,#212121|digitando|-,-|uniforme curta calca sapato bone - - - - / explica dinheiro|Lorde demônio, atendente de lanchonete. E fisiculturista.
Antenas de Esper|Saiki Kusuo|anime|cabeca.antenas|Limitadores de poder psíquico|#80deea,#e91e63,#212121|revirarOlhos|-,-|uniforme longa calca sapato - oculos - - - / confusa raios|Poder psíquico infinito. Uso pra contar repetição.
Mergulho de Faculdade|Grand Blue|anime|pintura.listras|Marquinha de sunga de mergulho|#1e88e5,#fafafa,#ffd54f|beberShake|-,-|tanga - sunga descalco - - - - - / pulo bolhas|Clube de mergulho. Ninguém mergulha. Todo mundo bebe shake.
Imortais no Trem|Baccano!|anime|pescoco.gravata|Chapéu de mafioso do trem|#212121,#c62828,#fafafa|ombros|semicerrados,-|terno longa calca sapato fedora - - - - / giro dinheiro|Imortal no trem. Treino infinito, cansaço zero.
Motoqueiro Sem Cabeça|Durarara!!|anime|cabeca.capacete|Capacete com orelhas de gato|#ffd54f,#212121,#00e5ff|ajeitarPostura|-,-|jaqueta longa calca bota capacete - - - - / giro raios|Ikebukuro de noite. Moto preta. Bíceps à mostra.
Laboratório Selado|Kekkai Sensen|anime|pulsos.braceletes|Cruz de sangue do soco|#c62828,#212121,#fafafa|quedaBraco|semicerrados,-|terno longa calca sapato - - - - - / flexao fogo|Punho de sangue. Na hora certa.
Cabeça de Herói|Ping Pong the Animation|anime|mao.prato|Raquete de pingue-pongue|#c62828,#212121,#fafafa|olharRedor|-,-|uniforme curta short tenis - - - - - / pulo estrelas|O herói apareceu. Era eu, de raquete.
Duas Vozes|Carole & Tuesday|anime|mao.microfone|Teclado de Marte|#e91e63,#1e88e5,#fafafa|cantarDesafinado|grandes,-|vestido - - sapato cabeloLongo - - microfone - / samba notas|Duas meninas, uma música. E um tubarão no coro.
Ansiedade Social|Bocchi the Rock!|anime|mao.prancha|Guitarra rosa da Bocchi|#f48fb1,#212121,#ffd54f|nervoso|vazios,-|jaqueta longa saia sapato cabeloLongo - - - - / confusa bolhas|Tocar pra plateia? Prefiro tocar pra parede.
Segredo de Escola|Horimiya|anime|pintura.listras|Piercings secretos|#212121,#c0c6cf,#e91e63|piscadinha|-,-|uniforme longa calca sapato - oculos - - - / acena coracoes|Na escola, um nerd. Fora dela, piercings e músculo.
Clube dos Anfitriões|Ouran High School Host Club|anime|pescoco.gravataBorboleta|Rosa na lapela|#e91e63,#1e88e5,#fafafa|beijoExagerado|brilho,-|terno longa calca sapato - - gravataBorboleta flor - / giro coracoes|Bem-vinda ao clube dos anfitriões. O mais bonito? Eu.
Duas Nanas|Nana|anime|pescoco.correnteOuro|Colar de cadeado punk|#212121,#c62828,#c0c6cf|cantarDesafinado|semicerrados,-|jaqueta longa calca bota - - corrente microfone - / grito notas|Punk de Tóquio. Voz rouca, braço grosso.
Caçador da Noite|Vampire Hunter D|anime|cabeca.chapeu|Chapéu largo de caçador|#212121,#1e88e5,#c0c6cf|encarar|semicerrados,-|sobretudo longa calca bota fedora - - espada - / assusta raios|Caçador de vampiros. Eles fogem. Eu não corro atrás, ando.
Rolos do Ninja|Ninja Scroll|anime|mao.espada|Espada do ninja errante|#424242,#c62828,#ffd54f|poseEpica|semicerrados,-|gi longa calca sandalia - - - espada - / giro folhas|Ninja errante. Erro nenhum no supino.
Faixa Número Um|Afro Samurai|anime|cabeca.faixa|Faixa número um na testa|#fafafa,#212121,#c62828|encararDentes|semicerrados,-|gi longa calca sandalia cabeloLongo - - espada - / giro fogo|Faixa número um. Só tem um jeito de pegar: me derrotar.
Quarenta e Oito Partes|Dororo|anime|pulsos.braceletes|Lâminas nos braços protéticos|#c0c6cf,#c62828,#212121|modoFera|vazios,-|gi longa calca sandalia - - - espada - / assusta folhas|Recuperei meus pedaços. Todos musculosos.
Vendedor de Remédios|Mononoke (2007)|anime|pintura.marcaTesta|Maquiagem roxa do boticário|#7b1fa2,#ff9800,#fafafa|sussurrar|semicerrados,-|toga longa calca sandalia bandana - - espada - / explica folhas|Forma, verdade e razão. A forma é o shape.
Zawa Zawa|Kaiji|anime|rosto.mascara|Queixo afiado de apostador|#212121,#fafafa,#c62828|apostar|semicerrados,-|camisa longa calca sapato - - - - - / assusta dinheiro|Zawa zawa. Apostei tudo numa série a mais.
Robô Companheiro|Ergo Proxy|anime|rosto.lentes|Visor de autorreivindicação|#9e9e9e,#00e5ff,#212121|processando|vazios,-|sobretudo longa calca bota - - - - - / confusa raios|Cogito ergo sum. Treino, logo existo.
Óculos de Realidade|Dennou Coil|anime|rosto.oculosRedondos|Óculos de realidade aumentada|#ff9800,#1e88e5,#76ff03|olharRedor|grandes,-|camiseta curta short tenis - oculos - - - / pulo raios|Óculos ligados. Vejo um tubarão musculoso. Ah, sou eu.
Surfe no Céu|Eureka Seven|anime|mao.prancha|Prancha de surfe de vento|#1e88e5,#4caf50,#ffd54f|puloOndas|-,-|jaqueta curta calca tenis - - - - - / giro penas|Surfe no céu. A onda é de vento. O equilíbrio é meu.
Lixeiro Espacial|Planetes|anime|cabeca.capacete|Capacete de catador de detritos|#fafafa,#ff9800,#1e88e5|flutuar|-,-|macacao longa macacao bota capacete - - - - / giro estrelas|Lixeiro espacial. Recolho detrito e recolho elogio.
Caligrafia da Ilha|Barakamon|anime|mao.lapis|Pincel de caligrafia|#212121,#fafafa,#ffd54f|lendo|-,-|camisa longa calca sandalia - - - - - / explica folhas|Escrevi "músculo" com pincel. Ficou lindo.
Escola Agrícola|Silver Spoon|anime|mao.balde|Balde de leite fresco|#fafafa,#4caf50,#8d6e63|comer|-,-|macacao - macacao bota bone - - - - / acena folhas|Escola agrícola. Leite fresco, ovo fresco, braço fresco.
Rei Pequeno|Ranking of Kings|anime|cabeca.coroa|Coroinha do príncipe Bojji|#ffd54f,#7b1fa2,#fafafa|abraco|grandes,-|toga - - descalco coroa - - cajado - / acena estrelas|Pequeno rei, grande coração. Grande peitoral, no meu caso.
Taxista Morsa|Odd Taxi|anime|cabeca.quepe|Quepe de taxista morsa|#9e9e9e,#ffd54f,#212121|olharRelogio|-,#9e9e9e|camisa longa calca sapato bone - - - - / explica bolhas|Taxista. Corrida pra academia é por conta da casa.
Uivo do Paraíso|Wolf's Rain|anime|pescoco.colarDentes|Colar de presas de lobo|#fafafa,#9e9e9e,#1e88e5|gritarSuperficie|semicerrados,#9e9e9e|jaqueta longa calca bota orelhasBicho - colar - - / grito folhas|Os lobos procuram o paraíso. Eu já achei: a academia.
Bem-Vindo ao Parque|Kemono Friends|anime|cabeca.antenas|Orelhas de serval|#ffd54f,#212121,#fafafa|empolgado|grandes,#ffd54f|uniforme - saia sapato orelhasBicho - gravataBorboleta - bolinhas / pulo estrelas|Sugoi! Você é um amigo que treina!
Ladeira Acima|Yowamushi Pedal|anime|rosto.oculosRedondos|Capacete de ciclista|#4caf50,#ffeb3b,#e91e63|empolgado|grandes,-|uniforme curta short tenis capacete oculos - - - / pulo raios|Subida de cinquenta graus. Cantando anime.
Pista de Skate|SK8 the Infinity|anime|mao.prancha|Skate de corrida noturna|#e91e63,#ffd54f,#212121|girar|-,-|jaqueta longa calca tenis bone - - - - / giro raios|Corrida de skate no S. Caí. Levantei. Ganhei.
Nado Livre|Free!|anime|pintura.listras|Marca de óculos de natação|#1e88e5,#fafafa,#e53935|nadarParaTela|-,#1e88e5|tanga - sunga descalco - - - - - / pulo bolhas|Nado livre. Ninguém nada mais rápido que um tubarão.
Submarino Amarelo|Yellow Submarine (Beatles)|música|cabeca.capacete|Escotilha de submarino amarelo|#ffeb3b,#e53935,#1e88e5|cantarDesafinado|-,-|uniforme longa calca bota - bigode - - - / samba notas|Todos nós vivemos num submarino amarelo. Eu nado do lado de fora.
Dança dos Mortos|Thriller (Michael Jackson)|música|costas.capa|Jaqueta vermelha de zumbi dançarino|#c62828,#212121,#fafafa|dancinhaViral|vazios,-|jaqueta longa calca sapato - - - - - / samba zzz|Já é quase meia-noite. Hora do treino de perna.
Faz o Y|YMCA (Village People)|música|cabeca.capacete|Capacete de obra do Village People|#ffd54f,#212121,#c62828|dancinha|-,-|camisa curta calca bota - bigode - - - / samba confete|Y! M! C! A! A academia mais famosa do mundo.
Galileu Figaro|Bohemian Rhapsody (Queen)|música|cinto.cinturao|Jaqueta amarela de estádio|#ffeb3b,#fafafa,#c62828|karaoke|-,-|jaqueta longa calca tenis - bigode - microfone - / grito notas|Isso é a vida real? Ou é só shape?
Mais Forte, Melhor|Daft Punk|música|rosto.caixaRobo|Capacete de robô cromado|#c0c6cf,#ffd54f,#212121|dancarSemRitmo|brilho,-|jaqueta longa calca bota - - - - brilhos / samba raios|Harder, better, faster, stronger. Meu lema de treino.
Rock a Noite Toda|KISS|música|pintura.sorriso|Maquiagem de estrela do rock|#fafafa,#212121,#c0c6cf|linguaVitoria|-,-|jaqueta longa calca bota cabeloLongo - - - estrelas / grito fogo|Rock and roll a noite toda. Treino o dia todo.
Ursinhos Carinhosos|Ursinhos Carinhosos|desenho|pintura.marcaTesta|Símbolo de arco-íris na barriga|#e91e63,#ffd54f,#4fc3f7|abraco|grandes,#f8bbd0|pelagem - - descalco orelhasBicho - - - - / acena coracoes|Olhar carinhoso! Raio de abraço musculoso.
Smurfs Azuis|Os Smurfs|desenho|cabeca.gorro|Gorro branco de smurf|#fafafa,#1e88e5,#e53935|assobiar|grandes,#1e88e5|camiseta - calca sapato - - - - - / acena folhas|La la lalala. Smurfei o treino de hoje.
Vinte Mil Léguas|Vinte Mil Léguas Submarinas|cultura pop|costas.capa|Escafandro do Náutilus|#455a64,#c9a227,#4fc3f7|nadarParaTela|semicerrados,-|uniforme longa calca bota capacete - - - - / giro bolhas|Vinte mil léguas no fundo do mar. Casa.
O Velho e o Mar|O Velho e o Mar|cultura pop|mao.arpao|Arpão do velho pescador|#795548,#ffd54f,#1e88e5|poseEpica|semicerrados,#5f76a8|camisa longa calca descalco chapeuPalha - - - - / grito bolhas|O homem pode ser destruído, mas não derrotado. Tubarão nenhum se rende. Topo do mar.
`;

// Tons de pele humanos (personagens de carne e osso) e olhos padrão quando a linha não diz.
const PELES = ['#d7a27a', '#c68c63', '#f1c27d', '#8d5524', '#e0ac69', '#b07850'];
const OLHOS_PADRAO = ['anime', 'semicerrados', 'pontos', 'grandes'];
const lerJson = (rel) => JSON.parse(fs.readFileSync(path.join(ROOT, rel), 'utf8'));

/** Converte as linhas em referências no formato de progressao.json + a linha do show. */
export function referencias2() {
  return NIVEIS_2.trim().split('\n').map((l, i) => {
    const c = l.split('|').map((x) => x.trim());
    if (c.length !== 10) throw new Error(`linha ${i + 1}: ${c.length} campos`);
    const [titulo, obra, tipo, pf, peca, cores, anim, ol, show, fala] = c;
    const [parte, forma] = pf.split('.');
    const [olhos, pele] = ol.split(',');
    // Capricho do panda: todo visual muda as cores do personagem e a forma (olhos ou cabeça).
    const transforma = { olhos: olhos !== '-' ? olhos : OLHOS_PADRAO[i % OLHOS_PADRAO.length], pele: { corpo: pele !== '-' ? pele : PELES[i % PELES.length] } };
    if (/orelh/i.test(peca)) transforma.orelhas = /coelh/i.test(peca) ? 'coelho' : /serval|626/i.test(peca) ? 'gato' : 'pequenas';
    return { ref: { titulo, obra, tipo, parte, forma, peca, cores: cores.split(','), fala, anim, transforma }, show: show.replace(' / ', ' | ') };
  });
}

if (process.argv[1] && import.meta.url.endsWith(path.basename(process.argv[1]))) {
  const dados = lerJson('assets/catalog/progressao.json');
  const novos = referencias2();
  if (novos.length !== 200) throw new Error(`esperava 200 níveis novos, vieram ${novos.length}`);
  const base = dados.referencias.slice(0, 200);
  dados.referencias = [...base, ...novos.map((n) => n.ref)];
  dados.niveis = dados.referencias.map((r) => r.titulo);
  fs.writeFileSync(path.join(ROOT, 'assets/catalog/progressao.json'), `${JSON.stringify(dados, null, 1)}\n`);
  const linhas = novos.map((n, i) => `  nv${200 + i + 1}: '${n.show}',`).join('\n');
  fs.writeFileSync(path.join(ROOT, 'src/core/fantasias-niveis-2.js'), `// Gerado por scripts/niveis-400-dados.mjs: fantasia completa e show dos visuais dos níveis 201–400\n// (mesmo formato de fantasias-visuais.js).\nexport const S2 = {\n${linhas}\n};\n`);
  console.log(`níveis: ${dados.niveis.length}`);
}
