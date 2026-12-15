import { describe, expect, it } from 'vitest';
import fc from 'fast-check';
import {
  avisoAte,
  caixaFuncionario,
  celulaCSV,
  dataValida,
  diaDaSemana,
  diasEntre,
  exportarCSV,
  formatarBRL,
  formatarData,
  importarCSV,
  inicioVedado,
  normalizarData,
  notaFechamento,
  parsePercentualBps,
  parseValor,
  relatorioTexto,
  resumoCaixa,
  resumoChecklist,
  somarDias,
  validarCalendario,
  type Estado,
  type Funcionario,
} from '../core';
import { ESTADO_DEMO } from '../demo';
import { estadoSchema, importarJSON } from '../validate';

const func = (extra: Partial<Funcionario> = {}): Funcionario => ({
  id: 'x',
  apelido: 'Teste',
  funcao: '',
  salarioCentavos: 240_000,
  avos: 12,
  primeiraParcelaPagaCentavos: 0,
  diasFerias: 15,
  ...extra,
});

const estado = (extra: Partial<Estado> = {}): Estado => ({
  ...structuredClone(ESTADO_DEMO),
  ...extra,
});

describe('datas', () => {
  it('aceita data ISO real', () => expect(dataValida('2026-12-20')).toBe(true));
  it('rejeita 31/02', () => expect(dataValida('2026-02-31')).toBe(false));
  it('rejeita formato brasileiro no campo ISO', () => expect(dataValida('20/12/2026')).toBe(false));
  it('rejeita ano fora da faixa', () => expect(dataValida('1999-12-20')).toBe(false));
  it('diasEntre conta corridos', () => expect(diasEntre('2026-12-01', '2026-12-21')).toBe(20));
  it('diasEntre negativo quando inverte', () => expect(diasEntre('2026-12-21', '2026-12-01')).toBe(-20));
  it('somarDias atravessa o ano', () => expect(somarDias('2026-12-21', 15)).toBe('2027-01-05'));
  it('somarDias negativo volta', () => expect(somarDias('2026-12-21', -15)).toBe('2026-12-06'));
  it('formatarData pt-BR', () => expect(formatarData('2026-12-05')).toBe('05/12/2026'));
  it('diaDaSemana de 20/12/2026 é domingo', () => expect(diaDaSemana('2026-12-20')).toBe('domingo'));
  it('normalizarData aceita DD/MM/AAAA', () => expect(normalizarData('20/12/2026')).toBe('2026-12-20'));
  it('normalizarData rejeita lixo', () => expect(normalizarData('amanhã')).toBe(''));
  it('avisoAte = início − 15 dias', () => expect(avisoAte('2026-12-21', 15)).toBe('2026-12-06'));
});

describe('dinheiro', () => {
  it('parseValor pt-BR com milhar', () => expect(parseValor('2.400,00')).toBe(240_000));
  it('parseValor com R$', () => expect(parseValor('R$ 1.050,50')).toBe(105_050));
  it('parseValor decimal com ponto', () => expect(parseValor('2400.00')).toBe(240_000));
  it('parseValor rejeita negativo', () => expect(parseValor('-10,00')).toBeNull());
  it('parseValor rejeita texto', () => expect(parseValor('abc')).toBeNull());
  it('formatarBRL agrupa milhar', () => expect(formatarBRL(1_234_567)).toBe('R$ 12.345,67'));
  it('formatarBRL zero', () => expect(formatarBRL(0)).toBe('R$ 0,00'));
  it('parsePercentualBps', () => expect(parsePercentualBps('8,5')).toBe(850));
  it('parsePercentualBps rejeita >100%', () => expect(parsePercentualBps('150')).toBeNull());
  it('fuzz: parseValor∘formatarBRL preserva centavos', () => {
    fc.assert(fc.property(fc.integer({ min: 0, max: 10_000_000 }), (centavos) => {
      expect(parseValor(formatarBRL(centavos))).toBe(centavos);
    }));
  });
});

