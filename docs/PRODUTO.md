# Produto: Fechamento sem Multa

Validador local do fechamento de fim de ano da PME: 2ª parcela do 13º, férias coletivas (aviso de 15 dias, início vedado em 23/24/30/31 de dezembro), caixa (13º + férias + terço) e checklist eSocial S-1200/S-1210/S-2230: 100% local, grátis, em pt-BR.

## Persona
Quem sente a dor que este projeto resolve, no contexto de uso real
descrito no README. Sem persona inventada além do uso documentado.

## Métrica de sucesso
A tarefa principal conclui sem erro e sem vazamento: suíte verde,
console limpo, demonstração abrindo e fluxo principal executável de
ponta a ponta por um usuário novo seguindo o "Como usar".

## Critérios de aceite
- Fluxo principal funciona como documentado, com estados de erro claros.
- Nenhum dado sai do dispositivo/serviço sem necessidade declarada
  (ver PRIVACY.md quando aplicável).
- Acessível por teclado, com foco visível e movimento reduzido.
- Regressão coberta por teste automatizado no CI.

## Árvore de oportunidade e solução (OST) e North Star (ESP-01, 2026-12-24)

North Star (definição registrada, sem telemetria afirmada; nenhuma coleta nova é prometida nem medida aqui): fechamentos de dezembro validados sem erro de calendário descoberto tarde: 2ª parcela do 13º, férias coletivas e checklist eSocial coerentes numa tela só.

Oportunidades (dor real, antes de solução):
1. A PME descobre tarde que o aviso de férias coletivas não respeitou os 15 dias ou que o início caiu em 23, 24, 30 ou 31 de dezembro, dias vedados.
2. A 2ª parcela do 13º e o início das férias caem na mesma semana e o caixa não foi reservado para 13º mais férias mais terço.
3. Os eventos eSocial S-1200, S-1210 e S-2230 ficam incoerentes com o que foi pago e com o período de afastamento.
4. Planilha solta não nomeia o erro: a pessoa vê número, não vê qual marco quebrou nem qual a última data para avisar.

Soluções comparadas para essas oportunidades:
- Validador local com calendário validado, caixa por funcionário, checklist eSocial com responsável e nota do fechamento com motivo nomeado: adotada. Motivo: junta calendário, caixa e checklist com semáforo por marco, sem transmitir nada.
- Transmissão direta dos eventos ao eSocial: descartada. Motivo: exigiria certificado e responsabilidade de transmissão; o produto é conferência antes, não o sistema oficial.
- Planilha modelo para baixar e preencher: descartada. Motivo: volta ao problema original: sem validação, sem semáforo e sem nota, o erro continua invisível.
- Integração com sistema de folha da PME: adiada. Motivo: cada sistema tem formato próprio; CSV documentado cobre a entrada sem acoplar a fornecedor.

Teste de suposição: Hipótese: se pelo menos 8 em cada 10 usuários de teste montarem o fechamento da padaria fictícia e identificarem o marco em erro sem ajuda, o semáforo está legível; abaixo disso, melhorar alertas nomeados antes de nova função. Limiar é hipótese, sem amostra medida.

## Kano (ESP-01, 2026-12-24)

Classificação como hipótese de produto, sem amostra de usuários e sem nenhum coeficiente inventado (nada de satisfação ou insatisfação numérica sem pesquisa). Regras: funcionalidade Obrigatória incompleta reprova o lançamento; item Indiferente ou Reversa só entra com justificativa registrada na tabela, nunca por inércia.

| Funcionalidade real ou candidata | Classe Kano | Justificativa |
|---|---|---|
| Validação do aviso de 15 dias e dos dias vedados de início das férias coletivas | Obrigatória | É o erro que gera multa e não tem conserto depois do prazo. |
| Limites das parcelas do 13º conferidos contra o planejado editável | Obrigatória | Parcela fora do limite é o coração da dor de dezembro. |
| Salário de funcionário nunca sai da máquina | Obrigatória | Dado de folha em servidor alheio reprova o produto para a PME. |
| Parâmetros editáveis com campo de fonte e data conferida | Obrigatória | Regra escondida em código não pode ser conferida com o contador. |
| Caixa de dezembro por funcionário com terço e encargos estimados editáveis | Unidimensional | Quanto mais fiel a reserva, menos susto de caixa. |
| Checklist S-1200, S-1210 e S-2230 com responsável e destaque de vencido | Unidimensional | Organização proporcional ao tamanho da equipe. |
| Nota do fechamento de 0 a 100 com motivo nomeado | Atrativa | Resumo único que a PME mostra ao contador surpreende pela clareza. |
| Alerta de gargalo quando 2ª parcela e férias caem na mesma semana | Atrativa | Antecipa o aperto antes dele virar atraso. |
| Gráfico decorativo do caixa sem número acionável | Indiferente | Não muda decisão; só entra com justificativa de leitura registrada. |
| Envio automático do relatório ao contador por e-mail do app | Reversa | Dado de salário saindo sem revisão assusta a PME; só com justificativa e confirmação explícita, fora do desenho atual. |

## CD3: custo de atraso dividido pela duração (ESP-01, 2026-12-24)

Custo de atraso por semana em ordem de grandeza declarada como estimativa de trabalho (pontos relativos de dor, retrabalho ou risco por semana de espera; não é receita medida nem promessa). Duração é o tempo até resultado utilizável, em semanas. Razão é custo dividido pela duração. Fila ordenada da maior razão para a menor:

| Ordem | Item candidato | Custo de atraso por semana (estimativa) | Duração até resultado utilizável (semanas) | Razão CD3 |
|---|---|---|---|---|
| 1 | Revisar parâmetros e limites para o dezembro seguinte com fonte nova | 90 | 1 | 90,0 |
| 2 | Aviso de parâmetro vencido quando a fonte conferida envelhecer | 60 | 1 | 60,0 |
| 3 | Cenário de férias coletivas em dois períodos com validação completa | 50 | 3 | 16,7 |
| 4 | Relatório do fechamento em PDF assinável para arquivo | 30 | 2 | 15,0 |
| 5 | Importação CSV com mapeamento assistido de colunas de outros sistemas | 40 | 3 | 13,3 |

## Pré-mortem (ESP-01, 2026-12-24)

Premissa: daqui a um ano este produto fracassou de forma espetacular e virou exemplo do que não fazer. Causas plausíveis e específicas, cada uma convertida em mitigação, sinal precoce ou decisão com dono:

1. Causa: Usuário trata a simulação educativa como garantia legal e não confere com o contador. Resposta: Mitigação: aviso na tela e no relatório, fonte conferida registrada; dono: mantenedor.
2. Causa: Limite de parcela ou dia vedado muda e o parâmetro padrão fica velho. Resposta: Sinal precoce: norma nova de dezembro; mitigação: parâmetro editável e revisão anual; dono: mantenedor.
3. Causa: CSV importado com salário trocado gera caixa errado com cara de certo. Resposta: Mitigação: validação por linha e exemplo fictício rotulado para conferir formato; dono: mantenedor.
4. Causa: Checklist marcado como feito sem transmissão real cria falsa sensação de cumprimento. Resposta: Decisão: checklist e plano com responsável e data, nunca comprovante; texto declara isso; dono: mantenedor.
5. Causa: Dado local some e a PME perde o fechamento montado. Resposta: Mitigação: backup JSON reimportável e relatório em texto; dono: mantenedor.
