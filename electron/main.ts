// Fechamento sem Multa — processo main do Electron.
// Estado (empresa, parâmetros, plano, funcionários, checklist) num único JSON na pasta de dados
// do usuário, escrita atômica 0600, validado com Zod no main (D2: nunca se
// confia no renderer). Nenhuma requisição de rede é feita pelo app.
import { app, BrowserWindow, crashReporter, ipcMain, session, shell } from 'electron';
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { randomBytes } from 'node:crypto';
import { join } from 'node:path';
import { estadoSchema } from '../src/lib/validate';
import { isTrustedIpcSender } from '../src/lib/ipcGuard';

// Relatório de falha local (A128, ESP-08): o minidump fica no disco do
// usuário, na pasta de dados do app. uploadToServer false significa
// nenhum envio, nunca; envio futuro só com opt-in explícito do usuário,
// que não existe hoje. Nada sai da máquina.
crashReporter.start({ submitURL: '', uploadToServer: false, compress: true });

const LIMITE_ESTADO_BYTES = 64 * 1024 * 1024;

function caminhoEstado(): string {
  const dir = app.getPath('userData');
  mkdirSync(dir, { recursive: true });
  return join(dir, 'fechamento-sem-multa-estado.json');
}

let janelaPrincipal: BrowserWindow | null = null;

function criarJanela(): void {
  const janela = new BrowserWindow({
    width: 1220, height: 860, minWidth: 900, minHeight: 620,
    title: 'Fechamento sem Multa',
    webPreferences: {
      preload: join(__dirname, 'preload.js'),
      contextIsolation: true, nodeIntegration: false, sandbox: true,
      webSecurity: true, allowRunningInsecureContent: false,
    },
  });
  janela.webContents.on('will-navigate', (evento) => evento.preventDefault());
  janela.webContents.setWindowOpenHandler(({ url }) => {
    let destino: URL | null = null;
    try { destino = new URL(url); } catch { destino = null; }
    if (destino && destino.protocol === 'https:' && destino.hostname === 'github.com' && (destino.pathname === '/ManoelVictorD/fechamento-sem-multa' || destino.pathname.startsWith('/ManoelVictorD/fechamento-sem-multa/'))) {
      void shell.openExternal(url);
    }
    return { action: 'deny' };
  });
  janelaPrincipal = janela;
  janela.on('closed', () => { if (janelaPrincipal === janela) janelaPrincipal = null; });
  void janela.loadFile(join(__dirname, '..', '..', 'dist', 'index.html'));
}

// Instância única (ESP-08): segunda abertura foca a janela existente;
// duas instancias gravando o mesmo estado gerariam corrida e perda.
if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (janelaPrincipal) {
      if (janelaPrincipal.isMinimized()) janelaPrincipal.restore();
      janelaPrincipal.focus();
    }
  });

app.whenReady().then(() => {
  // Nenhuma permissao de dispositivo/midia ao renderer (ESP-08).
  session.defaultSession.setPermissionRequestHandler((_wc, _permissao, callback) => callback(false));
  session.defaultSession.webRequest.onHeadersReceived((detalhes, callback) => {
    callback({
      responseHeaders: {
        ...detalhes.responseHeaders,
        'Content-Security-Policy': [
          "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'none'; worker-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
        ],
        'X-Content-Type-Options': ['nosniff'],
        'Referrer-Policy': ['no-referrer'],
      },
    });
  });

  ipcMain.handle('estado:carregar', (evento) => {
    if (!isTrustedIpcSender(evento, janelaPrincipal?.webContents ?? null)) return null;
    const caminho = caminhoEstado();
    if (!existsSync(caminho)) return null;
    try {
      const bruto = readFileSync(caminho, 'utf-8');
      if (bruto.length > LIMITE_ESTADO_BYTES) return null;
      const parsed = estadoSchema.safeParse(JSON.parse(bruto));
      return parsed.success ? parsed.data : null;
    } catch { return null; }
  });

  ipcMain.handle('estado:salvar', (evento, estado: unknown) => {
    if (!isTrustedIpcSender(evento, janelaPrincipal?.webContents ?? null)) return false;
    const parsed = estadoSchema.safeParse(estado);
    if (!parsed.success) return false;
    const conteudo = JSON.stringify(parsed.data);
    if (conteudo.length > LIMITE_ESTADO_BYTES) return false;
    const caminho = caminhoEstado();
    const temporario = `${caminho}.${randomBytes(8).toString('hex')}.tmp`;
    try {
      writeFileSync(temporario, conteudo, { encoding: 'utf-8', mode: 0o600, flag: 'wx' });
      renameSync(temporario, caminho);
      return true;
    } catch {
      try { rmSync(temporario, { force: true }); } catch { /* ja era */ }
      return false;
    }
  });

  ipcMain.handle('app:info', (evento) => (isTrustedIpcSender(evento, janelaPrincipal?.webContents ?? null) ? { version: app.getVersion(), platform: process.platform } : null));
  criarJanela();
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) criarJanela(); });
});

app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
}
