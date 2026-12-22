# Matriz de testes (A65) — Fechamento sem Multa

Cada camada da matriz canônica com teste/evidência neste repositório ou
N/A justificado por superfície inexistente. Probabilidade baixa nunca
exclui camada; só a ausência da superfície justifica N/A.

| Camada | Evidência neste repo |
|---|---|
| Unidade | `src/lib/__tests__/core.test.ts` — datas, dinheiro, caixa, calendário, checklist, CSV, schema |
| Componente | `src/components/__tests__/App.test.tsx` — render, dia vedado, CSV, cadastro manual, checklist |
| Integração | Estado → caixa/calendário/checklist/nota exercitados juntos nos testes do núcleo e da interface |
| Contrato/API | N/A — sem API pública nem backend; IPC desktop é interno e revalidado por schema (teste de schema) |
| Sistema | Build Electron + Vite no CI; pacote AppImage/deb com teste de fumaça (abre sem erro no main) |
| E2E/UI | `scripts/console-check.mjs` no CI: fluxo completo no Chromium (exemplo, dia vedado, CSV, checklist) |
| Acessibilidade | Labels/aria em todos os campos e botões; foco visível (outline coral); semântica de headings/seções |
| Visual/regressão | Conferência visual da demo a cada release; identidade própria (verde-garrafa/creme/coral) |
| Performance/carga | N/A de carga (app local, 1 usuário); limites de entrada (500 funcionários, CSV ≤ 2 MB) testados por schema/importação |
| SAST | Semgrep (ERROR bloqueia) + CodeQL security-extended no CI, SARIF ao code scanning |
| DAST | ZAP baseline contra o Pages publicado (falha em HIGH) |
| IAST | N/A — sem servidor para instrumentar |
| SCA | npm audit (high bloqueia), Trivy fs, Socket firewall-free, Dependabot com cooldown |
| Secret scan | Gitleaks histórico completo (trava A51) + TruffleHog `--results=verified,unknown` + secret scanning/push protection |
| Fuzz | fast-check na suíte + workflow dedicado `.github/workflows/fuzz.yml` (FUZZ_RUNS=5000, corpus de regressão em `fuzz/fuzz-core.ts`, A46 — 15/12/2026) |
| Pentest | Superfície local/estática (ASVS L1); casos hostis em [TESTE-ADVERSARIO.md](TESTE-ADVERSARIO.md) |
| Mutação | Mutação dirigida gratuita executando em workflow semanal e manual (`.github/workflows/mutacao.yml`, cron segunda 05:53 UTC, `npm run test:mutation` em `scripts/mutation-check.mjs`): 3 mutantes nomeados no módulo crítico `src/lib/core.ts` (dias entre datas, validação de mês e parse de valor), break declarado de 100 por cento, mutante vivo reprova com exit 1. Evidência real conferida em 2026-12-22: corrida agendada 50812555182 concluída com sucesso em 2026-12-21. Escopo honesto: mutação dirigida nomeada, não Stryker exaustivo; ampliar a lista de mutantes é a próxima subida do ratchet registrada na elevação onda 9 abaixo |
| Property-based | fast-check (acima) |
| Snapshot | N/A — saída é cálculo nomeado, coberta por asserções de valor; snapshot só esconderia regressão |
| Compatibilidade | Node 24.24.0 pinado; Chromium do runner no console-check; Electron Linux no CI |
| Responsivo | CSS com grade fluida e breakpoint 720px; tabela com rolagem horizontal |
| Offline/PWA | App desktop é offline por desenho; demo web sem service worker (N/A PWA registrado) |
| Migração/dados | Estado versionado (`versao: 1`) validado por schema; backup JSON reimportável testado |
| Backup/restore | Exportar/importar JSON na interface; importação inválida preserva o estado (teste) |
| Caos/resiliência | Estado corrompido cai para o exemplo rotulado; entrada hostil não lança exceção (fuzz) |
| Observabilidade | Uptime horário do Pages com issue de alerta; CI com timeouts; app sem telemetria por desenho |
| Aceitação/UAT | Critérios da dor: aviso 15 dias, dias vedados 23/24/30/31, 2ª parcela, caixa com terço, S-1200/S-1210/S-2230 — todos com teste nomeado |
| Regressão | Trava canary (A49), trava A51 do Gitleaks, console silencioso (A39) e flags do TruffleHog conferidas no CI |
| Smoke/sanidade | Teste de fumaça do AppImage extraído sob Xvfb no CI |
| Exploratório | Roteiro manual: mover datas para os dias vedados, encurtar o aviso, estourar o limite da 2ª parcela |
| i18n | pt-BR é o idioma do produto (dor brasileira); datas/valores em formato pt-BR testados |
| Usabilidade | Semáforo por marco, alertas nomeados com a correção, nota 0–100 com motivo |
| Conformidade LGPD | Minimização (apelido basta), dado só local, sem rede; SECURITY.md descreve o tratamento |
| Firmware/HIL | N/A — sem hardware/embarcado |


