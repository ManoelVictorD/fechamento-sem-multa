# Privacidade — Fechamento sem Multa

- **Telemetria de terceiros: nenhuma.** Sem analytics, pixel ou fonte
  externa rastreável na demonstração.
- **Dado local fica local.** O que a interface guarda no navegador
  (localStorage/IndexedDB, quando usa) serve só ao funcionamento no
  próprio dispositivo, com expiração e caminho de apagar/exportar na
  própria interface quando há dado do usuário.
- **Minimização:** só o campo necessário à tarefa; nada de CPF, senha
  ou dado sensível em log, URL ou armazenamento em claro.
- **Base legal e finalidade:** execução da tarefa pedida pelo usuário;
  nenhum compartilhamento com terceiros além do serviço que o próprio
  usuário configurar explicitamente.
- **Direitos:** apagar os dados locais do navegador encerra o
  tratamento local; dúvidas pelo canal do SECURITY.md.

## Programa de governança em privacidade (LGPD, art. 50, 2026-12-27)

Dados do fluxo: apelido, função, salário, avos, dias de férias e
primeira parcela de cada funcionário, mais o plano de pagamentos e o
checklist eSocial, tudo em arquivo local do aplicativo. Regras de
boas práticas: salário nunca sai da máquina, a demo web usa dados de
exemplo e o relatório é gerado localmente para quem a empresa indicar.

Salvaguardas da avaliação de riscos: o risco maior é o arquivo de
estado vazar a folha inteira, tratado com escrita protegida, validação
no main sem confiar no renderer e, nesta passada, fuse RunAsNode
desativado travado por teste para o binário não virar interpretador
por fora do app. O segundo risco é apelido virar identificação
desnecessária, tratado pedindo só apelido e função, sem CPF.

Plano de incidente: estado exposto se trata trocando a pasta de
dados, revogando cópias e avisando os funcionários afetados conforme
a LGPD; não há servidor central para conter. Efetividade
demonstrável: zero requisições com dado de funcionário, provado pela
arquitetura e pela suíte, e revisão do programa a cada rotação.
