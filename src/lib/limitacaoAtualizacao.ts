// Recusa local adaptativa da checagem de Release (baseline A183,
// ESP-10; Google SRE Book, Handling Overload, Per-Customer Limits).
//
// O app empacotado so fala com a rede para conferir Release nova no
// GitHub, servico com cota e recusa por sobrecarga. Contando checagens
// tentadas e aceitas numa janela declarada de 4 horas, o cliente
// recusa localmente, sem chegar a rede, a fracao dada por
// 1 - max(0, (aceitos - K x recusados) / (tentados + 1)), K igual a 2.
// A folha de dezembro e calculada localmente; adiar a checagem nao
// atrasa nenhum fechamento.
export interface OpcoesRelease {
  janelaMs?: number;
  k?: number;
  agora?: () => number;
  sorteio?: () => number;
}

export class RecusaLocalRelease {
  private tentados = 0;
  private aceitos = 0;
  private inicioJanela: number;
  private readonly janelaMs: number;
  private readonly k: number;
  private readonly agora: () => number;
  private readonly sorteio: () => number;

  constructor(opcoes: OpcoesRelease = {}) {
    this.janelaMs = opcoes.janelaMs ?? 4 * 60 * 60 * 1000;
    this.k = opcoes.k ?? 2;
    this.agora = opcoes.agora ?? (() => Date.now());
    this.sorteio = opcoes.sorteio ?? (() => Math.random());
    this.inicioJanela = this.agora();
  }

  private rolarJanela(): void {
    const t = this.agora();
    if (t - this.inicioJanela >= this.janelaMs) {
      this.tentados = 0;
      this.aceitos = 0;
      this.inicioJanela = t;
    }
  }

  probabilidadeAceitar(): number {
    this.rolarJanela();
    if (this.tentados === 0) return 1;
    const recusados = this.tentados - this.aceitos;
    const p = (this.aceitos - this.k * recusados) / (this.tentados + 1);
    return Math.min(1, Math.max(0, p));
  }

  permitirChecagem(): boolean {
    const p = this.probabilidadeAceitar();
    this.tentados += 1;
    return this.sorteio() < p;
  }

  registrarAceito(): void {
    this.rolarJanela();
    this.aceitos += 1;
  }

  registrarRecusado(): void {
    this.rolarJanela();
  }
}