describe('caixa por funcionário', () => {
  it('13º integral com 12 avos', () => expect(caixaFuncionario(func()).decimoTerceiroCentavos).toBe(240_000));
  it('13º proporcional aos avos', () => expect(caixaFuncionario(func({ avos: 9 })).decimoTerceiroCentavos).toBe(180_000));
  it('avos zero = 13º zero', () => expect(caixaFuncionario(func({ avos: 0 })).decimoTerceiroCentavos).toBe(0));
  it('1ª parcela estimada é metade', () => expect(caixaFuncionario(func()).primeiraParcelaCentavos).toBe(120_000));
  it('1ª parcela paga informada manda', () => {
    const c = caixaFuncionario(func({ primeiraParcelaPagaCentavos: 100_000 }));
    expect(c.primeiraParcelaCentavos).toBe(100_000);
    expect(c.segundaParcelaCentavos).toBe(140_000);
  });
  it('1ª parcela maior que o 13º é limitada', () => {
    const c = caixaFuncionario(func({ primeiraParcelaPagaCentavos: 999_999 }));
    expect(c.segundaParcelaCentavos).toBe(0);
  });
  it('férias de 15 dias = metade do salário', () => expect(caixaFuncionario(func()).feriasCentavos).toBe(120_000));
  it('terço é um terço das férias', () => expect(caixaFuncionario(func()).tercoCentavos).toBe(40_000));
  it('sem férias, sem terço', () => {
    const c = caixaFuncionario(func({ diasFerias: 0 }));
    expect(c.feriasCentavos + c.tercoCentavos).toBe(0);
  });
  it('total de dezembro soma 2ª + férias + terço', () => {
    expect(caixaFuncionario(func()).totalDezembroCentavos).toBe(120_000 + 120_000 + 40_000);
  });
  it('fuzz: 2ª parcela nunca negativa e 1ª+2ª = 13º', () => {
    fc.assert(fc.property(
      fc.integer({ min: 0, max: 5_000_000 }),
      fc.integer({ min: 0, max: 12 }),
      fc.integer({ min: 0, max: 5_000_000 }),
      (salario, avos, paga) => {
        const c = caixaFuncionario(func({ salarioCentavos: salario, avos, primeiraParcelaPagaCentavos: paga }));
        expect(c.segundaParcelaCentavos).toBeGreaterThanOrEqual(0);
        expect(c.primeiraParcelaCentavos + c.segundaParcelaCentavos).toBe(c.decimoTerceiroCentavos);
      },
    ));
  });
});

describe('resumo do caixa', () => {
  it('demo: totais conferem à mão', () => {
    const r = resumoCaixa(ESTADO_DEMO);
    // 13º: 2400 + 3600 + 1650 (9 avos de 2200) + 2000 = 9650
    expect(r.totalDecimoTerceiroCentavos).toBe(965_000);
    // 2ª: 1200 + 1800 + 825 + 1000 = 4825
    expect(r.totalSegundaCentavos).toBe(482_500);
    // férias 15d: 1200 + 1800 + 1100 = 4100; terço 1366,67 (arredondado por pessoa)
    expect(r.totalFeriasCentavos).toBe(410_000);
    expect(r.totalTercoCentavos).toBe(40_000 + 60_000 + 36_667);
    expect(r.funcionariosEmFerias).toBe(3);
  });
  it('encargos incidem sobre o subtotal', () => {
    const r = resumoCaixa(ESTADO_DEMO);
    expect(r.encargosCentavos).toBe(Math.round((r.subtotalDezembroCentavos * 800) / 10_000));
    expect(r.totalDezembroCentavos).toBe(r.subtotalDezembroCentavos + r.encargosCentavos);
  });
  it('falta reservar desconta a reserva', () => {
    const r = resumoCaixa(ESTADO_DEMO);
    expect(r.faltaReservarCentavos).toBe(r.totalDezembroCentavos - 600_000);
  });
  it('sem funcionários, caixa zero', () => {
    expect(resumoCaixa(estado({ funcionarios: [] })).totalDezembroCentavos).toBe(0);
  });
});

