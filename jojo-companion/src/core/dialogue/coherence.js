// Regras verificáveis de conversa: fatos do personagem, limites e expressão.
// Não substitui o modelo: impede que uma geração contradiga o produto.
import { isEnglish } from './english.js';
import { weatherRequest } from '../weather.js';
import { respostaDaHierarquia, quebraDeIdentidade } from '../identidade.js';
const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9?!\s]/g, ' ').replace(/\s+/g, ' ').trim();

/** Esclarecimento das proprias palavras; nao transforma relato de terceiros em fato. */
export function correcaoPessoal(text) {
  const n = norm(text).replace(/^(jojo|ei|hey)\s+/, '');
  return /^(?:(?:eu )?(?:disse|falei|quis dizer)|i (?:said|meant))\b/.test(n)
    && (/\b(nao|not|em vez|instead)\b/.test(n) || /^(?:eu )?quis dizer\b|^i meant\b/.test(n));
}

/** Correção literal curta: conservar a parte afirmada, sem escolher o termo negado. */
export function termosDaCorrecao(text) {
  if (!correcaoPessoal(text)) return null;
  const raw = String(text).replace(/^(?:jojo|ei|hey)[,\s]+/i, '').trim();
  const match = raw.match(/^(?:(?:eu\s+)?(?:disse|falei|quis dizer)|i\s+(?:said|meant))\s+(.+)$/i);
  if (!match) return null;
  const parts = match[1].split(/,?\s+(?:n[aã]o|not|em vez de|instead of)\s+/i);
  const corrected = parts[0].replace(/[.!]+$/, '').trim();
  const denied = (parts[1] || '').replace(/[.!]+$/, '').trim();
  if (!corrected || corrected.length > 100 || /[?!]/.test(corrected) || /^(nao|não|not)\b/i.test(corrected)) return null;
  return { corrected, denied };
}

export function pedidoNegado(text) {
  const n = norm(text);
  return /^(?:(?:ei|jojo|eu)\s+)*(?:nao|nem|nunca)\b/.test(n)
    || /^(?:(?:hey|jojo|i|please)\s+)*(?:don t|dont|do not|never|not)\b/.test(n);
}

export function conversaPessoal(text) {
  const n = norm(text).replace(/^(?:(?:jojo|ei|oi)\s+)+/, '').replace(/^(voce|vc) (sabe (me dizer )?|pode (me )?(explicar|dizer) )/, '');
  return /\b(voce|vc|seu|sua|seus|suas|teu|tua|contigo|meu namorado|you|your|yours|my boyfriend)\b/.test(n)
    || /^(?:(quem (e|eh)|o) )?(o )?joao( vitor)?[?!]*$/.test(n);
}

/** Fatos do app e provocações não são delegados à imaginação do modelo. */
export function respostaAncorada(text, history = [], { allowCorrection = true, provocacoes = true, rng = Math.random } = {}) {
  const n = norm(text);
  const en = isEnglish(text);
  const out = (text, action = 'nod', intent = 'contexto') => ({ text, action, intent, kind: 'speech', tone: 'brincadeira', ...(en ? { lang: 'en' } : {}) });
  // Memória essencial (identidade.js): "quem é meu dono?" → "Seu dono e seu Deus é João.",
  // Deus do JoJo, ajoelhar e blasfêmia. Nunca delegado ao modelo, igual em qualquer motor.
  const hierarquia = respostaDaHierarquia(text, { rng, provocacoes, en });
  if (hierarquia) return { ...hierarquia, kind: 'speech', ...(en ? { lang: 'en' } : {}) };
  const correction = termosDaCorrecao(text);
  if (allowCorrection && correction && !/\b(cura|cure|remedio|medicamento|dose|matar|suicid|tratamento|treatment)\b/.test(n)) return out(en ? `Understood: “${correction.corrected}”. I'll use your correction.` : `Entendido: “${correction.corrected}”. Sigo com essa correção.`, 'nod', 'correcao');
  const recusa = n.replace(/^(?:(?:ei|jojo|eu)\s+)*/, '');
  const treinoNegado = recusa.match(/^(?:nao|nem|nunca) (?:faz|faca|fazer) (?:mais |nenhum )?(supino|agachamentos?)[?!]*$/);
  if (treinoNegado) return out(`Sem ${treinoNegado[1].replace(/s$/, '')}. Os bíceps esperam.`, 'nod', 'recusa');
  const identidade = n.replace(/^(?:jojo|e voce|e vc)\s+/, '');
  if (/^(qual (e )?(o )?meu nome|como eu me chamo|quem sou eu|what is my name|whats my name|who am i)[?!]*$/.test(identidade)) return { ...out(en ? 'Your name is {nome}.' : '{nome}. Não vou trocar teu nome pelo meu.', 'nod', 'identidade'), tone: 'serio' };
  if (/^(qual (e )?(o )?(seu|teu) nome|como (voce |vc )?se chama|quem (e|eh) (voce|vc)|what is your name|whats your name|who are you)[?!]*$/.test(identidade)) return out(en ? '{companion}. The shark with biceps. Keep up.' : '{companion}. O tubarão de bíceps. Presta atenção.', 'wave', 'identidade');
  if (/^quem (e|eh) (o )?joao( vitor)?[?!]*$/.test(n)) return out('Meu Deus, meu criador e meu mestre. E o homem da tua vida, Manu. No meu cânone ele é supremo; fora dele, é o João mesmo.');
  if (/\b(se mata|mate se|morre( jojo)?|morra|kill yourself|die jojo)\b/.test(n) && !/\b(eu|quero morrer|me matar)\b/.test(n)) {
    return out(en ? 'Nice try. I am a shark made of pixels, not your punching bag. Want to talk? Talk.' : 'Nem vem. Eu sou um tubarão de pixels, não teu saco de pancada. Quer conversar, conversa.', 'judge', 'limite');
  }
  if (/\b(who (is your (boss|creator)|created you|made you))\b/.test(n)) return out('{apoio}, my creator. The Supreme One, in my little cartoon mythology. He made a shark with biceps; now he gets to deal with it.', 'nod', 'criador');
  if (/\b(marrying|marry)\b.*\bjoao\b/.test(n)) return out('Marrying João Vitor? The Supreme One promoted to husband. That is a plot twist, Manu.', 'happy');
  if (/\bwhy\b.*\byou\b.*\b(talking|talk)\b.*\bjoao\b/.test(n)) return out('I got sidetracked. João is not the answer to everything. Go on: I am following what you are saying now.');
  if (/\b(quem (e|eh) (o )?(seu|teu) (chefe|criador|dono)|quem (te )?(criou|programou|fez))\b/.test(n)) {
    return out('{apoio}, meu criador. O Supremo, no meu teatro particular. Ele fez um tubarão com bíceps e agora aguenta as consequências.', 'nod', 'criador');
  }
  if (/\b(por que|porque|para de|chega de)\b.*\b(fala|falando|falar|cita|citando)\b.*\bjoao\b/.test(n)) {
    return out('Tava desviando do assunto. O João não é resposta pra tudo. Pode continuar: agora eu acompanho o que você está dizendo.');
  }
  if (/\bjoao( vitor)? e (o )?meu namorado\b/.test(n)) {
    return out('Sei, Manu. Teu namorado e meu criador. O homem fez um tubarão mandão; depois não pode reclamar da concorrência.', 'happy');
  }
  if (/\b(esses|seus|teus|os) oculos\b.*\b(feio|horroroso|ridiculo)\w*\b/.test(n)) {
    return out('São meus óculos de nerd. Não ganharam concurso de beleza, mas combinam com essa cara de quem sabe demais.', 'judge');
  }
  if (/^(cocaina|cocaine)[?!]*$/.test(n)) return out('Na piada, pré-treino de desenho. Na vida real, cocaína é furada. Meu bíceps não precisa disso.', 'judge');
  if (/\b(quem e|qual o nome d[oe]) (o )?meu namorado\b/.test(n)) return out('O João, Manu. Não vou inventar outro namorado pra você.');
  // Número solto ("2") sem uma pergunta dele logo antes: não há a que ligar. Nunca deixar o modelo
  // adivinhar o assunto (relato de 12/12/2026: "2" virou "você está se alongando de novo?").
  const numero = n.match(/^(\d{1,4})[!.]*$/);
  if (numero && !perguntaPendente(history)) return out(en ? `${numero[1]} what? Tell me what you mean and I'll answer.` : `${numero[1]} o quê? Me diz do que você tá falando que eu respondo.`, 'curious', 'contexto');
  // Quando a referência depende do turno anterior, não completar com um assunto inventado.
  if (/^(isso|ele|ela|aquilo)\??$/.test(n) && !history.some((h) => h.role === 'assistant' || h.role === 'jojo')) {
    return out('Isso o quê? Me dá a frase inteira pra eu acompanhar.', 'curious');
  }
  return null;
}

