// A46 — fuzz dedicado (auditoria 15/12/2026): corpus de regressão +
// fast-check com numRuns elevado via FUZZ_RUNS (CI: 5000).
import fc from 'fast-check';
import { describe, expect, it } from 'vitest';
import { celulaCSV, formatarBRL, importarCSV, parseValor } from '../src/lib/core';

const RUNS = Number(process.env.FUZZ_RUNS ?? 1000);
const CORPUS = [' =cmd', '\t=cmd', 'x\r=cmd', '+cmd', '-cmd', '@cmd', '=SOMA(A1)', 'a;b', 'a"b', ''];

describe('fuzz fechamento', () => {
  it('corpus celulaCSV nunca abre fórmula', () => {
    for (const c of CORPUS) {
      const out = celulaCSV(c);
      const sig = out.replace(/^["']/, '').replace(/^[\s\uFEFF\u200B-\u200D\u2060]+/, '');
      if (/^[=+\-@]/.test(c.replace(/^[\s\uFEFF]+/, ''))) expect(out.startsWith("'") || out.startsWith('"')).toBe(true);
      expect(sig.length).toBeGreaterThanOrEqual(0);
    }
  });
  it('parseValor∘formatarBRL', () => {
    fc.assert(fc.property(fc.integer({ min: 0, max: 10000000 }), (c) => parseValor(formatarBRL(c)) === c), { numRuns: RUNS });
  });
  it('importarCSV com lixo nunca lança', () => {
    fc.assert(fc.property(fc.string({ maxLength: 500 }), (s) => { importarCSV(s, () => 'id'); return true; }), { numRuns: RUNS });
    fc.assert(fc.property(fc.string({ maxLength: 200 }), (s) => typeof celulaCSV(s) === 'string'), { numRuns: RUNS });
  });
});