describe('calendário', () => {
  it('início vedado em 23/24/30/31 de dezembro', () => {
    for (const dia of [23, 24, 30, 31]) {
      expect(inicioVedado(`2026-12-${dia}`, [23, 24, 30, 31])).toBe(true);
    }
    expect(inicioVedado('2026-12-21', [23, 24, 30, 31])).toBe(false);
    expect(inicioVedado('2026-11-23', [23, 24, 30, 31])).toBe(false);
  });
  it('demo não tem erro de calendário', () => {
    const { alertas } = validarCalendario(ESTADO_DEMO);
    expect(alertas.filter((a) => a.nivel === 'erro')).toHaveLength(0);
  });
  it('aviso curto vira erro com a data limite', () => {
    const e = estado();
    e.plano.avisoFerias = '2026-12-15';
    const { alertas } = validarCalendario(e);
    const erro = alertas.find((a) => a.titulo.includes('curto demais'));
    expect(erro?.nivel).toBe('erro');
    expect(erro?.detalhe).toContain('06/12/2026');
  });
  it('início em 23/12 vira erro', () => {
    const e = estado();
    e.plano.inicioFerias = '2026-12-23';
    e.plano.avisoFerias = '2026-12-01';
    e.plano.retornoFerias = '2027-01-07';
    const { alertas } = validarCalendario(e);
    expect(alertas.some((a) => a.nivel === 'erro' && a.titulo.includes('dia vedado'))).toBe(true);
  });
  it('2ª parcela depois do limite vira erro', () => {
    const e = estado();
    e.plano.pagamentoSegunda = '2026-12-22';
    const { alertas } = validarCalendario(e);
    expect(alertas.some((a) => a.nivel === 'erro' && a.titulo.includes('2ª parcela'))).toBe(true);
  });
  it('parcelas invertidas viram erro', () => {
    const e = estado();
    e.plano.pagamentoPrimeira = '2026-12-19';
    e.plano.pagamentoSegunda = '2026-12-18';
    const { alertas } = validarCalendario(e);
    expect(alertas.some((a) => a.titulo.includes('antes da 1ª'))).toBe(true);
  });
  it('retorno antes do início vira erro', () => {
    const e = estado();
    e.plano.retornoFerias = '2026-12-20';
    const { alertas } = validarCalendario(e);
    expect(alertas.some((a) => a.titulo.includes('Retorno antes'))).toBe(true);
  });
  it('gargalo na mesma semana é atenção', () => {
    const { alertas } = validarCalendario(ESTADO_DEMO);
    expect(alertas.some((a) => a.nivel === 'atencao' && a.titulo.includes('Gargalo'))).toBe(true);
  });
  it('marcos trazem dias restantes da referência', () => {
    const { marcos } = validarCalendario(ESTADO_DEMO);
    const segunda = marcos.find((m) => m.chave === 'segunda');
    expect(segunda?.diasRestantes).toBe(3);
    expect(segunda?.nivel).toBe('atencao');
  });
});

describe('checklist e nota', () => {
  it('demo: 1 de 3 feito', () => {
    const r = resumoChecklist(ESTADO_DEMO);
    expect(r.feitos).toBe(1);
    expect(r.percentual).toBe(33);
  });
  it('evento planejado no passado e não feito está vencido', () => {
    const e = estado();
    e.checklist[0]!.dataPlanejada = '2026-12-10';
    e.checklist[0]!.feito = false;
    expect(resumoChecklist(e).vencidos.map((i) => i.evento)).toContain('S-1200');
  });
  it('nota cai com erro de calendário', () => {
    const bom = notaFechamento(ESTADO_DEMO).nota;
    const e = estado();
    e.plano.inicioFerias = '2026-12-24';
    expect(notaFechamento(e).nota).toBeLessThan(bom);
  });
  it('nota fica entre 0 e 100', () => {
    const e = estado();
    e.plano = { pagamentoPrimeira: '', pagamentoSegunda: '', avisoFerias: '', inicioFerias: '', retornoFerias: '' };
    const { nota } = notaFechamento(e);
    expect(nota).toBeGreaterThanOrEqual(0);
    expect(nota).toBeLessThanOrEqual(100);
  });
});

