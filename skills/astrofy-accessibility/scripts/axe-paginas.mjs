#!/usr/bin/env node
/**
 * Auditoria de acessibilidade com o axe-core pelo Playwright, no formato do
 * portão de qualidade do Astrofy 1.0 (item 182): o grave trava o merge, o
 * resto vira aviso.
 *
 * Uso, a partir da raiz do site:
 *   node axe-paginas.mjs <url...> [--aparelhos mobile,desktop]
 *     [--temas light,dark] [--movimento-reduzido] [--json]
 *
 * Grave (trava o merge):
 *   - imagem sem alternativa: image-alt, input-image-alt, role-img-alt,
 *     svg-img-alt, area-alt, object-alt;
 *   - controle sem nome: button-name, link-name, label, select-name,
 *     input-button-name, aria-command-name, aria-input-field-name,
 *     aria-toggle-field-name, frame-title;
 *   - texto ilegível: color-contrast com razão abaixo de 3:1.
 * Aviso (não trava): todas as demais violações, inclusive contraste entre
 * 3:1 e o mínimo da WCAG.
 *
 * Requisitos no site (ou em .astrofy/tools): playwright e @axe-core/playwright
 *   npm install --prefix .astrofy/tools playwright @axe-core/playwright
 *   npx --prefix .astrofy/tools playwright install chromium
 *
 * Saída em JSON (--json): { ok, status, errors, warnings, summary, runs },
 * com status passed, warn ou failed, pronto para qualityGate.checks.axe da
 * SITEPEC.
 *
 * Códigos de saída: 0 sem grave; 1 alguma violação grave ou página que não
 * abriu; 2 uso incorreto ou pacote ausente.
 */
import { createRequire } from 'node:module';
import path from 'node:path';

