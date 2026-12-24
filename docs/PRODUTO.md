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

## Arvore de oportunidade e solucao (OST) e North Star (ESP-01, 2026-12-24)

North Star (definicao registrada, sem telemetria afirmada; nenhuma coleta nova e prometida nem medida aqui): fechamentos de dezembro validados sem erro de calendario descoberto tarde: 2a parcela do 13o, ferias coletivas e checklist eSocial coerentes numa tela so.

Oportunidades (dor real, antes de solucao):
1. A PME descobre tarde que o aviso de ferias coletivas nao respeitou os 15 dias ou que o inicio caiu em 23, 24, 30 ou 31 de dezembro, dias vedados.
2. A 2a parcela do 13o e o inicio das ferias caem na mesma semana e o caixa nao foi reservado para 13o mais ferias mais terco.
3. Os eventos eSocial S-1200, S-1210 e S-2230 ficam incoerentes com o que foi pago e com o periodo de afastamento.
4. Planilha solta nao nomeia o erro: a pessoa ve numero, nao ve qual marco quebrou nem qual a ultima data para avisar.

Solucoes comparadas para essas oportunidades:
- Validador local com calendario validado, caixa por funcionario, checklist eSocial com responsavel e nota do fechamento com motivo nomeado: adotada. Motivo: junta calendario, caixa e checklist com semaforo por marco, sem transmitir nada.
- Transmissao direta dos eventos ao eSocial: descartada. Motivo: exigiria certificado e responsabilidade de transmissao; o produto e conferencia antes, nao o sistema oficial.
- Planilha modelo para baixar e preencher: descartada. Motivo: volta ao problema original: sem validacao, sem semaforo e sem nota, o erro continua invisivel.
- Integracao com sistema de folha da PME: adiada. Motivo: cada sistema tem formato proprio; CSV documentado cobre a entrada sem acoplar a fornecedor.

Teste de suposicao: Hipotese: se pelo menos 8 em cada 10 usuarios de teste montarem o fechamento da padaria ficticia e identificarem o marco em erro sem ajuda, o semaforo esta legivel; abaixo disso, melhorar alertas nomeados antes de nova funcao. Limiar e hipotese, sem amostra medida.

## Kano (ESP-01, 2026-12-24)

Classificacao como hipotese de produto, sem amostra de usuarios e sem nenhum coeficiente inventado (nada de satisfacao ou insatisfacao numerica sem pesquisa). Regras: funcionalidade Obrigatória incompleta reprova o lancamento; item Indiferente ou Reversa so entra com justificativa registrada na tabela, nunca por inercia.

| Funcionalidade real ou candidata | Classe Kano | Justificativa |
|---|---|---|
| Validacao do aviso de 15 dias e dos dias vedados de inicio das ferias coletivas | Obrigatória | E o erro que gera multa e nao tem conserto depois do prazo. |
| Limites das parcelas do 13o conferidos contra o planejado editavel | Obrigatória | Parcela fora do limite e o coracao da dor de dezembro. |
| Salario de funcionario nunca sai da maquina | Obrigatória | Dado de folha em servidor alheio reprova o produto para a PME. |
| Parametros editaveis com campo de fonte e data conferida | Obrigatória | Regra escondida em codigo nao pode ser conferida com o contador. |
| Caixa de dezembro por funcionario com terco e encargos estimados editaveis | Unidimensional | Quanto mais fiel a reserva, menos susto de caixa. |
| Checklist S-1200, S-1210 e S-2230 com responsavel e destaque de vencido | Unidimensional | Organizacao proporcional ao tamanho da equipe. |
| Nota do fechamento de 0 a 100 com motivo nomeado | Atrativa | Resumo unico que a PME mostra ao contador surpreende pela clareza. |
| Alerta de gargalo quando 2a parcela e ferias caem na mesma semana | Atrativa | Antecipa o aperto antes dele virar atraso. |
| Grafico decorativo do caixa sem numero acionavel | Indiferente | Nao muda decisao; so entra com justificativa de leitura registrada. |
| Envio automatico do relatorio ao contador por e-mail do app | Reversa | Dado de salario saindo sem revisao assusta a PME; so com justificativa e confirmacao explicita, fora do desenho atual. |

## CD3: custo de atraso dividido pela duracao (ESP-01, 2026-12-24)

Custo de atraso por semana em ordem de grandeza declarada como estimativa de trabalho (pontos relativos de dor, retrabalho ou risco por semana de espera; nao e receita medida nem promessa). Duracao e o tempo ate resultado utilizavel, em semanas. Razao e custo dividido pela duracao. Fila ordenada da maior razao para a menor:

| Ordem | Item candidato | Custo de atraso por semana (estimativa) | Duracao ate resultado utilizavel (semanas) | Razao CD3 |
|---|---|---|---|---|
| 1 | Revisar parametros e limites para o dezembro seguinte com fonte nova | 90 | 1 | 90,0 |
| 2 | Aviso de parametro vencido quando a fonte conferida envelhecer | 60 | 1 | 60,0 |
| 3 | Cenario de ferias coletivas em dois periodos com validacao completa | 50 | 3 | 16,7 |
| 4 | Relatorio do fechamento em PDF assinavel para arquivo | 30 | 2 | 15,0 |
| 5 | Importacao CSV com mapeamento assistido de colunas de outros sistemas | 40 | 3 | 13,3 |

## Pre-mortem (ESP-01, 2026-12-24)

Premissa: daqui a um ano este produto fracassou de forma espetacular e virou exemplo do que nao fazer. Causas plausiveis e especificas, cada uma convertida em mitigacao, sinal precoce ou decisao com dono:

1. Causa: Usuario trata a simulacao educativa como garantia legal e nao confere com o contador. Resposta: Mitigacao: aviso na tela e no relatorio, fonte conferida registrada; dono: mantenedor.
2. Causa: Limite de parcela ou dia vedado muda e o parametro padrao fica velho. Resposta: Sinal precoce: norma nova de dezembro; mitigacao: parametro editavel e revisao anual; dono: mantenedor.
3. Causa: CSV importado com salario trocado gera caixa errado com cara de certo. Resposta: Mitigacao: validacao por linha e exemplo ficticio rotulado para conferir formato; dono: mantenedor.
4. Causa: Checklist marcado como feito sem transmissao real cria falsa sensacao de cumprimento. Resposta: Decisao: checklist e plano com responsavel e data, nunca comprovante; texto declara isso; dono: mantenedor.
5. Causa: Dado local some e a PME perde o fechamento montado. Resposta: Mitigacao: backup JSON reimportavel e relatorio em texto; dono: mantenedor.
