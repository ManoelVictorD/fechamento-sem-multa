import { describe, expect, it } from 'vitest';
import { caixaFuncionario, inicioVedado, type Funcionario } from '../core';

// Testes antecipatórios (A109): técnicas reais, não menção em documento.
// 1) Metamórfico: dobrar o salário (avos/dias fixos) dobra o 13º e as
//    férias a menos do arredondamento de centavo; zerar avos zera o 13º.
// 2) Combinatorial (pairwise manual): avos × diasFerias × parcela paga
//    cobrindo os pares que mudam o ramo do cálculo, com invariantes
//    primeira+segunda=13º e total=segunda+férias+terço em todos.

const base = (extra: Partial<Funcionario> = {}): Funcionario => ({
  id: 'f1',
  apelido: 'Ana',
  funcao: 'Caixa',
  salarioCentavos: 360_000,
  avos: 12,
  primeiraParcelaPagaCentavos: 0,
  diasFerias: 30,
  ...extra,
});

describe('metamórfico: escala do salário', () => {
  it('dobrar o salário dobra 13º, férias e terço (±1 centavo de arredondamento)', () => {
    const um = caixaFuncionario(base());
    const dois = caixaFuncionario(base({ salarioCentavos: 720_000 }));
    for (const chave of [
      'decimoTerceiroCentavos',
      'feriasCentavos',
      'tercoCentavos',
      'totalDezembroCentavos',
    ] as const) {
      expect(Math.abs(dois[chave] - 2 * um[chave])).toBeLessThanOrEqual(2);
    }
  });

  it('avos=0 zera o 13º sem afetar férias; diasFerias=0 zera férias e terço', () => {
    expect(caixaFuncionario(base({ avos: 0 })).decimoTerceiroCentavos).toBe(0);
    const semFerias = caixaFuncionario(base({ diasFerias: 0 }));
    expect(semFerias.feriasCentavos).toBe(0);
    expect(semFerias.tercoCentavos).toBe(0);
    expect(semFerias.decimoTerceiroCentavos).toBeGreaterThan(0);
  });
});

describe('combinatorial pairwise: avos × diasFerias × parcela paga', () => {
  const casos: Array<Partial<Funcionario>> = [
    { avos: 0, diasFerias: 0, primeiraParcelaPagaCentavos: 0 },
    { avos: 0, diasFerias: 30, primeiraParcelaPagaCentavos: 50_000 },
    { avos: 6, diasFerias: 0, primeiraParcelaPagaCentavos: 50_000 },
    { avos: 6, diasFerias: 15, primeiraParcelaPagaCentavos: 0 },
    { avos: 12, diasFerias: 15, primeiraParcelaPagaCentavos: 50_000 },
    { avos: 12, diasFerias: 30, primeiraParcelaPagaCentavos: 0 },
    { avos: 12, diasFerias: 30, primeiraParcelaPagaCentavos: 999_999 },
    { avos: 1, diasFerias: 1, primeiraParcelaPagaCentavos: 1 },
  ];
  it.each(casos)('invariantes valem para %o', (extra) => {
    const c = caixaFuncionario(base(extra));
    expect(c.primeiraParcelaCentavos + c.segundaParcelaCentavos).toBe(
      c.decimoTerceiroCentavos,
    );
    expect(c.totalDezembroCentavos).toBe(
      c.segundaParcelaCentavos + c.feriasCentavos + c.tercoCentavos,
    );
    expect(c.segundaParcelaCentavos).toBeGreaterThanOrEqual(0);
  });

  it('início vedado cobre 23/24/30/31 e libera os vizinhos (fronteira)', () => {
    const vedados = [23, 24, 30, 31];
    for (const dia of vedados) {
      expect(inicioVedado(`2026-12-${dia}`, vedados)).toBe(true);
    }
    for (const dia of [22, 25, 29]) {
      expect(inicioVedado(`2026-12-${dia}`, vedados)).toBe(false);
    }
  });
});
