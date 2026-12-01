// Segunda leva da loja de JOJOcoins (0.49.0, pedido do João em 29/11/2026: "dobra a variedade
// na loja"): mais 150 itens, na mesma distribuição da primeira leva (30 visuais, 20 comidas,
// 15 objetos, 15 decorações, 15 animações, 15 poderes, 10 atividades, 10 cuidados, 10
// colecionáveis e 10 lendários), cada um com função real no app, como os 150 primeiros:
// visuais vestem o JoJo (kit do padrão da Tigresa + detalhes próprios), objetos têm desenho e
// animação, decorações ficam no chão ou atrás dele, poderes mexem no jogo de verdade (inclusive
// os novos Cupom do Tubarão, Congela-Preços e Relógio de Areia Dourado, ligados à inflação e
// ao intervalo das atividades), atividades têm cena própria e colecionáveis têm história.
// O preço continua saindo do índice de valor (loja-catalogo.js); aqui só os dados e a arte.
// Puro: os módulos de catálogo, arte, animações e ícones juntam esta leva à primeira.

const r1 = (n) => Math.round(n * 10) / 10;
const circ = (cx, cy, r) => `M${r1(cx - r)},${r1(cy)} a${r1(r)},${r1(r)} 0 1,0 ${r1(2 * r)},0 a${r1(r)},${r1(r)} 0 1,0 ${r1(-2 * r)},0 Z`;
const elip = (cx, cy, rx, ry) => `M${r1(cx - rx)},${r1(cy)} a${r1(rx)},${r1(ry)} 0 1,0 ${r1(2 * rx)},0 a${r1(rx)},${r1(ry)} 0 1,0 ${r1(-2 * rx)},0 Z`;
const furo = (cx, cy, rx, ry) => `M${r1(cx - rx)},${r1(cy)} a${r1(rx)},${r1(ry)} 0 1,1 ${r1(2 * rx)},0 a${r1(rx)},${r1(ry)} 0 1,1 ${r1(-2 * rx)},0 Z`;
const anel = (cx, cy, r, w) => `${elip(cx, cy, r, r)} ${furo(cx, cy, r - w, r - w)}`;
const poly = (pts) => `M${pts.map(([x, y]) => `${r1(x)},${r1(y)}`).join(' L')} Z`;
const rect = (x, y, w, h) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]]);
const estrela = (cx, cy, r, n = 5, k = 0.45) => poly(Array.from({ length: n * 2 }, (_, i) => {
  const a = -Math.PI / 2 + (i * Math.PI) / n;
  const rr = i % 2 ? r * k : r;
  return [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr];
}));
const CABECA = { pivot: [90, 86], rot: 'headRot' };
const H = (extra = {}) => ({ ...CABECA, ...extra });
const MAO = { parent: 'foreR' };

// v = [satisfação, utilidade, visual, complexidade, conteúdo, variedade, frequência,
//      raridade, exclusividade, duração, novas experiências, gameplay, coleção]
const I = (id, tipo, nome, desc, fala, v, efeito, extra = {}) => ({ id, tipo, nome, desc, fala, v, efeito, ...extra });
const VV = [4, 1, 4, 1, 3, 2, 2, 2, 3, 5, 2, 1, 3]; // visual comum da leva (raro)
const VE = [5, 1, 5, 1, 3, 2, 2, 3, 4, 5, 2, 1, 4]; // visual caprichado (épico)

// ------------------------------------------------------------------ visuais (30)

export const VISUAIS_2 = [
  I('lv31', 'visual', 'Salva-Vidas', 'Regata vermelha, short, apito e boia no ombro. Aparece no calor e no lazer.', 'Salva-vidas. Ninguém se afoga no meu turno. Exceto de trabalho.', VV, { look: 'lv31' }, { contextos: ['calor', 'lazer', 'fimDeSemana'] }),
  I('lv32', 'visual', 'Lutador de Sumô', 'Mawashi, coque no alto da cabeça e sal na mão (de enfeite).', 'Sumô. Eu empurro, você sai do círculo. Simples.', VV, { look: 'lv32' }, { contextos: ['treino', 'provocacao', 'cultura'] }),
  I('lv33', 'visual', 'Viking do Norte', 'Colete de pele, elmo com chifres, barba trançada e botas.', 'Valhalla tem academia? Então eu vou.', VE, { look: 'lv33' }, { contextos: ['conquista', 'jogo', 'frio'] }),
  I('lv34', 'visual', 'Faraó do Nilo', 'Toga branca, coroa de faraó, colar largo de ouro e sandália.', 'Faraó. Mandei construir uma pirâmide de whey.', VE, { look: 'lv34' }, { contextos: ['cultura', 'conquista', 'celebracao'] }),
  I('lv35', 'visual', 'Caubói Solitário', 'Colete, chapéu de caubói, lenço no pescoço e botas de espora.', 'Essa cidade é pequena demais pra nós dois. Ah, só tem eu.', VV, { look: 'lv35' }, { contextos: ['jogo', 'provocacao', 'lazer'] }),
  I('lv36', 'visual', 'Ninja das Sombras', 'Gi preto, máscara nos olhos e bandana. Discreto no foco.', 'Você não me viu. Nem a sua procrastinação vai ver.', VV, { look: 'lv36' }, { contextos: ['foco', 'discreto', 'noite'] }),
  I('lv37', 'visual', 'Samurai Disciplinado', 'Armadura laqueada, coque e faixa vermelha.', 'Bushido do aquário: honra, disciplina e supino.', VE, { look: 'lv37' }, { contextos: ['foco', 'treino', 'cultura'] }),
  I('lv38', 'visual', 'Gladiador da Arena', 'Tanga de couro, capacete com crista e braçadeiras.', 'Você está entretida? Então estou trabalhando.', VE, { look: 'lv38' }, { contextos: ['treino', 'conquista', 'provocacao'] }),
  I('lv39', 'visual', 'Mergulhador de Escafandro', 'Macacão de lona, capacete de escafandro e botas de chumbo.', 'Mergulhador. Ironia é meu esporte favorito.', VV, { look: 'lv39' }, { contextos: ['curiosidade', 'descoberta', 'pesquisa'] }),
  I('lv40', 'visual', 'Piloto de Corrida', 'Macacão de corrida cheio de patrocínio e capacete.', 'Pit stop de três segundos. Você leva três dias.', VV, { look: 'lv40' }, { contextos: ['urgencia', 'jogo', 'foco'] }),
  I('lv41', 'visual', 'DJ da Madrugada', 'Jaqueta, boné, óculos escuros, fone e corrente de ouro.', 'Solta o grave. Sem som, porque aqui é silêncio absoluto.', VV, { look: 'lv41' }, { contextos: ['musica', 'festa', 'noite'] }),
  I('lv42', 'visual', 'Maestro Exigente', 'Fraque, gravata-borboleta, cabelo armado e batuta no bolso.', 'Do começo. E dessa vez com vontade.', VV, { look: 'lv42' }, { contextos: ['musica', 'cultura', 'provocacao'] }),
  I('lv43', 'visual', 'Pintor de Ateliê', 'Avental sujo de tinta, bigode fino e boina.', 'Minha obra-prima: eu. Mas pinto você também.', VV, { look: 'lv43' }, { contextos: ['cultura', 'curiosidade', 'descanso'] }),
  I('lv44', 'visual', 'Jardineiro de Domingo', 'Macacão jeans, chapéu de palha e luvas verdes.', 'Rego as plantas e a sua autoestima. Uma das duas cresce.', VV, { look: 'lv44' }, { contextos: ['manha', 'descanso', 'fimDeSemana'] }),
  I('lv45', 'visual', 'Carteiro Pontual', 'Uniforme azul, quepe e bolsa de cartas.', 'Correspondência: um boleto e um "vai trabalhar". Assina aqui.', VV, { look: 'lv45' }, { contextos: ['manha', 'trabalho', 'urgencia'] }),
  I('lv46', 'visual', 'Dentista do Tubarão', 'Jaleco, máscara cirúrgica no queixo e espelhinho no bolso.', 'Trezentos dentes. Todos meus, todos perfeitos.', VV, { look: 'lv46' }, { contextos: ['saude', 'cuidado', 'ciencia'] }),
  I('lv47', 'visual', 'Bibliotecário Rigoroso', 'Colete de lã, óculos na ponta do focinho e gravata-borboleta.', 'Silêncio. Na biblioteca e no desktop.', VV, { look: 'lv47' }, { contextos: ['estudo', 'pesquisa', 'explicacao'] }),
  I('lv48', 'visual', 'Escoteiro Mirim', 'Camisa cáqui, short, lenço amarrado e chapéu de abas.', 'Sempre alerta. Principalmente pra aba do Instagram.', VV, { look: 'lv48' }, { contextos: ['descoberta', 'curiosidade', 'manha'] }),
  I('lv49', 'visual', 'Boxeador Campeão', 'Short de cetim, roupão de campeão e cinturão.', 'Um round. Contra a sua preguiça. Já ganhei.', VE, { look: 'lv49' }, { contextos: ['treino', 'conquista', 'provocacao'] }),
  I('lv50', 'visual', 'Rei do Carnaval', 'Capa brilhante, coroa de rei Momo e colar de contas.', 'Rei Momo. A folia começa quando eu entro.', VE, { look: 'lv50' }, { contextos: ['festa', 'celebracao', 'musica'] }),
  I('lv51', 'visual', 'Garçom Chique', 'Colete, gravata-borboleta e pano no braço.', 'Mesa pra uma? O chef recomenda proteína e silêncio.', VV, { look: 'lv51' }, { contextos: ['refeicao', 'cozinha'] }),
  I('lv52', 'visual', 'Barista Artesanal', 'Avental marrom, boné e grãos de café estampados.', 'Café coado na hora. A arte do latte é um bíceps.', VV, { look: 'lv52' }, { contextos: ['manha', 'refeicao', 'trabalho'] }),
  I('lv53', 'visual', 'Cientista Maluco', 'Jaleco chamuscado, cabelo espetado e óculos de proteção.', 'Funcionou! Explodiu, mas funcionou.', VV, { look: 'lv53' }, { contextos: ['ciencia', 'erro', 'curiosidade'] }),
  I('lv54', 'visual', 'Turista de Férias', 'Camisa florida, bermuda, óculos escuros e câmera no pescoço.', 'Férias. Do quê, eu não sei. Mas mereço.', VV, { look: 'lv54' }, { contextos: ['lazer', 'fimDeSemana', 'calor'] }),
  I('lv55', 'visual', 'Motoqueiro Estradeiro', 'Jaqueta de couro, óculos escuros, botas e bandana.', 'Estrada, vento e um tubarão sem capacete. Não façam isso em casa.', VV, { look: 'lv55' }, { contextos: ['lazer', 'musica', 'provocacao'] }),
  I('lv56', 'visual', 'Lenhador', 'Camisa xadrez, barba cheia, gorro e botas.', 'Corto lenha, corto desculpas. As duas fáceis.', VV, { look: 'lv56' }, { contextos: ['manha', 'trabalho', 'frio'] }),
  I('lv57', 'visual', 'Pescador Irônico', 'Colete de bolsos, chapéu de palha e botas de borracha.', 'Um tubarão pescando. A natureza pediu desculpas.', VV, { look: 'lv57' }, { contextos: ['descanso', 'lazer', 'humor'] }),
  I('lv58', 'visual', 'Mágico de Palco', 'Fraque, cartola, capa vermelha e luvas brancas.', 'Nada nas mangas. Tudo no bíceps.', VE, { look: 'lv58' }, { contextos: ['festa', 'humor', 'piada'] }),
  I('lv59', 'visual', 'Super-Herói de Bairro', 'Uniforme colado, capa, máscara e um raio no peito.', 'Herói de bairro: salvo gatos, broncas e o seu prazo.', VE, { look: 'lv59' }, { contextos: ['conquista', 'urgencia', 'celebracao'] }),
  I('lv60', 'visual', 'Roupão de Milionário', 'Roupão de veludo, chinelo e cachimbo de enfeite.', 'Milionário em JOJOcoins. Pode me chamar de investidor.', VV, { look: 'lv60' }, { contextos: ['descanso', 'noite', 'ocioso'] }),
];

/**
 * Arte dos 30 visuais: fantasia do kit (memes-br.js → fantasiaInteira) e extras desenhados por
 * cima. Sem nada na mão, como os outros visuais da loja (a mão fica livre para as animações).
 */
