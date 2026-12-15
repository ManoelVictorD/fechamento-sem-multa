// Exemplo fictício rotulado — empresa e pessoas inventadas, só para a
// demonstração abrir com o gargalo de dezembro visível (2ª parcela,
// férias coletivas e eSocial na mesma quinzena).
import { CHECKLIST_PADRAO, PARAMETROS_PADRAO, type Estado } from './core';

export const ESTADO_DEMO: Estado = {
  versao: 1,
  empresa: 'Padaria Exemplo (fictícia)',
  parametros: { ...PARAMETROS_PADRAO, encargosBps: 800 },
  plano: {
    pagamentoPrimeira: '2026-11-27',
    pagamentoSegunda: '2026-12-18',
    avisoFerias: '2026-12-01',
    inicioFerias: '2026-12-21',
    retornoFerias: '2027-01-05',
  },
  funcionarios: [
    { id: 'demo-1', apelido: 'Ana (balcão)', funcao: 'Atendente', salarioCentavos: 240_000, avos: 12, primeiraParcelaPagaCentavos: 120_000, diasFerias: 15 },
    { id: 'demo-2', apelido: 'Bruno (forno)', funcao: 'Padeiro', salarioCentavos: 360_000, avos: 12, primeiraParcelaPagaCentavos: 180_000, diasFerias: 15 },
    { id: 'demo-3', apelido: 'Carla (caixa)', funcao: 'Caixa', salarioCentavos: 220_000, avos: 9, primeiraParcelaPagaCentavos: 0, diasFerias: 15 },
    { id: 'demo-4', apelido: 'Diego (entrega)', funcao: 'Entregador', salarioCentavos: 200_000, avos: 12, primeiraParcelaPagaCentavos: 100_000, diasFerias: 0 },
  ],
  checklist: CHECKLIST_PADRAO.map((item, i) => ({
    ...item,
    responsavel: 'DP',
    dataPlanejada: ['2026-12-22', '2026-12-19', '2026-12-18'][i] ?? '',
    feito: i === 2,
  })),
  reservaAtualCentavos: 600_000,
};
