# Padrão Areia (qualidade de animação)

Pedido do João em 01/12/2026: a qualidade técnica da Areia na praia (fluidez, expressões, partículas) é o
padrão de **todas** as animações. É padrão de qualidade, não de tema.

## O que o padrão exige
- 30 quadros por segundo (`PADRAO_FPS`; o overlay desenha a 30 qps por padrão).
- Sem trocas secas: degraus viram transições curtas que chegam no mesmo instante.
- Movimentos grandes com antecipação (recua antes) e acabamento (passa do ponto e assenta).
- Rosto vivo: piscar, sobrancelha, boca ou olhar mudando.
- Movimento secundário: respiração e cabeça que acompanha o corpo com atraso.
- Batidas suficientes por segundo (nada parado por segundos).

## Onde está
- `src/core/padrao-areia.js`: `polirAnimacao` (aplica o padrão sem mudar a coreografia), `RETOQUES`
  (atuação feita à mão para poses que ficavam mortas), `avaliarAnimacao` e `auditarConjunto` (nota 0–100,
  mínimo `NOTA_MINIMA` = 85).
- `montarAnimacoes` (`src/core/conjunto-animacoes.js`) aplica o padrão no conjunto que o app toca.
- Animações com desenho próprio (`stepFps` próprio, como a Areia e o rebolado) ficam como estão.
- Transições sem trilhas próprias (sentar, levantar, deitar), `hidden` e a meditação do Modo Trabalho (calma e
  discreta de propósito) não entram na nota.
- Curvas amostradas são enxugadas (só ficam as chaves que mudam a curva em mais de 3%), para a abertura do app
  não ficar mais lenta.

## Auditoria
`test/unit/campeoes.test.js` confere média ≥ 85 e menos de 2% abaixo do padrão. Em 01/12/2026: 3.100
animações, média 99, nenhuma abaixo.
