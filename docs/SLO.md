# SLO e recuperação — Fechamento sem Multa

- **Objetivo:** demonstração/serviço disponível e íntegro; orçamento
  de erro mensal de 1% das verificações de uptime (quando há uptime).
- **Detecção:** workflow de uptime/console do CI; falha abre alerta e
  só fecha com recuperação verificada, nunca por silêncio.
- **Recuperação:** rollback pela release anterior (docs/ROLLBACK.md);
  dado local do usuário não é tocado pela recuperação.
- **Revisão:** SLO e orçamento revistos a cada rotação de especialistas.

## Limitação adaptativa da checagem de Release (2026-12-27, A183)

Cliente de rede único do app empacotado: electron-updater conferindo
Release no GitHub na abertura, sem salário nem nome de funcionário na
requisição. Janela declarada de 4 horas, K igual a 2, probabilidade
de aceitar igual a max(0, (aceitos menos 2 vezes recusados) dividido
por tentados mais 1). Serviço recusando por sobrecarga faz a próxima
abertura pular a checagem sem pacote na rede; o fechamento de
dezembro, o caixa e o checklist eSocial funcionam igual, porque são
locais.

## Quando chamar uma pessoa (ESP-20, 2026-12-28)

Chamar uma pessoa pede urgência, ação possível e impacto visível ao
mesmo tempo. Urgência é o fechamento de dezembro validando como
certo um cálculo de décimo terceiro, férias coletivas ou eSocial que
gera multa; ação possível é corrigir a validação, republicar ou
orientar a não transmitir por esta tela; impacto visível é a
empresa fechando a folha com o erro ou o aplicativo sem abrir na
semana do fechamento. Fuzz lento, conferência visual reprovada e
link quebrado são rotina, sem chamado.
