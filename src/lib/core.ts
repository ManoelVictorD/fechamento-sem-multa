// Fechamento sem Multa — núcleo puro (sem rede, sem relógio implícito).
//
// Dor: a 2ª parcela do 13º, as férias coletivas (aviso de 15 dias, início
// vedado em 23/24/30/31 de dezembro) e os eventos do eSocial
// (S-1200/S-1210/S-2230) caem no mesmo gargalo de dezembro e a PME erra
// prazo sem perceber. Este módulo valida o calendário, estima o caixa
// (13º + férias + terço) e acompanha o checklist — simulação educativa,
// com parâmetros editáveis e fonte/data registradas pelo usuário.
//
// Dinheiro sempre em centavos inteiros; datas ISO (AAAA-MM-DD) validadas
// de verdade (31/02 não passa). Nenhuma função lê a data do sistema: a
// "data de referência" é um parâmetro explícito, para o resultado ser
// reproduzível e testável.

export const LIMITES = {
  empresa: 120,
  apelido: 80,
  funcao: 80,
  fonte: 300,
  funcionarios: 500,
  valorCentavos: 100_000_000_00,
  diasFerias: 30,
  avos: 12,
  encargosBps: 10_000,
} as const;

export interface Parametros {
  ano: number;
  referencia: string;
  limitePrimeiraParcela: string;
  limiteSegundaParcela: string;
  avisoMinimoDias: number;
  diasVedadosDezembro: number[];
  encargosBps: number;
  fonte: string;
  fonteConferidaEm: string;
}

export interface Funcionario {
  id: string;
  apelido: string;
  funcao: string;
  salarioCentavos: number;
  avos: number;
  primeiraParcelaPagaCentavos: number;
  diasFerias: number;
}

export interface Plano {
  pagamentoPrimeira: string;
  pagamentoSegunda: string;
  avisoFerias: string;
  inicioFerias: string;
  retornoFerias: string;
}

export type EventoEsocial = 'S-1200' | 'S-1210' | 'S-2230';

export interface ItemChecklist {
  evento: EventoEsocial;
  descricao: string;
  responsavel: string;
  dataPlanejada: string;
  feito: boolean;
}

export interface Estado {
  versao: 1;
  empresa: string;
  parametros: Parametros;
  plano: Plano;
  funcionarios: Funcionario[];
  checklist: ItemChecklist[];
  reservaAtualCentavos: number;
}

export const PARAMETROS_PADRAO: Parametros = {
  ano: 2026,
  referencia: '2026-12-15',
  limitePrimeiraParcela: '2026-11-30',
  limiteSegundaParcela: '2026-12-20',
  avisoMinimoDias: 15,
  diasVedadosDezembro: [23, 24, 30, 31],
  encargosBps: 0,
  fonte:
    'Parâmetros editáveis da simulação: confira os prazos vigentes do 13º, das férias coletivas e do eSocial com seu contador/DP antes de pagar ou transmitir.',
  fonteConferidaEm: '2026-12-15',
};

export const CHECKLIST_PADRAO: ItemChecklist[] = [
  { evento: 'S-1200', descricao: 'Remuneração do trabalhador (folha de dezembro e 13º)', responsavel: '', dataPlanejada: '', feito: false },
  { evento: 'S-1210', descricao: 'Pagamentos de rendimentos do trabalho (2ª parcela do 13º e férias)', responsavel: '', dataPlanejada: '', feito: false },
  { evento: 'S-2230', descricao: 'Afastamento temporário (férias coletivas)', responsavel: '', dataPlanejada: '', feito: false },
];

const RE_ISO = /^(\d{4})-(\d{2})-(\d{2})$/;

export function dataValida(iso: unknown): iso is string {
  if (typeof iso !== 'string') return false;
  const m = RE_ISO.exec(iso);
  if (!m) return false;
  const ano = Number(m[1]);
  const mes = Number(m[2]);
  const dia = Number(m[3]);
  if (ano < 2000 || ano > 2100 || mes < 1 || mes > 12 || dia < 1 || dia > 31) return false;
  const d = new Date(Date.UTC(ano, mes - 1, dia));
  return d.getUTCFullYear() === ano && d.getUTCMonth() === mes - 1 && d.getUTCDate() === dia;
}

function paraUTC(iso: string): number {
  const m = RE_ISO.exec(iso);
  if (!m) return Number.NaN;
  return Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
}