export const LOOKS_2 = {
  lv31: { cores: { a: '#d32f2f', b: '#fdd835', g: '#ffffff' }, fantasia: { tronco: 'regata', baixo: 'short', pes: 'chinelo', pescoco: 'corrente', cores: { baixo: '#fdd835', pes: '#d32f2f', pescoco: '#212121' } },
    extras: [['nivelPintura', 'cruzSV', '#ffffff', 'M86,96 L94,96 L94,102 L100,102 L100,110 L94,110 L94,116 L86,116 L86,110 L80,110 L80,102 L86,102 Z'], ['nivelPintura', 'apitoSV', '#fdd835', rect(98, 104, 9, 5)], ['costumes', 'boiaSV', '#ff7043', `${elip(50, 88, 13, 7)} ${furo(50, 88, 8, 3)}`]] },
  lv32: { cores: { a: '#283593', b: '#f5f5f5', g: '#c9a227' }, fantasia: { tronco: 'tanga', baixo: 'tanga', pes: 'descalco', cabeca: 'coque', cores: { tronco: '#283593', baixo: '#283593', cabeca: '#111111' } },
    extras: [['nivelPintura', 'mawashiFaixa', '#1a237e', rect(52, 124, 76, 7)], ['nivelPintura', 'mawashiFranja', '#c9a227', [70, 78, 86, 94, 102, 110].map((x) => rect(x, 131, 2, 10)).join(' ')]] },
  lv33: { cores: { a: '#6d4c41', b: '#9e9e9e', g: '#ffd54f' }, fantasia: { tronco: 'colete', mangas: 'nenhuma', baixo: 'calca', pes: 'bota', cabeca: 'elmo', rosto: 'barba', cores: { baixo: '#4e342e', pes: '#3e2723', cabeca: '#9e9e9e', rosto: '#e65100' } },
    extras: [['costumes', 'chifreE', '#fff8e1', 'M52,40 C40,30 38,14 46,6 C46,18 52,28 60,34 Z', H()], ['costumes', 'chifreD', '#fff8e1', 'M128,40 C140,30 142,14 134,6 C134,18 128,28 120,34 Z', H()], ['nivelPintura', 'peleViking', '#a1887f', 'M50,84 C70,92 110,92 130,84 L128,92 C110,100 70,100 52,92 Z']] },
  lv34: { cores: { a: '#fafafa', b: '#1565c0', g: '#ffc107' }, fantasia: { tronco: 'toga', mangas: 'nenhuma', baixo: 'saia', pes: 'sandalia', cabeca: 'piramide', pescoco: 'colar', cores: { baixo: '#fafafa', pes: '#c9a227', cabeca: '#1565c0', pescoco: '#ffc107' } },
    extras: [['costumes', 'faraoListras', '#ffc107', [rect(66, 18, 48, 3), rect(62, 28, 56, 3)].join(' '), H()], ['nivelPintura', 'faraoCinto', '#ffc107', rect(54, 122, 72, 5)], ['nivelPintura', 'faraoOlho', '#1565c0', 'M80,108 C86,102 94,102 100,108 C94,112 86,112 80,108 Z']] },
  lv35: { cores: { a: '#8d6e63', b: '#5d4037', g: '#c62828' }, fantasia: { tronco: 'colete', mangas: 'nenhuma', baixo: 'calca', pes: 'bota', cabeca: 'chapeuGaucho', pescoco: 'lencoPescoco', cores: { baixo: '#1e3a5f', pes: '#4e342e', cabeca: '#795548', pescoco: '#c62828' } },
    extras: [['nivelPintura', 'estrelaXerife', '#ffd54f', estrela(108, 100, 6, 5, 0.45)], ['nivelPintura', 'fivela', '#c9a227', rect(84, 122, 12, 7)]] },
  lv36: { cores: { a: '#212121', b: '#37474f', g: '#c62828' }, fantasia: { tronco: 'gi', mangas: 'longa', baixo: 'calca', pes: 'descalco', cabeca: 'bandana', rosto: 'mascaraOlhos', cores: { baixo: '#212121', cabeca: '#212121', rosto: '#111111' } },
    extras: [['nivelPintura', 'faixaNinja', '#c62828', rect(52, 120, 76, 5)], ['nivelPintura', 'shurikenBolso', '#90a4ae', estrela(112, 104, 5, 4, 0.35)]] },
  lv37: { cores: { a: '#b71c1c', b: '#212121', g: '#ffd54f' }, fantasia: { tronco: 'armadura', mangas: 'longa', baixo: 'calca', pes: 'sandalia', cabeca: 'coque', cores: { baixo: '#212121', pes: '#5d4037', cabeca: '#111111' } },
    extras: [['nivelPintura', 'samuraiPlacas', '#7f0000', [rect(56, 94, 68, 4), rect(58, 104, 64, 4), rect(60, 114, 60, 4)].join(' ')], ['nivelPintura', 'samuraiMon', '#ffd54f', circ(90, 100, 4)], ['nivelPintura', 'samuraiFaixa', '#ffd54f', rect(54, 122, 72, 4)]] },
  lv38: { cores: { a: '#8d6e63', b: '#5d4037', g: '#ffb300' }, fantasia: { tronco: 'tanga', baixo: 'tanga', pes: 'sandalia', cabeca: 'capacete', cores: { tronco: '#8d6e63', baixo: '#8d6e63', pes: '#5d4037', cabeca: '#b0bec5' } },
    extras: [['costumes', 'cristaGladiador', '#c62828', 'M70,2 C80,-10 100,-10 110,2 L104,12 C98,4 82,4 76,12 Z', H()], ['nivelPintura', 'cintoGladiador', '#5d4037', rect(52, 120, 76, 6)], ['nivelPintura', 'bracadeiraE', '#ffb300', rect(28, 120, 12, 6), { parent: 'foreL' }]] },
  lv39: { cores: { a: '#a1887f', b: '#6d4c41', g: '#ffb300' }, fantasia: { tronco: 'macacao', mangas: 'longa', baixo: 'macacao', pes: 'bota', cabeca: 'capacete', cores: { baixo: '#a1887f', pes: '#424242', cabeca: '#c9a227' } },
    extras: [['costumes', 'escafandroVisor', '#80deea', circ(90, 48, 14), H({ alpha: 0.55 })], ['costumes', 'escafandroAro', '#b8860b', anel(90, 48, 15, 3), H()], ['nivelPintura', 'escafandroGola', '#b8860b', rect(60, 84, 60, 6)]] },
  lv40: { cores: { a: '#d50000', b: '#212121', g: '#ffffff' }, fantasia: { tronco: 'macacao', mangas: 'longa', baixo: 'macacao', pes: 'tenis', cabeca: 'capacete', cores: { baixo: '#d50000', pes: '#212121', cabeca: '#fafafa' } },
    extras: [['nivelPintura', 'patrocinio1', '#ffffff', rect(62, 94, 18, 6)], ['nivelPintura', 'patrocinio2', '#ffeb3b', rect(98, 94, 20, 6)], ['nivelPintura', 'numeroCarro', '#ffffff', 'M84,104 L96,104 L96,118 L84,118 Z M87,107 L87,115 L93,115 L93,107 Z'], ['costumes', 'viseiraPiloto', '#263238', rect(70, 40, 40, 10), H()]] },
  lv41: { cores: { a: '#311b92', b: '#212121', g: '#ffd600' }, fantasia: { tronco: 'jaqueta', mangas: 'longa', baixo: 'calca', pes: 'tenis', cabeca: 'bone', rosto: 'oculosEscuros', pescoco: 'corrente', cores: { baixo: '#212121', pes: '#fafafa', cabeca: '#212121', pescoco: '#ffd600' } },
    extras: [['costumes', 'foneDJ', '#212121', 'M44,54 C40,14 140,14 136,54 L130,54 C130,22 50,22 50,54 Z', H()], ['costumes', 'foneDJconcha', '#7c4dff', `${elip(46, 58, 7, 10)} ${elip(134, 58, 7, 10)}`, H()], ['nivelPintura', 'disco', '#7c4dff', anel(110, 108, 6, 2)]] },
  lv42: { cores: { a: '#111111', b: '#fafafa', g: '#c9a227' }, fantasia: { tronco: 'terno', mangas: 'longa', baixo: 'calca', pes: 'sapato', cabeca: 'peruca', pescoco: 'gravataBorboleta', cores: { baixo: '#111111', pes: '#111111', cabeca: '#eceff1', pescoco: '#fafafa' } },
    extras: [['nivelPintura', 'fraqueCauda', '#111111', 'M60,126 L72,126 L68,152 L58,148 Z M108,126 L120,126 L122,148 L112,152 Z'], ['nivelPintura', 'batutaBolso', '#fafafa', 'M112,94 L118,82 L119,83 L113,95 Z']] },
  lv43: { cores: { a: '#eceff1', b: '#263238', g: '#e53935' }, fantasia: { tronco: 'avental', mangas: 'curta', baixo: 'calca', pes: 'sapato', rosto: 'bigode', cores: { tronco: '#eceff1', baixo: '#263238', rosto: '#212121' } },
    extras: [['costumes', 'boina', '#1a237e', 'M54,26 C60,8 124,8 128,26 C112,30 70,30 54,26 Z', H()], ['nivelPintura', 'manchasTinta', '#e53935', `${circ(72, 104, 4)} ${circ(100, 116, 3)}`], ['nivelPintura', 'manchasTinta2', '#1e88e5', `${circ(86, 112, 3.4)} ${circ(110, 98, 3)}`], ['nivelPintura', 'manchasTinta3', '#fdd835', circ(78, 120, 3)]] },
  lv44: { cores: { a: '#1565c0', b: '#0d47a1', g: '#43a047' }, fantasia: { tronco: 'macacao', mangas: 'nenhuma', baixo: 'macacao', pes: 'bota', cabeca: 'chapeuPalha', cores: { baixo: '#1565c0', pes: '#2e7d32', cabeca: '#e0c068' } },
    extras: [['nivelPintura', 'bolsoJardim', '#0d47a1', rect(80, 100, 20, 14)], ['nivelPintura', 'florBolso', '#ec407a', estrela(96, 98, 4, 5, 0.5)], ['nivelPintura', 'luvaVerde', '#43a047', circ(38, 140, 6), { parent: 'foreL' }]] },
  lv45: { cores: { a: '#1565c0', b: '#0d2a5c', g: '#ffd54f' }, fantasia: { tronco: 'uniforme', mangas: 'curta', baixo: 'calca', pes: 'sapato', cabeca: 'quepe', cores: { baixo: '#0d2a5c', pes: '#212121', cabeca: '#1565c0' } },
    extras: [['nivelPintura', 'bolsaCarteiro', '#8d6e63', 'M56,108 L80,108 L80,128 L56,128 Z'], ['nivelPintura', 'alcaBolsa', '#5d4037', 'M60,86 L118,120 L116,124 L58,90 Z'], ['nivelPintura', 'cartaBolsa', '#fafafa', rect(60, 104, 14, 8)]] },
  lv46: { cores: { a: '#fafafa', b: '#80cbc4', g: '#90a4ae' }, fantasia: { tronco: 'jaleco', mangas: 'curta', baixo: 'calca', pes: 'sapato', cores: { baixo: '#80cbc4', pes: '#fafafa' } },
    extras: [['costumes', 'mascaraCirurgica', '#80deea', 'M68,62 C76,70 104,70 112,62 L110,72 C102,78 78,78 70,72 Z', H()], ['nivelPintura', 'espelhoDentista', '#90a4ae', `M108,96 L110,96 L110,110 L108,110 Z ${circ(109, 94, 3)}`], ['nivelPintura', 'denteCracha', '#fafafa', 'M70,100 C70,94 80,94 80,100 L78,108 L75,104 L72,108 Z']] },
  lv47: { cores: { a: '#795548', b: '#4e342e', g: '#c62828' }, fantasia: { tronco: 'colete', mangas: 'longa', baixo: 'calca', pes: 'sapato', rosto: 'oculos', pescoco: 'gravataBorboleta', cores: { mangas: '#eceff1', baixo: '#3e2723', pes: '#3e2723', pescoco: '#c62828', rosto: '#212121' } },
    extras: [['nivelPintura', 'losangosLa', '#a1887f', [[72, 100], [90, 108], [108, 100], [80, 118], [100, 118]].map(([x, y]) => poly([[x, y - 5], [x + 4, y], [x, y + 5], [x - 4, y]])).join(' ')], ['nivelPintura', 'livrinhoBolso', '#1565c0', rect(104, 90, 8, 10)]] },
  lv48: { cores: { a: '#c5b358', b: '#556b2f', g: '#fdd835' }, fantasia: { tronco: 'camisa', mangas: 'curta', baixo: 'short', pes: 'bota', cabeca: 'chapeuPalha', pescoco: 'lencoPescoco', cores: { baixo: '#556b2f', pes: '#5d4037', cabeca: '#a1887f', pescoco: '#fdd835' } },
    extras: [['nivelPintura', 'insignias', '#43a047', `${circ(70, 104, 4)} ${circ(70, 114, 4)}`], ['nivelPintura', 'insignias2', '#e53935', circ(80, 104, 4)], ['nivelPintura', 'flordelis', '#fdd835', estrela(108, 100, 5, 3, 0.4)]] },
  lv49: { cores: { a: '#d50000', b: '#fafafa', g: '#ffd600' }, fantasia: { tronco: 'capa', baixo: 'short', pes: 'tenis', cores: { tronco: '#d50000', baixo: '#fafafa', pes: '#fafafa' } },
    extras: [['nivelPintura', 'cinturao', '#ffd600', 'M50,118 L130,118 L130,128 L50,128 Z'], ['nivelPintura', 'cinturaoPlaca', '#fff59d', elip(90, 123, 12, 7)], ['nivelPintura', 'cinturaoJoia', '#d50000', circ(90, 123, 3)], ['nivelPintura', 'roupaoLetra', '#ffd600', 'M84,94 L96,94 L96,98 L90,98 L90,108 L86,108 L86,98 L84,98 Z']] },
  lv50: { cores: { a: '#7b1fa2', b: '#ffd600', g: '#00e5ff' }, fantasia: { tronco: 'capa', mangas: 'nenhuma', baixo: 'bermuda', pes: 'sandalia', cabeca: 'coroa', pescoco: 'perolas', estampa: 'brilhos', cores: { baixo: '#7b1fa2', pes: '#ffd600', cabeca: '#ffd600', pescoco: '#00e5ff' } },
    extras: [['nivelPintura', 'contasCarnaval', '#e91e63', [64, 76, 88, 100, 112].map((x, i) => circ(x, 96 + (i % 2) * 4, 3)).join(' ')], ['nivelPintura', 'confetes', '#00e676', [[60, 116], [96, 120], [118, 112]].map(([x, y]) => rect(x, y, 3, 3)).join(' ')]] },
  lv51: { cores: { a: '#212121', b: '#fafafa', g: '#c9a227' }, fantasia: { tronco: 'colete', mangas: 'longa', baixo: 'calca', pes: 'sapato', pescoco: 'gravataBorboleta', cores: { mangas: '#fafafa', baixo: '#212121', pes: '#111111', pescoco: '#212121' } },
    extras: [['nivelPintura', 'panoBraco', '#fafafa', 'M26,118 L44,114 L46,132 L28,136 Z', { parent: 'foreL' }], ['nivelPintura', 'botoesColete', '#c9a227', [98, 106, 114].map((y) => circ(90, y, 1.6)).join(' ')]] },
  lv52: { cores: { a: '#6d4c41', b: '#3e2723', g: '#ffcc80' }, fantasia: { tronco: 'avental', mangas: 'curta', baixo: 'calca', pes: 'tenis', cabeca: 'bone', cores: { tronco: '#6d4c41', baixo: '#263238', pes: '#3e2723', cabeca: '#3e2723' } },
    extras: [['nivelPintura', 'graosCafe', '#3e2723', [[70, 100], [86, 110], [104, 100], [96, 120]].map(([x, y]) => elip(x, y, 3, 4)).join(' ')], ['nivelPintura', 'xicaraBolso', '#ffcc80', 'M100,112 L110,112 L109,120 L101,120 Z']] },
  lv53: { cores: { a: '#eceff1', b: '#546e7a', g: '#76ff03' }, fantasia: { tronco: 'jaleco', mangas: 'longa', baixo: 'calca', pes: 'sapato', cabeca: 'espetado', rosto: 'oculos', cores: { baixo: '#37474f', cabeca: '#eceff1', rosto: '#263238' } },
    extras: [['nivelPintura', 'chamuscado', '#5d4037', `${elip(70, 118, 6, 4)} ${elip(110, 96, 5, 3)}`, { alpha: 0.7 }], ['nivelPintura', 'tuboVerde', '#76ff03', 'M104,104 L110,104 L110,118 C110,121 104,121 104,118 Z'], ['costumes', 'fumacinha', '#b0bec5', `${circ(60, 10, 5)} ${circ(68, 4, 4)}`, H({ alpha: 0.7 })]] },
  lv54: { cores: { a: '#00acc1', b: '#ff7043', g: '#ffeb3b' }, fantasia: { tronco: 'camisa', mangas: 'curta', baixo: 'bermuda', pes: 'chinelo', rosto: 'oculosEscuros', estampa: 'flores', cores: { baixo: '#ff7043', pes: '#ffeb3b' } },
    extras: [['nivelPintura', 'cameraTurista', '#263238', rect(80, 104, 20, 13)], ['nivelPintura', 'cameraLente', '#90a4ae', circ(90, 110, 4)], ['nivelPintura', 'cameraAlca', '#212121', 'M70,86 L82,104 L80,105 L68,87 Z M110,86 L98,104 L100,105 L112,87 Z']] },
  lv55: { cores: { a: '#212121', b: '#37474f', g: '#b0bec5' }, fantasia: { tronco: 'jaqueta', mangas: 'longa', baixo: 'calca', pes: 'bota', cabeca: 'bandana', rosto: 'oculosEscuros', cores: { baixo: '#1e3a5f', pes: '#111111', cabeca: '#c62828' } },
    extras: [['nivelPintura', 'ziperes', '#b0bec5', 'M70,90 L72,90 L76,126 L74,126 Z M104,92 L106,92 L102,110 L100,110 Z'], ['nivelPintura', 'caveiraPatch', '#fafafa', `${circ(66, 104, 5)} ${rect(63, 107, 6, 4)}`]] },
  lv56: { cores: { a: '#c62828', b: '#212121', g: '#8d6e63' }, fantasia: { tronco: 'camisa', mangas: 'longa', baixo: 'calca', pes: 'bota', cabeca: 'gorroSaci', rosto: 'barba', estampa: 'xadrez', cores: { estampa: '#212121', baixo: '#1e3a5f', pes: '#5d4037', cabeca: '#c62828', rosto: '#6d4c41' } },
    extras: [['nivelPintura', 'suspensorios', '#5d4037', 'M66,84 L72,84 L76,126 L70,126 Z M108,84 L114,84 L110,126 L104,126 Z']] },
  lv57: { cores: { a: '#827717', b: '#5d4037', g: '#ffeb3b' }, fantasia: { tronco: 'colete', mangas: 'nenhuma', baixo: 'calca', pes: 'bota', cabeca: 'chapeuPalha', cores: { baixo: '#455a64', pes: '#ffeb3b', cabeca: '#c8b07a' } },
    extras: [['nivelPintura', 'bolsosPesca', '#9e9d24', [rect(62, 100, 12, 10), rect(104, 100, 12, 10), rect(64, 114, 10, 8)].join(' ')], ['costumes', 'iscaChapeu', '#e53935', 'M110,22 L116,20 L118,26 L112,28 Z', H()], ['costumes', 'anzolChapeu', '#b0bec5', 'M116,26 C120,30 118,36 114,34', H()]] },
  lv58: { cores: { a: '#111111', b: '#c62828', g: '#fafafa' }, fantasia: { tronco: 'terno', mangas: 'longa', baixo: 'calca', pes: 'sapato', cabeca: 'cartola', pescoco: 'gravataBorboleta', cores: { baixo: '#111111', pes: '#111111', cabeca: '#111111', pescoco: '#c62828' } },
    extras: [['costumeBack', 'capaMagico', '#c62828', 'M44,86 C30,120 30,150 40,166 L140,166 C150,150 150,120 136,86 Z'], ['costumes', 'faixaCartola', '#c62828', rect(64, 14, 52, 5), H()], ['nivelPintura', 'cartaBolsoMagico', '#fafafa', rect(104, 90, 8, 11)], ['nivelPintura', 'copasCarta', '#c62828', circ(108, 95, 1.8)]] },
  lv59: { cores: { a: '#1565c0', b: '#d50000', g: '#ffd600' }, fantasia: { tronco: 'uniforme', mangas: 'longa', baixo: 'short', pes: 'bota', rosto: 'mascaraOlhos', cores: { baixo: '#d50000', pes: '#d50000', rosto: '#d50000' } },
    extras: [['costumeBack', 'capaHeroi', '#d50000', 'M48,86 C38,120 40,150 50,164 L130,164 C140,150 142,120 132,86 Z'], ['nivelPintura', 'raioPeito', '#ffd600', 'M92,90 L80,108 L90,108 L84,124 L102,102 L92,102 L98,90 Z'], ['nivelPintura', 'cintoHeroi', '#ffd600', rect(52, 122, 76, 5)]] },
  lv60: { cores: { a: '#4a148c', b: '#ffd54f', g: '#ce93d8' }, fantasia: { tronco: 'sobretudo', mangas: 'longa', baixo: 'calca', pes: 'chinelo', rosto: 'cachimbo', cores: { baixo: '#311b92', pes: '#ffd54f', rosto: '#5d4037' } },
    extras: [['nivelPintura', 'golaVeludo', '#ffd54f', 'M70,84 L90,112 L110,84 L104,84 L90,104 L76,84 Z'], ['nivelPintura', 'monograma', '#ffd54f', 'M80,114 L86,114 L86,124 C86,128 80,128 78,124 L80,122 C81,124 83,124 83,122 L83,116 L80,116 Z'], ['nivelPintura', 'faixaRoupao', '#ce93d8', rect(54, 118, 72, 5)]] },
};

