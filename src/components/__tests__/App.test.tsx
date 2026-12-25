import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import App from '../../App';

describe('interface do Fechamento sem Multa', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('abre com o exemplo fictício, a dor e o caixa', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: 'Fechamento sem Multa' })).toBeTruthy();
    expect(screen.getByText(/férias coletivas \(aviso de 15 dias/)).toBeTruthy();
    expect(screen.getByText('Total a reservar')).toBeTruthy();
    expect(screen.getByText(/Padaria Exemplo/)).toBeTruthy();
  });

  it('mostra checklist eSocial com os três eventos', () => {
    render(<App />);
    expect(screen.getAllByText(/S-1200/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/S-1210/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/S-2230/).length).toBeGreaterThan(0);
  });

  it('mover o início para 23/12 gera erro de dia vedado', () => {
    render(<App />);
    fireEvent.change(screen.getByLabelText('Início das férias coletivas'), {
      target: { value: '2026-12-23' },
    });
    expect(screen.getAllByText(/Início das férias em dia vedado/).length).toBeGreaterThan(0);
  });

  it('importa funcionário por CSV colado', () => {
    render(<App />);
    fireEvent.change(screen.getByLabelText('CSV de funcionários'), {
      target: { value: 'Eva (estoque);Auxiliar;2.100,00;12;1.050,00;15' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Importar funcionários do CSV' }));
    expect(screen.getByText(/1 funcionário\(s\) importado\(s\)/)).toBeTruthy();
    expect(screen.getAllByText(/Eva \(estoque\)/).length).toBeGreaterThan(0);
  });

  it('adiciona funcionário manual e valida entrada', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Adicionar funcionário' }));
    expect(screen.getByText(/Informe apelido e salário válido/)).toBeTruthy();
    fireEvent.change(screen.getByLabelText('Apelido do novo funcionário'), { target: { value: 'Fábio (limpeza)' } });
    fireEvent.change(screen.getByLabelText('Salário do novo funcionário'), { target: { value: '1.900,00' } });
    fireEvent.click(screen.getByRole('button', { name: 'Adicionar funcionário' }));
    expect(screen.getAllByText(/Fábio \(limpeza\)/).length).toBeGreaterThan(0);
  });

  it('marcar evento do checklist atualiza o percentual', () => {
    render(<App />);
    fireEvent.click(screen.getByLabelText('Marcar S-1200 como feito'));
    expect(screen.getByText(/Checklist eSocial,  2\/3/)).toBeTruthy();
  });
});