export function diasEntre(de: string, ate: string): number {
  if (!dataValida(de) || !dataValida(ate)) return Number.NaN;
  return Math.round((paraUTC(ate) - paraUTC(de)) / 86_400_000);
}

export function somarDias(iso: string, dias: number): string {
  if (!dataValida(iso) || !Number.isInteger(dias)) return '';
  const d = new Date(paraUTC(iso) + dias * 86_400_000);
  return d.toISOString().slice(0, 10);
}

export function formatarData(iso: string): string {
  if (!dataValida(iso)) return '—';
  const [ano, mes, dia] = iso.split('-');
  return `${dia}/${mes}/${ano}`;
}

const DIAS_SEMANA = ['domingo', 'segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado'];

export function diaDaSemana(iso: string): string {
  if (!dataValida(iso)) return '—';
  return DIAS_SEMANA[new Date(paraUTC(iso)).getUTCDay()] ?? '—';
}

export function normalizarData(texto: string): string {
  const t = texto.trim();
  if (dataValida(t)) return t;
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(t);
  if (m) {
    const iso = `${m[3]}-${m[2]}-${m[1]}`;
    if (dataValida(iso)) return iso;
  }
  return '';
}

export function parseValor(texto: string): number | null {
  if (typeof texto !== 'string') return null;
  let t = texto.trim().replace(/^R\$\s*/i, '').replace(/\s+/g, '');
  if (!t || t.length > 24) return null;
  if (/^-/.test(t)) return null;
  if (t.includes(',')) t = t.replace(/\./g, '').replace(',', '.');
  if (!/^\d+(\.\d{1,2})?$/.test(t)) return null;
  const centavos = Math.round(Number(t) * 100);
  if (!Number.isSafeInteger(centavos) || centavos > LIMITES.valorCentavos) return null;
  return centavos;
}