// ------------------------------------------------------------------ comidas (20)

export const COMIDAS_2 = [
  I('lc21', 'comida', 'Sashimi de Atum Azul', 'Fome +30, humor +18, saúde +4.', 'Atum azul. Respeito a espécie comendo com educação.', [4, 3, 4, 1, 1, 1, 2, 2, 1, 1, 1, 2, 0], { fome: 30, humor: 18, saude: 4, pref: 'favorite' }),
  I('lc22', 'comida', 'Hambúrguer Duplo', 'Fome +42, humor +14, saúde −4.', 'Dois andares de aberração. Desço pelo elevador.', [4, 3, 3, 1, 1, 1, 2, 1, 1, 1, 1, 2, 0], { fome: 42, humor: 14, saude: -4, pref: 'dislike' }),
  I('lc23', 'comida', 'Tapioca de Frango', 'Fome +26, saúde +6, humor +8.', 'Tapioca. Leve, rápida e sem desculpa.', [3, 4, 3, 1, 1, 1, 3, 1, 1, 1, 1, 2, 0], { fome: 26, humor: 8, saude: 6 }),
  I('lc24', 'comida', 'Coxinha de Padaria', 'Fome +18, humor +12, saúde −2.', 'Coxinha. Frango num casaco de fritura. Respeito o disfarce.', [3, 2, 3, 1, 1, 1, 3, 1, 1, 1, 1, 1, 0], { fome: 18, humor: 12, saude: -2 }),
  I('lc25', 'comida', 'Feijoada Completa', 'Fome +55, humor +14. Enche até o domingo.', 'Feijoada. Agora eu durmo. Mentira, agora eu treino.', [5, 4, 3, 1, 1, 1, 2, 2, 1, 1, 1, 2, 0], { fome: 55, humor: 14, saude: 0, pref: 'favorite' }),
  I('lc26', 'comida', 'Salada de Algas', 'Saúde +12, fome +14, humor +4.', 'Alga. Comida de quem eu chamo de vizinho.', [3, 4, 3, 1, 1, 1, 3, 1, 1, 1, 1, 2, 0], { fome: 14, humor: 4, saude: 12 }),
  I('lc27', 'comida', 'Omelete de Doze Claras', 'Fome +28, saúde +8 e Metabolismo Lento por 1 h.', 'Doze claras. As gemas foram pra quem não treina.', [4, 4, 3, 1, 1, 1, 3, 1, 1, 2, 1, 3, 0], { fome: 28, humor: 6, saude: 8, buff: { id: 'lp01', horas: 1 } }),
  I('lc28', 'comida', 'Peixe Grelhado com Limão', 'Fome +34, saúde +8, humor +8.', 'Peixe grelhado. Não é canibalismo, é dieta.', [4, 4, 3, 1, 1, 1, 3, 1, 1, 1, 1, 2, 0], { fome: 34, humor: 8, saude: 8, pref: 'favorite' }),
  I('lc29', 'comida', 'Polvo à Lagareiro', 'Fome +36, humor +16, saúde +4.', 'Polvo. Oito braços e nenhum deles fez supino.', [4, 3, 4, 1, 1, 1, 2, 2, 1, 1, 1, 2, 0], { fome: 36, humor: 16, saude: 4 }),
  I('lc30', 'comida', 'Pão de Queijo', 'Fome +12, humor +10.', 'Pão de queijo. Uma bolinha de felicidade mineira.', [3, 2, 3, 1, 1, 1, 3, 1, 1, 1, 1, 1, 0], { fome: 12, humor: 10, saude: 0 }),
  I('lc31', 'comida', 'Brownie Proteico', 'Humor +14, fome +14, saúde +1.', 'Brownie com whey. O doce que pede desculpas.', [3, 3, 3, 1, 1, 1, 3, 1, 1, 1, 1, 2, 0], { fome: 14, humor: 14, saude: 1 }),
  I('lc32', 'comida', 'Água de Coco', 'Saúde +8, humor +8, fome +4.', 'Água de coco. Hidratação com sotaque de praia.', [3, 3, 3, 1, 1, 1, 3, 1, 1, 1, 1, 2, 0], { fome: 4, humor: 8, saude: 8 }),
  I('lc33', 'comida', 'Mate Gelado', 'Humor +10 e Humor Blindado por 1 h.', 'Mate gelado com limão. Calçadão no copo.', [3, 3, 3, 1, 1, 2, 3, 1, 1, 2, 1, 3, 0], { fome: 4, humor: 10, saude: 1, buff: { id: 'lp11', horas: 1 } }),
  I('lc34', 'comida', 'Camarão na Moranga', 'Fome +40, humor +18, saúde +3.', 'Camarão dentro de abóbora. Engenharia gastronômica.', [4, 3, 4, 1, 1, 1, 2, 2, 1, 1, 1, 2, 0], { fome: 40, humor: 18, saude: 3, pref: 'favorite' }),
  I('lc35', 'comida', 'Bacalhoada', 'Fome +44, humor +14, saúde +4.', 'Bacalhau. Primo distante. Muito distante.', [4, 4, 3, 1, 1, 1, 2, 2, 1, 1, 1, 2, 0], { fome: 44, humor: 14, saude: 4 }),
  I('lc36', 'comida', 'Gelatina de Morango', 'Humor +8, fome +4.', 'Gelatina. Ela treme mais que você na segunda-feira.', [2, 2, 3, 1, 1, 1, 3, 1, 1, 1, 1, 1, 0], { fome: 4, humor: 8, saude: 0 }),
  I('lc37', 'comida', 'Pudim de Leite', 'Humor +18, fome +12, saúde −2.', 'Pudim. Furinhos de pecado em calda.', [4, 2, 3, 1, 1, 1, 2, 1, 1, 1, 1, 1, 0], { fome: 12, humor: 18, saude: -2, pref: 'dislike' }),
  I('lc38', 'comida', 'Tacacá Fumegante', 'Fome +26, humor +10, saúde +4, higiene −2 (suor).', 'Tacacá. Minha língua tremeu e eu gostei.', [4, 3, 3, 1, 1, 1, 2, 2, 1, 1, 1, 2, 0], { fome: 26, humor: 10, saude: 4, higiene: -2 }),
  I('lc39', 'comida', 'Banquete do Rei Tubarão', 'Fome +80, humor +30, saúde +10 e confete. A mesa mais farta do mar.', 'Banquete. Finalmente um prato do meu tamanho.', [5, 3, 4, 1, 1, 1, 1, 4, 3, 1, 2, 2, 2], { fome: 80, humor: 30, saude: 10, pref: 'favorite', fx: 'confete' }),
  I('lc40', 'comida', 'Kombucha', 'Saúde +10, humor +6.', 'Kombucha. Chá fermentado com pose de academia.', [3, 3, 3, 1, 1, 1, 3, 1, 1, 1, 1, 2, 0], { fome: 2, humor: 6, saude: 10 }),
];

// ------------------------------------------------------------------ objetos (15)

