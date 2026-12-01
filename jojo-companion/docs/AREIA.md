# Areia na praia (easter egg)

Pedido do João em 01/12/2026: o meme viral do homem na praia que solta uma quantidade absurda de
areia pelo cu, refeito com o próprio JoJo. Humor escatológico, nada sexual, sem tarja nem censura,
sem som. É segredo: não tem botão, menu nem entrada nas animações liberadas.

## Sequência (11,5 s, 30 quadros por segundo)

| Segundos | O que acontece |
|---|---|
| 0–0,56 | Olhadinha para o lado e vira de costas (achata como as outras viradas). |
| 0,56–1,5 | Sobe um pouco (antecipação), agacha passando do ponto e acomoda; as mãos levam a bermuda até os joelhos e vão para os joelhos. |
| 1,5–3,3 | Espia pelo ombro esquerdo, pelo direito e volta, pálpebra de desconfiado e olhos correndo. |
| 3,3–4,5 | Respira fundo (peito estufa), espreme os olhos, trinca os dentes, treme, fica vermelho, veia na testa, suor voando. |
| 4,5–4,9 | Um "pff" de nada: meia dúzia de grãos. Abre um olho, olha para baixo, decepcionado. |
| 4,9–8,9 | Força dobrada e o dilúvio: a vazão sobe aos poucos até um leque de areia, a montanha cresce até levantar o JoJo do chão; ele grita de olho arregalado. |
| 8,9–9,8 | Alívio absoluto: desinfla, olhos fechados de felicidade, boquinha aberta, ofegando. Cai o último grão sozinho. |
| 9,8–10,9 | Vira o rosto para a câmera: pálpebra baixa, boca reta, uma piscada lenta. Nada aconteceu. |
| 10,9–11,5 | A areia escorre toda para o chão, ele levanta a bermuda, desvira e fica de frente com a mesma cara. |

## Arquivos

- `src/core/areia.js` (puro): trilhas da pose (`TRILHAS`/`poseAreia`), vazão, montanha (`monte`, `superficie`),
  simulação dos grãos (`SimAreia`), animação do JSON (`animacaoAreia`), `rigComAreia`, frases do chat e a regra
  semanal (`semanaLivre`, `diasParaLiberar`).
- `src/renderer/shared/areia-desenho.js`: o JoJo de costas agachado (vista de costas do rig: costas em V,
  dorsais, nádegas, a cabeça espiando e a barbatana na cabeça), montanha, jato e grãos. Carregado por
  `import()` só quando a cena toca (`prepararAreia` em `virais-desenho.js`); `liberarAreia()` solta a simulação
  assim que outra animação aparece (fim ou interrupção).
- `assets/animations/jojo.animations.json`: animação `areia` e canais `areiando`/`areiaT`. Regravar com
  `node scripts/areia-anim.mjs` ao mudar `animacaoAreia`.
- `assets/animations/jojo.room.json`: espaço medido com `node scripts/anim-room-areia.mjs` (Chromium); o
  `scripts/anim-room.mjs` completo já inclui a areia.
- Estado `areia` em `behavior.js` (prioridade de interação: desviar do cursor, arrastar, Trabalho e tela cheia cortam na hora).

## Grãos

Simulação determinística em passo fixo de 1/120 s: o mesmo instante dá sempre o mesmo quadro (overlay, GIF e
medição batem). Nascem pela vazão (~2.300 no total), voam com gravidade, quicam uma vez, escorrem pela
encosta e entram na montanha. Teto de 900 vivos (`LIMITE_PARTICULAS`); um único `Float32Array` por cena,
solto no fim. Custo medido no Chromium: ~0,4 ms por quadro em média; o heap não cresce entre repetições.

## Quando toca

- **Eventos secretos do RPG**: segredo `areiaNaPraia` ("Ampulheta Humana", chance 2% por checagem, recarga de
  168 h). Só é elegível quando o companion diz que dá (`areiaLivre`: passou uma semana e não está em Trabalho,
  foco, tela cheia, jogo, escondido ou pausado). A cena toca primeiro; a frase do segredo (e o carimbo, na
  primeira vez) vem no fim.
- **Conversa**: "meme da areia/praia", "caga/solta/despeja areia", "areia saindo do cu", "cu cheio de areia",
  "sand meme", "ampulheta humana". Conversa comum sobre praia e areia não dispara.
- **No máximo uma vez a cada 7 dias** (janela corrida, gravada em `progress.st.areia.ultimaVez`). Pedido antes
  disso: "Areia acabou. Recarrega em N dias." Pedido no Trabalho/foco/tela cheia: "Agora não" e não gasta a vez.
- **"Cu de areia"** (pedido do João, 01/12/2026): escrito por ela, toca sempre, sem esperar nem gastar a vez da
  semana (conta só em `progress.st.areia.pedidas`). A resposta fica na conversa e o balão "Essa foi só pra você."
  aparece quando ele vira o rosto para a câmera (`AREIA_CAMERA_MS`, 10 s), no lugar da fala seca do fim.
  Trabalho, foco e tela cheia continuam mandando: aí responde "Agora não".

## Consolo na cabeça

Pedido no mesmo dia: a pegadinha do consolo também passou a valer no máximo uma vez a cada 7 dias, por qualquer
caminho (sorteio semanal e `/anim consolo`). O sorteio semanal continua, mas espera a janela abrir
(`progress.st.dildo.ultimaVez`).

## Validação

`test/unit/areia.test.js` (sequência, montanha, grãos determinísticos e sem resíduo, teto de vivos, rig, chat,
semana corrida, Trabalho/foco/tela cheia, interrupção sem fala no fim, consolo semanal, segredo). No Chromium:
seis ciclos seguidos (escala 0,75/1/1,5/2, virado para a esquerda, movimento reduzido), interrupção no meio do
dilúvio, nada fora do espaço medido, nenhum erro e heap estável. Windows: pendente do CI.
