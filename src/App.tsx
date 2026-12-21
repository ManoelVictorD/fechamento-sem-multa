import { useEffect, useMemo, useRef, useState } from 'react';
import {
  avisoAte,
  diaDaSemana,
  exportarCSV,
  formatarBRL,
  formatarBps,
  formatarData,
  importarCSV,
  notaFechamento,
  parsePercentualBps,
  parseValor,
  relatorioTexto,
  resumoCaixa,
  resumoChecklist,
  validarCalendario,
  type Estado,
  type Funcionario,
} from './lib/core';
import { ESTADO_DEMO } from './lib/demo';
import { estadoSchema, importarJSON } from './lib/validate';

declare global {
  interface Window {
    fechamentoSemMulta?: {
      carregarEstado: () => Promise<unknown>;
      salvarEstado: (estado: unknown) => Promise<boolean>;
      infoApp: () => Promise<{ version: string; platform: string }>;
    };
  }
}

const CHAVE_LOCAL = 'fechamento-sem-multa-estado-v1';

function carregarLocal(): Estado {
  try {
    const bruto = window.localStorage.getItem(CHAVE_LOCAL);
    if (bruto) {
      const parsed = estadoSchema.safeParse(JSON.parse(bruto));
      if (parsed.success) return parsed.data;
    }
  } catch {
    // estado local inválido cai para o exemplo rotulado
  }
  return ESTADO_DEMO;
}