const VO = [3, 1, 3, 3, 2, 2, 3, 1, 2, 5, 3, 1, 2];
const VO2 = [4, 1, 4, 3, 2, 2, 3, 2, 2, 5, 3, 1, 3];
export const OBJETOS_ITENS_2 = [
  I('ob16', 'objeto', 'Halter de Ouro', 'Rosca bíceps com um halter dourado que brilha a cada subida.', 'Halter de ouro. Pesa o mesmo, humilha mais.', VO2, { anim: 'ob16' }),
  I('ob17', 'objeto', 'Raquete de Tênis', 'Quica a bolinha na raquete e dá um saque imaginário.', 'Ace. A bolinha nem viu.', VO, { anim: 'ob17' }),
  I('ob18', 'objeto', 'Bola de Futebol', 'Embaixadinhas com a bola no chão do desktop.', 'Embaixadinha. Mil. Contei de três em três.', VO, { anim: 'ob18' }),
  I('ob19', 'objeto', 'Ukulele', 'Dedilha um ukulele pequeno (sem som, como sempre).', 'Ukulele. Violão de bolso pra tubarão de alma leve.', VO2, { anim: 'ob19' }),
  I('ob20', 'objeto', 'Câmera Fotográfica', 'Tira fotos de você (de mentira) com flash.', 'Sorria. Ou não, eu edito depois.', VO, { anim: 'ob20' }),
  I('ob21', 'objeto', 'Bandeira Quadriculada', 'Agita a bandeira de chegada como se você tivesse vencido.', 'Bandeirada! Você chegou. Atrasada, mas chegou.', VO, { anim: 'ob21' }),
  I('ob22', 'objeto', 'Espada de Espuma', 'Golpes de esgrima com uma espada de espuma.', 'En garde. A espuma é pra você não chorar.', VO, { anim: 'ob22' }),
  I('ob23', 'objeto', 'Megafone', 'Dá ordens no megafone (mudo, mas dá pra entender).', 'ATENÇÃO. Isso é um aviso. Vai beber água.', VO, { anim: 'ob23' }),
  I('ob24', 'objeto', 'Pião de Madeira', 'Lança o pião no chão e ele gira até cair.', 'Pião. Gira mais que a sua rotina.', VO, { anim: 'ob24' }),
  I('ob25', 'objeto', 'Livro Gigante', 'Lê em voz alta (sem voz) um livro do tamanho dele.', 'Capítulo um: eu. Capítulo dois: ainda eu.', VO, { anim: 'ob25' }),
  I('ob26', 'objeto', 'Balão de Hélio', 'Segura um balão de tubarão que dança no ar.', 'Balão com a minha cara. Óbvio.', VO2, { anim: 'ob26' }),
  I('ob27', 'objeto', 'Varinha de Estrela', 'Agita a varinha e solta estrelinhas.', 'Bibidi-bobidi-supino.', VO2, { anim: 'ob27' }),
  I('ob28', 'objeto', 'Bola de Cristal', 'Olha o futuro na bola de cristal. O futuro: trabalho.', 'Vejo... uma tarefa. Ainda não feita. Por você.', VO2, { anim: 'ob28' }),
  I('ob29', 'objeto', 'Maracas', 'Chacoalha as maracas no ritmo.', 'Chacoalha. Agora ninguém me para.', VO, { anim: 'ob29' }),
  I('ob30', 'objeto', 'Frisbee', 'Joga o frisbee, ele dá a volta e o JoJo pega.', 'Frisbee. Volta sempre. Igual eu.', VO, { anim: 'ob30' }),
];

/** Arte dos objetos: [id, cor, path, opções] (na mão com `parent`, senão no chão). */
export const OBJETOS_2 = {
  ob16: [
    ['halterBarra', '#bdbdbd', rect(146, 132, 22, 4), { ...MAO, pivot: [157, 134], rot: 'ljoGiro' }],
    ['halterPesos', '#ffc107', `${rect(141, 126, 7, 16)} ${rect(166, 126, 7, 16)}`, { ...MAO, pivot: [157, 134], rot: 'ljoGiro' }],
    ['halterBrilho', '#fff59d', `${rect(142, 128, 2, 10)} ${rect(167, 128, 2, 10)}`, { ...MAO, pivot: [157, 134], rot: 'ljoGiro' }],
  ],
  ob17: [
    ['raqueteCabo', '#5d4037', 'M152,148 L156,130 L159,131 L155,149 Z', MAO],
    ['raqueteAro', '#1e88e5', anel(160, 116, 11, 2.4), MAO],
    ['raqueteCordas', '#eceff1', 'M151,116 L169,116 L169,117 L151,117 Z M159.5,106 L160.5,106 L160.5,126 L159.5,126 Z', { ...MAO, alpha: 0.85 }],
    ['bolinhaTenis', '#c6ff00', circ(160, 100, 4), { ...MAO, dy: 'ljoQuica' }],
  ],
  ob18: [
    ['bolaFutebol', '#fafafa', circ(130, 156, 9), { dy: 'ljoQuica', pivot: [130, 156], rot: 'ljoGiro' }],
    ['bolaGomos', '#212121', `${poly([[130, 151], [134, 154], [132.5, 159], [127.5, 159], [126, 154]])} ${circ(122, 152, 2)} ${circ(138, 152, 2)} ${circ(130, 163, 2)}`, { dy: 'ljoQuica', pivot: [130, 156], rot: 'ljoGiro' }],
  ],
  ob19: [
    ['ukuCorpo', '#ff8f00', 'M140,144 C134,138 138,128 146,130 C150,126 158,128 158,134 C162,138 160,146 154,148 C150,152 144,150 140,144 Z', MAO],
    ['ukuBraco', '#6d4c41', 'M152,134 L168,108 L171,110 L155,136 Z', MAO],
    ['ukuBoca', '#3e2723', circ(148, 140, 3), MAO],
    ['ukuCordas', '#fff8e1', 'M146,142 L169,108 L169.6,108.4 L146.6,142.4 Z', { ...MAO, alpha: 0.8 }],
  ],
  ob20: [
    ['cameraCorpo', '#37474f', rect(142, 124, 28, 18), MAO],
    ['cameraLente', '#90a4ae', anel(156, 133, 6, 2), MAO],
    ['cameraVidro', '#263238', circ(156, 133, 4), MAO],
    ['cameraFlash', '#fff59d', rect(162, 120, 6, 4), MAO],
    ['flashLuz', '#fffde7', estrela(165, 112, 9, 6, 0.3), { ...MAO, scaleBy: 'ljoIoioK', scalePivot: [165, 112], alpha: 0.9 }],
  ],
  ob21: [
    ['mastroQuad', '#5d4037', 'M154,148 L158,96 L160,96 L157,148 Z', MAO],
    ['bandeiraQuad', '#fafafa', 'M159,96 L186,100 L184,118 L158,114 Z', { ...MAO, pivot: [159, 104], rot: 'ljoBalanco' }],
    ['quadrados', '#212121', [rect(159, 97, 6, 5), rect(171, 99, 6, 5), rect(165, 103, 6, 5), rect(177, 105, 6, 5), rect(159, 107, 6, 5), rect(171, 109, 6, 5)].join(' '), { ...MAO, pivot: [159, 104], rot: 'ljoBalanco' }],
  ],
  ob22: [
    ['espumaCabo', '#212121', rect(152, 134, 6, 12), { ...MAO, pivot: [155, 140], rot: 'ljoGiro' }],
    ['espumaGuarda', '#fdd835', rect(146, 130, 18, 5), { ...MAO, pivot: [155, 140], rot: 'ljoGiro' }],
    ['espumaLamina', '#29b6f6', 'M151,130 L159,130 L158,92 L155,86 L152,92 Z', { ...MAO, pivot: [155, 140], rot: 'ljoGiro' }],
  ],
  ob23: [
    ['megafoneCorpo', '#e53935', 'M150,132 L172,120 L176,148 L150,140 Z', MAO],
    ['megafoneBoca', '#fafafa', elip(174, 134, 4, 14), MAO],
    ['megafoneCabo', '#212121', rect(150, 138, 6, 12), MAO],
    ['ondasMegafone', '#ffeb3b', 'M182,124 C188,130 188,138 182,144 L180,142 C185,137 185,131 180,126 Z', { ...MAO, scaleBy: 'ljoIoioK', scalePivot: [180, 134] }],
  ],
  ob24: [
    ['piaoCorpo', '#e53935', 'M120,148 C120,140 140,140 140,148 L130,164 Z', { pivot: [130, 154], rot: 'ljoBalanco' }],
    ['piaoFaixa', '#fdd835', rect(121, 146, 18, 3), { pivot: [130, 154], rot: 'ljoBalanco', scaleXBy: 'ljoBamboleX', squashPivot: [130, 147] }],
    ['piaoTopo', '#6d4c41', rect(128, 136, 4, 6), { pivot: [130, 154], rot: 'ljoBalanco' }],
  ],
  ob25: [
    ['livroCapa', '#1565c0', 'M136,118 L176,118 L176,150 L136,150 Z', MAO],
    ['livroPaginas', '#fffde7', 'M139,120 L155,122 L155,148 L139,147 Z M157,122 L173,120 L173,147 L157,148 Z', MAO],
    ['livroLinhas', '#90a4ae', [126, 131, 136, 141].map((y) => `${rect(141, y, 11, 1.2)} ${rect(159, y, 11, 1.2)}`).join(' '), MAO],
    ['livroFita', '#e53935', 'M155,148 L157,148 L157,158 L156,156 L155,158 Z', MAO],
  ],
  ob26: [
    ['balaoFio', '#eceff1', 'M156,132 L157,132 L172,60 L171,60 Z', { pivot: [156.5, 132], rot: 'ljoBalanco' }],
    ['balaoTubarao', '#29b6f6', 'M156,58 C156,40 188,36 190,52 L198,46 L196,60 C192,72 160,76 156,58 Z', { pivot: [156.5, 132], rot: 'ljoBalanco' }],
    ['balaoBarriga', '#e1f5fe', 'M162,62 C170,68 184,68 190,60 C184,72 166,72 162,62 Z', { pivot: [156.5, 132], rot: 'ljoBalanco' }],
    ['balaoOlho', '#212121', circ(166, 52, 2), { pivot: [156.5, 132], rot: 'ljoBalanco' }],
    ['balaoBarbatana', '#0288d1', poly([[172, 42], [178, 30], [182, 44]]), { pivot: [156.5, 132], rot: 'ljoBalanco' }],
  ],
  ob27: [
    ['varinhaEstrelaCabo', '#7e57c2', 'M152,146 L168,110 L170,111 L154,147 Z', { ...MAO, pivot: [153, 146], rot: 'ljoAbana' }],
    ['varinhaEstrela', '#ffd54f', estrela(170, 106, 8, 5, 0.45), { ...MAO, pivot: [153, 146], rot: 'ljoAbana' }],
    ['varinhaBrilho', '#fffde7', estrela(170, 106, 3, 4, 0.35), { ...MAO, pivot: [153, 146], rot: 'ljoAbana' }],
  ],
  ob28: [
    ['cristalBase', '#5d4037', 'M144,146 L168,146 L164,138 L148,138 Z', MAO],
    ['cristalBola', '#b39ddb', circ(156, 126, 13), { ...MAO, alpha: 0.75 }],
    ['cristalNevoa', '#ede7f6', 'M148,128 C152,122 160,132 164,124 C162,132 152,134 148,128 Z', { ...MAO, dx: 'ljoPixel', alpha: 0.8 }],
    ['cristalReflexo', '#fafafa', elip(151, 120, 3, 2), MAO],
  ],
  ob29: [
    ['maracaD', '#43a047', `${elip(162, 118, 7, 9)} M161,126 L163,126 L162,144 Z`, { ...MAO, pivot: [162, 142], rot: 'ljoBate' }],
    ['maracaDDet', '#fdd835', `${rect(156, 116, 12, 2)} ${rect(157, 121, 10, 2)}`, { ...MAO, pivot: [162, 142], rot: 'ljoBate' }],
    ['maracaE', '#e53935', `${elip(18, 118, 7, 9)} M17,126 L19,126 L18,144 Z`, { parent: 'foreL', pivot: [18, 142], rot: 'ljoAbana' }],
  ],
  ob30: [
    ['frisbee', '#ff4081', elip(160, 128, 13, 4), { ...MAO, dx: 'ljoBolhaX', dy: 'ljoBolhaY' }],
    ['frisbeeAro', '#c51162', `${elip(160, 128, 13, 4)} ${furo(160, 128, 10, 2.6)}`, { ...MAO, dx: 'ljoBolhaX', dy: 'ljoBolhaY' }],
  ],
};

// ------------------------------------------------------------------ decorações (15)

const VD = [3, 1, 3, 1, 1, 2, 5, 1, 2, 5, 1, 0, 2];
const VD2 = [3, 1, 4, 1, 1, 2, 5, 2, 2, 5, 1, 0, 3];
export const DECORACOES_2 = [
  I('dc16', 'decoracao', 'Cacto Marombeiro', 'Cacto num vaso com dois "braços" flexionados.', 'Cacto. Ele também não leva desaforo.', VD, { decor: 'dc16' }),
  I('dc17', 'decoracao', 'Frigobar de Whey', 'Frigobar com potes de whey e uma luz que pisca.', 'Frigobar. Proteína gelada pra emergência.', VD2, { decor: 'dc17' }),
  I('dc18', 'decoracao', 'Palmeira de Praia', 'Palmeira com cocos, atrás do JoJo.', 'Palmeira. Meu desktop agora tem CEP de praia.', VD2, { decor: 'dc18' }),
  I('dc19', 'decoracao', 'Totem Polinésio', 'Totem esculpido com cara de tubarão.', 'Totem. Meus ancestrais me julgando de perto.', VD, { decor: 'dc19' }),
  I('dc20', 'decoracao', 'Espelho de Academia', 'Espelho de corpo inteiro com moldura de lâmpadas.', 'Espelho. Pra conferir se continuo perfeito. Continuo.', VD2, { decor: 'dc20' }),
  I('dc21', 'decoracao', 'Pilha de Anilhas', 'Anilhas coloridas empilhadas.', 'Anilhas. Torre da disciplina.', VD, { decor: 'dc21' }),
  I('dc22', 'decoracao', 'Fliperama Retrô', 'Máquina de fliperama com a tela piscando.', 'Fliperama. Recorde: eu. Segundo lugar: ninguém.', VD2, { decor: 'dc22' }),
  I('dc23', 'decoracao', 'Saco de Pancada', 'Saco de pancada pendurado que balança.', 'Saco de pancada. Ele aguenta minhas segundas-feiras.', VD, { decor: 'dc23' }),
  I('dc24', 'decoracao', 'Letreiro Neon', 'Letreiro neon "JOJO" atrás dele, pulsando.', 'Neon. Meu nome merece iluminação própria.', VD2, { decor: 'dc24' }),
  I('dc25', 'decoracao', 'Barril de Pirata', 'Barril com aros de ferro e uma moeda escapando.', 'Barril. Rum não, que eu sou atleta. Whey.', VD, { decor: 'dc25' }),
  I('dc26', 'decoracao', 'Lanterna Japonesa', 'Lanterna de papel vermelha num poste, balançando.', 'Lanterna. Luz suave pra cara de mau.', VD2, { decor: 'dc26' }),
  I('dc27', 'decoracao', 'Globo Terrestre', 'Globo antigo num pedestal de madeira.', 'Globo. Setenta por cento meu.', VD, { decor: 'dc27' }),
  I('dc28', 'decoracao', 'Pódio de Campeão', 'Pódio de três degraus com o número 1 no meio.', 'Pódio. Só tem um degrau que importa.', VD2, { decor: 'dc28' }),
  I('dc29', 'decoracao', 'Gnomo de Jardim', 'Gnomo de jardim com cara de quem sabe demais.', 'Gnomo. Ele vê tudo. Eu também.', VD, { decor: 'dc29' }),
  I('dc30', 'decoracao', 'Estante de Troféus', 'Estante com três troféus e uma medalha.', 'Troféus. Todos meus, todos merecidos.', VD2, { decor: 'dc30' }),
];