describe('CSV e relatório', () => {
  let seq = 0;
  const gerarId = () => `id-${seq++}`;
  it('importa CSV com cabeçalho', () => {
    const r = importarCSV('apelido;funcao;salario;avos;primeira_parcela;dias_ferias\nEva;Auxiliar;2.100,00;12;1.050,00;15', gerarId);
    expect(r.erros).toHaveLength(0);
    expect(r.funcionarios[0]?.salarioCentavos).toBe(210_000);
  });
  it('linha sem salário vira erro nomeado', () => {
    const r = importarCSV('Eva;Auxiliar;;12;;15', gerarId);
    expect(r.funcionarios).toHaveLength(0);
    expect(r.erros[0]).toContain('Linha 1');
  });
  it('avos fora de 0–12 vira erro', () => {
    expect(importarCSV('Eva;Auxiliar;2.100,00;13;;15', gerarId).erros).toHaveLength(1);
  });
  it('celulaCSV neutraliza fórmula', () => {
    expect(celulaCSV('=SOMA(A1)')).toBe("'=SOMA(A1)");
    expect(celulaCSV('@cmd')).toBe("'@cmd");
    expect(celulaCSV(' =cmd')).toBe("' =cmd");
    expect(celulaCSV('\uFEFF=cmd')).toBe("'\uFEFF=cmd");
    expect(celulaCSV('+cmd')).toBe("'+cmd");
    expect(celulaCSV('-cmd')).toBe("'-cmd");
    expect(celulaCSV('\t=cmd')).toContain("'\t=cmd");
    expect(celulaCSV('x\r=cmd')).toBe('"x\r=cmd"');
  });
  it('exportarCSV traz cabeçalho e linhas', () => {
    const csv = exportarCSV(ESTADO_DEMO);
    expect(csv.split('\n')).toHaveLength(5);
    expect(csv).toContain('Ana (balcão)');
  });
  it('relatório cita eventos, caixa e aviso de simulação', () => {
    const texto = relatorioTexto(ESTADO_DEMO);
    expect(texto).toContain('S-1200');
    expect(texto).toContain('S-2230');
    expect(texto).toContain('TOTAL a reservar');
    expect(texto).toContain('não substitui o contador/DP');
  });
  it('fuzz: importarCSV nunca quebra com lixo', () => {
    fc.assert(fc.property(fc.string(), (lixo) => {
      const r = importarCSV(lixo, gerarId);
      expect(Array.isArray(r.funcionarios)).toBe(true);
    }));
  });
});

describe('validação de estado', () => {
  it('demo passa no schema', () => expect(estadoSchema.safeParse(ESTADO_DEMO).success).toBe(true));
  it('importarJSON aceita backup válido', () => {
    expect(importarJSON(JSON.stringify(ESTADO_DEMO))?.empresa).toContain('Padaria');
  });
  it('importarJSON rejeita lixo', () => expect(importarJSON('{quebrado')).toBeNull());
  it('importarJSON rejeita data impossível', () => {
    const e = estado();
    e.plano.inicioFerias = '2026-02-31';
    expect(importarJSON(JSON.stringify(e))).toBeNull();
  });
  it('schema rejeita avos 13', () => {
    const e = estado();
    e.funcionarios[0]!.avos = 13;
    expect(estadoSchema.safeParse(e).success).toBe(false);
  });
});