function novoId(): string {
  return `f-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function baixar(nome: string, conteudo: string, tipo: string): void {
  const url = URL.createObjectURL(new Blob([conteudo], { type: tipo }));
  const a = document.createElement('a');
  a.href = url;
  a.download = nome;
  a.click();
  URL.revokeObjectURL(url);
}

const ROTULO_NIVEL: Record<string, string> = {
  ok: 'OK',
  atencao: 'Atenção',
  erro: 'Erro',
  info: 'Info',
};

export default function App() {
  useEffect(() => { document.getElementById('carregando-inicial')?.remove(); }, []);
  const [estado, setEstado] = useState<Estado>(() => carregarLocal());
  const [mensagem, setMensagem] = useState('');
  const [csvTexto, setCsvTexto] = useState('');
  const [novoApelido, setNovoApelido] = useState('');
  const [novoSalario, setNovoSalario] = useState('');
  const carregouDesktop = useRef(false);

  useEffect(() => {
    const ponte = window.fechamentoSemMulta;
    if (!ponte) return;
    void ponte.carregarEstado().then((bruto) => {
      carregouDesktop.current = true;
      if (bruto) {
        const parsed = estadoSchema.safeParse(bruto);
        if (parsed.success) setEstado(parsed.data);
      }
    });
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(CHAVE_LOCAL, JSON.stringify(estado));
    } catch {
      // sem localStorage: a simulação segue em memória
    }
    const ponte = window.fechamentoSemMulta;
    if (ponte && carregouDesktop.current) void ponte.salvarEstado(estado);
  }, [estado]);

  const caixa = useMemo(() => resumoCaixa(estado), [estado]);
  const calendario = useMemo(() => validarCalendario(estado), [estado]);
  const checklist = useMemo(() => resumoChecklist(estado), [estado]);
  const nota = useMemo(() => notaFechamento(estado), [estado]);
  const p = estado.parametros;

  const atualizar = (fn: (e: Estado) => Estado) => setEstado((atual) => fn(structuredClone(atual)));

  const campoData = (rotulo: string, valor: string, aoMudar: (v: string) => void) => (
    <label className="campo">
      <span>{rotulo}</span>
      <input type="date" value={valor} onChange={(e) => aoMudar(e.target.value)} aria-label={rotulo} />
      <small>{valor ? `${formatarData(valor)} · ${diaDaSemana(valor)}` : 'sem data'}</small>
    </label>
  );

  const importarFuncionarios = () => {
    const resultado = importarCSV(csvTexto, novoId);
    if (resultado.funcionarios.length > 0) {
      atualizar((e) => ({ ...e, funcionarios: [...e.funcionarios, ...resultado.funcionarios].slice(0, 500) }));
      setCsvTexto('');
    }
    setMensagem(
      `${resultado.funcionarios.length} funcionário(s) importado(s).${resultado.erros.length ? ` Erros: ${resultado.erros.join(' ')}` : ''}`,
    );
  };

  const adicionarManual = () => {
    const salario = parseValor(novoSalario);
    if (!novoApelido.trim() || salario === null) {
      setMensagem('Informe apelido e salário válido (ex.: 2.400,00) para adicionar.');
      return;
    }
    const funcionario: Funcionario = {
      id: novoId(),
      apelido: novoApelido.trim().slice(0, 80),
      funcao: '',
      salarioCentavos: salario,
      avos: 12,
      primeiraParcelaPagaCentavos: 0,
      diasFerias: 15,
    };
    atualizar((e) => ({ ...e, funcionarios: [...e.funcionarios, funcionario].slice(0, 500) }));
    setNovoApelido('');
    setNovoSalario('');
    setMensagem(`${funcionario.apelido} adicionado(a). Ajuste avos, 1ª parcela e dias de férias na tabela.`);
  };

  const importarBackup = (arquivo: File) => {
    void arquivo.text().then((texto) => {
      const importado = importarJSON(texto);
      if (importado) {
        setEstado(importado);
        setMensagem('Backup JSON importado e validado.');
      } else {
        setMensagem('Arquivo inválido: backup não importado.');
      }
    });
  };

  return (
    <main className="pagina">
      <header className="topo">
        <div>
          <p className="selo">Dezembro sem susto · 100% local</p>
          <h1>Fechamento sem Multa</h1>
          <p className="subtitulo">
            A 2ª parcela do 13º, as férias coletivas (aviso de {p.avisoMinimoDias} dias, início vedado em{' '}
            {p.diasVedadosDezembro.join(', ')} de dezembro) e os eventos do eSocial caem no mesmo gargalo.
            Valide o calendário, o caixa (13º + férias + terço) e o checklist antes de errar o prazo.
          </p>
        </div>
        <div className="nota" aria-label={`Nota do fechamento: ${nota.nota} de 100`}>
          <strong>{nota.nota}</strong>
          <span>/100</span>
          <p>{nota.rotulo}</p>
        </div>
      </header>

      <p className="aviso">
        Simulação educativa, com valores e prazos editáveis: não transmite eSocial, não paga nada e não
        substitui o contador/DP. Confira os prazos vigentes antes de agir. Nenhum dado sai desta máquina.
      </p>

      {mensagem && <p className="mensagem" role="status">{mensagem}</p>}

      <section aria-labelledby="titulo-empresa">
        <h2 id="titulo-empresa">Empresa e parâmetros</h2>
        <div className="grade">
          <label className="campo">
            <span>Empresa (apelido basta)</span>
            <input
              value={estado.empresa}
              maxLength={120}
              onChange={(e) => atualizar((s) => ({ ...s, empresa: e.target.value }))}
              aria-label="Empresa"
            />
          </label>
          {campoData('Data de referência (hoje da simulação)', p.referencia, (v) =>
            atualizar((s) => ({ ...s, parametros: { ...s.parametros, referencia: v } })))}
          {campoData('Limite planejado da 1ª parcela do 13º', p.limitePrimeiraParcela, (v) =>
            atualizar((s) => ({ ...s, parametros: { ...s.parametros, limitePrimeiraParcela: v } })))}
          {campoData('Limite planejado da 2ª parcela do 13º', p.limiteSegundaParcela, (v) =>
            atualizar((s) => ({ ...s, parametros: { ...s.parametros, limiteSegundaParcela: v } })))}
          <label className="campo">
            <span>Aviso mínimo das férias coletivas (dias)</span>
            <input
              type="number" min={0} max={90} value={p.avisoMinimoDias}
              onChange={(e) => atualizar((s) => ({ ...s, parametros: { ...s.parametros, avisoMinimoDias: Number(e.target.value) || 0 } }))}
              aria-label="Aviso mínimo das férias coletivas em dias"
            />
          </label>
          <label className="campo">
            <span>Encargos estimados sobre o caixa (%)</span>
            <input
              inputMode="decimal" defaultValue={(p.encargosBps / 100).toString().replace('.', ',')}
              key={p.encargosBps}
              onBlur={(e) => {
                const bps = parsePercentualBps(e.target.value);
                if (bps !== null) atualizar((s) => ({ ...s, parametros: { ...s.parametros, encargosBps: bps } }));
              }}
              aria-label="Encargos estimados em percentual"
            />
            <small>Atual: {formatarBps(p.encargosBps)} — estimativa sua, editável.</small>
          </label>
          <label className="campo largo">
            <span>Fonte conferida (texto livre, com data)</span>
            <input
              value={p.fonte} maxLength={300}
              onChange={(e) => atualizar((s) => ({ ...s, parametros: { ...s.parametros, fonte: e.target.value } }))}
              aria-label="Fonte conferida"
            />
            <small>{p.fonteConferidaEm ? `Conferido em ${formatarData(p.fonteConferidaEm)}.` : 'Registre quando conferiu.'}</small>
          </label>
          {campoData('Fonte conferida em', p.fonteConferidaEm, (v) =>
            atualizar((s) => ({ ...s, parametros: { ...s.parametros, fonteConferidaEm: v } })))}
        </div>
      </section>

      <section aria-labelledby="titulo-calendario">
        <h2 id="titulo-calendario">Calendário do fechamento</h2>
        <div className="grade">
          {campoData('Pagamento da 1ª parcela', estado.plano.pagamentoPrimeira, (v) =>
            atualizar((s) => ({ ...s, plano: { ...s.plano, pagamentoPrimeira: v } })))}
          {campoData('Pagamento da 2ª parcela', estado.plano.pagamentoSegunda, (v) =>
            atualizar((s) => ({ ...s, plano: { ...s.plano, pagamentoSegunda: v } })))}
          {campoData('Aviso das férias coletivas', estado.plano.avisoFerias, (v) =>
            atualizar((s) => ({ ...s, plano: { ...s.plano, avisoFerias: v } })))}
          {campoData('Início das férias coletivas', estado.plano.inicioFerias, (v) =>
            atualizar((s) => ({ ...s, plano: { ...s.plano, inicioFerias: v } })))}
          {campoData('Retorno das férias', estado.plano.retornoFerias, (v) =>
            atualizar((s) => ({ ...s, plano: { ...s.plano, retornoFerias: v } })))}
          <div className="campo">
            <span>Último dia para avisar</span>
            <strong>{estado.plano.inicioFerias ? formatarData(avisoAte(estado.plano.inicioFerias, p.avisoMinimoDias)) : '—'}</strong>
            <small>{p.avisoMinimoDias} dias antes do início planejado.</small>
          </div>
        </div>

        <div className="marcos">
          {calendario.marcos.map((m) => (
            <article key={m.chave} className={`marco nivel-${m.nivel}`}>
              <h3>{m.titulo}</h3>
              <p className="marco-data">{formatarData(m.data)}</p>
              <p>{diaDaSemana(m.data)}{m.diasRestantes !== null && (m.diasRestantes >= 0 ? ` · faltam ${m.diasRestantes} dia(s)` : ` · passou há ${-m.diasRestantes} dia(s)`)}</p>
              <p className="marco-detalhe">{m.detalhe}</p>
            </article>
          ))}
        </div>

        <ul className="alertas">
          {calendario.alertas.map((a) => (
            <li key={a.titulo} className={`alerta nivel-${a.nivel}`}>
              <strong>{ROTULO_NIVEL[a.nivel]} — {a.titulo}.</strong> {a.detalhe}
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="titulo-caixa">
        <h2 id="titulo-caixa">Caixa de dezembro (13º + férias + terço)</h2>
        <div className="resumo">
          <div><span>13º total</span><strong>{formatarBRL(caixa.totalDecimoTerceiroCentavos)}</strong></div>
          <div><span>2ª parcela a pagar</span><strong>{formatarBRL(caixa.totalSegundaCentavos)}</strong></div>
          <div><span>Férias + terço</span><strong>{formatarBRL(caixa.totalFeriasCentavos + caixa.totalTercoCentavos)}</strong></div>
          <div><span>Encargos estimados</span><strong>{formatarBRL(caixa.encargosCentavos)}</strong></div>
          <div className="destaque"><span>Total a reservar</span><strong>{formatarBRL(caixa.totalDezembroCentavos)}</strong></div>
          <div><span>Falta reservar</span><strong>{formatarBRL(caixa.faltaReservarCentavos)}</strong></div>
        </div>
        <label className="campo">
          <span>Já reservado (R$)</span>
          <input
            inputMode="decimal" defaultValue={(estado.reservaAtualCentavos / 100).toFixed(2).replace('.', ',')}
            key={estado.reservaAtualCentavos}
            onBlur={(e) => {
              const valor = parseValor(e.target.value);
              if (valor !== null) atualizar((s) => ({ ...s, reservaAtualCentavos: valor }));
            }}
            aria-label="Valor já reservado"
          />
        </label>

        <div className="tabela-rolagem" tabIndex={0} role="region" aria-label="Tabela de funcionários e valores de dezembro">
          <table>
            <thead>
              <tr>
                <th>Funcionário</th><th>Salário</th><th>Avos</th><th>13º</th><th>1ª parcela</th>
                <th>2ª parcela</th><th>Dias férias</th><th>Férias</th><th>Terço</th><th>Total dez.</th><th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {caixa.linhas.length === 0 && (
                <tr><td colSpan={11}>Nenhum funcionário ainda — adicione abaixo ou importe o CSV da folha.</td></tr>
              )}
              {caixa.linhas.map((l) => (
                <tr key={l.funcionario.id}>
                  <td>{l.funcionario.apelido}{l.funcionario.funcao ? <small> · {l.funcionario.funcao}</small> : null}</td>
                  <td>{formatarBRL(l.funcionario.salarioCentavos)}</td>
                  <td>
                    <input
                      type="number" min={0} max={12} value={l.funcionario.avos}
                      aria-label={`Avos de ${l.funcionario.apelido}`}
                      onChange={(e) => atualizar((s) => ({
                        ...s,
                        funcionarios: s.funcionarios.map((f) => f.id === l.funcionario.id ? { ...f, avos: Math.min(12, Math.max(0, Number(e.target.value) || 0)) } : f),
                      }))}
                    />
                  </td>
                  <td>{formatarBRL(l.decimoTerceiroCentavos)}</td>
                  <td>{formatarBRL(l.primeiraParcelaCentavos)}{l.funcionario.primeiraParcelaPagaCentavos === 0 ? <small> (estimada)</small> : null}</td>
                  <td>{formatarBRL(l.segundaParcelaCentavos)}</td>
                  <td>
                    <input
                      type="number" min={0} max={30} value={l.funcionario.diasFerias}
                      aria-label={`Dias de férias de ${l.funcionario.apelido}`}
                      onChange={(e) => atualizar((s) => ({
                        ...s,
                        funcionarios: s.funcionarios.map((f) => f.id === l.funcionario.id ? { ...f, diasFerias: Math.min(30, Math.max(0, Number(e.target.value) || 0)) } : f),
                      }))}
                    />
                  </td>
                  <td>{formatarBRL(l.feriasCentavos)}</td>
                  <td>{formatarBRL(l.tercoCentavos)}</td>
                  <td><strong>{formatarBRL(l.totalDezembroCentavos)}</strong></td>
                  <td>
                    <button type="button" onClick={() => atualizar((s) => ({ ...s, funcionarios: s.funcionarios.filter((f) => f.id !== l.funcionario.id) }))}>
                      Remover {l.funcionario.apelido}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="grade">
          <label className="campo">
            <span>Novo funcionário (apelido)</span>
            <input value={novoApelido} maxLength={80} onChange={(e) => setNovoApelido(e.target.value)} aria-label="Apelido do novo funcionário" />
          </label>
          <label className="campo">
            <span>Salário mensal (R$)</span>
            <input value={novoSalario} inputMode="decimal" placeholder="2.400,00" onChange={(e) => setNovoSalario(e.target.value)} aria-label="Salário do novo funcionário" />
          </label>
          <button type="button" className="botao" onClick={adicionarManual}>Adicionar funcionário</button>
        </div>

        <label className="campo largo">
          <span>Importar CSV de funcionários (apelido;funcao;salario;avos;primeira_parcela;dias_ferias)</span>
          <textarea
            value={csvTexto} rows={4} onChange={(e) => setCsvTexto(e.target.value)}
            aria-label="CSV de funcionários"
            placeholder={'Eva (estoque);Auxiliar;2.100,00;12;1.050,00;15'}
          />
        </label>
        <button type="button" className="botao" onClick={importarFuncionarios}>Importar funcionários do CSV</button>
      </section>

      <section aria-labelledby="titulo-checklist">
        <h2 id="titulo-checklist">Checklist eSocial — {checklist.feitos}/{checklist.total} ({checklist.percentual}%)</h2>
        {checklist.vencidos.length > 0 && (
          <p className="alerta nivel-erro">
            <strong>Erro — evento(s) vencido(s) no plano:</strong>{' '}
            {checklist.vencidos.map((i) => i.evento).join(', ')}. Replaneje ou transmita com o DP.
          </p>
        )}
        <ul className="checklist">
          {estado.checklist.map((item, indice) => (
            <li key={item.evento}>
              <label>
                <input
                  type="checkbox" checked={item.feito}
                  onChange={(e) => atualizar((s) => ({
                    ...s,
                    checklist: s.checklist.map((c, i) => i === indice ? { ...c, feito: e.target.checked } : c),
                  }))}
                  aria-label={`Marcar ${item.evento} como feito`}
                />
                <strong>{item.evento}</strong> — {item.descricao}
              </label>
              <div className="grade">
                <label className="campo">
                  <span>Responsável</span>
                  <input
                    value={item.responsavel} maxLength={80} aria-label={`Responsável pelo ${item.evento}`}
                    onChange={(e) => atualizar((s) => ({
                      ...s,
                      checklist: s.checklist.map((c, i) => i === indice ? { ...c, responsavel: e.target.value } : c),
                    }))}
                  />
                </label>
                {campoData(`Data planejada do ${item.evento}`, item.dataPlanejada, (v) =>
                  atualizar((s) => ({
                    ...s,
                    checklist: s.checklist.map((c, i) => i === indice ? { ...c, dataPlanejada: v } : c),
                  })))}
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="titulo-relatorio">
        <h2 id="titulo-relatorio">Relatório e backup</h2>
        <pre className="relatorio">{relatorioTexto(estado)}</pre>
        <div className="acoes">
          <button type="button" className="botao" onClick={() => baixar('fechamento-sem-multa.csv', exportarCSV(estado), 'text/csv;charset=utf-8')}>
            Exportar CSV do caixa
          </button>
          <button type="button" className="botao" onClick={() => baixar('fechamento-sem-multa-backup.json', JSON.stringify(estado, null, 2), 'application/json')}>
            Exportar backup JSON
          </button>
          <label className="botao arquivo">
            Importar backup JSON
            <input
              type="file" accept="application/json" hidden
              onChange={(e) => { const f = e.target.files?.[0]; if (f) importarBackup(f); }}
              aria-label="Importar backup JSON"
            />
          </label>
          <button type="button" className="botao" onClick={() => window.print()}>Imprimir relatório</button>
          <button
            type="button" className="botao secundario"
            onClick={() => { setEstado(ESTADO_DEMO); setMensagem('Exemplo fictício restaurado.'); }}
          >
            Restaurar exemplo fictício
          </button>
        </div>
        <p className="rodape">
          Fechamento sem Multa — aplicativo desktop (Electron) e demonstração web com a mesma interface.
          Dados só nesta máquina (arquivo local no desktop, navegador na demonstração). Licença MIT.
        </p>
      </section>
    </main>
  );
}