export const DECOR_2 = {
  dc16: { lado: 'esquerda', pecas: [
    ['cactoVaso', '#d84315', 'M-36,167 L-12,167 L-15,150 L-33,150 Z'],
    ['cactoCorpo', '#43a047', 'M-30,150 L-30,108 C-30,98 -18,98 -18,108 L-18,150 Z'],
    ['cactoBracoE', '#43a047', 'M-30,130 L-38,130 C-44,130 -44,116 -40,112 L-36,112 L-36,124 L-30,124 Z', { balanca: 1 }],
    ['cactoBracoD', '#43a047', 'M-18,124 L-12,124 L-12,110 L-8,110 C-4,114 -4,130 -10,130 L-18,130 Z', { balanca: -1 }],
    ['cactoEspinhos', '#fff59d', [[-26, 112], [-22, 122], [-26, 134], [-22, 142]].map(([x, y]) => rect(x, y, 2, 2)).join(' ')]] },
  dc17: { lado: 'direita', pecas: [
    ['frigoCorpo', '#eceff1', 'M184,167 L222,167 L222,118 L184,118 Z'],
    ['frigoPorta', '#cfd8dc', 'M186,165 L220,165 L220,120 L186,120 Z'],
    ['frigoPuxador', '#90a4ae', rect(214, 128, 3, 14)],
    ['frigoPotes', '#212121', `${rect(190, 104, 10, 14)} ${rect(204, 106, 9, 12)}`],
    ['frigoRotulos', '#e53935', `${rect(191, 109, 8, 4)} ${rect(205, 110, 7, 3)}`],
    ['frigoLuz', '#76ff03', circ(192, 126, 2), { pulso: 1 }]] },
  dc18: { lado: 'fundo', pecas: [
    ['palmeiraTronco', '#8d6e63', 'M134,167 C128,130 136,90 150,52 L156,54 C144,92 138,130 142,167 Z'],
    ['palmeiraAneis', '#6d4c41', [150, 130, 110, 90, 72].map((y, i) => rect(136 + i * 2.4, y, 9, 2)).join(' ')],
    ['palmeiraFolhas', '#2e7d32', 'M152,52 C130,40 112,46 100,58 C118,46 134,48 150,56 Z M154,52 C170,34 190,34 202,44 C186,40 170,44 156,56 Z M152,50 C150,30 158,18 170,12 C162,24 158,36 156,52 Z M154,54 C170,58 182,70 186,84 C176,72 166,64 152,58 Z', { balanca: 1 }],
    ['cocos', '#5d4037', `${circ(150, 58, 4)} ${circ(157, 60, 4)} ${circ(153, 64, 3.6)}`]] },
  dc19: { lado: 'esquerda', pecas: [
    ['totemCorpo', '#8d6e63', 'M-40,167 L-12,167 L-12,96 L-40,96 Z'],
    ['totemRosto1', '#5d4037', 'M-38,104 L-14,104 L-14,112 L-38,112 Z M-34,120 L-18,120 L-20,128 L-32,128 Z'],
    ['totemOlhos', '#fafafa', `${circ(-32, 108, 2.4)} ${circ(-20, 108, 2.4)}`],
    ['totemDentes', '#fafafa', poly([[-34, 120], [-31, 125], [-28, 120], [-25, 125], [-22, 120], [-19, 125], [-18, 120]])],
    ['totemBarbatana', '#6d4c41', poly([[-30, 96], [-26, 80], [-20, 96]])],
    ['totemFaixas', '#c62828', `${rect(-40, 138, 28, 4)} ${rect(-40, 150, 28, 4)}`]] },
  dc20: { lado: 'direita', pecas: [
    ['espelhoMoldura', '#455a64', 'M188,167 L224,167 L224,86 L188,86 Z'],
    ['espelhoVidro', '#b3e5fc', 'M191,164 L221,164 L221,89 L191,89 Z', { alpha: 0.7 }],
    ['espelhoReflexo', '#fafafa', 'M196,150 L204,96 L208,96 L200,150 Z', { alpha: 0.5 }],
    ['espelhoLampadas', '#fff59d', [94, 110, 126, 142, 158].map((y) => `${circ(189, y, 2)} ${circ(223, y, 2)}`).join(' '), { pulso: 1 }]] },
  dc21: { lado: 'esquerda', pecas: [
    ['anilha1', '#c62828', elip(-26, 162, 22, 5)],
    ['anilha2', '#1565c0', elip(-26, 155, 19, 4.6)],
    ['anilha3', '#fdd835', elip(-26, 148, 16, 4.2)],
    ['anilha4', '#2e7d32', elip(-26, 142, 13, 3.8)],
    ['anilhaFuro', '#212121', elip(-26, 140, 3, 1.4)]] },
  dc22: { lado: 'direita', pecas: [
    ['flipCorpo', '#4527a0', 'M184,167 L224,167 L224,110 L216,96 L184,96 Z'],
    ['flipTela', '#1a1a2e', 'M188,124 L216,124 L216,102 L188,102 Z'],
    ['flipPixels', '#76ff03', `${rect(194, 110, 4, 4)} ${rect(202, 106, 4, 4)} ${rect(208, 114, 4, 4)}`, { pulso: 1 }],
    ['flipPainel', '#7e57c2', 'M186,138 L222,138 L222,128 L186,128 Z'],
    ['flipBotoes', '#ff4081', `${circ(198, 133, 2.4)} ${circ(206, 133, 2.4)}`],
    ['flipManche', '#212121', `M191,130 L193,130 L193,124 L191,124 Z ${circ(192, 123, 2.4)}`]] },
  dc23: { lado: 'esquerda', pecas: [
    ['sacoCorrente', '#9e9e9e', rect(-25, 70, 2, 24)],
    ['sacoCorpo', '#b71c1c', 'M-36,94 L-12,94 C-10,120 -10,140 -12,148 L-36,148 C-38,140 -38,120 -36,94 Z', { balanca: 1 }],
    ['sacoFaixas', '#212121', `${rect(-37, 100, 26, 4)} ${rect(-37, 140, 26, 4)}`, { balanca: 1 }],
    ['sacoSuporte', '#616161', rect(-44, 66, 40, 4)]] },
  dc24: { lado: 'fundo', pecas: [
    ['neonFundo', '#1a1a2e', 'M40,40 L140,40 L140,72 L40,72 Z', { alpha: 0.85 }],
    ['neonLetras', '#ff4081', 'M50,46 L56,46 L56,62 C56,68 46,68 46,62 L50,62 C50,64 52,64 52,62 Z M62,46 C76,46 76,66 62,66 C48,66 48,46 62,46 Z M62,50 C54,50 54,62 62,62 C70,62 70,50 62,50 Z M86,46 L92,46 L92,62 C92,68 82,68 82,62 L86,62 C86,64 88,64 88,62 Z M108,46 C122,46 122,66 108,66 C94,66 94,46 108,46 Z M108,50 C100,50 100,62 108,62 C116,62 116,50 108,50 Z', { pulso: 1 }],
    ['neonEstrela', '#00e5ff', estrela(130, 56, 6, 5, 0.45), { pulso: 1 }]] },
  dc25: { lado: 'direita', pecas: [
    ['barrilCorpo', '#8d6e63', 'M188,167 C184,150 184,130 188,116 L222,116 C226,130 226,150 222,167 Z'],
    ['barrilAros', '#455a64', `${rect(186, 124, 38, 3)} ${rect(185, 152, 40, 3)}`],
    ['barrilTabuas', '#6d4c41', 'M198,118 L200,118 L200,166 L198,166 Z M210,118 L212,118 L212,166 L210,166 Z'],
    ['barrilMoeda', '#ffd54f', circ(220, 112, 4), { pulso: 1 }]] },
  dc26: { lado: 'esquerda', pecas: [
    ['postePoste', '#5d4037', rect(-28, 88, 4, 79)],
    ['posteBraco', '#5d4037', rect(-28, 88, 18, 3)],
    ['lanternaPapel', '#e53935', 'M-18,96 C-24,104 -24,124 -18,132 L-4,132 C2,124 2,104 -4,96 Z', { balanca: 1 }],
    ['lanternaFaixas', '#212121', `${rect(-20, 94, 18, 3)} ${rect(-20, 131, 18, 3)}`, { balanca: 1 }],
    ['lanternaLuz', '#ffcc80', elip(-11, 114, 5, 10), { pulso: 1, alpha: 0.7 }]] },
  dc27: { lado: 'direita', pecas: [
    ['globoPe', '#6d4c41', 'M196,167 L216,167 L212,160 L200,160 Z M205,160 L207,160 L207,146 L205,146 Z'],
    ['globoArco', '#c9a227', 'M188,124 C188,104 224,104 224,124 L221,124 C221,108 191,108 191,124 Z'],
    ['globoMar', '#1e88e5', circ(206, 124, 16)],
    ['globoTerra', '#43a047', 'M196,116 C200,110 208,112 206,118 C204,124 198,124 196,116 Z M208,126 C214,124 218,130 214,136 C210,138 206,132 208,126 Z']] },
  dc28: { lado: 'direita', pecas: [
    ['podio2', '#b0bec5', rect(180, 146, 18, 21)],
    ['podio1', '#ffd54f', rect(198, 132, 18, 35)],
    ['podio3', '#bf8040', rect(216, 152, 18, 15)],
    ['podioNumero', '#5d4037', 'M205,138 L209,136 L209,150 L206,150 L206,140 L205,140 Z']] },
  dc29: { lado: 'esquerda', pecas: [
    ['gnomoCorpo', '#1565c0', 'M-36,167 L-16,167 L-18,140 L-34,140 Z'],
    ['gnomoBarba', '#fafafa', 'M-34,132 C-34,150 -18,150 -18,132 Z'],
    ['gnomoRosto', '#ffcc80', elip(-26, 130, 7, 6)],
    ['gnomoNariz', '#ff8a65', circ(-26, 131, 2.4)],
    ['gnomoGorro', '#e53935', poly([[-35, 126], [-26, 98], [-17, 126]])],
    ['gnomoOlhos', '#212121', `${circ(-29, 128, 1)} ${circ(-23, 128, 1)}`]] },
  dc30: { lado: 'direita', pecas: [
    ['estanteMovel', '#5d4037', 'M182,167 L228,167 L228,104 L182,104 Z'],
    ['estantePrateleiras', '#3e2723', `${rect(184, 124, 42, 3)} ${rect(184, 146, 42, 3)}`],
    ['trofeu1', '#ffd54f', 'M190,124 L200,124 L198,120 L196,120 L196,114 C201,112 202,106 201,104 L189,104 C188,106 189,112 194,114 L194,120 L192,120 Z', { pulso: 1 }],
    ['trofeu2', '#b0bec5', 'M210,124 L220,124 L218,120 L216,120 L216,116 C220,114 220,110 220,108 L210,108 C210,110 210,114 214,116 L214,120 L212,120 Z'],
    ['medalhaEstante', '#c9a227', circ(200, 138, 5)],
    ['medalhaFita', '#1565c0', 'M196,128 L199,134 L201,134 L204,128 Z']] },
};

// ------------------------------------------------------------------ animações especiais (15)

const VA = [4, 0, 3, 2, 2, 3, 3, 1, 2, 5, 3, 0, 2];
const VA2 = [5, 0, 4, 3, 2, 3, 3, 2, 2, 5, 3, 0, 2];
export const ANIMACOES_2 = [
  I('la16', 'animacao', 'Dança da Vitória', 'Passinho de comemoração com os braços girando.', 'Vitória. Não sei de quê, mas comemoro.', VA, { anim: 'la16' }),
  I('la17', 'animacao', 'Pose de Estátua Grega', 'Congela numa pose clássica de mármore.', 'Estátua. Os gregos me copiaram.', VA, { anim: 'la17' }),
  I('la18', 'animacao', 'Agachamento Profundo', 'Série de agachamentos fundos com braço à frente.', 'Agacha. Perna é o que separa homens de tubarões.', VA, { anim: 'la18' }),
  I('la19', 'animacao', 'Saudação ao Sol', 'Sequência de yoga: braços ao alto, curva e volta.', 'Saudação ao sol. O sol que me saúde de volta.', VA, { anim: 'la19' }),
  I('la20', 'animacao', 'Passinho do Funk', 'Passinho rápido no ritmo, com ombros e quadril.', 'Passinho. Os vizinhos imaginários pediram bis.', VA2, { anim: 'la20' }),
  I('la21', 'animacao', 'Golpe de Caratê', 'Três golpes no ar com grito silencioso.', 'Hi-ya. O ar perdeu.', VA2, { anim: 'la21' }),
  I('la22', 'animacao', 'Reverência Teatral', 'Agradece a plateia com a mão no peito.', 'Obrigado. Eu sei que fui incrível.', VA, { anim: 'la22' }),
  I('la23', 'animacao', 'Pulo Estrela', 'Polichinelo gigante em forma de estrela.', 'Estrela. Do mar e da academia.', VA, { anim: 'la23' }),
  I('la24', 'animacao', 'Twist Anos 60', 'Torce para baixo e para cima no twist.', 'Twist. Retrô e com core forte.', VA, { anim: 'la24' }),
  I('la25', 'animacao', 'Sombra de Boxe', 'Socos rápidos no ar com esquiva.', 'Sombra. Até ela apanha.', VA2, { anim: 'la25' }),
  I('la26', 'animacao', 'Chuva de Confete', 'Joga confete pra cima e fica olhando cair.', 'Confete. Festa é quando eu decido.', VA, { anim: 'la26' }),
  I('la27', 'animacao', 'Levitação Zen', 'Senta no ar e sobe devagar de olhos fechados.', 'Levitando. A gravidade respeita gente centrada.', VA2, { anim: 'la27' }),
  I('la28', 'animacao', 'Pose de Herói no Vento', 'Mãos na cintura, peito estufado e vento na cara.', 'Vento na cara. Missão cumprida.', VA, { anim: 'la28' }),
  I('la29', 'animacao', 'Giro de Bailarino', 'Pirueta na ponta do pé com braços em arco.', 'Pirueta. Balé com trapézio.', VA2, { anim: 'la29' }),
  I('la30', 'animacao', 'Rotina Completa de Poses', 'Sete poses de campeonato na sequência, com brilho.', 'Sete poses. Sete vitórias. Pode aplaudir.', [5, 0, 4, 3, 3, 3, 3, 2, 3, 5, 3, 0, 3], { anim: 'la30' }),
];

