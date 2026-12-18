# Arquitetura — Fechamento sem Multa

## C4 nível 1 — contexto
Validador local do fechamento de fim de ano da PME: 2ª parcela do 13º, férias coletivas (aviso de 15 dias, início vedado em 23/24/30/31 de dezembro), caixa (13º + férias + terço) e checklist eSocial S-1200/S-1210/S-2230 — 100% local, grátis, em pt-BR. atende a persona de `docs/PRODUTO.md`. Fronteiras:
usuário/navegador ou cliente da API de um lado; este repositório do
outro; serviços externos só os declarados no README, nenhum implícito.

## C4 nível 2 — contêineres
- Interface/serviço deste repositório (código-fonte na raiz/`src/`).
- Testes automatizados no CI como contêiner de verificação.
- Release fechada (tag SemVer → SBOM + atestação) como entrega.

## Regras (fitness)
Núcleo de regra puro e testável; borda (UI/rede/disco) depende do
núcleo. Timeout e erro genérico em toda chamada externa; idempotência
onde há escrita repetível. Decisões novas viram ADR em `docs/adr/`.
