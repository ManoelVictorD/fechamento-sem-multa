import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// Regressão AUD-02 21/12/2026: em 320px overflow horizontal de 50px.
// A tabela larga (até 1165px) já rolava no contêiner; o vazamento real
// era o rótulo "Importar CSV de funcionários (apelido;funcao;salario;
// avos;diasFerias)" sem espaços (327px) e a grade do checklist com
// mínimo fixo de 220px dentro de item mais estreito.
const css = readFileSync('src/index.css', 'utf8');
const app = readFileSync('src/App.tsx', 'utf8');

describe('overflow horizontal em 320px (tabela e rótulo CSV)', () => {
  it('rótulo de campo quebra token sem espaços', () => {
    expect(css).toContain('.campo span, .campo small { overflow-wrap: anywhere; }');
  });
  it('grades com mínimo limitado à coluna', () => {
    expect(css).toContain('minmax(min(220px, 100%), 1fr)');
    expect(css).not.toContain('minmax(220px, 1fr)');
  });
  it('tabela em região rolável focável nomeada', () => {
    expect(app).toContain('className="tabela-rolagem" tabIndex={0} role="region"');
    expect(css).toContain('.tabela-rolagem { overflow-x: auto;');
  });
});