// ------------------------------------------------------------------ poderes (15)

export const PODERES_2 = [
  I('lp16', 'poder', 'Ímã Turbo', 'Por 1 h toda recompensa rende 50% a mais de JOJOcoins.', 'Ímã turbo. Curto e grosso.', [4, 4, 2, 1, 1, 3, 2, 2, 2, 1, 1, 4, 0], { mod: 'moedas', valor: 1.5, horas: 1 }),
  I('lp17', 'poder', 'Metabolismo de Monge', 'Por 12 h a fome cai 60% mais devagar.', 'Monge. Jejum com propósito.', [3, 4, 2, 1, 1, 2, 2, 1, 1, 2, 1, 4, 0], { mod: 'fome', valor: 0.4, horas: 12 }),
  I('lp18', 'poder', 'Banho de Ofurô', 'Por 8 h a higiene cai a um terço da velocidade.', 'Ofurô. Saio daqui cheirando a templo.', [3, 4, 2, 1, 1, 2, 2, 1, 1, 2, 1, 4, 0], { mod: 'higiene', valor: 0.35, horas: 8 }),
  I('lp19', 'poder', 'Imunidade Estendida', 'Por 72 h a saúde não cai.', 'Três dias de imunidade. Vírus, marca na agenda.', [3, 4, 2, 1, 1, 2, 2, 2, 1, 4, 1, 4, 0], { mod: 'saude', valor: 1, horas: 72 }),
  I('lp20', 'poder', 'Digestão Zen', 'Por 12 h a digestão demora o triplo.', 'Digestão zen. Meu intestino medita.', [3, 4, 2, 1, 1, 2, 2, 1, 1, 2, 1, 3, 0], { mod: 'digestao', valor: 3, horas: 12 }),
  I('lp21', 'poder', 'Sorte Grande', 'Por 6 h as sujeiras raras aparecem 5× mais.', 'Sorte grande. Até o meu lixo é premiado.', [4, 3, 2, 1, 1, 2, 2, 2, 2, 2, 2, 4, 0], { mod: 'sorte', valor: 5, horas: 6 }),
  I('lp22', 'poder', 'Humor de Aço', 'Por 12 h o humor do JoJo nunca fica abaixo de 75.', 'Humor de aço. Pode tentar me irritar. Tenta.', [3, 3, 2, 1, 1, 2, 2, 1, 1, 2, 1, 3, 0], { mod: 'humorMin', valor: 75, horas: 12 }),
  I('lp23', 'poder', 'Missões em Triplo', 'Por 12 h cada missão cumprida rende o triplo de JOJOcoins.', 'Triplo. Agora obedecer virou investimento.', [4, 3, 1, 1, 1, 2, 2, 2, 1, 2, 1, 3, 0], { mod: 'moedasMissao', valor: 3, horas: 12 }),
  I('lp24', 'poder', 'Bônus Turbo', 'Por 24 h cabem 12 bônus de XP no dia (vão para a coleção; o nível não acelera).', 'Bônus turbo. Coleção cheia, ritmo igual.', [3, 3, 1, 1, 1, 2, 2, 1, 1, 3, 1, 3, 1], { mod: 'bonus', valor: 12, horas: 24 }),
  I('lp25', 'poder', 'Cupom do Tubarão', 'Por 24 h tudo na loja sai 20% mais barato (vale com a inflação).', 'Cupom. Desconto de amigo. Amigo exigente.', [4, 4, 2, 1, 1, 3, 2, 2, 2, 3, 2, 4, 0], { mod: 'desconto', valor: 0.8, horas: 24 }),
  I('lp26', 'poder', 'Congela-Preços', 'Por 48 h a inflação não sobe, mesmo com o saldo crescendo.', 'Preço congelado. Economia é comigo.', [4, 4, 2, 1, 1, 3, 2, 2, 2, 4, 2, 4, 0], { mod: 'congelaPrecos', valor: 1, horas: 48 }),
  I('lp27', 'poder', 'Escudo Duplo', 'Dois Escudos de Sequência de uma vez.', 'Dois escudos. Sua constância com seguro e resseguro.', [4, 4, 1, 1, 1, 1, 1, 2, 2, 2, 1, 3, 0], { acao: 'escudo2' }),
  I('lp28', 'poder', 'Ímã Noturno', 'Por 8 h toda recompensa rende 20% a mais de JOJOcoins.', 'Ímã noturno. Dinheiro também trabalha de madrugada.', [3, 4, 2, 1, 1, 3, 2, 1, 2, 2, 1, 4, 0], { mod: 'moedas', valor: 1.2, horas: 8 }),
  I('lp29', 'poder', 'Escamas Blindadas', 'Por 24 h a higiene cai a um quarto da velocidade.', 'Escamas blindadas. Nem a poeira encosta.', [3, 4, 2, 1, 1, 2, 2, 1, 1, 3, 1, 4, 0], { mod: 'higiene', valor: 0.25, horas: 24 }),
  I('lp30', 'poder', 'Relógio de Areia Dourado', 'Por 24 h as atividades da loja voltam na metade do intervalo.', 'Areia dourada. O tempo anda do meu jeito.', [4, 3, 2, 1, 1, 3, 2, 2, 2, 3, 2, 4, 0], { mod: 'cooldown', valor: 0.5, horas: 24 }),
];

// ------------------------------------------------------------------ atividades (10)

export const ATIVIDADES_2 = [
  I('lt11', 'atividade', 'Aula de Dança', 'O JoJo ensina um passinho em quatro tempos.', 'Um, dois, três, quatro. Errou. De novo.', [4, 1, 3, 3, 3, 2, 2, 1, 2, 5, 4, 1, 1], { roteiro: 'danca', cooldownH: 3 }),
  I('lt12', 'atividade', 'Sessão de Alongamento', 'Dois minutos de alongamento guiado. Humor +6 uma vez por dia.', 'Alonga. Até onde dá. Depois mais um pouco.', [4, 3, 3, 2, 3, 2, 3, 1, 2, 5, 3, 2, 1], { roteiro: 'alongamento', cooldownH: 4 }),
  I('lt13', 'atividade', 'Show de Mágica', 'Três truques com cartola, sumiço e aparição.', 'Mágica. A maior: você me pagando pra isso.', [4, 1, 4, 3, 3, 2, 2, 2, 2, 5, 4, 1, 2], { roteiro: 'magica', cooldownH: 4 }),
  I('lt14', 'atividade', 'Leitura Dramática', 'Lê um poema imaginário com toda a emoção.', 'Poesia. Eu choro por dentro, você por fora.', [3, 1, 3, 3, 3, 2, 2, 1, 2, 5, 4, 1, 1], { roteiro: 'leitura', cooldownH: 3 }),
  I('lt15', 'atividade', 'Desafio de Flexões', 'Série de flexões cronometrada com contagem.', 'Desafio. Você assiste, eu venço.', [4, 2, 3, 3, 3, 2, 3, 1, 2, 5, 4, 2, 1], { roteiro: 'flexoes', cooldownH: 2 }),
  I('lt16', 'atividade', 'Jantar de Gala', 'O JoJo janta sozinho com toda a pompa.', 'Jantar de gala. Companhia à altura: eu.', [4, 1, 4, 3, 3, 2, 2, 2, 2, 5, 4, 1, 2], { roteiro: 'jantar', cooldownH: 6 }),
  I('lt17', 'atividade', 'Coreografia Viral', 'A coreografia do momento, versão tubarão.', 'Viral. Em três dias ninguém lembra. Hoje eu brilho.', [4, 1, 3, 3, 3, 2, 2, 1, 2, 5, 4, 1, 1], { roteiro: 'coreografia', cooldownH: 3 }),
  I('lt18', 'atividade', 'Aula de Culinária', 'Receita de prato proteico, passo a passo.', 'Cozinha. Primeiro passo: respeito pelo peixe.', [4, 2, 3, 3, 3, 2, 2, 1, 2, 5, 4, 1, 1], { roteiro: 'culinaria', cooldownH: 4 }),
  I('lt19', 'atividade', 'Queda de Braço', 'Queda de braço contra um adversário invisível.', 'Ganhei. Ele era invisível, mas fraco.', [4, 1, 3, 3, 3, 2, 2, 1, 2, 5, 4, 1, 1], { roteiro: 'quedaBraco', cooldownH: 2 }),
  I('lt20', 'atividade', 'Observação de Estrelas', 'Deita e aponta constelações imaginárias.', 'Aquela ali é a Constelação do Tubarão. Fui eu que nomeei.', [4, 2, 4, 2, 3, 2, 2, 2, 2, 5, 4, 1, 2], { roteiro: 'estrelas', cooldownH: 6 }),
];

// ------------------------------------------------------------------ cuidados (10)

export const CUIDADOS_2 = [
  I('lk11', 'cuidado', 'Banho de Espuma', 'Higiene +40, humor +6.', 'Espuma. Agora sou um tubarão nuvem.', [3, 4, 2, 1, 1, 1, 3, 1, 1, 1, 1, 2, 0], { higiene: 40, humor: 6, fx: 'bolhas' }),
  I('lk12', 'cuidado', 'Chá de Camomila', 'Humor +12, saúde +6.', 'Camomila. Calma em forma de chá.', [3, 3, 2, 1, 1, 1, 3, 1, 1, 1, 1, 2, 0], { humor: 12, saude: 6 }),
  I('lk13', 'cuidado', 'Curativo Reforçado', 'Saúde +45.', 'Curativo de guerra. Sobrevivi ao seu cuidado.', [3, 4, 2, 1, 1, 1, 2, 1, 1, 1, 1, 2, 0], { saude: 45 }),
  I('lk14', 'cuidado', 'Escova de Barbatanas', 'Higiene +18, humor +8.', 'Escova. Cada barbatana merece atenção.', [3, 3, 2, 1, 1, 1, 3, 1, 1, 1, 1, 2, 0], { higiene: 18, humor: 8 }),
  I('lk15', 'cuidado', 'Compressa Gelada', 'Saúde +16, humor +6.', 'Compressa gelada. Músculo agradece.', [3, 3, 2, 1, 1, 1, 3, 1, 1, 1, 1, 2, 0], { saude: 16, humor: 6 }),
  I('lk16', 'cuidado', 'Massagem com Pedras Quentes', 'Humor +35, saúde +5.', 'Pedras quentes. Agora sim, nível spa de hotel.', [4, 3, 3, 1, 1, 1, 2, 2, 1, 1, 2, 2, 0], { humor: 35, saude: 5 }),
  I('lk17', 'cuidado', 'Enxaguante de Algas', 'Higiene +15 e brilho nos dentes.', 'Bochecho. Trezentos dentes brilhando.', [3, 3, 3, 1, 1, 1, 3, 1, 1, 1, 1, 2, 0], { higiene: 15, fx: 'brilhoDente' }),
  I('lk18', 'cuidado', 'Cochilo Reparador', 'Saúde +25, humor +12 (de dia ele medita).', 'Cochilo. Quinze minutos de excelência.', [3, 3, 2, 1, 1, 1, 2, 1, 1, 1, 1, 2, 0], { saude: 25, humor: 12 }),
  I('lk19', 'cuidado', 'Óleo de Bronzear', 'Higiene +20, humor +10 e brilho.', 'Óleo. Brilho de palco em casa.', [3, 3, 3, 1, 1, 1, 3, 1, 1, 1, 1, 2, 0], { higiene: 20, humor: 10, fx: 'brilhoDente' }),
  I('lk20', 'cuidado', 'Kit Spa Real', 'Higiene vai a 100, humor +30, saúde +20.', 'Spa real. Até as escamas têm escamas agora.', [5, 4, 3, 1, 1, 1, 1, 3, 2, 1, 2, 2, 1], { higiene: 100, humor: 30, saude: 20, fx: 'bolhas' }),
];

// ------------------------------------------------------------------ colecionáveis (10)