const cwd = process.cwd();
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
const APARELHOS = {
  mobile: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
  tablet: { viewport: { width: 820, height: 1180 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
  desktop: { viewport: { width: 1440, height: 900 } },
};
const GRAVES_SEMPRE = new Set([
  'image-alt', 'input-image-alt', 'role-img-alt', 'svg-img-alt', 'area-alt', 'object-alt',
  'button-name', 'link-name', 'label', 'select-name', 'input-button-name',
  'aria-command-name', 'aria-input-field-name', 'aria-toggle-field-name', 'frame-title',
]);
const CONTRASTE_ILEGIVEL = 3;

/** Lê os argumentos da linha de comando. */
function lerArgs(argv) {
  const out = { urls: [], aparelhos: ['mobile', 'desktop'], temas: ['light', 'dark'], reduzido: false, json: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--aparelhos') out.aparelhos = String(argv[(i += 1)] ?? '').split(',');
    else if (arg === '--temas') out.temas = String(argv[(i += 1)] ?? '').split(',');
    else if (arg === '--movimento-reduzido') out.reduzido = true;
    else if (arg === '--json') out.json = true;
    else if (arg === '--help' || arg === '-h') out.ajuda = true;
    else if (arg.startsWith('--')) throw new Error(`opção desconhecida: ${arg}`);
    else out.urls.push(arg);
  }
  if (out.aparelhos.some((a) => !APARELHOS[a])) throw new Error('--aparelhos aceita mobile, tablet e desktop');
  if (out.temas.some((t) => t !== 'light' && t !== 'dark')) throw new Error('--temas aceita light e dark');
  return out;
}

/** Carrega um pacote do site, de .astrofy/tools ou de perto do script. */
function carregar(nome) {
  for (const base of [path.join(cwd, 'package.json'), path.join(cwd, '.astrofy', 'tools', 'package.json'), import.meta.url]) {
    try {
      return createRequire(base)(nome);
    } catch {
      // tenta a próxima base
    }
  }
  return null;
}

/** Decide se um nó violado é grave pelo item 182. */
function ehGrave(violacao, no) {
  if (GRAVES_SEMPRE.has(violacao.id)) return true;
  if (violacao.id === 'color-contrast') {
    const razao = no.any?.[0]?.data?.contrastRatio;
    return typeof razao === 'number' && razao < CONTRASTE_ILEGIVEL;
  }
  return false;
}

async function main() {
  let args;
  try {
    args = lerArgs(process.argv.slice(2));
  } catch (error) {
    console.error(error.message);
    process.exit(2);
  }
  if (args.ajuda || args.urls.length === 0) {
    console.error('uso: node axe-paginas.mjs <url...> [--aparelhos mobile,desktop] [--temas light,dark] [--movimento-reduzido] [--json]');
    process.exit(args.ajuda ? 0 : 2);
  }

  const playwright = carregar('playwright');
  const axe = carregar('@axe-core/playwright');
  if (!playwright || !axe) {
    console.error('playwright e @axe-core/playwright não encontrados. Instale fora do site com:');
    console.error('  npm install --prefix .astrofy/tools playwright @axe-core/playwright');
    console.error('  npx --prefix .astrofy/tools playwright install chromium');
    process.exit(2);
  }
  const AxeBuilder = axe.AxeBuilder ?? axe.default;

  let browser;
  try {
    browser = await playwright.chromium.launch();
  } catch (error) {
    console.error(`o Chromium do Playwright não abriu: ${(error instanceof Error ? error.message : String(error)).split('\n')[0]}`);
    console.error('Instale o navegador com: npx --prefix .astrofy/tools playwright install chromium');
    process.exit(2);
  }
  const runs = [];
  try {
    for (const url of args.urls) {
      for (const aparelho of args.aparelhos) {
        for (const tema of args.temas) {
          const context = await browser.newContext({
            ...APARELHOS[aparelho],
            colorScheme: tema,
            reducedMotion: args.reduzido ? 'reduce' : 'no-preference',
          });
          const page = await context.newPage();
          const run = { url, aparelho, tema, graves: [], avisos: [] };
          try {
            await page.goto(url, { waitUntil: 'networkidle', timeout: 30_000 });
            const resultado = await new AxeBuilder({ page }).withTags(TAGS).analyze();
            for (const v of resultado.violations) {
              for (const no of v.nodes) {
                const item = { regra: v.id, impacto: v.impact ?? 'minor', ajuda: v.help, link: v.helpUrl, alvo: no.target.join(' ') };
                if (v.id === 'color-contrast') item.razao = no.any?.[0]?.data?.contrastRatio ?? null;
                (ehGrave(v, no) ? run.graves : run.avisos).push(item);
              }
            }
          } catch (error) {
            run.erro = error instanceof Error ? error.message : String(error);
          } finally {
            await context.close();
          }
          runs.push(run);
        }
      }
    }
  } finally {
    await browser.close();
  }

  const errors = runs.reduce((n, r) => n + r.graves.length + (r.erro ? 1 : 0), 0);
  const warnings = runs.reduce((n, r) => n + r.avisos.length, 0);
  const status = errors > 0 ? 'failed' : warnings > 0 ? 'warn' : 'passed';
  const summary = `${runs.length} execução(ões) do axe: ${errors} grave(s), ${warnings} aviso(s).`;

  if (args.json) {
    console.log(JSON.stringify({ ok: errors === 0, status, errors, warnings, summary, runs }, null, 2));
  } else {
    for (const r of runs) {
      console.log(`\n${r.url}  [${r.aparelho}, ${r.tema}${args.reduzido ? ', movimento reduzido' : ''}]`);
      if (r.erro) {
        console.log(`  não abriu: ${r.erro}`);
        continue;
      }
      if (r.graves.length === 0 && r.avisos.length === 0) console.log('  sem violações');
      for (const g of r.graves) console.log(`  GRAVE  ${g.regra}${g.razao ? ` (${g.razao}:1)` : ''}: ${g.alvo}`);
      for (const a of r.avisos) console.log(`  aviso  ${a.regra}${a.razao ? ` (${a.razao}:1)` : ''}: ${a.alvo}`);
    }
    console.log(`\n${summary} Estado para o portão: ${status}.`);
  }
  process.exit(errors > 0 ? 1 : 0);
}

main();
