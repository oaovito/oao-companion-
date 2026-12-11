# Ajudante de administrador (0.49.5)

Pedido do João em 09/12/2026: "faz o necessário pra que não se precise ficar aceitando coisas como administrador".

## Como funciona
- Mecanismo suportado pelo próprio Windows: uma **Tarefa Agendada** `\JoJo Companion\Ajudante` com
  "Executar com privilégios mais altos", registrada **uma vez** com uma confirmação de administrador (UAC).
  Não é driver, não burla o UAC: o dono da máquina autoriza uma vez, como o Agendador de Tarefas permite.
- A tarefa não tem gatilho: só roda quando o JoJo pede (`schtasks /run`). Roda como a própria usuária, só com
  ela logada, sem senha guardada.
- O JoJo **nunca roda elevado**. Ele grava `pedido-<id>.json` em `<userData>/ajudante/`, dispara a tarefa e lê
  `resultado-<id>.json`. Se a tarefa não pegar o pedido em 1 minuto (ou não existir, ou o script instalado for de
  outra versão), a própria ação instala o ajudante e é atendida na mesma confirmação.
- Configuração única: 2 minutos depois de abrir a versão nova, fora do modo Trabalho e da tela cheia, o JoJo avisa
  ("uma última janela… clica em Sim") e pede o UAC. Uma oferta por versão do ajudante (`oferta.json`); recusada,
  não insiste.

## Segurança
- Script em `%ProgramData%\JoJo Companion\Ajudante\ajudante.ps1`, dono Administradores, escrita só para
  Administradores e SYSTEM, Usuários só leem (SIDs, funciona em Windows em português).
- Só executa a **lista fechada**: as ações de rede da 0.49.4 (`energia-cabo`, `driver-rede`, `dns-cloudflare`,
  `dns-google`, `dns-automatico`, `limpar-dns`) e o desinstalador do Discord para todos os usuários (só
  `...\Discord*\Update.exe --uninstall` do registro HKLM, com assinatura válida da Discord). O pedido traz ids,
  nunca comandos nem caminhos; o resto é ignorado.
- Código: `src/core/admin-ajudante.js` (scripts e validação), `src/main/admin-ajudante.js` (fila, disparo, oferta).
  Mudar a lista de ações muda a versão do ajudante: o JoJo pede a atualização numa confirmação.

## Passo único (no PC dela)
Quando o JoJo avisar, clicar em **Sim** na janela do Windows. Só isso. Se a conta dela não for administradora,
quem digitar a senha de administrador nessa hora autoriza; nesse caso as ações rodam sem privilégio e falham
(relatadas), porque o Windows só eleva contas administradoras.

## Remover
Como administrador: `schtasks /delete /tn "\JoJo Companion\Ajudante" /f` e apagar
`%ProgramData%\JoJo Companion`.

## Atualização do ajudante (0.49.7)
Na 0.49.6, no PC dela, a troca do `ajudante.ps1` antigo caiu com "acesso negado". Agora a instalação confere se a
janela deu administrador de verdade (senão o erro diz isso), para a tarefa antiga, toma posse do `ajudante.ps1` e
do `config.json` antigos (`takeown /A`, `icacls /reset`), apaga e copia de novo. Se falhar mesmo assim, o erro
traz `admin` e o dono do arquivo para o relatório.