const VX = [3, 0, 4, 1, 2, 1, 1, 3, 3, 5, 1, 0, 5];
export const COLECIONAVEIS_2 = [
  I('lx11', 'colecionavel', 'Mapa do Tesouro Rasgado', 'Metade de um mapa que leva a lugar nenhum.', 'Mapa. O X marca o lugar onde eu estou.', VX, { lore: 'A outra metade foi comida por engano. Pelo dono anterior. Que era eu.' }),
  I('lx12', 'colecionavel', 'Escama de Dragão Marinho', 'Escama azul que muda de cor na luz.', 'Escama de dragão. Ele não precisava mais.', VX, { lore: 'Os dragões marinhos trocam de escama a cada cem anos. Esta caiu na hora certa.' }),
  I('lx13', 'colecionavel', 'Relógio de Bolso Parado', 'Relógio antigo parado às 6h em ponto.', 'Parado às seis. Hora de acordar, até ele sabe.', VX, { lore: 'Parou no dia em que o JoJo decidiu que dormir até tarde é proibido.' }),
  I('lx14', 'colecionavel', 'Concha que Fala', 'Concha que, encostada no ouvido, dá bronca.', 'Concha. Ela também manda você beber água.', VX, { lore: 'Gravada por mim. Só tem três frases e todas são broncas.' }),
  I('lx15', 'colecionavel', 'Primeiro Halter do JoJo', 'Halterzinho de 1 kg, o primeiro de todos.', 'Meu primeiro halter. Eu era um alevino.', VX, { lore: 'Todo campeão começou pequeno. Eu comecei pequeno e bonito.' }),
  I('lx16', 'colecionavel', 'Pena de Gaivota Dourada', 'Pena dourada de uma gaivota lendária.', 'Pena dourada. A gaivota não quis comentar.', VX, { lore: 'A gaivota roubou meu sanduíche em 1998. Esta é a indenização.' }),
  I('lx17', 'colecionavel', 'Ingresso do Show Lendário', 'Ingresso amassado de um show que ninguém lembra.', 'Ingresso. Show de quem? De mim, claro.', VX, { lore: 'Assento: primeira fila. Artista: eu. Plateia: também eu.' }),
  I('lx18', 'colecionavel', 'Dente-de-Leão Fossilizado', 'Fóssil de uma flor que tentou crescer no fundo do mar.', 'Persistente. Gosto disso.', VX, { lore: 'Cresceu onde não devia e virou pedra. Moral: siga a dieta.' }),
  I('lx19', 'colecionavel', 'Bússola Quebrada do Capitão', 'A irmã gêmea da outra bússola, só que aponta para a geladeira.', 'Aponta pra geladeira. Também funciona.', VX, { lore: 'Encontrada no mesmo naufrágio da primeira. Tinha prioridades diferentes.' }),
  I('lx20', 'colecionavel', 'Cartão de Membro Vitalício', 'Cartão do Clube do Tubarão, número 0001.', 'Sócio número um. O único que paga em dia.', VX, { lore: 'Válido para sempre. Benefícios: nenhum. Prestígio: total.' }),
];

// ------------------------------------------------------------------ lendários (10)

const VL = [5, 0, 5, 1, 3, 2, 3, 5, 5, 5, 3, 0, 5];
const VLD = [5, 0, 5, 1, 2, 2, 5, 5, 5, 5, 2, 0, 5];
const VLR = [5, 0, 5, 3, 2, 2, 2, 5, 5, 5, 4, 0, 5];
export const LENDARIOS_2 = [
  I('ll11', 'lendario', 'Tubarão de Cristal', 'Visual secreto: pele de cristal azul-gelo, capa prateada e diadema.', 'Cristal. Transparente como as minhas intenções.', VL, { look: 'll11' }, { contextos: ['conquista', 'celebracao', 'noite'] }),
  I('ll12', 'lendario', 'Tubarão Neon', 'Visual secreto: pele preta com linhas neon e óculos de visor.', 'Neon. O futuro chegou e é musculoso.', VL, { look: 'll12' }, { contextos: ['festa', 'musica', 'noite'] }),
  I('ll13', 'lendario', 'Tubarão Fantasma', 'Visual secreto: pele translúcida esverdeada e correntes velhas.', 'Buu. Assustei? Era a intenção.', VL, { look: 'll13' }, { contextos: ['noite', 'humor', 'provocacao'] }),
  I('ll14', 'lendario', 'Tubarão Cósmico', 'Visual secreto: pele de galáxia, estrelas no corpo e coroa de anéis.', 'Cósmico. O universo é meu aquário.', VL, { look: 'll14' }, { contextos: ['conquista', 'espaco', 'celebracao'] }),
  I('ll15', 'lendario', 'Aquário Gigante', 'Um aquário enorme atrás do JoJo, com peixinhos nadando.', 'Aquário dentro do aquário. Arquitetura de luxo.', VLD, { decor: 'dl15' }),
  I('ll16', 'lendario', 'Cachoeira de JOJOcoins', 'Cascata dourada de JOJOcoins ao lado do JoJo.', 'Cachoeira de dinheiro. Meu spa favorito.', VLD, { decor: 'dl16' }),
  I('ll17', 'lendario', 'Navio Pirata Encalhado', 'Proa de navio pirata atrás do JoJo, com bandeira de tubarão.', 'Navio. Capitão: eu. Tripulação: também eu.', VLD, { decor: 'dl17' }),
  I('ll18', 'lendario', 'Show de Fogos', 'Fogos de artifício em volta do JoJo, que comemora. Uma vez a cada 16 h.', 'Fogos. Sem barulho, como manda a casa.', VLR, { roteiro: 'fogos', cooldownH: 16 }),
  I('ll19', 'lendario', 'Coroação do Rei do Mar', 'Cerimônia: o JoJo se ajoelha... não, ele se coroa sozinho. Uma vez a cada 20 h.', 'Me coroo. Ajoelhar, só pro meu criador.', VLR, { roteiro: 'coroacao', cooldownH: 20 }),
  I('ll20', 'lendario', 'Banho de Ouro', 'Chuva de ouro líquido e o JoJo dourado por um instante. Uma vez a cada 18 h.', 'Ouro. Por fora agora também.', VLR, { roteiro: 'banhoOuro', cooldownH: 18 }),
];

/** Arte dos lendários de visual (fantasia + pele própria; as peles ficam em loja-arte.js). */
export const LOOKS_LENDARIOS_2 = {
  ll11: { pele: 'peleCristal', cores: { a: '#cfd8dc', b: '#90caf9', g: '#e1f5fe' }, fantasia: { tronco: 'capa', mangas: 'nenhuma', baixo: 'bermuda', pes: 'descalco', cabeca: 'coroa', cores: { tronco: '#cfd8dc', baixo: '#90caf9', cabeca: '#e1f5fe' } },
    extras: [['nivelPintura', 'facetas', '#e1f5fe', [poly([[64, 98], [72, 92], [76, 104]]), poly([[100, 110], [110, 104], [112, 118]]), poly([[82, 118], [90, 112], [94, 124]])].join(' '), { alpha: 0.8 }], ['costumes', 'diademaJoia', '#4fc3f7', poly([[90, 4], [96, 12], [90, 20], [84, 12]]), H()]] },
  ll12: { pele: 'peleNeon', cores: { a: '#111111', b: '#00e5ff', g: '#ff4081' }, fantasia: { tronco: 'jaqueta', mangas: 'longa', baixo: 'calca', pes: 'tenis', rosto: 'oculosEscuros', cores: { tronco: '#111111', baixo: '#111111', pes: '#00e5ff', rosto: '#00e5ff' } },
    extras: [['nivelPintura', 'linhasNeon', '#00e5ff', 'M54,96 L126,96 L126,98 L54,98 Z M60,112 L120,112 L120,114 L60,114 Z M88,84 L90,84 L90,128 L88,128 Z'], ['nivelPintura', 'linhasNeon2', '#ff4081', 'M58,104 L122,104 L122,105.6 L58,105.6 Z'], ['costumes', 'visorNeon', '#ff4081', rect(64, 40, 52, 6), H({ alpha: 0.85 })]] },
  ll13: { pele: 'peleFantasma', cores: { a: '#b2dfdb', b: '#607d8b', g: '#e0f2f1' }, fantasia: { tronco: 'capa', mangas: 'nenhuma', baixo: 'nenhum', pes: 'descalco', cores: { tronco: '#b2dfdb' } },
    extras: [['nivelPintura', 'correntes', '#90a4ae', [60, 70, 80, 90, 100, 110, 120].map((x, i) => anel(x, 116 + (i % 2) * 3, 4, 1.4)).join(' ')], ['costumeBack', 'rastroFantasma', '#b2dfdb', 'M54,130 C50,150 60,170 70,160 C76,170 86,168 90,158 C96,170 108,170 112,160 C120,170 132,152 126,130 Z', { alpha: 0.6 }]] },
  ll14: { pele: 'peleCosmica', cores: { a: '#1a237e', b: '#7c4dff', g: '#ffd54f' }, fantasia: { tronco: 'capa', mangas: 'nenhuma', baixo: 'bermuda', pes: 'descalco', cabeca: 'coroa', cores: { tronco: '#311b92', baixo: '#1a237e', cabeca: '#ffd54f' } },
    extras: [['nivelPintura', 'estrelasCorpo', '#fffde7', [[62, 98], [80, 108], [104, 96], [116, 116], [72, 120], [96, 122]].map(([x, y]) => estrela(x, y, 2.6, 4, 0.35)).join(' ')], ['costumes', 'aneisCoroa', '#ffd54f', `${elip(90, 14, 34, 5)} ${furo(90, 14, 30, 3)}`, H({ alpha: 0.85 })]] },
};

/** Peles dos lendários (paleta do rig enquanto o canal `costume_<pele>` está ligado). */
export const PELES_2 = {
  peleCristal: { body: '#b3e5fc', bodyShade: '#81d4fa', muscle: '#4fc3f7', cream: '#e1f5fe', nvCabecaPele: '#b3e5fc', nvBracos: '#b3e5fc', nvPernas: '#b3e5fc' },
  peleNeon: { body: '#212121', bodyShade: '#111111', muscle: '#00e5ff', cream: '#37474f', nvCabecaPele: '#212121', nvBracos: '#212121', nvPernas: '#212121' },
  peleFantasma: { body: '#c8e6c9', bodyShade: '#a5d6a7', muscle: '#81c784', cream: '#e8f5e9', nvCabecaPele: '#c8e6c9', nvBracos: '#c8e6c9', nvPernas: '#c8e6c9' },
  peleCosmica: { body: '#283593', bodyShade: '#1a237e', muscle: '#7c4dff', cream: '#5c6bc0', nvCabecaPele: '#283593', nvBracos: '#283593', nvPernas: '#283593' },
};

export const DECOR_LENDARIOS_2 = {
  dl15: { lado: 'fundo', pecas: [
    ['aquarioGVidro', '#b3e5fc', 'M10,167 L170,167 L170,40 L10,40 Z', { alpha: 0.45 }],
    ['aquarioGAgua', '#4fc3f7', 'M12,165 L168,165 L168,56 L12,56 Z', { alpha: 0.35 }],
    ['aquarioGMoldura', '#455a64', `${rect(6, 36, 168, 6)} ${rect(6, 163, 168, 6)}`],
    ['aquarioGPeixes', '#ff9800', 'M24,80 C28,74 36,74 38,80 C36,86 28,86 24,80 Z M38,80 L44,75 L44,85 Z M140,110 C144,104 152,104 154,110 C152,116 144,116 140,110 Z M154,110 L160,105 L160,115 Z', { balanca: 1 }],
    ['aquarioGAlgas', '#2e7d32', 'M20,165 C16,150 26,140 20,126 C28,138 26,152 24,165 Z M156,165 C152,150 162,140 156,128 C164,140 162,152 160,165 Z', { balanca: -1 }]] },
  dl16: { lado: 'direita', pecas: [
    ['cachoeiraPedra', '#607d8b', 'M184,167 L232,167 L228,150 L188,150 Z M196,96 L226,96 L230,110 L192,110 Z'],
    ['cachoeiraFluxo', '#ffd54f', 'M200,110 L222,110 L224,150 L198,150 Z', { pulso: 1 }],
    ['cachoeiraMoedas', '#fff3b0', [[204, 120], [214, 128], [208, 140], [218, 144]].map(([x, y]) => circ(x, y, 3)).join(' '), { pulso: 1 }],
    ['cachoeiraPilha', '#f2b51e', `${elip(210, 160, 16, 4)} ${elip(210, 155, 12, 3.4)}`]] },
  dl17: { lado: 'fundo', pecas: [
    ['navioCasco', '#5d4037', 'M-10,167 L120,167 L140,120 L0,120 Z'],
    ['navioFaixa', '#3e2723', rect(6, 132, 126, 5)],
    ['navioMastro', '#6d4c41', rect(58, 30, 5, 92)],
    ['navioVela', '#eceff1', 'M63,38 C92,48 92,94 63,104 Z', { balanca: 1 }],
    ['navioBandeira', '#212121', 'M60,30 L60,16 L82,22 L60,28 Z', { balanca: 1 }],
    ['navioBandeiraTubarao', '#fafafa', poly([[64, 25], [70, 18], [74, 25]]), { balanca: 1 }]] },
};
export const DECORACOES_LADO_2 = { dc16: 60, dc17: 62, dc19: 60, dc20: 62, dc21: 60, dc22: 62, dc23: 60, dc25: 62, dc26: 60, dc27: 62, dc28: 66, dc29: 60, dc30: 62, dl16: 66 };

// ------------------------------------------------------------------ animações (objetos, especiais e cenas)

const L = (pts) => pts.map(([t, v, e]) => (e ? [t, v, e] : [t, v]));
function vai(a, b, n, r = 0, de = 0.1, ate = 0.9) {
  const k = [[0, r]];
  for (let i = 0; i <= n; i++) k.push([de + ((ate - de) * i) / n, i % 2 ? b : a]);
  k.push([1, r]);
  return k;
}
const segura = (v, r = 0) => [[0, r], [0.1, v], [0.9, v], [1, r]];
const MAO_REPOUSO = { legFR: segura(8, 6), elbowR: segura(14, 12) };

