// A183: fuse RunAsNode desativado (ESP-08), recusa local adaptativa da
// checagem de Release (ESP-10) e particao de equivalencia do caixa de
// dezembro e do inicio vedado de ferias (ISTQB CTFL 4.2.1, ESP-14).
// Particoes, sem sobreposicao, incluindo invalidas:
// 1 ano cheio com ferias de 30 dias, 2 avos parciais sem ferias,
// 3 primeira parcela ja paga, 4 salario zerado, 5 valores negativos
// presos no piso, 6 inicio em dia vedado de dezembro, 7 inicio em dia
// comum, 8 data invalida. Cobertura declarada: 8 de 8.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { caixaFuncionario, inicioVedado, PARAMETROS_PADRAO } from '../core';
import type { Funcionario } from '../core';
import { RecusaLocalRelease } from '../limitacaoAtualizacao';

describe('fuse RunAsNode desativado (ESP-08)', () => {
  it('empacotamento fecha runAsNode e os fuses vizinhos', () => {
    const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
    expect(pkg.build.electronFuses.runAsNode).toBe(false);
    expect(pkg.build.electronFuses.enableNodeCliInspectArguments).toBe(false);
    expect(pkg.build.electronFuses.onlyLoadAppFromAsar).toBe(true);
  });
  it('main nao le a variavel do modo Node', () => {
    expect(readFileSync('electron/main.ts', 'utf8')).not.toContain(
      'ELECTRON_RUN_AS_NODE',
    );
  });
});

describe('recusa local adaptativa (ESP-10)', () => {
  it('sem recusa do servico, checa normalmente', () => {
    const lim = new RecusaLocalRelease({ sorteio: () => 0 });
    expect(lim.permitirChecagem()).toBe(true);
    lim.registrarAceito();
    expect(lim.permitirChecagem()).toBe(true);
  });
  it('construtor padrao usa relogio e sorteio reais', () => {
    const lim = new RecusaLocalRelease();
    expect(lim.probabilidadeAceitar()).toBe(1);
    expect(typeof lim.permitirChecagem()).toBe('boolean');
    lim.registrarAceito();
    lim.registrarRecusado();
  });
  it('depois da recusa, barra localmente ate a janela virar', () => {
    let t = 0;
    const lim = new RecusaLocalRelease({ agora: () => t, sorteio: () => 0.5 });
    expect(lim.permitirChecagem()).toBe(true);
    lim.registrarRecusado();
    expect(lim.permitirChecagem()).toBe(false);
    t = 4 * 60 * 60 * 1000;
    expect(lim.permitirChecagem()).toBe(true);
  });
});

const funcionario = (extra: Partial<Funcionario>): Funcionario => ({
  id: 'f1',
  apelido: 'Ana',
  funcao: 'Caixa',
  salarioCentavos: 300_000,
  avos: 12,
  primeiraParcelaPagaCentavos: 0,
  diasFerias: 30,
  ...extra,
});

describe('particao de equivalencia do caixa (ESP-14)', () => {
  it('particao 1: ano cheio e ferias de 30 dias', () => {
    const c = caixaFuncionario(funcionario({}));
    expect(c.decimoTerceiroCentavos).toBe(300_000);
    expect(c.primeiraParcelaCentavos).toBe(150_000);
    expect(c.segundaParcelaCentavos).toBe(150_000);
    expect(c.feriasCentavos).toBe(300_000);
    expect(c.tercoCentavos).toBe(100_000);
    expect(c.totalDezembroCentavos).toBe(550_000);
  });
  it('particao 2: avos parciais e sem ferias', () => {
    const c = caixaFuncionario(funcionario({ avos: 6, diasFerias: 0 }));
    expect(c.decimoTerceiroCentavos).toBe(150_000);
    expect(c.feriasCentavos).toBe(0);
    expect(c.totalDezembroCentavos).toBe(75_000);
  });
  it('particao 3: primeira parcela ja paga desconta da segunda', () => {
    const c = caixaFuncionario(
      funcionario({ primeiraParcelaPagaCentavos: 200_000, diasFerias: 0 }),
    );
    expect(c.primeiraParcelaCentavos).toBe(200_000);
    expect(c.segundaParcelaCentavos).toBe(100_000);
  });
  it('particao 4: salario zerado fecha tudo em zero', () => {
    const c = caixaFuncionario(funcionario({ salarioCentavos: 0 }));
    expect(c.totalDezembroCentavos).toBe(0);
  });
  it('particao 5: valores negativos ficam presos no piso', () => {
    const c = caixaFuncionario(
      funcionario({ salarioCentavos: -5, avos: -1, diasFerias: -3 }),
    );
    expect(c.decimoTerceiroCentavos).toBe(0);
    expect(c.feriasCentavos).toBe(0);
    expect(c.totalDezembroCentavos).toBe(0);
  });
  it('particao 6: inicio de ferias em dia vedado de dezembro', () => {
    const vedados = PARAMETROS_PADRAO.diasVedadosDezembro;
    expect(inicioVedado('2026-12-23', vedados)).toBe(true);
    expect(inicioVedado('2026-12-31', vedados)).toBe(true);
  });
  it('particao 7: inicio em dia comum, dentro e fora de dezembro', () => {
    const vedados = PARAMETROS_PADRAO.diasVedadosDezembro;
    expect(inicioVedado('2026-12-21', vedados)).toBe(false);
    expect(inicioVedado('2026-11-23', vedados)).toBe(false);
  });
  it('particao 8: data invalida nao e vedada nem quebra', () => {
    expect(inicioVedado('23/12/2026', [23])).toBe(false);
    expect(inicioVedado('', [23])).toBe(false);
  });
});
