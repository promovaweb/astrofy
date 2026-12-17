#!/usr/bin/env node
/**
 * Mede páginas publicadas pelo PageSpeed Insights (API v5), sem o Astrofy
 * Studio, e compara com a medição anterior e com o orçamento da página.
 *
 * Uso:
 *   node medir-pagespeed.mjs <url...> [--estrategia mobile|desktop|both]
 *     [--amostras 3] [--saida <arquivo.json>] [--comparar <anterior.json>]
 *     [--orcamento lcp=2500,cls=0.1,tbt=200,inp=200] [--de-arquivo <medicao.json>]
 *     [--json]
 *
 * - Cada URL é medida em cada estratégia; a medição guardada é a mediana das
 *   amostras (padrão 3), porque a nota de laboratório varia entre leituras.
 * - A chave da API é opcional e vem só da variável PAGESPEED_API_KEY. Nunca
 *   passe a chave como argumento nem a grave em arquivo do site.
 * - --saida grava o resultado em JSON para servir de "anterior" na próxima
 *   medição. --comparar lê esse arquivo e acusa queda.
 * - --de-arquivo não chama a API: relê uma medição salva (útil para comparar
 *   e conferir o orçamento de novo).
 * - Queda: nota de desempenho 6 pontos ou mais abaixo da anterior, ou LCP,
 *   CLS, TBT ou INP 10% ou mais acima da anterior e acima do orçamento.
 *
 * Códigos de saída: 0 sem queda e dentro do orçamento; 1 queda ou orçamento
 * estourado; 2 uso incorreto; 3 falha da API ou da rede.
 *
 * Usa só Node.js 18 ou maior (fetch nativo), sem dependências.
 */
import { readFileSync, writeFileSync } from 'node:fs';

const API = 'https://www.googleapis.com/pagespeedonline/v5/runPagespeed';
const ORCAMENTO_PADRAO = { lcp: 2500, cls: 0.1, tbt: 200, inp: 200 };

/** Lê os argumentos da linha de comando. */
function lerArgs(argv) {
  const out = { urls: [], estrategia: 'mobile', amostras: 3, saida: null, comparar: null, orcamento: { ...ORCAMENTO_PADRAO }, deArquivo: null, json: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    const valor = () => {
      const v = argv[(i += 1)];
      if (v === undefined) throw new Error(`falta o valor de ${arg}`);
      return v;
    };
    if (arg === '--estrategia') out.estrategia = valor();
    else if (arg === '--amostras') out.amostras = Number(valor());
    else if (arg === '--saida') out.saida = valor();
    else if (arg === '--comparar') out.comparar = valor();
    else if (arg === '--de-arquivo') out.deArquivo = valor();
    else if (arg === '--orcamento') {
      for (const par of valor().split(',')) {
        const [nome, numero] = par.split('=');
        if (!(nome in ORCAMENTO_PADRAO) || Number.isNaN(Number(numero))) throw new Error(`orçamento inválido: ${par}`);
        out.orcamento[nome] = Number(numero);
      }
    } else if (arg === '--json') out.json = true;
    else if (arg === '--help' || arg === '-h') out.ajuda = true;
    else if (arg.startsWith('--')) throw new Error(`opção desconhecida: ${arg}`);
    else out.urls.push(arg);
  }
  if (!['mobile', 'desktop', 'both'].includes(out.estrategia)) throw new Error('--estrategia aceita mobile, desktop ou both');
  if (!Number.isInteger(out.amostras) || out.amostras < 1 || out.amostras > 5) throw new Error('--amostras aceita de 1 a 5');
  for (const url of out.urls) {
    const u = new URL(url);
    if (u.protocol !== 'https:' && u.protocol !== 'http:') throw new Error(`URL sem http(s): ${url}`);
    if (/^(localhost|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)|\.local$/.test(u.hostname)) {
      throw new Error(`o PageSpeed Insights não alcança endereço local ou privado: ${url}`);
    }
  }
  return out;
}

/** Mediana de uma lista de números, ignorando ausentes. */
function mediana(valores) {
  const v = valores.filter((x) => typeof x === 'number').sort((a, b) => a - b);
  if (v.length === 0) return null;
  const meio = Math.floor(v.length / 2);
  return v.length % 2 ? v[meio] : (v[meio - 1] + v[meio]) / 2;
}

