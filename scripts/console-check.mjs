/**
 * console-check.mjs — verificação A39 (console totalmente silencioso).
 *
 * Abre a demo construída no Chromium headless (playwright-core, sem
 * baixar navegador) e captura TODAS as mensagens do console, exceções,
 * requisições falhadas e qualquer requisição para fora de localhost
 * durante o carregamento + o fluxo completo: exemplo fictício, mover o
 * início das férias para dia vedado, importar CSV e checklist eSocial.
 * Sai com código diferente de zero se houver qualquer achado.
 *
 * Uso: node scripts/console-check.mjs <url> [timeoutMs]
 */
import { chromium } from 'playwright-core';
import { existsSync, readdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

const url = process.argv[2];
const timeoutMs = Number(process.argv[3] || 120000);
if (!url) {
  console.error('Uso: node scripts/console-check.mjs <url> [timeoutMs]');
  process.exit(2);
}

function findChromium() {
  const candidates = [];
  if (process.env.CHROMIUM_EXECUTABLE) candidates.push(process.env.CHROMIUM_EXECUTABLE);
  if (process.env.CHROME_PATH) candidates.push(process.env.CHROME_PATH);
  const cache = join(homedir(), '.cache', 'ms-playwright');
  try {
    for (const entry of readdirSync(cache)) {
      if (entry.startsWith('chromium-') && !entry.startsWith('chromium_headless_shell-')) {
        candidates.push(join(cache, entry, 'chrome-linux', 'chrome'));
      }
    }
    for (const entry of readdirSync(cache)) {
      if (entry.startsWith('chromium_headless_shell-')) {
        candidates.push(join(cache, entry, 'chrome-headless-shell-linux64', 'chrome-headless-shell'));
      }
    }
  } catch {
    // sem cache — tenta os binários do sistema
  }
  for (const p of ['/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser']) {
    candidates.push(p);
  }
  return candidates.find((p) => p && existsSync(p)) ?? null;
}

const executablePath = findChromium();
if (!executablePath) {
  console.error('FALHOU: nenhum binário Chromium/Chrome encontrado. Defina CHROMIUM_EXECUTABLE.');
  process.exit(2);
}

const findings = [];
const seen = new Set();
function addFinding(source, type, text) {
  const key = `${source}|${type}|${text}`;
  if (seen.has(key)) return;
  seen.add(key);
  findings.push({ source, type, text });
}

let browser;
try {
  browser = await chromium.launch({ executablePath, args: ['--no-sandbox'] });
  const page = await browser.newPage();
  page.on('console', (msg) => addFinding('console', msg.type(), msg.text()));
  page.on('pageerror', (error) => addFinding('exception', 'error', String(error)));
  page.on('requestfailed', (request) => {
    addFinding('requestfailed', 'error', `${request.url()} — ${request.failure()?.errorText ?? 'falhou'}`);
  });
  page.on('request', (request) => {
    const u = new URL(request.url());
    if (u.protocol.startsWith('http') && u.hostname !== '127.0.0.1' && u.hostname !== 'localhost') {
      addFinding('network-externa', 'error', `Requisição para fora de localhost: ${request.url()}`);
    }
  });

  await page.goto(url, { waitUntil: 'load', timeout: timeoutMs });
  await page.waitForTimeout(1200);

  // 1. Exemplo fictício carrega com a dor e o caixa de dezembro.
  await page.getByRole('heading', { name: 'Fechamento sem Multa' }).waitFor({ timeout: 20000 });
  await page.getByText(/férias coletivas \(aviso de 15 dias/).first().waitFor({ timeout: 20000 });
  await page.getByText('Total a reservar', { exact: true }).waitFor({ timeout: 20000 });

  // 2. Mover o início das férias para 23/12 gera erro de dia vedado.
  await page.getByLabel('Início das férias coletivas').fill('2026-12-23');
  await page.getByText(/Início das férias em dia vedado/).first().waitFor({ timeout: 20000 });
  await page.getByLabel('Início das férias coletivas').fill('2026-12-21');

  // 3. Importa CSV de funcionários colado.
  await page.getByRole('textbox', { name: 'CSV de funcionários' }).fill('Eva Console;Auxiliar;2.100,00;12;1.050,00;15');
  await page.getByRole('button', { name: 'Importar funcionários do CSV' }).click();
  await page.getByText(/1 funcionário\(s\) importado/).waitFor({ timeout: 20000 });
  await page.getByText(/Eva Console/).first().waitFor({ timeout: 20000 });

  // 4. Checklist eSocial e aviso de simulação.
  await page.getByText(/Checklist eSocial/).first().waitFor({ timeout: 20000 });
  await page.getByText(/não substitui o contador\/DP/).first().waitFor({ timeout: 20000 });
  await page.waitForTimeout(500);
} catch (error) {
  addFinding('console-check', 'error', `Falha na interação: ${error}`);
} finally {
  if (browser) await browser.close();
}

if (findings.length > 0) {
  console.error(`FALHOU: ${findings.length} achado(s) no console/rede:`);
  for (const f of findings) console.error(`- [${f.source}] (${f.type}) ${f.text}`);
  process.exit(1);
}
console.log('OK: console totalmente silencioso (0 mensagens) e nenhuma requisição externa.');
