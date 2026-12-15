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
| Mutação | GAP nomeado: sem mutation testing nesta versão; dono Pôti; prazo 2026-12-21 |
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
