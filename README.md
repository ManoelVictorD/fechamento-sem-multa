# Fechamento sem Multa

**Dezembro concentra a 2ª parcela do 13º, as férias coletivas e os
eventos do eSocial no mesmo gargalo — e a PME erra prazo sem perceber.**
O Fechamento sem Multa valida o calendário (aviso de 15 dias das férias
coletivas, início vedado em 23/24/30/31 de dezembro, limites das parcelas
do 13º), estima o caixa (13º + férias + terço) e acompanha o checklist
**S-1200 / S-1210 / S-2230** — **100% local, gratuito, em pt-BR.**
Nenhuma requisição de rede é feita pelo aplicativo; salário de
funcionário nunca sai da máquina.

▶ **Demonstração no navegador:** https://manoelvictord.github.io/fechamento-sem-multa/
(exemplo fictício rotulado, fica só no seu navegador)

## A dor

Em dezembro, três frentes disputam a mesma quinzena:

- a **2ª parcela do 13º** precisa sair dentro do limite;
- as **férias coletivas** exigem **aviso de 15 dias** e o início **não
  pode cair em 23, 24, 30 ou 31 de dezembro**;
- o **eSocial** pede os eventos de remuneração (**S-1200**), pagamentos
  (**S-1210**) e afastamento por férias (**S-2230**) coerentes com o que
  foi pago e com o período de afastamento.

Quem monta isso numa planilha solta descobre o erro quando o prazo já
passou. Este validador junta calendário, caixa e checklist numa tela só,
com semáforo por marco, alertas nomeados e nota do fechamento.

> **Aviso:** simulação educativa e local, com prazos e valores
> **editáveis** e campo de fonte/data para você registrar o que conferiu.
> Não transmite eSocial, não paga nada e **não substitui o contador/DP**.
> Confira os prazos vigentes antes de pagar ou transmitir.

## O que o Fechamento sem Multa faz

- **Calendário validado** — pagamento das duas parcelas do 13º contra os
  limites planejados (editáveis), aviso das férias coletivas contra o
  mínimo de 15 dias (com a última data para avisar calculada), início
  fora dos dias vedados de dezembro, retorno coerente com os dias de
  férias e alerta de gargalo quando a 2ª parcela e o início das férias
  caem na mesma semana.
- **Caixa de dezembro** — por funcionário: 13º pelos avos, 1ª parcela
  (informada ou estimada em metade), 2ª parcela, férias pelos dias e o
  **terço**; total a reservar com encargos estimados editáveis e quanto
  falta além do já reservado.
- **Checklist eSocial** — S-1200, S-1210 e S-2230 com responsável, data
  planejada, percentual concluído e destaque para evento vencido no plano.
- **Nota do fechamento (0–100)** — erros de calendário, pontos de
  atenção e checklist pendente derrubam a nota, com o motivo nomeado.
- **Importação e saída** — CSV de funcionários
  (`apelido;funcao;salario;avos;primeira_parcela;dias_ferias`), cadastro
  manual, relatório em texto para o contador/DP, exportação CSV do
  caixa, backup JSON reimportável e impressão.

## Parâmetros editáveis, fonte registrada

Limites das parcelas, aviso mínimo, dias vedados, percentual de encargos
e a data de referência são parâmetros da tela — a simulação não esconde
regra em código. O campo **fonte conferida** (com data) registra o que
você validou com o contador/DP; o relatório carrega essa fonte junto.

## Como usar

### Demonstração web (sem instalar nada)

Abra https://manoelvictord.github.io/fechamento-sem-multa/ — já vem com
uma padaria fictícia de 4 funcionários rotulada como exemplo. Apague,
importe seu CSV e simule. Os dados ficam no `localStorage` do navegador.

### Aplicativo desktop (Electron — Linux, Windows, macOS)

```bash
npm ci
npm run build
npm start          # abre o app desktop
npm run dist       # gera AppImage + .deb (Linux) em release/
```

No desktop, os dados vivem num único arquivo JSON na pasta de dados do
usuário (escrita atômica, permissão 0600), validado por schema a cada
leitura e escrita no processo main. O renderer nunca toca o disco
diretamente e o app não faz nenhuma requisição de rede.

### Desenvolvimento

```bash
npm ci
npm run dev        # Vite em http://127.0.0.1:5173
npm test           # Vitest (unidade, fuzz e interface)
npm run lint       # ESLint
npm run typecheck  # TypeScript strict
npm run build      # Electron + Vite
```

## Privacidade e segurança

- Sem conta, sem nuvem, sem analytics, sem telemetria: CSP
  `connect-src 'none'` e o CI falha se o app tentar qualquer requisição
  externa ou emitir qualquer mensagem no console.
- Apelido basta: sem CPF, sem CNPJ, sem senha, sem certificado. Salário
  é dado pessoal — fica só na máquina.
- Electron com `contextIsolation`, `sandbox`, `nodeIntegration: false`,
  IPC mínimo revalidado com Zod no processo main.
- CSV exportado neutraliza injeção de fórmula; CSV/JSON importados são
  tratados como entrada hostil (limites, schema, fuzz nos testes).
- Detalhes em [SECURITY.md](SECURITY.md), [THREAT-MODEL.md](THREAT-MODEL.md)
  e na [matriz de testes](docs/MATRIZ-TESTES.md).

## Limites honestos

- Não calcula descontos (INSS/IRRF), médias de variáveis, abono
  pecuniário, férias individuais nem rescisão: o caixa é estimativa de
  reserva (13º + férias + terço + encargos que você estimar).
- Os prazos padrão são parâmetros editáveis da simulação; a regra
  vigente do seu caso é conferência do contador/DP, registrada no campo
  de fonte.

## Canary token (A49)

**PENDENTE (ressalva registrada em 15/12/2026):** a criação do token
pela rota web do canarytokens.org (web bug, alerta para o e-mail de
monitoramento do mantenedor) foi tentada na publicação e ficou aguardando
aprovação do envio; nenhuma URL foi inventada e nenhuma URL de canário
foi acessada. Assim que o token for gerado, a URL https entra aqui e no
THREAT-MODEL, conferida pela trava `canary-trava` (A49).

## Licença

MIT — veja [LICENSE](LICENSE). Feito por Manoel Victor Duarte.

## Canary token (A49)

Tripwire de deteccao plantado neste repositorio (URL unica no README e no
THREAT-MODEL). Nunca acessar para testar — acessar dispara o alarme.

https://canarytokens.com/terms/traffic/about/x5tfj35ta0k0mnn3927ve2jf7/contact.php
