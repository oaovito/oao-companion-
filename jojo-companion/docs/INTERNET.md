# Teste da internet (0.49.3)

Pedido do João em 08/12/2026: o JoJo testa se a internet do PC dela está funcionando bem (Wi-Fi ou cabo) e o
resultado chega ao João. Decisão do João no mesmo dia: envio automático por issue no repositório privado.

## Quando roda (regra do João, 08/12/2026)
- Sozinho **uma única vez na vida**, 3 minutos depois de abrir; só conta quando o relatório chega ao João
  (`<userData>/internet/auto.json` com `ok: true`). Sem sucesso (internet fora), tenta de novo a cada 30 min.
- Depois disso, **só quando o João pede**: issue aberta no `jojo-relatos` com título começando por
  "Pedido: testar internet". O JoJo confere a cada 10 min, testa, responde com o relatório como comentário e
  fecha a issue (`pedidos-atendidos.json` evita repetir). Ela não tem comando para isso.
- Nunca nos testes do app (`JOJO_TEST=1`) nem no CI (`CI`/`GITHUB_ACTIONS`).

## O que mede (`src/main/internet-service.js`, análise pura em `src/core/internet-diag.js`)
- PowerShell 5.1: adaptador com rota padrão (`PhysicalMediaType` → Wi-Fi/cabo, velocidade do link), servidores
  DNS, `netsh wlan show interfaces` (só sinal, padrão, banda, canal e taxas; SSID/BSSID descartados) e 20 pings
  ICMP (.NET) ao roteador, 1.1.1.1 e 8.8.8.8.
- Para consertar/otimizar (pedido do João, 08/12): driver (fabricante, versão, data), opções avançadas do
  adaptador (roaming, banda preferencial, economia do rádio, Ethernet verde), energia (Windows pode desligar o
  adaptador, economia do Wi-Fi no plano), ajuste automático do TCP, padrões de rádio aceitos, redes vizinhas
  (só canal/banda/sinal, sem nomes) e disputa do canal dela, DHCP/DNS manual, MTU, IPv6, 4 primeiros saltos
  (NAT duplo, sem IPs no relatório) e adaptadores ativos (VPN). Saída por `-EncodedCommand`.
- Sugestões numeradas (`sugerir`), marcadas `[JoJo]` quando o JoJo consegue aplicar sozinho; o João escolhe.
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
  embaralhado antes do build; o arquivo está no `.gitignore`.

## Ações mandadas pelo João (0.49.4)
Ordem do João em 09/12/2026 ("Aplica tudo pra otimizar"). Issue no `jojo-relatos` com título "Pedido: aplicar
internet" e os ids das ações no texto; só a lista fechada de `src/core/internet-acoes.js` vale (nada de comando livre):
`energia-cabo`, `dns-cloudflare`, `dns-google`, `dns-automatico`, `limpar-dns`, `driver-rede` (Windows Update) e
`monitor-24h`. Na 0.49.6 (João, 10/12/2026: o teste depois das ações saiu pelo Wi-Fi, com outro roteador e DNS):
`energia-wifi` (economia de energia do rádio Wi-Fi e do plano de energia desligadas, Wi-Fi reiniciado se mudou),
`preferir-cabo` (métrica IPv4 10 no cabo e 50 no Wi-Fi; relata o roteador de cada placa, IP 169.254 = DHCP falhou)
e os `dns-*` valem para todas as placas físicas ligadas. Desde a 0.49.5 as de administrador vão pelo ajudante de administrador (`docs/ADMINISTRADOR.md`):
sem janela depois da configuração única; sem o ajudante, a própria ação o instala numa confirmação do UAC
(recusa = código 1223, relatada). Espera tela cheia/modo Trabalho; avisa antes (fala), testa de
novo depois e comenta o resultado no pedido. Monitor: conexão TCP a 1.1.1.1/8.8.8.8:443 por minuto e DNS a cada
5 min, em `monitor.json` (continua depois de reiniciar); no fim comenta e fecha o pedido.