export const OBJ_ANIMS_2 = [
  { id: 'ob16', nome: 'Halter de ouro', dur: 4800, receita: { corpo: 'respira', rosto: 'orgulhoso', fx: ['brilho', 'suor'] },
    faixas: { legFR: segura(10, 6), elbowR: vai(14, 120, 8, 12), ljoGiro: vai(0, -10, 8) } },
  { id: 'ob17', nome: 'Raquete', dur: 4400, receita: { corpo: 'pulinho', cabeca: 'olhaCima', rosto: 'focado', repeticoes: 3 },
    faixas: { ...MAO_REPOUSO, ljoQuica: vai(0, -26, 8), elbowR: L([[0, 12], [0.7, 14], [0.8, 110], [0.9, 20], [1, 12]]) } },
  { id: 'ob18', nome: 'Embaixadinha', dur: 4800, receita: { corpo: 'pulinho', cabeca: 'olhaBaixo', rosto: 'focado', repeticoes: 6 },
    faixas: { ljoQuica: vai(0, -30, 12), ljoGiro: L([[0, 0], [1, 1080]]), legBR: vai(0, 30, 12) } },
  { id: 'ob19', nome: 'Ukulele', dur: 5200, receita: { corpo: 'balanca', cabeca: 'inclina', rosto: 'feliz', fx: ['notas'] },
    faixas: { ...MAO_REPOUSO, legFL: segura(36, 6), elbowL: vai(50, 80, 12, 12) } },
  { id: 'ob20', nome: 'Câmera', dur: 4400, receita: { corpo: 'inclina', cabeca: 'reto', rosto: 'piscadinha' },
    faixas: { legFR: segura(70, 6), elbowR: segura(90, 12), ljoIoioK: L([[0, 0], [0.3, 0], [0.32, 1.4], [0.4, 0], [0.6, 0], [0.62, 1.4], [0.7, 0], [1, 0]]) } },
  { id: 'ob21', nome: 'Bandeirada', dur: 4400, receita: { corpo: 'pulinho', bracos: 'maosAlto', rosto: 'sorrisao', fx: ['velocidade'] },
    faixas: { legFR: segura(140, 6), elbowR: segura(10, 12), ljoBalanco: vai(-20, 20, 12) } },
  { id: 'ob22', nome: 'Esgrima', dur: 4600, receita: { corpo: 'avanca', rosto: 'fera' },
    faixas: { legFR: L([[0, 6], [0.15, 80], [0.3, 40], [0.45, 90], [0.6, 30], [0.75, 100], [0.9, 40], [1, 6]]), elbowR: segura(4, 12), ljoGiro: vai(-30, 30, 6) } },
  { id: 'ob23', nome: 'Megafone', dur: 4200, receita: { cabeca: 'olhaUsuario', rosto: 'bravo' },
    faixas: { legFR: segura(70, 6), elbowR: segura(110, 12), ljoIoioK: vai(0.6, 1.4, 8, 0), jaw: vai(0.2, 1, 8, 0.3) } },
  { id: 'ob24', nome: 'Pião', dur: 5200, receita: { corpo: 'agacha', cabeca: 'olhaBaixo', rosto: 'focado' },
    faixas: { legFR: L([[0, 6], [0.1, 60], [0.2, -20], [1, 6]]), ljoBalanco: L([[0, 0], [0.2, 0], [0.3, -4], [0.4, 4], [0.5, -4], [0.6, 4], [0.7, -8], [0.8, 12], [0.9, 40], [1, 0]]), ljoBamboleX: vai(1, -1, 20, 1, 0.2, 0.85) } },
  { id: 'ob25', nome: 'Livro gigante', dur: 5600, receita: { corpo: 'respira', cabeca: 'leJunto', rosto: 'pensando' },
    faixas: { ...MAO_REPOUSO, legFL: segura(40, 6), elbowL: segura(70, 12), jaw: vai(0.2, 0.8, 12, 0.3) } },
  { id: 'ob26', nome: 'Balão', dur: 5600, receita: { corpo: 'balanca', cabeca: 'olhaCima', rosto: 'sorriso', fx: ['vento'] },
    faixas: { ...MAO_REPOUSO, ljoBalanco: vai(-10, 10, 8) } },
  { id: 'ob27', nome: 'Varinha de estrela', dur: 4400, receita: { corpo: 'pulinho', rosto: 'piscadinha', fx: ['estrelas', 'brilho'], repeticoes: 2 },
    faixas: { legFR: segura(60, 6), elbowR: segura(40, 12), ljoAbana: vai(-30, 30, 8) } },
  { id: 'ob28', nome: 'Bola de cristal', dur: 5600, receita: { corpo: 'inclina', cabeca: 'olhaBaixo', rosto: 'brilhoOlhos', fx: ['brilho'] },
    faixas: { ...MAO_REPOUSO, ljoPixel: vai(-4, 4, 8) } },
  { id: 'ob29', nome: 'Maracas', dur: 4400, receita: { corpo: 'danca', rosto: 'canta', fx: ['notas'], repeticoes: 8 },
    faixas: { legFR: segura(40, 6), elbowR: segura(40, 12), legFL: segura(40, 6), elbowL: segura(40, 12), ljoBate: vai(-20, 20, 16), ljoAbana: vai(20, -20, 16) } },
  { id: 'ob30', nome: 'Frisbee', dur: 5000, receita: { corpo: 'respira', cabeca: 'olhaRedor', rosto: 'sorrisao' },
    faixas: { legFR: L([[0, 6], [0.1, 40], [0.18, 100], [0.8, 100], [0.88, 40], [1, 6]]), elbowR: segura(20, 12), ljoBolhaX: L([[0, 0], [0.18, 0], [0.4, 80], [0.6, 40], [0.8, 0], [1, 0]]), ljoBolhaY: L([[0, 0], [0.18, 0], [0.35, -50], [0.55, -70], [0.8, 0], [1, 0]]) } },
];

export const ESP_ANIMS_2 = [
  { id: 'la16', nome: 'Dança da vitória', dur: 4600, receita: { corpo: 'danca', bracos: 'maosAlto', rosto: 'sorrisao', fx: ['confete'], repeticoes: 6 }, faixas: { rootRot: vai(-6, 6, 8) } },
  { id: 'la17', nome: 'Estátua grega', dur: 5000, receita: { cabeca: 'olhaLado', rosto: 'orgulhoso', semPiscar: true }, faixas: { legFL: segura(150, 6), elbowL: segura(60, 12), legFR: segura(-20, 6), elbowR: segura(-40, 12), squashY: segura(1.04, 1), moodShy: L([[0, 0], [1, 0]]) } },
  { id: 'la18', nome: 'Agachamento profundo', dur: 5200, receita: { corpo: 'agacha', bracos: 'seguraFrente', rosto: 'focado', fx: ['suor'], repeticoes: 5 } },
  { id: 'la19', nome: 'Saudação ao sol', dur: 6400, receita: { corpo: 'espreguica', bracos: 'levantaAcima', rosto: 'zen', fx: ['brilho'], semPiscar: true }, faixas: { rootRot: L([[0, 0], [0.3, 0], [0.45, 20], [0.65, 20], [0.8, 0], [1, 0]]) } },
  { id: 'la20', nome: 'Passinho', dur: 4200, receita: { corpo: 'dancaSemRitmo', bracos: 'ombros', rosto: 'lingua', repeticoes: 10 }, faixas: { rootX: vai(-6, 6, 10) } },
  { id: 'la21', nome: 'Caratê', dur: 4000, receita: { corpo: 'avanca', bracos: 'soco', rosto: 'fera', fx: ['velocidade'] }, faixas: { jaw: L([[0, 0.3], [0.3, 1], [0.4, 0.3], [0.6, 1], [0.7, 0.3], [0.85, 1], [1, 0.3]]) } },
  { id: 'la22', nome: 'Reverência', dur: 4400, receita: { bracos: 'maoNoPeito', cabeca: 'olhaBaixo', rosto: 'grato' }, faixas: { rootRot: L([[0, 0], [0.3, 0], [0.45, 24], [0.7, 24], [0.85, 0], [1, 0]]) } },
  { id: 'la23', nome: 'Pulo estrela', dur: 3800, receita: { corpo: 'pula', bracos: 'maosAlto', rosto: 'sorrisao', repeticoes: 4 }, faixas: { legBL: vai(0, -24, 8), legBR: vai(0, 24, 8) } },
  { id: 'la24', nome: 'Twist', dur: 4600, receita: { corpo: 'agacha', bracos: 'agita', rosto: 'feliz', repeticoes: 6 }, faixas: { rootRot: vai(-10, 10, 12), squashX: vai(0.94, 1.06, 12, 1) } },
  { id: 'la25', nome: 'Sombra de boxe', dur: 4200, receita: { corpo: 'avanca', bracos: 'soco', cabeca: 'nega', rosto: 'focado', fx: ['suor'] }, faixas: { rootX: vai(-8, 8, 10) } },
  { id: 'la26', nome: 'Chuva de confete', dur: 4600, receita: { corpo: 'pulinho', bracos: 'levantaAcima', cabeca: 'olhaCima', rosto: 'sorrisao', fx: ['confete', 'estrelas'], repeticoes: 2 } },
  { id: 'la27', nome: 'Levitação zen', dur: 6800, receita: { corpo: 'focoFlutua', bracos: 'focoReza', rosto: 'focoOlhosFechados', fx: ['bolhas', 'brilho'], semPiscar: true }, faixas: { rootY: L([[0, 0], [0.4, -30], [0.8, -30], [1, 0]]) } },
  { id: 'la28', nome: 'Herói no vento', dur: 5000, receita: { bracos: 'cintura', cabeca: 'olhaLado', rosto: 'orgulhoso', fx: ['vento'] }, faixas: { squashY: segura(1.05, 1), scale: segura(1.03, 1) } },
  { id: 'la29', nome: 'Pirueta', dur: 3800, receita: { corpo: 'giroLeve', bracos: 'levantaAcima', rosto: 'zen', fx: ['brilho'] }, faixas: { rootY: L([[0, 0], [0.2, -6], [0.8, -6], [1, 0]]) } },
  { id: 'la30', nome: 'Rotina completa', dur: 9000, receita: { rosto: 'orgulhoso', fx: ['brilho', 'suor', 'estrelas'] }, faixas: {
    legFL: L([[0, 6], [0.06, 92], [0.18, 92], [0.22, 22], [0.34, 22], [0.38, -20], [0.5, -20], [0.54, 120], [0.66, 120], [0.7, 60], [0.82, 60], [0.86, 150], [0.96, 150], [1, 6]]),
    elbowL: L([[0, 12], [0.06, 125], [0.18, 125], [0.22, -55], [0.34, -55], [0.38, -60], [0.5, -60], [0.54, 40], [0.66, 40], [0.7, 120], [0.82, 120], [0.86, 30], [0.96, 30], [1, 12]]),
    legFR: L([[0, 6], [0.06, 92], [0.18, 92], [0.22, 22], [0.34, 22], [0.38, -20], [0.5, -20], [0.54, 20], [0.66, 20], [0.7, 60], [0.82, 60], [0.86, 150], [0.96, 150], [1, 6]]),
    elbowR: L([[0, 12], [0.06, 125], [0.18, 125], [0.22, -55], [0.34, -55], [0.38, -60], [0.5, -60], [0.54, 90], [0.66, 90], [0.7, 120], [0.82, 120], [0.86, 30], [0.96, 30], [1, 12]]),
    squashX: L([[0, 1], [0.22, 1], [0.26, 1.12], [0.34, 1.12], [0.38, 1], [1, 1]]), scale: L([[0, 1], [0.06, 1.04], [0.96, 1.04], [1, 1]]) } },
];

export const CENAS_2 = [
  { id: 'ljDanca', nome: 'Aula de dança', dur: 8000, receita: { corpo: 'danca', bracos: 'aponta', rosto: 'sorriso', fx: ['notas'], repeticoes: 8 } },
  { id: 'ljAlongamento', nome: 'Alongamento guiado', dur: 10000, loop: false, receita: { corpo: 'espreguica', bracos: 'alonga', rosto: 'zen', semPiscar: true } },
  { id: 'ljMagica', nome: 'Show de mágica', dur: 7000, receita: { corpo: 'some2', bracos: 'estala', rosto: 'piscadinha', fx: ['estrelas', 'brilho'] } },
  { id: 'ljLeitura', nome: 'Leitura dramática', dur: 7000, receita: { bracos: 'le', cabeca: 'leJunto', rosto: 'chora', objeto: 'livro' } },
  { id: 'ljFlexoes', nome: 'Desafio de flexões', dur: 8000, receita: { corpo: 'flexoes', rosto: 'focado', fx: ['suor'], repeticoes: 8 } },
  { id: 'ljJantar', nome: 'Jantar de gala', dur: 8000, receita: { corpo: 'respira', bracos: 'pegaComida', rosto: 'mastiga', cabeca: 'reto', fx: ['brilho'] } },
  { id: 'ljCoreografia', nome: 'Coreografia viral', dur: 7000, receita: { corpo: 'dancaSemRitmo', bracos: 'agita', rosto: 'lingua', fx: ['notas', 'velocidade'], repeticoes: 10 } },
  { id: 'ljCulinaria', nome: 'Aula de culinária', dur: 8000, receita: { corpo: 'respira', bracos: 'escreve', cabeca: 'olhaBaixo', rosto: 'pensando', fx: ['vapor'] } },
  { id: 'ljQuedaBraco', nome: 'Queda de braço', dur: 6000, receita: { corpo: 'treme', bracos: 'flexUm', rosto: 'fera', fx: ['suor'] } },
  { id: 'ljEstrelas', nome: 'Observação de estrelas', dur: 9000, receita: { corpo: 'boia', bracos: 'aponta', cabeca: 'olhaCima', rosto: 'brilhoOlhos', fx: ['estrelas'] } },
  { id: 'ljFogos', nome: 'Show de fogos', dur: 9000, receita: { corpo: 'pulinho', bracos: 'maosAlto', cabeca: 'olhaCima', rosto: 'sorrisao', fx: ['estrelas', 'confete', 'brilho'], repeticoes: 6 } },
  { id: 'ljCoroacao', nome: 'Coroação', dur: 8000, receita: { corpo: 'evolui', bracos: 'levantaAcima', rosto: 'orgulhoso', fx: ['brilho', 'aura'] } },
  { id: 'ljBanhoOuro', nome: 'Banho de ouro', dur: 8000, receita: { corpo: 'poder', bracos: 'maosAlto', cabeca: 'olhaCima', rosto: 'brilhoOlhos', fx: ['brilho', 'estrelas'] } },
];

export const ROTEIROS_2 = Object.freeze({ danca: 'ljDanca', alongamento: 'ljAlongamento', magica: 'ljMagica', leitura: 'ljLeitura', flexoes: 'ljFlexoes', jantar: 'ljJantar', coreografia: 'ljCoreografia', culinaria: 'ljCulinaria', quedaBraco: 'ljQuedaBraco', estrelas: 'ljEstrelas', fogos: 'ljFogos', coroacao: 'ljCoroacao', banhoOuro: 'ljBanhoOuro' });

/** Todos os itens desta leva, na ordem das categorias. */
export const ITENS_2 = [
  ...VISUAIS_2, ...COMIDAS_2, ...OBJETOS_ITENS_2, ...DECORACOES_2, ...ANIMACOES_2,
  ...PODERES_2, ...ATIVIDADES_2, ...CUIDADOS_2, ...COLECIONAVEIS_2, ...LENDARIOS_2,
];
