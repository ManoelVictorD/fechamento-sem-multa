# Runbook de operação: Fechamento sem Multa

Procedimento derivado do README, dos workflows em `.github/workflows/`,
de `docs/SLO.md` e de `docs/ROLLBACK.md` deste repositório. O que não
existe aqui não entra neste roteiro.

## Escopo

Validador local do fechamento de dezembro da PME, em duas superfícies:
a demonstração web no GitHub Pages, em
`https://manoelvictord.github.io/fechamento-sem-multa/`, e o aplicativo
desktop Electron para Linux, Windows e macOS. Não há servidor nem
conta: na web os dados ficam no `localStorage` do navegador e no
desktop num arquivo JSON na pasta de dados do usuário. Salário de
funcionário nunca sai da máquina; a única rede do app empacotado é a
checagem de atualização nas Releases do GitHub, sem dado do usuário.

## Subida local

Desenvolvimento web, conforme o README:

```bash
npm ci
npm run dev
```

O Vite abre em `http://127.0.0.1:5173`. Aplicativo desktop:

```bash
npm ci
npm run build
npm start
```

Para gerar o instalador Linux em `release/`:

```bash
npm run dist
```

Os comandos `dist:win` e `dist:mac` geram os artefatos de Windows e
macOS, conforme o `package.json`.

## Publicação

A demonstração web publica sozinha: o workflow `Deploy Pages` roda a
cada push na branch `main`, executa `npm run build:web` e publica o
`dist/` no GitHub Pages; também aceita disparo manual. O aplicativo
desktop sai pelo workflow de release, disparado por tag `v*.*.*`, que
gera os artefatos da release no GitHub. Não há publicação manual fora
desses dois workflows.

Antes do push ou da tag, a suíte precisa estar verde: `npm test`,
`npm run lint`, `npm run typecheck` e `npm run build`, conforme o
README.

## Saúde e verificação

- O workflow `Monitoramento (uptime)` roda de hora em hora sobre a
  demonstração publicada. Alvo de `docs/SLO.md`: orçamento de erro
  mensal de 1% das verificações de uptime; falha só fecha com
  recuperação verificada, nunca por silêncio.
- Depois de publicar, abra a demonstração como visitante: a padaria
  fictícia de 4 funcionários precisa aparecer rotulada como exemplo,
  os marcos de dezembro com o semáforo, a nota do fechamento e o
  console do navegador limpo.
- Confira um cálculo conhecido na tela de caixa antes de anunciar
  correção de regra: total a reservar, segunda parcela e terço de
  férias do exemplo precisam bater com a suíte verde do commit.
- No desktop, abra o app, importe um backup JSON de teste e confira
  que o estado volta igual; o arquivo de dados é validado por schema
  a cada leitura e escrita no processo main.

## Incidente

- Demonstração fora do ar: veja o último run do `Deploy Pages` e o
  monitoramento de uptime. Deploy falho mantém a versão anterior no
  ar; conteúdo errado publicado pede o rollback abaixo.
- Prazo ou valor errado publicado é incidente de conteúdo: a simulação
  é educativa, com parâmetros editáveis e campo de fonte conferida,
  mas data vedada, aviso mínimo ou parcela errados induzem multa.
  Corrija com a fonte registrada, teste cobrindo o caso e nota no
  `CHANGELOG.md`.
- Dado de quem usa nunca é tocado pela recuperação: nem o
  `localStorage` da demonstração nem o JSON do desktop entram em
  procedimento de deploy ou rollback.
- Registre o observado, o commit ou a tag publicados e o horário
  antes de corrigir. Correção entra pelo fluxo normal, com CI verde,
  nunca por edição direta no artefato publicado.
- Vulnerabilidade ou segredo exposto nunca vai para issue pública:
  siga o canal privado de `SECURITY.md` e `docs/INCIDENT-RESPONSE.md`.

## Rollback

Conforme `docs/ROLLBACK.md`:

1. Identifique a última release ou tag boa em GitHub Releases.
2. Restaure o artefato dela: na demonstração, redeploy do commit da
   tag no Pages; no desktop, o instalador da release anterior. Sem
   tocar dado do usuário.
3. Verifique depois da restauração: demonstração abrindo, console
   limpo e suíte verde no commit restaurado; no desktop, o app abre e
   lê o arquivo de dados existente.
4. Registre causa e correção no `CHANGELOG.md` antes de nova release.
5. Exercite este roteiro a cada release maior.

## Contatos e papéis

- Mantenedor: conta `ManoelVictorD` no GitHub, dona deste repositório.
- Dúvida de uso e bug: templates de issue do repositório, sem dado
  pessoal nem segredo, conforme `SUPPORT.md`.
- Segurança: somente o relato privado descrito em `SECURITY.md`.
- Não há plantão, telefone nem e-mail de suporte publicados neste
  repositório; não prometa prazo que não esteja em `SUPPORT.md` ou em
  `docs/SLO.md`.
