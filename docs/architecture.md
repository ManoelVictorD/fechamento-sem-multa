# Arquitetura — Fechamento sem Multa

```
┌─────────────────────────────┐      ┌──────────────────────────────┐
│ Renderer (React + Vite)     │ IPC  │ Main (Electron)              │
│ calendário, caixa,          │◄────►│ janela sandbox, CSP header,  │
│ checklist, relatório        │valid.│ estado JSON atômico 0600,    │
│                             │ Zod  │ sem rede                     │
└─────────────────────────────┘      └──────────────────────────────┘
        │ mesma interface
        ▼
  Demo web (GitHub Pages): estado no localStorage, exemplo fictício
  rotulado, CSP connect-src 'none'.
```

- `src/lib/core.ts` — núcleo puro: datas validadas, dinheiro em
  centavos, caixa por funcionário (13º por avos, parcelas, férias e
  terço), validação do calendário (limites do 13º, aviso de 15 dias,
  dias vedados de dezembro, gargalo), checklist eSocial, nota do
  fechamento, CSV import/export e relatório. Sem relógio implícito: a
  data de referência é parâmetro.
- `src/lib/validate.ts` — schemas Zod do estado (renderer + main).
- `src/lib/demo.ts` — exemplo fictício rotulado (padaria, 4 funcionários).
- `electron/main.ts` / `preload.ts` — IPC mínimo validado, sandbox,
  contextIsolation, navegação externa restrita.
- Persistência: desktop = arquivo JSON local; web = localStorage.
  Nenhuma requisição de rede em nenhum dos dois.
