# Changelog — Fechamento sem Multa

## [Não publicado]

### Corrigido
- Afirmação de teste e baselines visuais atualizadas após a remoção de travessão do texto visível, com capturas revisadas e tetos de diff intactos (auditoria quíntupla de 2026-12-25).

## [1.0.0] — 2026-12-15

### Adicionado
- Validador local do fechamento de dezembro da PME: calendário da 2ª
  parcela do 13º, férias coletivas (aviso de 15 dias, início vedado em
  23/24/30/31 de dezembro), caixa (13º + férias + terço, encargos
  estimados editáveis) e checklist eSocial S-1200/S-1210/S-2230, com
  nota do fechamento 0–100 e alertas nomeados.
- Parâmetros editáveis com campo de fonte/data conferida; exemplo
  fictício rotulado (padaria de 4 funcionários).
- Importação CSV de funcionários, cadastro manual, relatório em texto,
  exportação CSV do caixa (com neutralização de fórmula), backup JSON
  reimportável e impressão.
- Aplicativo desktop Electron (100% local, IPC validado, sandbox, CSP) e
  demonstração web no GitHub Pages com a mesma interface.
- CI completo: testes (unidade, fuzz, interface), lint, typecheck, build,
  pacote Electron com teste de fumaça, npm audit, Gitleaks com trava A51,
  TruffleHog, Semgrep, CodeQL, Trivy, Socket, dependency review, SBOM,
  zizmor, console silencioso (A39), canary-trava (A49), ZAP, Scorecard,
  uptime e Pages. Matriz de testes A65 em `docs/MATRIZ-TESTES.md`.
