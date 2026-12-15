# Política de Segurança — Fechamento sem Multa

## Como reportar uma vulnerabilidade

Use o **private vulnerability reporting** do GitHub deste repositório:
https://github.com/ManoelVictorD/fechamento-sem-multa/security/advisories/new

Não abra issue pública com detalhes de uma falha ainda não corrigida.
Prazo de primeira resposta: até 72 horas. Correção de falha crítica:
meta de 7 dias, com nota no CHANGELOG.

O site publicado também expõe `/.well-known/security.txt` (RFC 9116) com o
mesmo canal.

## O que o projeto faz com dados

- **Nenhum dado sai da máquina.** Não há back-end, nuvem, analytics nem
  telemetria. A CSP da demo é `connect-src 'none'` e o CI falha se o app
  tentar qualquer requisição externa.
- Dados tratados: apelido e função do funcionário, salário, avos do 13º,
  parcelas, dias de férias, datas do plano e checklist. **Sem CPF, sem
  CNPJ, sem senha, sem certificado.** Use apelido — o cálculo não precisa
  do nome real. Salário é dado pessoal: trate o aparelho como trata a
  folha de pagamento.
- No desktop, o estado fica num arquivo JSON na pasta de dados do usuário
  (permissão 0600, escrita atômica, validado por schema no processo main).
  Na demonstração web, fica no `localStorage` do navegador.
- Quem tem acesso à conta do sistema operacional tem acesso aos dados —
  proteja o aparelho com senha e disco cifrado.

## Versões suportadas

A versão mais recente da branch `main` recebe correções de segurança.
Dependências são monitoradas por Dependabot (alerts + security updates,
com cooldown) e o CI bloqueia vulnerabilidade HIGH/CRITICAL conhecida.
