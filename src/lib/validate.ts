// Validação Zod — renderer (importação/localStorage) e main do Electron
// (nunca se confia no renderer, baseline D2).
import { z } from 'zod';
import { LIMITES, dataValida } from './core';

const centavos = z.number().int().min(0).max(LIMITES.valorCentavos);
const dataIso = z.string().refine(dataValida, 'data inválida');
const dataIsoOuVazia = z.string().refine((v) => v === '' || dataValida(v), 'data inválida');

export const funcionarioSchema = z.object({
  id: z.string().min(1).max(80),
  apelido: z.string().trim().min(1).max(LIMITES.apelido),
  funcao: z.string().trim().max(LIMITES.funcao),
  salarioCentavos: centavos,
  avos: z.number().int().min(0).max(LIMITES.avos),
  primeiraParcelaPagaCentavos: centavos,
  diasFerias: z.number().int().min(0).max(LIMITES.diasFerias),
});

export const parametrosSchema = z.object({
  ano: z.number().int().min(2000).max(2100),
  referencia: dataIso,
  limitePrimeiraParcela: dataIso,
  limiteSegundaParcela: dataIso,
  avisoMinimoDias: z.number().int().min(0).max(90),
  diasVedadosDezembro: z.array(z.number().int().min(1).max(31)).max(31),
  encargosBps: z.number().int().min(0).max(LIMITES.encargosBps),
  fonte: z.string().trim().max(LIMITES.fonte),
  fonteConferidaEm: dataIsoOuVazia,
});

export const planoSchema = z.object({
  pagamentoPrimeira: dataIsoOuVazia,
  pagamentoSegunda: dataIsoOuVazia,
  avisoFerias: dataIsoOuVazia,
  inicioFerias: dataIsoOuVazia,
  retornoFerias: dataIsoOuVazia,
});

export const itemChecklistSchema = z.object({
  evento: z.enum(['S-1200', 'S-1210', 'S-2230']),
  descricao: z.string().trim().max(200),
  responsavel: z.string().trim().max(80),
  dataPlanejada: dataIsoOuVazia,
  feito: z.boolean(),
});

export const estadoSchema = z.object({
  versao: z.literal(1),
  empresa: z.string().trim().max(LIMITES.empresa),
  parametros: parametrosSchema,
  plano: planoSchema,
  funcionarios: z.array(funcionarioSchema).max(LIMITES.funcionarios),
  checklist: z.array(itemChecklistSchema).max(30),
  reservaAtualCentavos: centavos,
});

export function importarJSON(texto: string) {
  if (typeof texto !== 'string' || texto.length > 5_000_000) return null;
  try {
    const parsed = estadoSchema.safeParse(JSON.parse(texto));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}