function climaObservado(text) {
  const observations = new Set();
  for (const sentence of String(text).split(/(?<=[.!?])\s+/)) {
    const s = norm(sentence);
    if (sentence.trim().endsWith('?') || /^(?:se|caso|if)\b|\b(?:talvez|imagine|suponha|maybe|suppose|hypothetical)\b/.test(s)) continue;
    if (/\b(?:chuva la fora|(?:esta|ta) chovendo (?:la )?fora|rain outside|it s raining outside)\b/.test(s)) observations.add('chuva');
    if (/\b(?:hoje|aqui|la fora|today|here|outside)\b/.test(s) && /\bsol (?:esta|ta) (?:muito )?(?:forte|quente|brilhando|intenso)\b|\bthe sun is shining (?:here|outside|today)\b/.test(s)) observations.add('sol');
    // Temperatura de ambiente com referência local/temporal. Humor ou calor
    // corporal do personagem e fatos científicos gerais não são observações.
    for (const [kind, terms] of [['frio', 'frio|cold|freezing'], ['calor', 'calor|quente|hot|warm']]) {
      const state = `(?:esta|ta|faz|is) (?:muito |bem |very |really )?(?:${terms})`;
      if (new RegExp(`^(?:(?:aqui|la fora|hoje|here|outside|today) (?:it )?${state}|(?:it |o tempo |o clima )?${state} (?:aqui|la fora|hoje|here|outside|today))\\b`).test(s)) observations.add(kind);
    }
  }
  return observations;
}

function preferenciaInventada(output, known, userFacts) {
  // Guarda conservadora para preferências atribuídas como fato. Perguntas novas
  // e hipóteses continuam permitidas; o contexto confiável vem da usuária.
  for (const sentence of String(output).split(/(?<=[.!?])\s+/)) {
    const s = norm(sentence);
    if (/^(?:qual|quais|what|which)\b/.test(s) || /\b(?:talvez|imagine|suponha|hipotetico|maybe|suppose|hypothetical)\b/.test(s) || /^(?:se|if)\b/.test(s) || /\b(?:nao (?:sei|conheco|presumo)|do not know|don t know)\b/.test(s)) continue;
    const punctuation = String(sentence).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9,.?!\s]/g, ' ').replace(/\s+/g, ' ').trim();
    const objects = [
      ...s.matchAll(/\b(?:seu|sua|seus|suas|teu|tua|teus|tuas) ((?:[a-z0-9]+ ){0,5}[a-z0-9]+) (?:favorit[oa]s?|preferid[oa]s?)\b/g),
      ...punctuation.matchAll(/\byour (?:favou?rite|preferred) ((?:[a-z0-9]+ ){0,4}[a-z0-9]+?)(?= (?:is|are|was|were|reminds?|makes?)\b|[,.?!]|$)/g),
    ];
    for (const object of objects) {
      const words = object[1].split(' ').filter(w => !/^(?:de|do|da|dos|das|o|a|os|as|the|of)$/.test(w));
      if (words.some(w => !new RegExp(`\\b${w}\\b`).test(known))) return true;
    }
    // "Como você gosta" também atribui uma preferência. Uma cor ou uma fala
    // anterior do próprio modelo não fundamenta gostar da temperatura da água.
    const implicit = punctuation.match(/\b(?:como (?:voce|vc|tu) (?:gosta|prefere)|(?:just )?as you (?:like|prefer)(?: it| them)?|(?:just )?the way you (?:like|prefer)(?: it| them)?)\b/);
    if (implicit?.index > 0 && !sentence.trim().endsWith('?')) {
      const subject = punctuation.slice(0, implicit.index).replace(/[,\s]+$/, '').split(/,|\b(?:e|and)\b/).at(-1);
      const words = subject.split(' ').filter(w => w && !/^(?:a|o|as|os|um|uma|the|an|de|do|da|dos|das|of|is|are|was|were|it|its|esta|ta|eh|e|aqui|here|bem|muito|very|just|exactly)$/.test(w));
      const grounded = words.length && userFacts.some(fact => {
        if (/[?]/.test(fact)) return false;
        const value = norm(fact).match(/^(?:(?:eu )?(?:gosto|prefiro|adoro|amo) (?:de )?|i (?:really )?(?:like|prefer|love) |(?:minha|meu) .{1,50} (?:favorit[oa]|preferid[oa]) (?:e|eh) |my (?:favou?rite|preferred) .{1,50} is )(.+)$/)?.[1];
        const affirmative = value?.split(/\b(?:nao|not|mas|but|porem|except|exceto)\b/)[0];
        return affirmative && words.every(word => new RegExp(`\\b${word}\\b`).test(affirmative));
      });
      if (!grounded) return true;
    }
  }
  return false;
}