/** Faz uma leitura da API e extrai o que a skill usa. */
async function lerUmaVez(url, estrategia) {
  const params = new URLSearchParams({ url, strategy: estrategia, category: 'performance' });
  if (process.env.PAGESPEED_API_KEY) params.set('key', process.env.PAGESPEED_API_KEY);
  const resposta = await fetch(`${API}?${params}`);
  const corpo = await resposta.json().catch(() => ({}));
  if (!resposta.ok) throw new Error(`API respondeu ${resposta.status}: ${corpo?.error?.message ?? 'sem mensagem'}`);
  const lh = corpo.lighthouseResult ?? {};
  if (lh.runtimeError?.message) throw new Error(`Lighthouse: ${lh.runtimeError.message}`);
  const audit = (id) => lh.audits?.[id];
  const campo = (fonte) => {
    const m = fonte?.metrics;
    if (!m) return null;
    return {
      lcp: m.LARGEST_CONTENTFUL_PAINT_MS?.percentile ?? null,
      inp: m.INTERACTION_TO_NEXT_PAINT?.percentile ?? null,
      cls: typeof m.CUMULATIVE_LAYOUT_SHIFT_SCORE?.percentile === 'number' ? m.CUMULATIVE_LAYOUT_SHIFT_SCORE.percentile / 100 : null,
      categoria: fonte.overall_category ?? null,
    };
  };
  const reprovadas = Object.values(lh.audits ?? {})
    .filter((a) => typeof a.score === 'number' && a.score < 0.9 && a.details && a.metricSavings)
    .map((a) => ({ id: a.id, titulo: a.title, economia: a.metricSavings }));
  return {
    finalUrl: lh.finalUrl ?? url,
    lighthouse: lh.lighthouseVersion ?? null,
    nota: typeof lh.categories?.performance?.score === 'number' ? Math.round(lh.categories.performance.score * 100) : null,
    lab: {
      lcp: audit('largest-contentful-paint')?.numericValue ?? null,
      cls: audit('cumulative-layout-shift')?.numericValue ?? null,
      tbt: audit('total-blocking-time')?.numericValue ?? null,
      fcp: audit('first-contentful-paint')?.numericValue ?? null,
      si: audit('speed-index')?.numericValue ?? null,
    },
    campoPagina: campo(corpo.loadingExperience),
    campoOrigem: campo(corpo.originLoadingExperience),
    elementoLcp: audit('largest-contentful-paint-element')?.details?.items?.[0]?.items?.[0]?.node?.selector ?? null,
    reprovadas,
  };
}

/** Mede uma URL numa estratégia com várias amostras e guarda a mediana. */
async function medir(url, estrategia, amostras) {
  const leituras = [];
  for (let i = 0; i < amostras; i += 1) leituras.push(await lerUmaVez(url, estrategia));
  const ultima = leituras[leituras.length - 1];
  const lab = {};
  for (const k of Object.keys(ultima.lab)) lab[k] = mediana(leituras.map((l) => l.lab[k]));
  return {
    url,
    estrategia,
    medidoEm: new Date().toISOString(),
    amostras,
    notas: leituras.map((l) => l.nota),
    nota: mediana(leituras.map((l) => l.nota)),
    lab,
    campoPagina: ultima.campoPagina,
    campoOrigem: ultima.campoOrigem,
    elementoLcp: ultima.elementoLcp,
    finalUrl: ultima.finalUrl,
    lighthouse: ultima.lighthouse,
    reprovadas: ultima.reprovadas,
  };
}

/** Compara uma medição com a anterior e com o orçamento. */
function avaliar(atual, anterior, orcamento) {
  const avisos = [];
  const valorInp = atual.campoPagina?.inp ?? atual.campoOrigem?.inp ?? null;
  const valores = { lcp: atual.lab.lcp, cls: atual.lab.cls, tbt: atual.lab.tbt, inp: valorInp };
  for (const [nome, limite] of Object.entries(orcamento)) {
    const v = valores[nome];
    if (typeof v === 'number' && v > limite) avisos.push({ tipo: 'orcamento', metrica: nome, valor: v, limite });
  }
  if (atual.finalUrl && atual.finalUrl !== atual.url) avisos.push({ tipo: 'redirect', de: atual.url, para: atual.finalUrl });
  if (anterior) {
    if (typeof anterior.nota === 'number' && typeof atual.nota === 'number' && anterior.nota - atual.nota >= 6) {
      avisos.push({ tipo: 'queda', metrica: 'nota', antes: anterior.nota, depois: atual.nota });
    }
    for (const nome of ['lcp', 'cls', 'tbt']) {
      const antes = anterior.lab?.[nome];
      const depois = atual.lab[nome];
      if (typeof antes === 'number' && typeof depois === 'number' && antes > 0 && depois >= antes * 1.1 && depois > orcamento[nome]) {
        avisos.push({ tipo: 'queda', metrica: nome, antes, depois });
      }
    }
  }
  return avisos;
}