export function formatarBRL(centavos: number): string {
  const sinal = centavos < 0 ? '-' : '';
  const abs = Math.abs(Math.trunc(centavos));
  const reais = Math.floor(abs / 100);
  const cent = abs % 100;
  const agrupado = String(reais).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${sinal}R$ ${agrupado},${String(cent).padStart(2, '0')}`;
}

export function parsePercentualBps(texto: string): number | null {
  const t = texto.trim().replaceAll('%', '').replaceAll(',', '.');
  if (!/^\d+(\.\d{1,2})?$/.test(t)) return null;
  const bps = Math.round(Number(t) * 100);
  if (bps > LIMITES.encargosBps) return null;
  return bps;
}

export function formatarBps(bps: number): string {
  return `${(bps / 100).toFixed(2).replace('.', ',')}%`;
}

export interface CaixaFuncionario {
  funcionario: Funcionario;
  decimoTerceiroCentavos: number;
  primeiraParcelaCentavos: number;
  segundaParcelaCentavos: number;
  feriasCentavos: number;
  tercoCentavos: number;
  totalDezembroCentavos: number;
}

function clampInt(valor: number, min: number, max: number): number {
  if (!Number.isFinite(valor)) return min;
  return Math.min(max, Math.max(min, Math.trunc(valor)));
}

export function caixaFuncionario(f: Funcionario): CaixaFuncionario {
  const salario = clampInt(f.salarioCentavos, 0, LIMITES.valorCentavos);
  const avos = clampInt(f.avos, 0, LIMITES.avos);
  const dias = clampInt(f.diasFerias, 0, LIMITES.diasFerias);
  const decimoTerceiro = Math.round((salario * avos) / 12);
  const paga = clampInt(f.primeiraParcelaPagaCentavos, 0, LIMITES.valorCentavos);
  const primeira = paga > 0 ? Math.min(paga, decimoTerceiro) : Math.round(decimoTerceiro / 2);
  const segunda = Math.max(0, decimoTerceiro - primeira);
  const ferias = Math.round((salario * dias) / 30);
  const terco = Math.round(ferias / 3);
  return {
    funcionario: f,
    decimoTerceiroCentavos: decimoTerceiro,
    primeiraParcelaCentavos: primeira,
    segundaParcelaCentavos: segunda,
    feriasCentavos: ferias,
    tercoCentavos: terco,
    totalDezembroCentavos: segunda + ferias + terco,
  };
}

export interface ResumoCaixa {
  linhas: CaixaFuncionario[];
  totalDecimoTerceiroCentavos: number;
  totalPrimeiraCentavos: number;
  totalSegundaCentavos: number;
  totalFeriasCentavos: number;
  totalTercoCentavos: number;
  subtotalDezembroCentavos: number;
  encargosCentavos: number;
  totalDezembroCentavos: number;
  faltaReservarCentavos: number;
  funcionariosEmFerias: number;
}

export function resumoCaixa(estado: Estado): ResumoCaixa {
  const linhas = estado.funcionarios.map(caixaFuncionario);
  const soma = (fn: (l: CaixaFuncionario) => number) => linhas.reduce((acc, l) => acc + fn(l), 0);
  const subtotal = soma((l) => l.totalDezembroCentavos);
  const bps = clampInt(estado.parametros.encargosBps, 0, LIMITES.encargosBps);
  const encargos = Math.round((subtotal * bps) / 10_000);
  const total = subtotal + encargos;
  const reserva = clampInt(estado.reservaAtualCentavos, 0, LIMITES.valorCentavos);
  return {
    linhas,
    totalDecimoTerceiroCentavos: soma((l) => l.decimoTerceiroCentavos),
    totalPrimeiraCentavos: soma((l) => l.primeiraParcelaCentavos),
    totalSegundaCentavos: soma((l) => l.segundaParcelaCentavos),
    totalFeriasCentavos: soma((l) => l.feriasCentavos),
    totalTercoCentavos: soma((l) => l.tercoCentavos),
    subtotalDezembroCentavos: subtotal,
    encargosCentavos: encargos,
    totalDezembroCentavos: total,
    faltaReservarCentavos: Math.max(0, total - reserva),
    funcionariosEmFerias: estado.funcionarios.filter((f) => f.diasFerias > 0).length,
  };
}

export type NivelAlerta = 'ok' | 'atencao' | 'erro' | 'info';

export interface Alerta { nivel: NivelAlerta; titulo: string; detalhe: string }

export interface Marco {
  chave: string;
  titulo: string;
  data: string;
  diasRestantes: number | null;
  nivel: NivelAlerta;
  detalhe: string;
}

function nivelPorPrazo(diasRestantes: number | null): NivelAlerta {
  if (diasRestantes === null) return 'info';
  if (diasRestantes < 0) return 'erro';
  if (diasRestantes <= 3) return 'atencao';
  return 'ok';
}

export function inicioVedado(iso: string, diasVedados: number[]): boolean {
  if (!dataValida(iso)) return false;
  const [, mes, dia] = iso.split('-').map(Number);
  return mes === 12 && diasVedados.includes(dia ?? 0);
}

export function avisoAte(inicioFerias: string, avisoMinimoDias: number): string {
  return somarDias(inicioFerias, -Math.max(0, Math.trunc(avisoMinimoDias)));
}

export function validarCalendario(estado: Estado): { marcos: Marco[]; alertas: Alerta[] } {
  const p = estado.parametros;
  const plano = estado.plano;
  const alertas: Alerta[] = [];
  const marcos: Marco[] = [];
  const marco = (chave: string, titulo: string, data: string, detalhe: string): Marco => {
    const dias = dataValida(data) && dataValida(p.referencia) ? diasEntre(p.referencia, data) : null;
    const m: Marco = { chave, titulo, data, diasRestantes: dias, nivel: nivelPorPrazo(dias), detalhe };
    marcos.push(m);
    return m;
  };

  marco('primeira', 'Pagamento da 1ª parcela do 13º', plano.pagamentoPrimeira, `Limite planejado: ${formatarData(p.limitePrimeiraParcela)} (editável).`);
  marco('segunda', 'Pagamento da 2ª parcela do 13º', plano.pagamentoSegunda, `Limite planejado: ${formatarData(p.limiteSegundaParcela)} (editável).`);
  marco('aviso', 'Aviso das férias coletivas', plano.avisoFerias, `Aviso mínimo de ${p.avisoMinimoDias} dias antes do início.`);
  marco('inicio', 'Início das férias coletivas', plano.inicioFerias, `Início vedado em dezembro: ${p.diasVedadosDezembro.join(', ')}.`);
  marco('retorno', 'Retorno das férias coletivas', plano.retornoFerias, 'Primeiro dia de volta ao trabalho.');

  for (const [rotulo, pagamento, limite] of [
    ['1ª parcela', plano.pagamentoPrimeira, p.limitePrimeiraParcela],
    ['2ª parcela', plano.pagamentoSegunda, p.limiteSegundaParcela],
  ] as const) {
    if (!dataValida(pagamento)) {
      alertas.push({ nivel: 'atencao', titulo: `${rotulo} do 13º sem data planejada`, detalhe: 'Defina a data de pagamento para validar o prazo.' });
    } else if (dataValida(limite) && diasEntre(limite, pagamento) > 0) {
      alertas.push({ nivel: 'erro', titulo: `${rotulo} do 13º depois do limite planejado`, detalhe: `Pagamento em ${formatarData(pagamento)}, ${diasEntre(limite, pagamento)} dia(s) após ${formatarData(limite)}. Antecipe ou revise o parâmetro com o contador/DP.` });
    } else {
      alertas.push({ nivel: 'ok', titulo: `${rotulo} do 13º dentro do limite planejado`, detalhe: `Pagamento em ${formatarData(pagamento)} (${diaDaSemana(pagamento)}), limite ${formatarData(limite)}.` });
    }
  }

  if (dataValida(plano.pagamentoPrimeira) && dataValida(plano.pagamentoSegunda)
    && diasEntre(plano.pagamentoPrimeira, plano.pagamentoSegunda) < 0) {
    alertas.push({ nivel: 'erro', titulo: '2ª parcela antes da 1ª', detalhe: 'A ordem dos pagamentos está invertida no plano.' });
  }

  if (dataValida(plano.avisoFerias) && dataValida(plano.inicioFerias)) {
    const antecedencia = diasEntre(plano.avisoFerias, plano.inicioFerias);
    if (antecedencia < p.avisoMinimoDias) {
      alertas.push({ nivel: 'erro', titulo: `Aviso das férias coletivas curto demais (${antecedencia} dia(s))`, detalhe: `O aviso mínimo é de ${p.avisoMinimoDias} dias: para iniciar em ${formatarData(plano.inicioFerias)}, avisar até ${formatarData(avisoAte(plano.inicioFerias, p.avisoMinimoDias))}.` });
    } else {
      alertas.push({ nivel: 'ok', titulo: `Aviso das férias coletivas com ${antecedencia} dias de antecedência`, detalhe: `Aviso em ${formatarData(plano.avisoFerias)}, início em ${formatarData(plano.inicioFerias)} (mínimo: ${p.avisoMinimoDias} dias).` });
    }
  } else {
    alertas.push({ nivel: 'atencao', titulo: 'Férias coletivas sem aviso ou sem início definidos', detalhe: 'Preencha as duas datas para validar o aviso mínimo.' });
  }

  if (dataValida(plano.inicioFerias)) {
    if (inicioVedado(plano.inicioFerias, p.diasVedadosDezembro)) {
      alertas.push({ nivel: 'erro', titulo: `Início das férias em dia vedado (${formatarData(plano.inicioFerias)})`, detalhe: `O início não pode cair em ${p.diasVedadosDezembro.join(', ')} de dezembro. Mova o início e recalcule o aviso.` });
    } else {
      alertas.push({ nivel: 'ok', titulo: `Início das férias fora dos dias vedados (${formatarData(plano.inicioFerias)})`, detalhe: `Dias vedados em dezembro: ${p.diasVedadosDezembro.join(', ')}.` });
    }
  }

  if (dataValida(plano.inicioFerias) && dataValida(plano.retornoFerias)) {
    const duracao = diasEntre(plano.inicioFerias, plano.retornoFerias);
    if (duracao <= 0) {
      alertas.push({ nivel: 'erro', titulo: 'Retorno antes ou no dia do início', detalhe: 'O retorno precisa ser depois do início das férias.' });
    } else {
      const maxDias = Math.max(0, ...estado.funcionarios.map((f) => clampInt(f.diasFerias, 0, LIMITES.diasFerias)));
      if (maxDias > 0 && duracao !== maxDias) {
        alertas.push({ nivel: 'atencao', titulo: `Período no calendário (${duracao} dias) difere dos dias de férias informados (${maxDias})`, detalhe: 'Confira se o retorno e os dias por funcionário contam a mesma história.' });
      } else {
        alertas.push({ nivel: 'ok', titulo: `Período de férias de ${duracao} dia(s) no calendário`, detalhe: `${formatarData(plano.inicioFerias)} → retorno em ${formatarData(plano.retornoFerias)}.` });
      }
    }
  }

  if (dataValida(plano.pagamentoSegunda) && dataValida(plano.inicioFerias)) {
    const distancia = Math.abs(diasEntre(plano.pagamentoSegunda, plano.inicioFerias));
    if (distancia <= 7) {
      alertas.push({ nivel: 'atencao', titulo: 'Gargalo de dezembro: 2ª parcela e férias na mesma semana', detalhe: `São ${distancia} dia(s) entre o pagamento da 2ª parcela e o início das férias — caixa e DP disputam a mesma semana.` });
    }
  }

  return { marcos, alertas };
}

export interface ResumoChecklist {
  total: number;
  feitos: number;
  percentual: number;
  pendentes: ItemChecklist[];
  vencidos: ItemChecklist[];
}

export function resumoChecklist(estado: Estado): ResumoChecklist {
  const itens = estado.checklist;
  const feitos = itens.filter((i) => i.feito).length;
  const vencidos = itens.filter(
    (i) => !i.feito && dataValida(i.dataPlanejada) && dataValida(estado.parametros.referencia)
      && diasEntre(estado.parametros.referencia, i.dataPlanejada) < 0,
  );
  return {
    total: itens.length,
    feitos,
    percentual: itens.length === 0 ? 100 : Math.round((feitos / itens.length) * 100),
    pendentes: itens.filter((i) => !i.feito),
    vencidos,
  };
}

export function notaFechamento(estado: Estado): { nota: number; rotulo: string } {
  const { alertas } = validarCalendario(estado);
  const erros = alertas.filter((a) => a.nivel === 'erro').length;
  const atencoes = alertas.filter((a) => a.nivel === 'atencao').length;
  const checklist = resumoChecklist(estado);
  let nota = 100 - erros * 25 - atencoes * 8 - checklist.vencidos.length * 10;
  nota -= Math.round((100 - checklist.percentual) / 5);
  nota = Math.max(0, Math.min(100, nota));
  const rotulo = nota >= 90 ? 'Fechamento sob controle'
    : nota >= 70 ? 'Quase lá — revise os pontos de atenção'
      : nota >= 45 ? 'Risco de multa: corrija os erros do calendário'
        : 'Fechamento em risco alto';
  return { nota, rotulo };
}

export function celulaCSV(valor: string): string {
  let v = valor;
  // CodeQL js/incomplete-sanitization (15/12): espaço/zero-width/BOM antes
  // de = + - @ também abre fórmula em planilha; \r/\t solitários partem a
  // linha/célula. Neutraliza pelo primeiro caractere significativo e
  // força aspas para " ; \n \r \t.
  const significativo = v.replace(/^[\s\uFEFF\u200B-\u200D\u2060]+/, '');
  if (/^[=+\-@\t\r]/.test(significativo)) v = `'${v}`;
  if (/[";\n\r\t]/.test(v)) v = `"${v.replace(/"/g, '""')}"`;
  return v;
}

export interface ResultadoImportacao { funcionarios: Funcionario[]; erros: string[] }

export function importarCSV(texto: string, gerarId: () => string): ResultadoImportacao {
  const erros: string[] = [];
  const funcionarios: Funcionario[] = [];
  if (typeof texto !== 'string' || texto.length > 2_000_000) {
    return { funcionarios, erros: ['CSV grande demais ou inválido.'] };
  }
  const linhas = texto.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  for (const [indice, linha] of linhas.entries()) {
    if (/^apelido/i.test(linha)) continue;
    const separador = linha.includes(';') ? ';' : ',';
    const partes = linha.split(separador).map((p) => p.trim());
    const [apelido = '', funcao = '', salarioTxt = '', avosTxt = '', primeiraTxt = '', diasTxt = ''] = partes;
    const salario = parseValor(salarioTxt);
    if (!apelido || salario === null) {
      erros.push(`Linha ${indice + 1}: apelido e salário válido são obrigatórios.`);
      continue;
    }
    const avos = avosTxt === '' ? 12 : Number(avosTxt);
    const dias = diasTxt === '' ? 0 : Number(diasTxt);
    const primeira = primeiraTxt === '' ? 0 : parseValor(primeiraTxt);
    if (!Number.isInteger(avos) || avos < 0 || avos > 12) {
      erros.push(`Linha ${indice + 1}: avos deve ser inteiro de 0 a 12.`);
      continue;
    }
    if (!Number.isInteger(dias) || dias < 0 || dias > LIMITES.diasFerias) {
      erros.push(`Linha ${indice + 1}: dias de férias deve ser inteiro de 0 a ${LIMITES.diasFerias}.`);
      continue;
    }
    if (primeira === null) {
      erros.push(`Linha ${indice + 1}: primeira parcela inválida.`);
      continue;
    }
    if (funcionarios.length >= LIMITES.funcionarios) {
      erros.push(`Limite de ${LIMITES.funcionarios} funcionários atingido.`);
      break;
    }
    funcionarios.push({
      id: gerarId(),
      apelido: apelido.slice(0, LIMITES.apelido),
      funcao: funcao.slice(0, LIMITES.funcao),
      salarioCentavos: salario,
      avos,
      primeiraParcelaPagaCentavos: primeira,
      diasFerias: dias,
    });
  }
  return { funcionarios, erros };
}

export function exportarCSV(estado: Estado): string {
  const resumo = resumoCaixa(estado);
  const cabecalho = 'apelido;funcao;salario;avos;decimo_terceiro;primeira_parcela;segunda_parcela;dias_ferias;ferias;terco;total_dezembro';
  const dinheiro = (c: number) => (c / 100).toFixed(2).replace('.', ',');
  const linhas = resumo.linhas.map((l) => [
    celulaCSV(l.funcionario.apelido),
    celulaCSV(l.funcionario.funcao),
    dinheiro(l.funcionario.salarioCentavos),
    String(l.funcionario.avos),
    dinheiro(l.decimoTerceiroCentavos),
    dinheiro(l.primeiraParcelaCentavos),
    dinheiro(l.segundaParcelaCentavos),
    String(l.funcionario.diasFerias),
    dinheiro(l.feriasCentavos),
    dinheiro(l.tercoCentavos),
    dinheiro(l.totalDezembroCentavos),
  ].join(';'));
  return [cabecalho, ...linhas].join('\n');
}

export function relatorioTexto(estado: Estado): string {
  const p = estado.parametros;
  const caixa = resumoCaixa(estado);
  const { marcos, alertas } = validarCalendario(estado);
  const checklist = resumoChecklist(estado);
  const nota = notaFechamento(estado);
  const linhas: string[] = [
    `FECHAMENTO SEM MULTA — ${estado.empresa || 'empresa'} (dezembro/${p.ano})`,
    `Data de referência: ${formatarData(p.referencia)} · Nota do fechamento: ${nota.nota}/100 — ${nota.rotulo}`,
    '',
    'CALENDÁRIO',
    ...marcos.map((m) => `- ${m.titulo}: ${formatarData(m.data)} (${diaDaSemana(m.data)})${m.diasRestantes === null ? '' : ` — ${m.diasRestantes >= 0 ? `faltam ${m.diasRestantes} dia(s)` : `passou há ${-m.diasRestantes} dia(s)`}`}`),
    '',
    'ALERTAS',
    ...alertas.map((a) => `- [${a.nivel.toUpperCase()}] ${a.titulo}. ${a.detalhe}`),
    '',
    'CAIXA DE DEZEMBRO (estimativa)',
    `- 13º total: ${formatarBRL(caixa.totalDecimoTerceiroCentavos)} (1ª parcela ${formatarBRL(caixa.totalPrimeiraCentavos)} · 2ª parcela ${formatarBRL(caixa.totalSegundaCentavos)})`,
    `- Férias coletivas: ${formatarBRL(caixa.totalFeriasCentavos)} + terço ${formatarBRL(caixa.totalTercoCentavos)} (${caixa.funcionariosEmFerias} funcionário(s))`,
    `- Subtotal: ${formatarBRL(caixa.subtotalDezembroCentavos)} · Encargos estimados (${formatarBps(p.encargosBps)}): ${formatarBRL(caixa.encargosCentavos)}`,
    `- TOTAL a reservar: ${formatarBRL(caixa.totalDezembroCentavos)} · Já reservado: ${formatarBRL(estado.reservaAtualCentavos)} · Falta: ${formatarBRL(caixa.faltaReservarCentavos)}`,
    '',
    `CHECKLIST eSOCIAL (${checklist.feitos}/${checklist.total} — ${checklist.percentual}%)`,
    ...estado.checklist.map((i) => `- [${i.feito ? 'x' : ' '}] ${i.evento} — ${i.descricao}${i.dataPlanejada ? ` (planejado: ${formatarData(i.dataPlanejada)})` : ''}${i.responsavel ? ` · responsável: ${i.responsavel}` : ''}`),
    '',
    `Fonte/parâmetros: ${p.fonte}${p.fonteConferidaEm ? ` (conferido em ${formatarData(p.fonteConferidaEm)})` : ''}`,
    'Simulação educativa e local: não transmite eSocial, não paga nada e não substitui o contador/DP. Confira os prazos vigentes antes de agir.',
  ];
  return linhas.join('\n');
}
