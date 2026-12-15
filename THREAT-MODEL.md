# Threat Model — Fechamento sem Multa

Aplicativo desktop (Electron) + demonstração web estática, **100% local**:
sem servidor, sem conta, sem rede. Baseline de segurança aplicável: seção
geral + desktop (D1–D5) do documento de baseline do programa (v2.21).

## Ativos

- Dados pessoais e financeiros da equipe: apelido, função, salário, avos,
  parcelas e dias de férias. Minimização por desenho (sem CPF/CNPJ/senha/
  certificado; apelido basta).
- Integridade do calendário e do caixa: a empresa paga e avisa férias com
  base na validação; erro silencioso de prazo é dano real (multa, férias
  irregulares, evento eSocial incoerente).
- A máquina da empresa: o app não pode virar vetor (XSS via CSV colado,
  JSON importado malicioso, CSV com fórmula).

## Ameaças e controles

| Ameaça | Controle |
|---|---|
| CSV colado / JSON importado com payload (XSS, valores absurdos) | React escapa por padrão (sem `dangerouslySetInnerHTML`); schema Zod com limites (funcionários, valores, avos, dias, datas reais); fuzz em `parseValor` e `importarCSV` |
| CSV exportado com injeção de fórmula (`=`, `+`, `-`, `@`) | `celulaCSV` prefixa `'` e escapa separadores/aspas; teste dedicado |
| Renderer comprometido tentando ler disco/rede | Electron: `contextIsolation`, `sandbox`, `nodeIntegration: false`, IPC mínimo (carregar/salvar/info) revalidado com Zod no main, CSP por header + meta, `connect-src 'none'`, navegação externa negada (só GitHub do projeto) |
| Vazamento para nuvem/analytics | Nenhuma requisição de rede no app; CI `console-check` falha se houver requisição externa ou qualquer mensagem no console (A39) |
| Estado local corrompido/adulterado | Validação por schema na leitura (main e renderer); escrita atômica (tmp + rename, 0600); estado inválido cai para o exemplo fictício rotulado sem quebrar |
| Valor errado por float | Dinheiro sempre em centavos inteiros, encargos em pontos base; fuzz ida-e-volta em `parseValor`/`formatarBRL` e invariante 1ª+2ª = 13º |
| Prazo errado por regra desatualizada | Parâmetros editáveis na tela (limites, aviso mínimo, dias vedados) com campo de fonte/data conferida; aviso "não substitui o contador/DP" na tela, no relatório e no README |
| Data impossível (31/02) aceita | `dataValida` confere o calendário real; teste dedicado; schema rejeita no backup |
| Cadeia de suprimentos (dependência/Actions) | `npm ci` com lockfile, npm audit, Socket, Trivy, Dependabot com cooldown, Actions fixadas por SHA + `actions.lock` com transitivas, permissões mínimas, `persist-credentials: false`, timeouts |
| Segredo commitado | Gitleaks histórico completo com trava `[extend] useDefault = true` (A51) validada no CI, TruffleHog `--results=verified,unknown`, secret scanning + push protection, pre-commit Gitleaks |
| Config de agente/IDE plantada (A70) | CODEOWNERS cobre `.github/workflows/`, `.claude/`, `.gemini/`, `.cursor/`, `.vscode/`; nenhum hook de sessão no repo |
| Site publicado (Pages) | CSP via meta (sem `frame-ancestors` na meta — A39), frame-buster, `security.txt`, ZAP baseline (falha em HIGH), uptime horário |

## A57–A64 — cobertura por catálogo e superfícies

- **A57 (catálogo de ameaças):** superfície = desktop local + demo web
  estática, sem backend, sem autenticação, sem IA. Ameaças aplicáveis do
  catálogo (injeção via importação, XSS, cadeia de suprimentos, segredo
  commitado, config de agente) estão na tabela acima com
  prevenção/detecção/teste. Probabilidade baixa não exclui ameaça:
  superfícies inexistentes (API pública, banco, pagamento, LLM) são N/A
  por ausência de superfície, nunca por improbabilidade.
- **A58 (ASVS):** nível L1 aplicável (estático/local, sem login). Achados
  mapeiam OWASP + CWE no relatório de auditoria.
- **A59 (LLM/agente/MCP):** N/A — o produto não tem IA, agente nem MCP.
- **A60 (KEV ∩ inventário):** SBOM CycloneDX gerado no CI; cruzamento
  diário com o feed CISA KEV é do programa (evidência datada fora do repo).
- **A61 (SLSA/proveniência):** sem release pública assinada nesta versão;
  instaladores são artefatos de CI com SBOM. N/A registrado até haver
  release pública.
- **A62 (superfícies):** desktop presente → trilha própria (sandbox,
  IPC validado, CSP, update manual pelo repositório). Cloud/K8s/IoT/
  mobile: N/A por superfície inexistente.
- **A63 (humano):** sem pagamento nem mudança sensível no app; acesso
  físico à máquina é do aparelho (senha, disco cifrado). Revisão de
  acessos do repositório é do mantenedor.
- **A64 (detecção/resposta):** plano em
  [docs/INCIDENT-RESPONSE.md](docs/INCIDENT-RESPONSE.md); canário A49 como
  tripwire; logs sem PII (o app não gera log com dado pessoal).

## Fora de escopo / aceito com registro

- **Acesso físico/OS à máquina da empresa**: quem entra na conta do
  sistema lê o JSON local. Mitigação é do aparelho; o app minimiza o dado
  (apelido basta).
- **Salário/prazo errado na entrada**: entrada do usuário por desenho; o
  app rotula o exemplo fictício e nunca inventa dado real.
- **GitHub Pages não permite headers**: compensado com CSP via meta +
  frame-buster; findings de header do ZAP abaixo de HIGH ficam no relatório.
- **Simulação ≠ folha**: descontos, médias, abono e casos particulares
  ficam com o contador/DP (limites honestos no README).

## Canary token (A49)

- **PENDENTE (ressalva registrada em 15/12/2026):** a criação do token
  pela rota web do canarytokens.org (web bug, alerta para o e-mail de
  monitoramento do mantenedor) foi tentada na publicação e ficou
  aguardando aprovação do envio; nenhuma URL foi inventada e nenhuma URL
  de canário foi acessada. Assim que o token for gerado, a URL https
  entra aqui e no README (conferência A49 repo a repo, trava
  `canary-trava`).

## Verificação

CI em todo push: lint, typecheck, testes (unidade + fuzz + interface),
build, pacote Electron com teste de fumaça do AppImage, auditorias,
canary-trava e console silencioso. Matriz de camadas de teste em
[docs/MATRIZ-TESTES.md](docs/MATRIZ-TESTES.md) (A65). Verificação ao vivo
pós-publicação: repositório público, CI verde no HEAD, Pages 200 com
conteúdo real e console com 0 mensagens.

## Canary token (A49)

Tripwire de deteccao plantado neste repositorio (URL unica no README e no
THREAT-MODEL). Nunca acessar para testar — acessar dispara o alarme.

https://canarytokens.com/terms/traffic/about/x5tfj35ta0k0mnn3927ve2jf7/contact.php