## Elevação onda 9 — piso v2.28 (16/12/2026, pausa de design 10:26)

Nenhum arquivo de interface/design foi alterado nesta onda (pausa do
Manoel de 16/12 10:26): só ferramenta/teste/configuração não-visual.
Ferramentas reais que reprovam no CI ou em workflow agendado (menção
não conta, F70); ratchet no valor medido ou acima (A81).

| Lacuna da fila | Ferramenta real + comando | Medido → trava |
|---|---|---|
| Coverage sem threshold (A82) | `test:coverage` no CI (vitest v8 / coverage.py) | 96,74/92,12/100/82,98 → thresholds 96/92/100/82 (linhas/stmts/funcs/branches); meta ≥90/≥85 branches em ratchet |
| Mutação ausente (A83) | mutação dirigida semanal (`mutacao.yml`, break 100%): 3 mutantes nomeados em módulo crítico têm que ser mortos pela suíte alvo | score dirigido medido na elevação; ampliar a lista é a próxima subida |
| Axe/a11y ausente (A84) | axe-core 4.14.1 via `scripts/elevacao-ui.mjs` no job `elevacao-ui` do CI | graves (critical/serious) medidos: 0; teto ratchet 0 — violação nova reprova; correção visual aguarda a pausa |
| Regressão visual ausente (A85) | screenshot 1280×800 vs baseline versionada `tests/visual-regression/baseline.png`, diff máx. 2% | baseline gerada e conferida na elevação; update só com revisão visual registrada |
| Performance/budget ausente (A86) | budget de bytes transferidos + load ≤20 s no mesmo job | medido 319073 bytes → budget 367000 bytes; estouro reprova |
| innerHTML (A88) | guard test varre `src` (ou dashboard): zero `innerHTML`/`outerHTML`/`document.write`/`dangerouslySetInnerHTML` | confirmado zero ocorrência na elevação; ocorrência nova reprova |
| Monolito de UI (A89) | mesmo guard: nenhum arquivo de UI >800 linhas | confirmado na elevação; estouro reprova |
| Snapshot local (A90) | snapshot local sincronizado com `.git/HEAD` conferido contra o HEAD remoto na elevação | processo registrado no relatório da onda |
| Frescor de dados (A87) | ver nota abaixo | — |

Frescor: N/A, sem dados externos versionados.

Restante honesto: visual é screenshot desktop 1280×800 (tablet/mobile e
estados completos do gate A94–A96 aguardam a liberação da pausa de
design); performance é budget de bytes/load, não Lighthouse CI;
mutação é dirigida (3 mutantes), não Stryker/mutmut exaustivo, ampliar
é a próxima subida do ratchet. O GAP antigo de mutação foi fechado em
2026-12-22 com a evidência da corrida semanal citada na linha da
camada, sem declarar mutação exaustiva que não rodou.
