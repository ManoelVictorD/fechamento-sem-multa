import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { readFileSync } from 'node:fs';
import { beforeEach, describe, expect, it } from 'vitest';
import App from '../../App';

// Estados reais da UI (design-estados-ui): carregando no HTML inicial,
// vazio com próxima ação e erro com recuperação — exercitados, não citados.
describe('estados da UI — carregando, vazio e erro', () => {
  beforeEach(() => { localStorage.clear(); document.body.textContent = ''; });

  it('carregando: placeholder acessível no HTML inicial some ao montar', async () => {
    const html = readFileSync('index.html', 'utf-8');
    expect(html).toContain('id="carregando-inicial"');
    expect(html).toContain('role="status"');
    const placeholder = document.createElement('div');
    placeholder.id = 'carregando-inicial';
    placeholder.textContent = 'Carregando…';
    document.body.appendChild(placeholder);
    render(<App />);
    await waitFor(() => expect(document.getElementById('carregando-inicial')).toBeNull());
  });

  it('vazio: remover todos mostra nenhum funcionário com próxima ação', async () => {
    render(<App />);
    for (let i = 0; i < 20; i++) {
      const botoes = screen.queryAllByRole('button', { name: /^Remover / });
      if (botoes.length === 0) break;
      fireEvent.click(botoes[0]);
    }
    expect(await screen.findByText(/Nenhum funcionário ainda/)).toBeTruthy();
  });

  it('erro: início de férias em dia vedado é explicado', async () => {
    render(<App />);
    fireEvent.change(screen.getByLabelText('Início das férias coletivas'), {
      target: { value: '2026-12-23' },
    });
    expect((await screen.findAllByText(/dia vedado/)).length).toBeGreaterThan(0);
  });
});
