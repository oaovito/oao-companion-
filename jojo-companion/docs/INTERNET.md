# Teste da internet (0.49.3)

Pedido do João em 08/12/2026: o JoJo testa se a internet do PC dela está funcionando bem (Wi-Fi ou cabo) e o
resultado chega ao João. Decisão do João no mesmo dia: envio automático por issue no repositório privado.

## Quando roda
- Sozinho, uma vez por versão, 3 minutos depois de abrir (`<userData>/internet/auto.json` guarda a versão).
- Quando ela pede: `/internet`, `/wifi` (ocultos no menu) ou texto livre ("testa minha internet", "verifica o wifi").
- Nunca nos testes do app (`JOJO_TEST=1`) nem no CI (`CI`/`GITHUB_ACTIONS`).

## O que mede (`src/main/internet-service.js`, análise pura em `src/core/internet-diag.js`)
- PowerShell 5.1: adaptador com rota padrão (`PhysicalMediaType` → Wi-Fi/cabo, velocidade do link), servidores
  DNS, `netsh wlan show interfaces` (só sinal, padrão, banda, canal e taxas; SSID/BSSID descartados) e 20 pings
  ICMP (.NET) ao roteador, 1.1.1.1 e 8.8.8.8.
- DNS: `resolve4` de 6 domínios sem cache do Windows.
- Velocidade: speed.cloudflare.com (`__down` em 2 fluxos por 8 s, `__up` em pedaços de 2 MB); 12 pings durante o
  download medem a piora sob carga (bufferbloat).
- Diagnóstico: Wi-Fi fraco, PC↔roteador instável (Wi-Fi da casa ou cabo), roteador ok e internet ruim
  (operadora/modem), DNS lento, download/upload baixos, bufferbloat.

## Para onde vai
- Fala do JoJo (conversa "Internet" + balão; espera Trabalho/tela cheia por até 12 h).
- `JoJo - teste da internet.txt` na Área de Trabalho e `<userData>/internet/ultimo.{txt,json}`.
- Issue no `oaovito/jojo-relatos` (privado; o `oao-companion-` está público) (`src/core/relatos.js`), só se o build trouxer `assets/relatos.json`: o
  `scripts/actions-windows.mjs` grava o segredo `JOJO_RELATOS_TOKEN` (fine-grained, só Issues do jojo-relatos; repositório trocável por `JOJO_RELATOS_REPO`)
  embaralhado antes do build; o arquivo está no `.gitignore`. Sem internet, o envio fica em
  `envio-pendente.json` e tenta de novo a cada 5 min por até um dia. 401/403/404 não repetem.
