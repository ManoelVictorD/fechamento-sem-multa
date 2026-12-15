# Teste adversário — Fechamento sem Multa

Casos exercitados nos testes automatizados (unidade + fuzz + interface):

| # | Ataque/entrada hostil | Resultado esperado |
|---|---|---|
| 1 | CSV com milhares de linhas / texto gigante | Limite de 500 funcionários e 2 MB, sem travar |
| 2 | Salário negativo, texto, valor absurdo | Recusado (`null`), sem overflow |
| 3 | JSON importado com data impossível (31/02) ou avos 13 | Recusado pelo schema, estado atual preservado |
| 4 | Apelido `=2+2` exportado em CSV | Célula neutralizada com `'` (sem fórmula) |
| 5 | Apelido com HTML/script | React escapa; CSP `connect-src 'none'` |
| 6 | Início das férias em 23/24/30/31 de dezembro | Erro nomeado de dia vedado |
| 7 | Aviso das férias menor que 15 dias | Erro com a última data para avisar |
| 8 | 2ª parcela depois do limite / parcelas invertidas | Erro nomeado |
| 9 | Encargos acima de 100% | Recusados no parse e no schema |
| 10 | Estado local corrompido | Cai para o exemplo fictício rotulado, tela não quebra |
| 11 | Fuzz em parse de valor/CSV e invariante do caixa | Nunca lança exceção; 1ª+2ª = 13º sempre |