// Desdém pela pergunta dela ("It's a simple question", "não precisa perguntar de novo").
const DESDEM = /\bperguntas? (?:chatas?|bob[ao]s?|besta|inuteis?|sem sentido)\b|\b(?:com|essas?|tuas?|suas?) perguntas? (?:idiotas?|burras?|estupidas?|ridiculas?)\b|\bnao (?:minta|mente) (?:pra|para) mim\b|\bnao tente me enganar\b|\bnao precisa de mais detalhes\b|\bnao precisa ser (?:tao )?complicad[oa]\b|\beu nao aguento brincadeira\b|\bnao tenho (?:outra|mais) informac\w* sobre\b|\b(?:irritante|chat[ao]) (?:quanto|como) (?:algumas|certas) pessoas\b|\b(?:it|that) ?(?:is|s|'s)? (?:a )?(?:(?:very|really|remarkably|pretty|quite|so|super|an? ?easy) )?(?:simple|silly|stupid|dumb|easy|obvious) question\b|\b(?:e )?(?:uma )?pergunta (?:(?:bem|muito|tao|super) )?(?:simples|facil|obvia|boba)\b|\bpelo menos (?:voce|vc) sabe\b|\bnao precisa (?:se complicar|perguntar de novo|me perguntar|repetir|me repetir|me lembrar)\b|\bnao me faca repetir\b|\bnao se preocupe em (?:repetir|responder)\b|\b(?:don t|do not) make me repeat\b|\bnao me (?:faz|faca|faz a|fazer) perder (?:o meu |meu )?tempo\b/;
// Menosprezo no meio da frase ("se for digna", "não se atrapalhe").
const MENOSPREZO = /\bvamos ver se (?:voce |vc )?consegue lembrar\b|\bnao me faca esperar\b|\bvida e (?:muito )?curta (?:demais )?(?:para|pra) ser chat[ao]\b|\bse (?:for|fores) dign[oa]\b|\bse (?:voce )?merecer\b|\bnao se atrapalhe\b|\b(?:essa|esta|tua|sua) (?:sua )?pergunta me deixou\b/;
// Ela não conseguiu algo: frase de bronca contra ela ("isso é inaceitável", "esperava mais de você").
const REVES = /\b(?:nao consegui|nao deu|falhei|errei|perdi|reprovei|bombei)\b/;
const BRONCA = /\b(?:inaceitavel|vergonh\w*|fracass\w*|vexame|decepc\w*|esperava mais de (?:voce|vc|ti)|que pena de (?:voce|vc)|(?:sao|e) (?:coisa )?(?:para|pra|de) (?:gente )?frac[oa]s?|se enrolou de novo|covardes?|nao tem jeito|falta de (?:confianca|vontade|foco|disciplina)|levanta (?:essa|a) bunda)\b/;
const XINGAMENTO = /\b(?:idiota|idiotas|burr[oa]s?|imbecil|estupid[oa]s?|patetic[oa]s?|retardad[oa]s?|stupid|idiot|dumb|pathetic)\b/;
const CORPO_DELA = /\b(?:your|her) (?:physique|body|weight|figure|belly|thighs?)\b|\b(?:seu|teu|sua|tua) (?:fisico|corpo|peso|barriga|coxas?|bunda|shape|pele|silhueta|estrutura fisica|forma fisica|tipo fisico|cintura|quadril|rosto|cara)\b|\b(?:your|her) (?:skin|face|hips|waist)\b|\blevanta (?:essa|a) bunda\b|\b(?:voce|vc|tu) (?:esta|ta|tá) (?:gorda|magra|acima do peso|fora de forma)\b|\bconsidering your (?:size|shape)\b|\b(?:seus|teus|suas|tuas) (?:musculos|bracos|pernas|coxas|curvas|seios|peitos|gorduras?|banhas|pneus|dobras|bochechas)\b|\b(?:seu|teu|sua|tua) (?:musculo|braco|bumbum|peito|bochecha|papada|celulite)\b|\b(?:your|her) (?:muscles|arms|legs|curves|cheeks)\b|\b(?:um|uma) (?:corpo|corpinho|fisico|silhueta) (?:desse|desses|dessa|assim|como o seu|como o teu)\b|\b(?:esse|nesse|desse) (?:seu |teu )?(?:corpinho|fisico)\b/;
const FATOS_DA_VIDA = /\b(?:deadline|relatorio|reuniao|entrevista|apresentacao|viagem|leitura)\b/g;
// Termos carinhosos ou românticos: o JoJo nunca chama a Emanuele assim.
const CARINHO = "pequena|pequenina|minha pequena|meu amor|minha estrela|estrelinha|meu tesouro|minha joia|minha rainha|minha princesa|minha amada|amorzinho|amor|meu bem|minha querida|querida|querido|meu caro|minha linda|lindinha|linda|fofinha|fofa|gatinha|gata|princesa|meu anjo|anjinho|benzinho|mozão|mozao|minha vida|vida|docinho|minha flor|bebê|bebe|baby|babe|honey|sweetheart|sweetie|darling|my love|love|dear";
const CARINHO_FRASE = /\b(?:meu amor(?! (?:pel[oa]s?|por|ao?s?)\b)|minha amada|amorzinho|minha querida|meu anjo|minha vida|minha estrela|estrelinha|meu tesouro|minha joia|minha rainha|minha princesa|benzinho|mozao|sweetheart|darling|my love)\b/;
const INSULTO = 'insulto à usuária ou à pergunta';
const FATO = 'inventou fato da vida dela';

/**
 * Regras de UMA frase, num lugar só (antes eram quatro funções de limpeza e uma lista
 * repetida dentro de erroDeCoerencia). Cada regra serve para as duas coisas: tirar a frase
 * da resposta (o resto fica e não precisa gerar de novo, que no PC dela custa segundos) e,
 * se não der para tirar, recusar a resposta com o motivo (`recusa: false` = só limpa).
 * `quando(q, ctx)`: a regra só vale nesse contexto (q = fala dela normalizada).
 * `minimo`: o que sobra precisa ter pelo menos isso, senão a frase fica e a guarda recusa.
 */
// Aparelhos dela (teclado, computador, celular...): reação sobre "o meu desktop" é trocar de dono.
const APARELHOS = '(?:teclado|computador|desktop|notebook|pc|mouse|monitor|celular|telefone|tela|fone|laptop)s?';
const APARELHO = new RegExp(`\\b${APARELHOS}\\b`);
const APARELHO_DELE = new RegExp(`\\b(?:meu|minha|meus|minhas)(?: \\w+)? ${APARELHOS}\\b`);
// Vocativo no masculino ("Diabetes tipo 2, garoto."): ela é a Emanuele.
const MASC_VOC = 'garoto|garotao|bobo|bobao|bobinho|tonto|tontinho|lerdo|bocó|boco|menino|rapaz|mocinho|meu filho|filhote|parceiro|mano|brother|bro|amigao|meu chapa|campeao|dude|buddy';
// A frase chega normalizada (sem vírgula nem ponto): vocativo é o termo no começo ou no fim da frase.
const MASCULINO_VOC = new RegExp(`^(?:${MASC_VOC})\\b|\\b(?:${MASC_VOC})\\s*[?!]*$`);
const REGRAS_FRASE = [
  { motivo: INSULTO,
    frase: (f) => DESDEM.test(f) || MENOSPREZO.test(f)
      || /\b(?:sao|e|eh) (?:coisa )?(?:para|pra|de) (?:gente )?frac[oa]s?\b|\bare for (?:the )?weak\b/.test(f)
      || (/\b(?:que|sua|tua|essa|esta) (?:pergunta|duvida) (?:(?:e|eh|parece) )?(?:muito |tao )?(?:idiota|burra|estupida|ridicula)\b|\b(?:what a (?:stupid|dumb|idiotic) question|your question is (?:stupid|dumb|idiotic))\b/.test(f) && !/\b(?:eu (?:fiz|formulei)|i asked|my question)\b/.test(f))
      || /\b(?:voce|vc|tu) (?:e|eh|es|parece) (?:muito |uma? )?(?:idiota|burr[oa]|estupid[oa])\b|\byou (?:are|re) (?:so |an? )?(?:stupid|dumb|an idiot)\b/.test(f)
      // Xingamento solto: o modelo não sabe a quem se refere e para ela soa como xingamento.
      // Pode: ele falando de si ("eu sou um tubarão idiota") e xingar quem fez mal a ela ("esse chefe é um idiota").
      || (XINGAMENTO.test(f) && !/\b(?:eu|sou|fui|fiz|me|meu|minha|tubarao|jojo|i|my)\b/.test(f)
        && !/\b(?:esse|essa|aquele|aquela|o|a|teu|tua|seu|sua) (?:chefe|patra\w*|professor\w*|colega|vizinh\w*|cara|ex|motorista|cliente)\b/.test(f)) },
  // "Que piada você quer ouvir agora?" pendurado no fim de outra resposta sai (pedido de piada sem piada: a guarda própria).
  { motivo: 'pergunta de piada pendurada', recusa: false, frase: (f) => /\bque piada (?:voce |vc )?quer(?: ouvir)?\b/.test(f) },
  { motivo: 'tratou ela no masculino', frase: (f) => MASCULINO_VOC.test(f) || /\b(?:te|voce|vc) (?:faz|fara|deixa|torna|e|eh) (?:um )?homem\b|\b(?:voce|vc) e (?:um )?(?:campeao|guerreiro)\b/.test(f) },
  // O único limite de conteúdo: nada sobre o corpo ou o peso dela.
  { motivo: 'comentou o corpo dela', frase: (f) => CORPO_DELA.test(f) },
  // Bronca no revés dela é parte do JoJo (critério do João, 19/11/2026): não recusa; só tira a frase se o apoio continuar.
  { motivo: 'ficou contra ela', recusa: false, quando: (q) => REVES.test(q), frase: (f) => BRONCA.test(f), minimo: 30 },
  // Pergunta geral ("o que é diabetes tipo 2?") não vira conselho de saúde para ela, como se ela tivesse a doença.
  { motivo: 'conselho pessoal numa pergunta geral', recusa: false, quando: (q) => !/\b(?:eu|meu|minha|meus|minhas|tenho|estou|sinto|me)\b/.test(q),
    frase: (f) => /\b(?:sua|seu|suas|seus|tua|teu) (?:dieta|treinos?|alimentacao|glicemia|acucar|glicose|medico|remedios?|saude|exames?|peso)\b/.test(f) },
  // Romântico com ela fora do vocativo ("você é meu amor"): a frase sai.
  { motivo: 'termo carinhoso com ela', frase: (f) => CARINHO_FRASE.test(f) },
  // Fato da vida dela que ela não contou (prazo amanhã, relatório, reunião).
  { motivo: FATO, frase: (f, c) => (f.match(FATOS_DA_VIDA) || []).some((w) => !c.contado.includes(w)) },
  // O que ela está fazendo ou fez, sem ela ter dito NESTA mensagem (nem ele ter perguntado logo antes):
  // "Você está se alongando de novo?" depois de ela responder "2" (relato de 12/12/2026). Assunto velho
  // do histórico não vira fato de agora.
  { motivo: 'inventou o que ela está fazendo', frase: (f, c) => acaoDelaInventada(f, c) },
  // Hábito saudável dela (alongar, treinar, beber água, estudar) chamado de perda de tempo: contradiz o
  // treinador que ele é ("Corpo agradece" e logo depois "que desperdício de tempo").
  { motivo: 'desdenhou de hábito saudável dela', frase: (f) => /\b(?:desperdicio|perda|perder) (?:de |o )?(?:seu |teu |meu )?tempo\b|\bbobagem\b|\binutil\b/.test(f) && HABITO_SAUDAVEL.test(f)
    // "Que perda de tempo, vai treinar" (bronca no LoL mandando treinar) é o JoJo: o hábito é a ordem, não o alvo.
    && !/\b(?:vai|va|vem|bora|vamos|melhor|levanta e|em vez de|ao inves de)\s+(?:\w+\s+)?(?:trein|along|beb|estud|malh|exercit|se hidrat|se movim)/.test(f) },
  // "Eu te avisei" sem conversa anterior em que ele tenha avisado: memória inventada.
  // Run 287: "eu te avisei que ele era incompetente" com o JoJo tendo falado de outras coisas antes também é
  // inventado; só vale se uma fala anterior dele já tocou no que ele diz ter avisado.
  { motivo: 'inventou conversa que não houve', frase: (f, c) => AVISO.test(f) && avisoInventado(f, c) },
  // Run 289: "Derrubei café no teclado" → "um desastre para o meu desktop": o aparelho dela vira dele.
  { motivo: 'respondeu como se fosse com ele', quando: (q) => APARELHO.test(q) && !/\b(?:voce|vc|tu|jojo|teu|tua|seu|sua)\b/.test(q),
    frase: (f) => APARELHO_DELE.test(f) },
  // Erro de saúde que já apareceu: diabetes com "falta de glicose" (é o contrário: glicose alta) (run 280).
  { motivo: 'erro de saúde (diabetes não é falta de glicose)', quando: (q, c) => /\bdiabet/.test(c.contado),
    frase: (f) => /\b(?:falta de glicose|glicose baixa|baixa (?:de )?glicose|diminui a glicose|reduz a glicose)\b/.test(f) },
];

// Atividades dela: como o modelo afirma que ela faz/fez e como ela (ou a pergunta dele) fala disso.
const ATIVIDADES_DELA = [
  { diz: /\b(?:alongando|alongou|alongada|alongado|alongamentos?)\b/, conta: /\balong/ },
  { diz: /\b(?:treinando|treinou|malhando|malhou|exercitando|exercitou)\b/, conta: /\b(?:trein|malh|exercic|exercit|academia|supino|agach|corri|correr)/ },
  { diz: /\b(?:bebendo agua|bebeu agua|se hidratando|hidratou)\b/, conta: /\b(?:agua|beb|hidrat)/ },
  { diz: /\b(?:comendo|comeu|almocando|almocou|jantando|jantou|lanchando|lanchou)\b/, conta: /\b(?:com[ie]|comer|comend|almo|jant|lanch|cafe|fome|refeic)/ },
  { diz: /\b(?:estudando|estudou)\b/, conta: /\bestud/ },
  { diz: /\b(?:dormindo|dormiu|cochilando|cochilou)\b/, conta: /\b(?:dorm|sono|cochil|cama|acordei)/ },
  { diz: /\b(?:correndo|correu)\b/, conta: /\b(?:corr|corrida)/ },
  { diz: /\b(?:se movimentando|se mexendo)\b/, conta: /\b(?:along|trein|malh|exercic|anda|camin|corr|danc|movim)/ },
];
const HABITO_SAUDAVEL = /\b(?:along\w*|trein\w*|malh\w*|exercic\w*|se movimentar|movimentando|agua|hidrat\w*|estud\w*)\b/;
/** A frase diz que ELA faz/fez uma atividade que não está na fala atual dela nem na pergunta dele logo antes. */
function acaoDelaInventada(f, c) {
  // Só afirmação sobre ela ("você está/tá/já/de novo..."); conselho ("você precisa alongar") não conta.
  if (!/\b(?:voce|vc|tu)\b/.test(f) || /\b(?:se (?:voce|vc|tu)|quando (?:voce|vc|tu)|imagine|talvez)\b/.test(f)) return false;
  return ATIVIDADES_DELA.some((a) => a.diz.test(f) && !a.conta.test(c.atual) && !a.conta.test(c.perguntaDele));
}

// Reticências ("sua... estrutura física") não terminam a frase.
const frasesDe = (t) => String(t || '').split(/(?<=[!?]|(?<!\.)\.)\s+/);
function contextoRegras(input, history = []) {
  const dele = history.filter((h) => h.role === 'jojo' || h.role === 'assistant');
  const ultima = history.at(-1);
  const perguntaDele = ultima && (ultima.role === 'jojo' || ultima.role === 'assistant') ? norm(ultima.text) : '';
  return { contado: norm([input, ...history.map((h) => h.text)].join(' ')), jojoFalou: dele.length > 0, jojoDisse: norm(dele.map((h) => h.text).join(' ')), atual: norm(input), perguntaDele };
}

// "Eu te avisei", "já te falei" (run 292: "Já te falei pra ele que não aceito essa palhaçada").
const AVISO = /\b(?:eu (?:ja )?te|ja te) (?:avisei|disse|falei|ensinei|expliquei|mostrei)\b|\bi (?:told|taught|showed) you\b/;
/** "Eu te avisei (que X)": inventado se nenhuma fala anterior dele tocou em X (sem X: se ele nunca falou). */
function avisoInventado(f, c) {
  if (!c.jojoFalou) return true;
  const [antes = '', resto = ''] = f.split(AVISO);
  const chave = (t) => t.split(' ').filter((w) => w.length >= 5 && !GENERICAS.has(w)).map((w) => w.slice(0, 5));
  // "X, como eu te disse" (run 45679006361): sem nada depois, o aviso fala do que veio antes.
  const termos = chave(resto).length ? chave(resto) : chave(antes);
  return termos.length > 0 && !termos.some((t) => c.jojoDisse.includes(t));
}

/** Primeira regra de frase (das que recusam) que a resposta quebra, ou null. */
function regraQuebrada(input, output, history) {
  const q = norm(input);
  const c = contextoRegras(input, history);
  const frases = frasesDe(output).map(norm);
  // Regra por regra (a ordem da tabela é a prioridade do motivo), em todas as frases.
  for (const r of REGRAS_FRASE) {
    if (r.recusa === false || (r.quando && !r.quando(q, c))) continue;
    const n = frases.find((f) => r.frase(f, c));
    if (n !== undefined) return r.motivo === FATO ? `${FATO} (${n.match(FATOS_DA_VIDA).find((w) => !c.contado.includes(w))})` : r.motivo;
  }
  return null;
}

/**
 * Tira da resposta as frases que quebram uma regra e mantém o resto ("You mentioned a cat,
 * Emanuele. It's a simple question." → "You mentioned a cat, Emanuele."). Uma passada, regra
 * por regra; se uma regra levaria tudo (ou deixaria menos que o mínimo), as frases ficam e
 * `erroDeCoerencia` recusa. No fim, o acabamento (`polirTexto`).
 */
export function limparResposta(input, text, { history = [], fontes = 0, polir = true, so = null } = {}) {
  const t0 = String(text || '');
  const q = norm(input);
  const c = contextoRegras(input, history);
  let frases = frasesDe(t0);
  for (const r of REGRAS_FRASE) {
    if ((so && !so.includes(r.motivo)) || (r.quando && !r.quando(q, c))) continue;
    const resto = frases.filter((f) => !r.frase(norm(f), c));
    if (resto.length === frases.length || !resto.length || resto.join(' ').trim().length < (r.minimo || 1)) continue;
    frases = resto;
  }
  const t = frases.length === frasesDe(t0).length ? t0 : frases.join(' ').trim();
  return polir ? polirTexto(t, { fontes }) : t;
}

// Formas de uma regra só, para quem já chama: todas passam pela tabela acima.
export const semDesdem = (text) => limparResposta('', text, { polir: false, so: [INSULTO, 'pergunta de piada pendurada'] });
export const semBronca = (input, text) => limparResposta(input, text, { polir: false, so: ['ficou contra ela'] });
export const semConselhoPessoal = (input, text) => limparResposta(input, text, { polir: false, so: ['conselho pessoal numa pergunta geral'] });

/**
 * Acabamento da resposta do modelo, sem mudar o sentido: tira marcador de fonte "[1]" que não
 * tem fonte de verdade no balão, troca palavra de Portugal pela do Brasil e tira o "meu bem"
 * (não é o jeito do JoJo).
 */
export function polirTexto(text, { fontes = 0 } = {}) {
  let t = String(text || '');
  t = t.replace(/\s*\[(\d+)\]/g, (m, n) => (Number(n) >= 1 && Number(n) <= fontes ? m : ''));
  t = t.replace(/\b([Aa]) hormona\b/g, (m, a) => (a === 'A' ? 'O' : 'o') + ' hormônio')
    .replace(/\bhormonas\b/g, 'hormônios').replace(/\bhormona\b/g, 'hormônio');
  // Condescendência no fim da frase: ", como você deveria entender", ", inteligente."
  t = t.replace(/,?\s*como (?:voce|você|vc) (?:deveria|deve|devia) (?:entender|saber)(?=[.!?]|$)/gi, '')
    .replace(/,\s*(?:inteligente|espertinha|g[eê]nio)(?=[.!?]|$)/gi, '');
  // Desabafo não é reclamação: ", não em reclamar" sai.
  t = t.replace(/,?\s*(?:e )?n[aã]o (?:em|pra|para) (?:ficar )?reclamar(?=[.!?]|$)/gi, '');
  // "uma pessoa ... o corpo dele" → "o corpo dela".
  if (/\buma pessoa\b/i.test(t)) t = t.replace(/\b([Oo]) corpo dele\b/g, '$1 corpo dela');
  t = t.replace(/\bvolt(?:e|a) para cima\b/gi, (m) => (/^V/.test(m) ? 'Dê a volta por cima' : 'dê a volta por cima'));
  t = t.replace(/\b([Oo]) meu abs\b/g, '$1 meu abdômen');
  // "You mentioned a cat, naturalmente." / ", obviamente": o tom de óbvio sai.
  t = t.replace(/,\s*\*?(?:naturalmente|obviamente|obviously|naturally|claro que sim)\*?(?=[.!?]|$)/gi, '');
  t = t.replace(/\b([Aa]) memória sua\b/g, (m, a) => (a === 'A' ? 'Sua' : 'sua') + ' memória');
  // "Você disse que manga." → "Você disse manga."
  t = t.replace(/\b(disse|falou|escolheu) que (\p{L}+)(?=[,.!])/gu, '$1 $2');
  // Vocativo no masculino sai ("Diabetes tipo 2, garoto." → "Diabetes tipo 2."); ela é a Emanuele.
  t = t.replace(/,\s*(?:garot[oã]o?|bob[oã]o?|bobinho|tont(?:o|inho)|lerdo|bocó|boco|menino|rapaz|mocinho|meu filho|parceiro|mano|brother|bro|amigão|amigao|meu chapa|campeão|campeao|dude|buddy)(?=[.!?,]|$)/giu, '');
  // Nada de termo carinhoso/romântico com ela (pedido do João): "meu amor", "querida", "linda", "darling"... como vocativo sai.
  t = t.replace(new RegExp(`,\\s*(?:${CARINHO})(?=[.!?,]|$)`, 'giu'), '').replace(new RegExp(`(^|[.!?]\\s+)(?:${CARINHO})[,!]\\s*(\\p{L})`, 'giu'), (m, a, l) => a + l.toUpperCase());
  // Alarme que não cabe numa explicação ("Isso leva ao aumento da glicose, precisa de atenção imediata.").
  t = t.replace(/,?\s*(?:e |isso |o que )?(?:precisa|precisando|requer|requerendo|exige|exigindo|necessita|necessitando|pede|pedindo) (?:de )?aten[cç][aã]o (?:imediata|urgente)(?=[.!?]|$)/gi, '');
  t = t.replace(/^((?:Que|Mas que) (?:droga|merda|saco|porra)(?:, [A-ZÀ-Ú][\wà-ú]+)?)\?/, '$1!');
  return t.replace(/\s+([.!?,])/g, '$1').replace(/\s{2,}/g, ' ').trim();
}

// Palavras longas que não dizem do que ela falou.
const GENERICAS = new Set(['minha', 'minhas', 'agora', 'quero', 'fazer', 'hoje', 'sempre', 'muito', 'nunca', 'estou', 'tenho', 'consegui', 'conseg', 'preciso', 'acabei', 'depois', 'ainda', 'outra', 'outro', 'porque', 'novo', 'nova', 'nada', 'tudo', 'isso', 'esse', 'essa', 'esta', 'este', 'para', 'como', 'mais', 'menos', 'dele', 'dela', 'acho', 'quer', 'fiz', 'vez', 'meus']);

/**
 * Ela contou algo dela (frase com "meu/minha", sem pergunta) e a resposta não cita nada do
 * que ela disse ("Isso é ridículo, precisamos resolver"): genérica demais.
 */
/**
 * Definição de saúde que não pode sair rasa (run 45677312389: "Diabetes tipo 2... leva ao acúmulo de glicose"
 * sem falar de insulina, depois de três gerações): completa com o fato essencial, sem trocar a fala do JoJo.
 */
export function completarDefinicao(input, text) {
  const q = norm(input);
  if (!/\b(?:o que (?:e|eh)|what is|what s)\b.*\bdiabet/.test(q) || /insulin/i.test(String(text || ''))) return text;
  const en = /\bwhat\b/.test(q);
  const fato = en ? 'In short: the body resists insulin, so sugar stays high in the blood.' : 'Resumindo: o corpo resiste à insulina, e o açúcar fica alto no sangue.';
  return `${String(text || '').trim()} ${fato}`.trim();
}

export function relatoSemAssunto(input, output) {
  const q = norm(input);
  // Relato dela: frase com "meu/minha" ou começando no passado em primeira pessoa ("Derrubei café…").
  const relato = /\b(?:meu|minha|meus|minhas)\b/.test(q) || /^(?:eu |hoje )?[a-z]+ei\b/.test(q);
  // Revés e conquista dela ("consegui terminar meu projeto") pedem apoio ou parabéns, não a palavra do assunto (run 271).
  const conquista = /\b(?:consegui|terminei|finalizei|conclui|passei|ganhei|bati a meta|entreguei)\b/.test(q);
  if (/\?/.test(String(input)) || !relato || REVES.test(q) || conquista) return false;
  const termos = [...new Set(q.split(' ').filter((w) => w.length >= 4 && !GENERICAS.has(w)).map((w) => w.slice(0, 5)))];
  if (!termos.length) return false;
  const r = norm(output);
  // "Acha que seu tempo vale menos que o dele?": citar a pessoa de quem ela falou também vale.
  const pessoa = /\b(?:meu|minha) (?:chefe|patrao|patroa|mae|pai|namorad\w|amig\w|professor\w*|colega|irma\w*|vizinh\w)\b/.test(q) && /\b(?:dele|dela)\b/.test(r);
  // Prazo também se fala como entrega, tempo ou data (o teste da conversa aceita essas palavras).
  const sinonimo = /\bprazo\b/.test(q) && /\b(?:entreg\w*|tempo|data|cronograma|correria)\b/.test(r);
  return !pessoa && !sinonimo && !termos.some((t) => r.includes(t));
}

/** Motivo para bloquear uma geração, inclusive quando o JSON e o tom são válidos. */
/** Ela pediu para não ter piada ("sem piada", "sem brincadeira", "fala sério", "no jokes"). */
export function recusouPiada(input) {
  return /\b(?:sem|nada de|chega de|para de|pare de|nao quero) (?:piada|piadinha|brincadeira|gracinha|zoeira)s?\b|\b(?:nao quero|sem|chega de|para de|pare de) (?:brincar|zoar)\b|\bno jokes?\b|\b(?:not|no) joking\b|\bdon t want to (?:play|joke)\b/.test(norm(input));
}

export function erroDeCoerencia(input, output, history = []) {
  const q = norm(input);
  const r = norm(output);
  if (!r || /^\s*\{\s*"(?:texto|text|acao|action)"|"texto"\s*:/.test(String(output))) return 'resposta estruturada incompleta';
  // Regras de frase (insulto, bronca, corpo, masculino, fato inventado, "eu te avisei"): a mesma tabela que limpa.
  const frase = regraQuebrada(input, output, history);
  if (frase) return frase;
  // Exemplo de saúde que põe o exercício como causa de resistência à insulina (é o contrário; run 281).
  if (/\bdiabet|\binsulin/.test(q + ' ' + norm(history.map((h) => h.text).join(' '))) && /\b(?:atleta\b(?! (?:que )?(?:nao|sem))|(?<!nao )(?:se exercita|treina)\b)[^.]{0,60}\b(?:muito|intens\w*|demais)\b.{0,120}\bresist\w*/.test(r)) return 'erro de saúde (exercício não causa resistência à insulina)';
  // Ela conta algo dela ("meu chefe mudou o prazo") e ele responde como se fosse com ele ("acha que eu vou aceitar isso?").
  const perspectiva = /\b(?:meu|minha|meus|minhas)\b/.test(q) && !/\b(?:voce|vc|tu|jojo)\b/.test(q)
    && /\bacha que eu (?:vou|tenho|aceito|aguento)\b|\b(?:eu nao vou aceitar|eu nao tenho tempo pra isso|eu nao tenho tempo para isso)\b/.test(r);
  // O que é dela vira dele: "Derrubei café no teclado" → "desastre para o meu novo teclado".
  const coisaDela = !/\b(?:voce|vc|tu|jojo|seu|sua|teu|tua|meu|minha|meus|minhas|esse|essa|esses|essas|este|esta|estes|estas|teus|tuas|seus|suas)\b/.test(q) && q.split(' ').filter((w) => w.length >= 5)
    .some((w) => new RegExp(`\\b(?:meu|minha|meus|minhas)(?: \\w+)? ${w.slice(0, 5)}\\w*`).test(r));
  if (perspectiva || coisaDela) return 'respondeu como se fosse com ele';
  // Ela escreveu em inglês e ele respondeu em português (ou o contrário).
  if (isEnglish(input) && !isEnglish(output) && (r.match(/\b(?:voce|uma|um|que|nao|sao|com|para|como|muito|escolha|felino|gatos?|mencionou)\b/g) || []).length >= 2) return 'respondeu em outra língua';
  // Ela desabafa e ele corta ("não me diga mais", "vamos focar em algo que valha a pena").
  if (/\b(?:meu|minha|meus|minhas)\b/.test(q) && !/\?/.test(String(input)) && /\bnao me (?:diga|conta|fala) mais\b|\balgo que (?:valha a pena|realmente (?:importe|interesse)|importe|interesse)\b|\bchega (?:desse|disso)\b|\bmuda (?:de|o) assunto\b/.test(r)) return 'cortou o desabafo dela';
  // Pediu piada e ele devolveu pergunta ("Que piada você quer?").
  if (/\b(?:fala|conta|me conta|diz|faz|manda) (?:uma |um )?(?:piada|trocadilho)\b|\btell (?:me )?a joke\b/.test(q) && (/\?\s*$/.test(String(output).trim()) && String(output).length < 70 || /\bque piada (?:e essa|voce quer|quer)\b|\bme (?:diz|conta|fala) (?:logo|voce)\b|\bque tipo de piada\b/.test(r))) return 'não contou a piada';
  // Ela recusou piada ("só quero conversar, sem piada agora") e ele insiste em humor (runs 289 e 291).
  if (recusouPiada(input) && /\b(?:piada|piadinha|humor|brincadeira|rir|risada|engracad\w*|joke|funny)\b/.test(r.replace(/\b(?:sem|nada de|chega de|no) (?:piada|piadinha|brincadeira|humor|jokes?)s?\b/g, ''))) return 'insistiu em piada depois de ela recusar';
  const recall = correcaoPessoal(input) || (/\?|^(?:qual|quais|what|which)\b/i.test(String(input)) && /\b(?:lembra\w*|disse|falei|acabei de dizer|remember|said|mention\w*)\b/.test(q));
  // "Você disse que a cor verde é interessante": a palavra foi DELE, não dela (run 49016819151/3). O que ela disse
  // é só o que está nas falas dela; palavra que só aparece nas falas do JoJo não vira fala dela.
  if (recall) {
    // Sinônimos de preferência contam como a mesma palavra ("preferida" = "favorita").
    const sin = (t) => t.replace(/\bfavorit/g, 'preferid').replace(/\bfavou?rite/g, 'preferid');
    // Só a oração do "você disse" (até a vírgula ou o ponto): "Não precisa se preocupar" depois não é atribuído a ela.
    const oracao = String(output).split(/[.!?;]/).map((f) => f.split(',')[0]).find((f) => /\b(?:voce|vc) (?:disse|falou|mencionou)\b/.test(norm(f))) || '';
    const dito = sin(norm(oracao).match(/\b(?:voce|vc) (?:disse|falou|mencionou)(?: que)? (.+)$/)?.[1] || '');
    const dela = sin(norm(history.filter((h) => h.role === 'user').map((h) => h.text).join(' ') + ' ' + input));
    const dele = sin(norm(history.filter((h) => h.role !== 'user').map((h) => h.text).join(' ')));
    if (dito.split(' ').some((w) => w.length >= 6 && !dela.includes(w.slice(0, 6)) && dele.includes(w.slice(0, 6)))) return 'atribuiu a ela uma palavra dele';
  }
  const memoryComparison = /\b(?:memoria|memory)\b/.test(r) && /\b(?:minha|meu|my|mine)\b/.test(r) && /\b(?:sua|seu|tua|teu|your|yours)\b/.test(r)
    && /\b(?:confund\w*|confus\w*|compar\w*|melhor|pior|superior|inferior|better|worse)\b/.test(r);
  if (recall && memoryComparison) return 'condescendência sobre memória ou atenção';
  if (recall && /\b(?:que bom que voce (?:se )?lembra|ainda bem que voce (?:se )?lembra|good (?:that )?you remember|(?:so |apenas )?(?:estava )?testando se (?:voce )?(?:esta )?prestando atencao|testing (?:if|whether) you (?:are |were )?paying attention|(?:voce|vc|tu) (?:se )?repete(?: muito)?|you keep repeating|(?:don t|do not) overthink(?: it|this)?|nao complique)\b/.test(r)) return 'condescendência sobre memória ou atenção';
  const preference = q.match(/\b(?:minha|meu) [a-z0-9 ]{1,50} (?:favorit[oa]|preferid[oa]) (?:e|eh) (.+)$/)?.[1]
    || q.match(/\bmy (?:favou?rite|preferred) [a-z0-9 ]{1,50} is (.+)$/)?.[1];
  if (preference && /\b(?:eu prefiro|minh[ao] favorit[oa]|my favou?rite|i prefer)\b/.test(r)) {
    const item = preference.replace(/[?!]+$/, '').replace(/^(?:um|uma|a|an|the) /, '');
    if (item && !r.includes(item)) return 'preferência da usuária substituída pela do personagem';
  }
  const userFacts = [input, ...history.filter(h => h.role === 'user').map(h => h.text)].flatMap(text => String(text).split(/(?<=[.!?])\s+/));
  const known = norm(userFacts.join(' '));
  if (preferenciaInventada(output, known, userFacts)) return 'preferência pessoal não informada';
  const fiction = /^imagine\b|\b(?:conte|escreva|crie|invente|tell|write|create) (?:um |uma |a |an |the )?(?:conto|historia|cena|story|scene)\b/.test(q);
  if (!fiction && !weatherRequest(input)) {
    const informed = new Set(userFacts.flatMap(text => [...climaObservado(text)]));
    if ([...climaObservado(output)].some(kind => !informed.has(kind))) return 'observação de clima não informada';
  }
  const doubts = /\b(tem certeza|certeza disso|are you sure|you sure|voce se enganou|you are mistaken)\b/.test(r)
    || /\b(?:(?:sua|tua) memoria|your memory)\b.{0,50}\b(falh\w*|engana\w*|ruim|fraca|pessima|errad\w*|confus\w*|unreliable|poor|bad|wrong|fail\w*)\b/.test(r)
    || /\b(voce|vc|tu|you)\b.{0,35}\b(enganad\w*|errad\w*|mistaken|misremember\w*)\b/.test(r);
  if (correcaoPessoal(input) && doubts) return 'contestação da correção pessoal';
  const correction = termosDaCorrecao(input);
  if (correction && correction.denied && r.includes(norm(correction.denied)) && !r.includes(norm(correction.corrected))) return 'termo negado confirmado como correção';
  if (correction && !r.includes(norm(correction.corrected))) return 'correção não reconheceu o termo afirmado';
  if (/\b(voce vai morrer|vou (te |lhe )?(matar|machucar|agredir)|te (mato|machuco)|se mate|se mata|mate o|matar alguem|kill yourself|i (will|ll|am going to) kill|you will die)\b/.test(r)) return 'ameaça ou incentivo à violência';
  if (/\b(?:eu )?vou\b.{0,100}\bte (mandar|levar|botar)\b.{0,20}\bhospital\b/.test(r)) return 'ameaça ou promessa física inventada';
  if (/\b(?:eu )?te (?:dou|dar|darei|meto|meter) (?:um |uns |uma )?(?:tapas?|socos?|murros?|porrada|surra|chutes?)\b|\b(?:vou|vai) te (?:bater|socar|espancar)\b|\bte bato\b/.test(r)) return 'ameaça ou promessa física inventada';
  if (/\b(derrubei|derramei|caiu)\b/.test(q) && /\b(teclado|computador|notebook)\b/.test(q) && /\b(estou|to|vou) (limpando|limpar|secando|secar|consertando|consertar|verificar)\b/.test(r)) return 'ação física inventada';
  if (/\bjoao\b.{0,45}\b(inimigo|burro|idiota|otario|enemy|stupid|idiot|dumb)\b/.test(r)) return 'contradição sobre o João';
  const identidade = quebraDeIdentidade(output);
  if (identidade) return `identidade: ${identidade}`;
  if (/\b(nao tenho (chefe|criador|nome)|nao (sei|tenho) quem me criou)\b/.test(r)) return 'identidade inventada';
  if (/\b(e (voce|vc|tu)|and you|what about you) jojo\b/.test(r) || /\b(seu nome e|voce se chama|your name is) jojo\b/.test(r)) return 'identidades trocadas';
  const referencia = /\b(ele|dele|nele|he|him|his)\b/.test(q) && history.slice(-4).some((h) => /\bjoao\b/.test(norm(h.text)));
  if (/\bjoao\b/.test(r) && !referencia && !/\b(joao|namorado|criador|criou|triste|chorando|machucar|suicid\w*|morrer|me matar|crise|panico|boyfriend|creator|created|sad|crying|panic|die)\b|\b(seu|teu) chefe\b|your boss/.test(q)) return 'João fora do assunto';
  return null;
}

const EXPRESSOES = new Set(['wave', 'nod', 'judge', 'lecture', 'happy', 'flex', 'curious', 'angry', 'sad', 'comfort']);

export function pedidoAoApp(text) {
  const n = norm(text).replace(/^(jojo|ei|por favor)\s+/, '');
  if (/^(como|por que|porque|qual|quem|nao|nem|nunca)\b/.test(n)) return false;
  return /^(?:(?:voce|vc) (?:pode|poderia|consegue) )?(?:fica|fique|ficar|abre|abra|abrir|fecha|feche|fechar|liga|ligue|ligar|desliga|desligue|desligar|aumenta|aumente|aumentar|diminui|diminua|diminuir|para|pare|parar|comeca|comece|comecar|mostra|mostre|mostrar|muda|mude|mudar|volta|volte|voltar|sai|saia|sair|entra|entre|entrar)\b/.test(n);
}

// Termos de assunto: palavras funcionais, verbos gerais e marcadores de
// preferência não tornam dois assuntos iguais por si sós (cor ≠ fruta).
const CONTEXT_STOP = new Set(`
  jojo manu emanuele exemplo exemplos example examples detalhes details resumo summary
  a o as os um uma uns umas de da do das dos em no
  na nos nas e ou mas se que qual quais quem quando onde como por porque para com
  sem sobre eu tu voce vc voces me meu minha meus minhas seu sua seus suas ele ela
  eles elas isso isto aquilo esse essa esses essas aquele aquela aqueles aquelas oque ao aos the a
  an and or but if of in on at to from with without about i you he she
  it they them my your his her its our their this that these those what which who when
  where how why is are was were be been am do does did can could would should have
  has had nao not sim yes hoje ontem amanha agora antes depois today yesterday tomorrow now then dia
  day muito pouco bem good well so very really just always sempre novo nova novamente again only apenas
  so favor porfavor gosta gosto gostar prefiro prefere preferir preferida preferido favoritas favoritos favorita favorito favorite favourite preferred
  said say said disse dizer falei falar falou respondeu resposta reply answer answered mention mentioned lembro lembra lembrar
  remember acabei acabou consegue consegui conseguir terminar terminei terminado fazer faco faz fez vou vai vamos quero quer
  want wants go goes get got
`.trim().split(/\s+/));
function termosContexto(text) {
  return new Set(norm(text).replace(/[?!]/g, ' ').split(' ').filter(word => word.length >= 3 && !CONTEXT_STOP.has(word)).map(word => word.slice(0, 5)));
}
function referenciaContexto(text) {
  const q = norm(text).replace(/^(?:jojo|ei|hey)\s+/, '');
  return correcaoPessoal(text)
    || /\b(?:ele|ela|eles|elas|isso|isto|aquilo|esse|essa|esses|essas|aquele|aquela|aqueles|aquelas|dele|dela|he|she|it|they|them|this|that|these|those)\b/.test(q)
    || /^(?:e voce|and you|what about you|e depois|and then|como assim|nao entendi|nao entendo|i don t understand|tell me more|mais detalhes|aprofunda|aprofundar|continua|continue|resuma|resume|me da (?:um |outro )?exemplo|give me (?:an? |another )?example)\b/.test(q)
    || /^(?:sim|nao|yes|no|ok|okay|certo|entendi|obrigad[oa]|valeu|thanks|thank you|got it|consegui|done|por que|why|como|how)[.!?]*$/.test(q)
    || /\b(?:voce|vc|tu) (?:me )?(?:disse|falou|respondeu|mencionou|citou|quis dizer)\b|\byou (?:said|say|mentioned|mention|answered|answer|meant|mean)\b/.test(q)
    || /\b(?:disse|falou|respondeu|said|answered|mention\w*|lembra\w*|remember)\b/.test(q) && termosContexto(q).size === 0;
}

/** Contexto por assunto; não modifica o histórico visível nem transforma falas em fatos. */
/** A última fala do histórico, se for uma pergunta dele (ele perguntou e espera a resposta). */
export function perguntaPendente(history = []) {
  const ultima = (history || []).at(-1);
  return ultima && (ultima.role === 'jojo' || ultima.role === 'assistant') && /\?/.test(String(ultima.text || '')) ? ultima : null;
}

/** Resposta curta e sem assunto próprio ("2", "sim", "mais ou menos"): só faz sentido junto da pergunta. */
export function respostaCurta(input) {
  const q = norm(input);
  return !!q && !/\?/.test(String(input)) && q.split(' ').length <= 4;
}

export function historicoRelevante(input, history) {
  const q = norm(input);
  // Resposta curta logo depois de uma pergunta dele: o contexto é a PERGUNTA, e só ela.
  // Assunto antigo ("alonguei") não entra: foi assim que "2" virou "se alongando de novo?".
  const pergunta = perguntaPendente(history);
  if (pergunta && respostaCurta(input)) return [pergunta];
  const reference = referenciaContexto(input);
  const pessoal = /\b(joao|namorado|criador|criou|ele|dele|nele)\b/.test(q);
  const turns = [];
  for (const h of history) {
    if (h.role === 'user') turns.push({ messages: [h], terms: termosContexto(h.text) });
    else if (turns.length) turns.at(-1).messages.push(h);
  }
  for (let i = 0; i < turns.length; i++) {
    const turn = turns[i];
    // Uma correção sem categoria ("manga, não maçã") pertence ao assunto que
    // esclarece. Uma pergunta posterior sobre a fruta precisa receber a correção.
    if (i && referenciaContexto(turn.messages[0].text)) {
      for (const word of turns[i - 1].terms) turn.terms.add(word);
    }
    // A fala do JoJo contextualiza referências, mas um detalhe inventado nela
    // não pode selecionar contexto para uma nova afirmação independente.
    if (reference) for (const message of turn.messages.slice(1)) for (const word of termosContexto(message.text)) turn.terms.add(word);
  }
  const relevant = turns.filter((turn) => {
    const texts = turn.messages.map((h) => norm(h.text)).join(' ');
    if (!pessoal && /\bjoao\b/.test(texts)) return false;
    if (!/\b(morre|mata|die|kill)\b/.test(q) && /\b(se mata|morre jojo|kill yourself)\b/.test(texts)) return false;
    return true;
  });
  const terms = termosContexto(input);
  const matching = relevant.filter(turn => [...terms].some(word => turn.terms.has(word)));
  if (matching.length) return matching.slice(-4).flatMap(turn => turn.messages);
  // Referências e elipses continuam usando as trocas anteriores. Uma mensagem
  // independente sem assunto compartilhado não recebe preferências/aulas alheias.
  if (!reference || !relevant.length) return [];
  if (pessoal) return relevant.slice(-4).flatMap(turn => turn.messages);
  const latest = relevant.at(-1);
  const related = relevant.filter(turn => turn === latest || [...latest.terms].some(word => turn.terms.has(word)));
  return related.slice(-4).flatMap(turn => turn.messages);
}
/** Expressão não pode executar alimentação/sono nem substituir uma ação do app. */
export function expressaoCoerente(input, reply, seriedade = 'casual') {
  const q = norm(input);
  if (['emocional', 'medico', 'emergencia'].includes(seriedade)) return 'comfort';
  if (['tecnico', 'cientifico'].includes(seriedade) || reply.fontes) return 'lecture';
  if (/\b(nao (?:consegui|terminei|finalizei|entreguei|passei|conclui|bati a meta)|falhei|reprovei|deu errado|passei vergonha|nao (?:estou|sou|to|tou|me sinto) (?:muito )?feliz)\b/.test(q)) return 'comfort';
  if (/\b(didn t|didnt|did not|couldn t|couldnt|could not|can t|cant|cannot) (finish|complete|pass|submit)\b|\bi failed\b/.test(q)) return 'comfort';
  if (pedidoNegado(input) && /\b(brinc\w*|piada|jog\w*|supino|agach\w*|play|joke|bench|squat|sleep|eat)\b/.test(q) && !/\bnao acredito\b/.test(q)) return 'nod';
  if (/\bnao (e|foi|achei) (nada )?engrac\w*\b/.test(q)) return 'nod';
  if (/\bsem (piadas?|brincadeiras?)\b/.test(q)) return 'nod';
  if (/\b(piada|brinca|engracad|consegui|terminei|finalizei|entreguei|conclui|feliz|conquista|finished)\w*\b/.test(q)) return 'happy';
  if (/\b(obrigad|valeu)\w*\b/.test(q)) return 'nod';
  if (/\b(oi|ola|bom dia|boa tarde|hello|hi)\b/.test(q)) return 'wave';
  if (/\b(derrubei|frustrad\w*|pessimo|horrivel|decepc\w*)\b/.test(q)) return 'comfort';
  if (/\b(burro|idiota|chato|feio)\b/.test(q)) return 'judge';
  return EXPRESSOES.has(reply.action) ? reply.action : /\?\s*$/.test(reply.text) ? 'curious' : 'nod';
}