/** Formata milissegundos e CLS para leitura. */
function fmt(nome, v) {
  if (typeof v !== 'number') return 'sem dado';
  if (nome === 'cls') return v.toFixed(3);
  return v >= 1000 ? `${(v / 1000).toFixed(2)} s` : `${Math.round(v)} ms`;
}

async function main() {
  let args;
  try {
    args = lerArgs(process.argv.slice(2));
  } catch (error) {
    console.error(error.message);
    process.exit(2);
  }
  if (args.ajuda || (args.urls.length === 0 && !args.deArquivo)) {
    console.error('uso: node medir-pagespeed.mjs <url...> [--estrategia mobile|desktop|both] [--amostras 3] [--saida <arquivo>] [--comparar <anterior>] [--orcamento lcp=2500,cls=0.1,tbt=200,inp=200] [--de-arquivo <medição>] [--json]');
    process.exit(args.ajuda ? 0 : 2);
  }

  let resultados;
  if (args.deArquivo) {
    resultados = JSON.parse(readFileSync(args.deArquivo, 'utf8')).resultados ?? [];
  } else {
    resultados = [];
    const estrategias = args.estrategia === 'both' ? ['mobile', 'desktop'] : [args.estrategia];
    try {
      for (const url of args.urls) for (const e of estrategias) resultados.push(await medir(url, e, args.amostras));
    } catch (error) {
      console.error(`falha na medição: ${error.message}`);
      process.exit(3);
    }
  }

  const anteriores = args.comparar ? JSON.parse(readFileSync(args.comparar, 'utf8')).resultados ?? [] : [];
  for (const r of resultados) {
    const anterior = anteriores.find((a) => a.url === r.url && a.estrategia === r.estrategia) ?? null;
    r.anterior = anterior ? { medidoEm: anterior.medidoEm, nota: anterior.nota, lab: anterior.lab } : null;
    r.avisos = avaliar(r, anterior, args.orcamento);
  }

  const saida = { geradoEm: new Date().toISOString(), orcamento: args.orcamento, resultados };
  if (args.saida) writeFileSync(args.saida, `${JSON.stringify(saida, null, 2)}\n`);
  const problema = resultados.some((r) => r.avisos.some((a) => a.tipo === 'queda' || a.tipo === 'orcamento'));

  if (args.json) {
    console.log(JSON.stringify({ ok: !problema, ...saida }, null, 2));
  } else {
    for (const r of resultados) {
      console.log(`\n${r.url}  [${r.estrategia}, ${r.amostras} amostra(s)]`);
      console.log(`  nota ${r.nota ?? 'sem dado'}${r.anterior ? ` (antes ${r.anterior.nota})` : ''}`);
      for (const k of ['lcp', 'cls', 'tbt', 'fcp']) console.log(`  ${k.toUpperCase()} ${fmt(k, r.lab[k])}${r.anterior ? ` (antes ${fmt(k, r.anterior.lab?.[k])})` : ''}`);
      const campo = r.campoPagina ?? r.campoOrigem;
      console.log(`  campo (${r.campoPagina ? 'página' : r.campoOrigem ? 'origem' : 'sem dados'}): ${campo ? `LCP ${fmt('lcp', campo.lcp)}, INP ${fmt('inp', campo.inp)}, CLS ${fmt('cls', campo.cls)}` : 'sem CrUX'}`);
      if (r.elementoLcp) console.log(`  elemento de LCP: ${r.elementoLcp}`);
      for (const a of r.avisos) {
        if (a.tipo === 'orcamento') console.log(`  ORÇAMENTO ${a.metrica}: ${fmt(a.metrica, a.valor)} acima de ${fmt(a.metrica, a.limite)}`);
        else if (a.tipo === 'queda') console.log(`  QUEDA ${a.metrica}: ${a.metrica === 'nota' ? `${a.antes} para ${a.depois}` : `${fmt(a.metrica, a.antes)} para ${fmt(a.metrica, a.depois)}`}`);
        else console.log(`  REDIRECT ${a.de} para ${a.para}`);
      }
    }
    console.log(`\n${problema ? 'há queda ou orçamento estourado' : 'sem queda e dentro do orçamento'}`);
  }
  process.exit(problema ? 1 : 0);
}

main();
