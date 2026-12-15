# Resposta a incidente — Fechamento sem Multa

1. **Vulnerabilidade reportada** (private vulnerability reporting):
   confirmar em até 72h, reproduzir localmente, corrigir na `main`,
   publicar nota no CHANGELOG e, se houver dado pessoal em risco, avisar
   no README com o passo de proteção (ex.: apagar o estado local).
2. **Dependência comprometida** (Socket/Dependabot/Trivy): fixar versão
   segura ou remover a dependência, rodar CI completo, republicar Pages e
   pacote desktop.
3. **Site fora do ar**: workflow de uptime abre issue; verificar Pages e o
   workflow Deploy Pages; o app desktop não depende do site.
4. **Segredo vazado**: revogar o segredo primeiro, depois limpar histórico
   e registrar no THREAT-MODEL. Gitleaks/TruffleHog/secret scanning são a
   detecção; nenhum segredo é necessário para rodar o app.
5. **Canário disparado (A49)**: alguém acessou a URL do canário — tratar
   como sondagem: revisar acessos ao repositório, rotacionar credenciais
   do mantenedor se houver qualquer outro sinal e registrar no
   THREAT-MODEL.
6. **Regra de prazo mudou**: atualizar os parâmetros padrão e os testes
   nomeados, nota no CHANGELOG e republicar; o campo de fonte/data da
   tela é do usuário e não é alterado pelo app.
