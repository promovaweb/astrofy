/** Testa os contratos do Astrofy 1.0 (núcleo comum, PAGESPEC, LANDINGSPEC, SITEPEC, layout, widgets, templates, imagem, conteúdo compartilhado, JSON-LD, eventos, astrofy.toml e tabelas dos D1): compila schemas, valida exemplos, faz as conferências cruzadas e recusa documentos inválidos. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import Ajv2020 from 'ajv/dist/2020.js';
import addFormats from 'ajv-formats';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const contracts = path.join(root, 'contracts');
const CORE_ID = 'https://astrofy.promovaweb.com/contracts/1.0/core.schema.json';
const PAGESPEC_ID = 'https://astrofy.promovaweb.com/contracts/1.0/pagespec.schema.json';
const LANDINGSPEC_ID = 'https://astrofy.promovaweb.com/contracts/1.0/landingspec.schema.json';
const SITEPEC_ID = 'https://astrofy.promovaweb.com/contracts/1.0/sitepec.schema.json';

/** Lê e interpreta um arquivo JSON. */
async function readJson(file) {
  return JSON.parse(await readFile(file, 'utf8'));
}

/** Monta o Ajv em modo estrito com o núcleo registrado e devolve o validador do $def specCore. */
async function coreValidator() {
  const ajv = new Ajv2020({ strict: true, allErrors: true });
  addFormats(ajv);
  ajv.addSchema(await readJson(path.join(contracts, 'schemas/core.schema.json')));
  const validate = ajv.getSchema(`${CORE_ID}#/$defs/specCore`);
  const validateClosed = ajv.compile({
    type: 'object',
    allOf: [{ $ref: `${CORE_ID}#/$defs/specCore` }],
    unevaluatedProperties: false,
  });
  return { ajv, validate, validateClosed };
}

/** Monta o Ajv em modo estrito com o núcleo e a PAGESPEC registrados. */
async function pagespecValidator() {
  const ajv = new Ajv2020({ strict: true, allErrors: true });
  addFormats(ajv);
  ajv.addSchema(await readJson(path.join(contracts, 'schemas/core.schema.json')));
  ajv.addSchema(await readJson(path.join(contracts, 'schemas/pagespec.schema.json')));
  return { ajv, validate: ajv.getSchema(PAGESPEC_ID) };
}

/** Monta o Ajv em modo estrito com o núcleo e a LANDINGSPEC registrados. */
async function landingspecValidator() {
  const ajv = new Ajv2020({ strict: true, allErrors: true });
  addFormats(ajv);
  ajv.addSchema(await readJson(path.join(contracts, 'schemas/core.schema.json')));
  ajv.addSchema(await readJson(path.join(contracts, 'schemas/landingspec.schema.json')));
  return { ajv, validate: ajv.getSchema(LANDINGSPEC_ID) };
}

/** Monta o Ajv em modo estrito com o núcleo (primitivos) e a SITEPEC registrados. */
async function sitepecValidator() {
  const ajv = new Ajv2020({ strict: true, allErrors: true });
  addFormats(ajv);
  ajv.addSchema(await readJson(path.join(contracts, 'schemas/core.schema.json')));
  ajv.addSchema(await readJson(path.join(contracts, 'schemas/sitepec.schema.json')));
  return { ajv, validate: ajv.getSchema(SITEPEC_ID) };
}

/** Lê os exemplos de um contrato em ordem alfabética. */
async function examples(folder = 'core') {
  const dir = path.join(contracts, 'examples', folder);
  const names = (await readdir(dir)).filter((name) => name.endsWith('.json')).sort();
  return Promise.all(names.map(async (name) => ({ name, doc: await readJson(path.join(dir, name)) })));
}

/**
 * Confere as relações entre campos que o JSON Schema não expressa e que o
 * astrofy check fará: idioma padrão listado, um arquivo de conteúdo e um bloco
 * de SEO por idioma, e arquivos de conteúdo e layout da mesma rota.
 */
function crossCheck(doc) {
  const problems = [];
  const locales = [...doc.locales].sort();
  if (!doc.locales.includes(doc.defaultLocale)) problems.push('defaultLocale fora de locales');
  if (JSON.stringify(Object.keys(doc.content.files).sort()) !== JSON.stringify(locales)) problems.push('content.files difere de locales');
  if (JSON.stringify(Object.keys(doc.seo).sort()) !== JSON.stringify(locales)) problems.push('seo difere de locales');
  const base = doc.route === '/' ? 'index' : doc.route.slice(1, -1);
  const folder = doc.kind === 'landing' ? 'landings' : 'pages';
  for (const [locale, file] of Object.entries(doc.content.files)) {
    if (file !== `src/content/${folder}/${base}.${locale}.json`) problems.push(`conteúdo ${locale} fora da rota`);
  }
  if (doc.content.layout !== `src/content/${folder}/${base}.layout.json`) problems.push('layout fora da rota');
  for (const [locale, block] of Object.entries(doc.seo)) {
    if (block.canonicalPattern && block.canonicalPattern.replace(/^https?:\/\/[^/]+/, '') !== doc.route) problems.push(`canonicalPattern ${locale} fora da rota`);
  }
  if (doc.kind === 'landing') problems.push(...landingCrossCheck(doc));
  return problems;
}

/**
 * Confere as relações próprias da LANDINGSPEC que o schema não expressa:
 * campanha com início antes do fim, 301 para outra rota e períodos de
 * experimento em ordem, com o depois a partir da mudança.
 */
function landingCrossCheck(doc) {
  const problems = [];
  const time = (value) => new Date(value).getTime();
  if (time(doc.lifecycle.startsAt) >= time(doc.lifecycle.endsAt)) problems.push('campanha termina antes de começar');
  if (doc.lifecycle.onEnd.targetRoute === doc.route) problems.push('301 para a própria rota');
  for (const experiment of doc.experiments) {
    const { before, after, changedAt } = experiment;
    if (time(before.start) >= time(before.end) || time(after.start) >= time(after.end)) problems.push(`período invertido em ${experiment.id}`);
    if (time(before.end) > time(changedAt) || time(after.start) < time(changedAt)) problems.push(`períodos fora da mudança em ${experiment.id}`);
  }
  return problems;
}

/**
 * Confere as relações próprias da SITEPEC que o JSON Schema não expressa:
 * ids únicos na checklist, datas em ordem e intervalos coerentes no bloco
 * measurement quando presente.
 */
function sitepecCrossCheck(doc) {
  const problems = [];
  const time = (value) => new Date(value).getTime();
  if (time(doc.updatedAt) < time(doc.createdAt)) problems.push('updatedAt anterior a createdAt');
  const seen = new Set();
  for (const item of doc.checklist) {
    if (seen.has(item.id)) problems.push(`checklist com id repetido: ${item.id}`);
    seen.add(item.id);
  }
  if (doc.measurement) {
    const { baseline, window: win } = doc.measurement;
    if (time(baseline.start) >= time(baseline.end)) problems.push('linha de base invertida em measurement');
    if (time(win.start) >= time(win.end)) problems.push('janela invertida em measurement');
    if (time(baseline.end) > time(win.start)) problems.push('janela anterior ao fim da linha de base');
  }
  return problems;
}

test('o núcleo compila em modo estrito e expõe os $defs dos blocos comuns', async () => {
  const { ajv, validate } = await coreValidator();
  assert.equal(typeof validate, 'function');
  const schema = ajv.getSchema(CORE_ID).schema;
  for (const name of ['identity', 'routeTemplates', 'contentRefs', 'designIntent', 'seo', 'seoLocale', 'publication', 'historySummary', 'specCore']) {
    assert.ok(schema.$defs[name], `falta o $def ${name}`);
  }
  assert.equal(schema.type, undefined, 'o núcleo não pode descrever um documento final na raiz');
});

test('todo $def de objeto é fechado (exceto specCore componível) e toda propriedade tem descrição', async () => {
  const schema = await readJson(path.join(contracts, 'schemas/core.schema.json'));
  const visit = (node, where) => {
    if (!node || typeof node !== 'object') return;
    if (node.type === 'object' && node.properties && where !== 'specCore') {
      assert.notEqual(node.additionalProperties, undefined, `${where} sem additionalProperties`);
    }
    for (const [key, value] of Object.entries(node.properties ?? {})) {
      const described = value.description || value.$ref;
      assert.ok(described, `${where}.${key} sem description`);
      visit(value, `${where}.${key}`);
    }
    if (node.items) visit(node.items, `${where}[]`);
  };
  assert.equal(schema.$defs.specCore.additionalProperties, undefined, 'specCore precisa ficar aberto na raiz para composição por allOf');
  for (const [name, def] of Object.entries(schema.$defs)) {
    assert.ok(def.description, `$def ${name} sem description`);
    visit(def, name);
  }
});

test('os exemplos tirados do website são válidos e coerentes', async () => {
  const { validate } = await coreValidator();
  const list = await examples();
  assert.ok(list.length >= 3, 'são esperados pelo menos três exemplos');
  for (const { name, doc } of list) {
    assert.equal(validate(doc), true, `${name}: ${JSON.stringify(validate.errors)}`);
    assert.deepEqual(crossCheck(doc), [], name);
  }
});

test('documentos inválidos são recusados', async () => {
  const { validate, validateClosed } = await coreValidator();
  const [{ doc: base }] = (await examples()).filter(({ name }) => name === 'home.json');
  const clone = () => structuredClone(base);
  const cases = {
    'tipo fora de page e landing': (doc) => { doc.kind = 'post'; },
    'rota sem barra final': (doc) => { doc.route = '/planos'; },
    'conteúdo copiado na spec': (doc) => { doc.content.title = 'Aprenda Vibe Coding'; },
    'mapa de widgets no bloco design': (doc) => { doc.design.containers = [{ id: 'hero' }]; },
    'title no SEO': (doc) => { doc.seo['pt-BR'].title = 'Aprenda Vibe Coding'; },
    'status de publicação desconhecido': (doc) => { doc.publication.status = 'scheduled'; },
    'publicado sem publishedAt': (doc) => { delete doc.publication.publishedAt; },
    'rascunho com publishedAt': (doc) => { doc.publication.status = 'draft'; },
    'publishAt sem fuso': (doc) => { doc.publication.publishAt = '2026-12-20 09:00'; },
    'arquivo de conteúdo fora de src/content': (doc) => { doc.content.files['pt-BR'] = 'content/index.json'; },
    'aparelho de captura desconhecido': (doc) => { doc.history.lastCaptures.watch = { key: 'x.png', capturedAt: '2026-12-17T10:00:00-03:00' }; },
    'série de capturas na spec': (doc) => { doc.history.captures = []; },
    'idioma malformado': (doc) => { doc.locales = ['portugues']; },
    'tarefa com id fora do padrão': (doc) => { doc.history.lastTaskId = '147'; },
  };
  for (const [label, mutate] of Object.entries(cases)) {
    const doc = clone();
    mutate(doc);
    assert.equal(validate(doc), false, `deveria recusar: ${label}`);
  }
  const extraRoot = clone();
  extraRoot.sections = [];
  assert.equal(validateClosed(extraRoot), false, 'deveria recusar campo desconhecido na raiz quando composto com unevaluatedProperties: false');
});

test('a conferência cruzada acusa idiomas e caminhos incoerentes', async () => {
  const [{ doc }] = (await examples()).filter(({ name }) => name === 'planos.json');
  const broken = structuredClone(doc);
  broken.defaultLocale = 'es';
  delete broken.seo.en;
  broken.content.layout = 'src/content/pages/index.layout.json';
  assert.deepEqual(crossCheck(broken), ['defaultLocale fora de locales', 'seo difere de locales', 'layout fora da rota']);
});

test('a PAGESPEC compila em modo estrito, compõe specCore por allOf e fecha a raiz', async () => {
  const { ajv, validate } = await pagespecValidator();
  assert.equal(typeof validate, 'function');
  const schema = ajv.getSchema(PAGESPEC_ID).schema;
  assert.equal(schema.unevaluatedProperties, false, 'PAGESPEC precisa fechar a raiz com unevaluatedProperties: false');
  assert.ok(
    schema.allOf.some((entry) => entry.$ref === `${CORE_ID}#/$defs/specCore`),
    'PAGESPEC precisa compor core.schema.json#/$defs/specCore via allOf',
  );
  const visit = (node, where) => {
    if (!node || typeof node !== 'object') return;
    if (node.type === 'object' && node.properties && where !== 'root' && where !== 'root.content') {
      assert.notEqual(node.additionalProperties, undefined, `${where} sem additionalProperties`);
    }
    for (const [key, value] of Object.entries(node.properties ?? {})) {
      const described = value.description || value.$ref;
      assert.ok(described, `${where}.${key} sem description`);
      visit(value, `${where}.${key}`);
    }
    if (node.items) visit(node.items, `${where}[]`);
  };
  visit(schema, 'root');
  for (const [name, def] of Object.entries(schema.$defs)) {
    assert.ok(def.description, `$def ${name} sem description`);
    visit(def, name);
  }
});

test('os exemplos da PAGESPEC tirados do website são válidos e cobrem página comum, home de portal e modelo de coleção', async () => {
  const { validate } = await pagespecValidator();
  const list = await examples('pagespec');
  assert.ok(list.length >= 3, 'são esperados pelo menos três exemplos da PAGESPEC');
  const types = new Set();
  for (const { name, doc } of list) {
    assert.equal(validate(doc), true, `${name}: ${JSON.stringify(validate.errors)}`);
    assert.deepEqual(crossCheck(doc), [], name);
    types.add(doc.pageType);
  }
  assert.ok(types.has('standard'), 'falta exemplo de página comum (standard)');
  assert.ok(types.has('portal-home'), 'falta exemplo de home de portal (portal-home)');
  assert.ok(types.has('collection-template'), 'falta exemplo de modelo de coleção (collection-template)');
});

test('documentos inválidos da PAGESPEC são recusados', async () => {
  const { validate } = await pagespecValidator();
  const list = await examples('pagespec');
  const home = list.find(({ name }) => name === 'home.json').doc;
  const blogPost = list.find(({ name }) => name === 'colecao-blog-post.json').doc;
  const cases = {
    'campo fora do contrato na raiz': () => {
      const doc = structuredClone(home);
      doc.unexpectedField = true;
      return doc;
    },
    'kind landing na PAGESPEC': () => {
      const doc = structuredClone(home);
      doc.kind = 'landing';
      return doc;
    },
    'modelo de coleção sem bloco collection': () => {
      const doc = structuredClone(blogPost);
      delete doc.collection;
      return doc;
    },
    'página comum com bloco collection': () => {
      const doc = structuredClone(home);
      doc.collection = structuredClone(blogPost.collection);
      return doc;
    },
    'mapa de widgets dentro de expectedSections': () => {
      const doc = structuredClone(home);
      doc.expectedSections[0].widgets = [{ id: 'hero-title' }];
      return doc;
    },
    'structuredData duplicado na PAGESPEC': () => {
      const doc = structuredClone(blogPost);
      doc.structuredData = { '@type': 'BlogPosting' };
      return doc;
    },
    'regra de condição inline em templates': () => {
      const doc = structuredClone(home);
      doc.templates.condition = '/blog/*';
      return doc;
    },
    'migração concluída sem legacySource': () => {
      const doc = structuredClone(home);
      delete doc.migration.legacySource;
      return doc;
    },
    'página nativa com legacySource': () => {
      const doc = structuredClone(home);
      doc.migration.status = 'native';
      return doc;
    },
    'arquivo de conteúdo em landings na PAGESPEC': () => {
      const doc = structuredClone(home);
      doc.content.files['pt-BR'] = 'src/content/landings/index.pt-BR.json';
      return doc;
    },
  };
  for (const [label, build] of Object.entries(cases)) {
    assert.equal(validate(build()), false, `PAGESPEC deveria recusar: ${label}`);
  }
});

test('a rota dinâmica vale só no modelo de coleção da PAGESPEC', async () => {
  const { validate } = await pagespecValidator();
  const list = await examples('pagespec');
  const home = list.find(({ name }) => name === 'home.json').doc;
  const blogPost = list.find(({ name }) => name === 'colecao-blog-post.json').doc;
  assert.equal(blogPost.route, '/blog/[...id]/');
  assert.equal(validate(blogPost), true, JSON.stringify(validate.errors));
  assert.deepEqual(crossCheck(blogPost), []);
  const slug = structuredClone(blogPost);
  slug.route = '/eventos/[slug]/';
  slug.content.files['pt-BR'] = 'src/content/pages/eventos/[slug].pt-BR.json';
  slug.content.layout = 'src/content/pages/eventos/[slug].layout.json';
  slug.seo['pt-BR'].canonicalPattern = 'https://promovaweb.com/eventos/[slug]/';
  assert.equal(validate(slug), true, JSON.stringify(validate.errors));
  assert.deepEqual(crossCheck(slug), []);
  const cases = {
    'rota dinâmica numa página standard': () => {
      const doc = structuredClone(home);
      doc.route = '/blog/[...id]/';
      return doc;
    },
    'modelo de coleção com rota comum': () => {
      const doc = structuredClone(blogPost);
      doc.route = '/blog/post/';
      return doc;
    },
    'modelo de coleção com canonical fixa': () => {
      const doc = structuredClone(blogPost);
      delete doc.seo['pt-BR'].canonicalPattern;
      doc.seo['pt-BR'].canonical = 'https://promovaweb.com/blog/';
      return doc;
    },
    'página standard com canonicalPattern': () => {
      const doc = structuredClone(home);
      doc.seo['pt-BR'].canonicalPattern = 'https://promovaweb.com/[slug]/';
      return doc;
    },
    'canonical e canonicalPattern juntos': () => {
      const doc = structuredClone(blogPost);
      doc.seo['pt-BR'].canonical = 'https://promovaweb.com/blog/';
      return doc;
    },
    'routePattern removido do bloco collection': () => {
      const doc = structuredClone(blogPost);
      doc.collection.routePattern = '/blog/[...id]/';
      return doc;
    },
    'arquivo com colchetes numa página standard': () => {
      const doc = structuredClone(home);
      doc.content.files['pt-BR'] = 'src/content/pages/[slug].pt-BR.json';
      return doc;
    },
    'segmento dinâmico malformado': () => {
      const doc = structuredClone(blogPost);
      doc.route = '/blog/[..id]/';
      return doc;
    },
  };
  for (const [label, build] of Object.entries(cases)) {
    assert.equal(validate(build()), false, `PAGESPEC deveria recusar: ${label}`);
  }
  const wrongCanonical = structuredClone(blogPost);
  wrongCanonical.seo['pt-BR'].canonicalPattern = 'https://promovaweb.com/artigos/[...id]/';
  assert.deepEqual(crossCheck(wrongCanonical), ['canonicalPattern pt-BR fora da rota']);
});

test('a LANDINGSPEC compila em modo estrito, compõe specCore por allOf e fecha a raiz', async () => {
  const { ajv, validate } = await landingspecValidator();
  assert.equal(typeof validate, 'function');
  const schema = ajv.getSchema(LANDINGSPEC_ID).schema;
  assert.equal(schema.unevaluatedProperties, false, 'LANDINGSPEC precisa fechar a raiz com unevaluatedProperties: false');
  assert.ok(
    schema.allOf.some((entry) => entry.$ref === `${CORE_ID}#/$defs/specCore`),
    'LANDINGSPEC precisa compor core.schema.json#/$defs/specCore via allOf',
  );
  assert.equal(schema.properties.kind.const, 'landing');
  const visit = (node, where) => {
    if (!node || typeof node !== 'object') return;
    if (node.type === 'object' && node.properties && where !== 'root' && where !== 'root.content') {
      assert.equal(node.additionalProperties, false, `${where} precisa ser fechado`);
    }
    for (const [key, value] of Object.entries(node.properties ?? {})) {
      const described = value.description || value.$ref;
      assert.ok(described, `${where}.${key} sem description`);
      visit(value, `${where}.${key}`);
    }
    if (node.items) visit(node.items, `${where}[]`);
  };
  visit(schema, 'root');
  for (const [name, def] of Object.entries(schema.$defs)) {
    assert.ok(def.description, `$def ${name} sem description`);
    visit(def, name);
  }
});

test('os exemplos da LANDINGSPEC são válidos, coerentes e cobrem 301, 410 e navegação full', async () => {
  const { validate } = await landingspecValidator();
  const list = await examples('landingspec');
  assert.ok(list.length >= 3, 'são esperados pelo menos três exemplos da LANDINGSPEC');
  for (const { name, doc } of list) {
    assert.equal(validate(doc), true, `${name}: ${JSON.stringify(validate.errors)}`);
    assert.deepEqual(crossCheck(doc), [], name);
  }
  const ends = new Set(list.map(({ doc }) => doc.lifecycle.onEnd.httpStatus));
  assert.ok(ends.has(301) && ends.has(410), 'faltam exemplos de fim em 301 e em 410');
  assert.ok(list.some(({ doc }) => doc.navigation.mode === 'full'), 'falta exemplo de navegação full');
  assert.ok(list.some(({ doc }) => doc.conversion.action === 'form-submit'), 'falta exemplo de formulário');
  assert.ok(list.some(({ doc }) => Boolean(doc.templates)), 'falta exemplo da LANDINGSPEC com templates');
  assert.ok(list.some(({ doc }) => !doc.templates), 'falta exemplo da LANDINGSPEC sem templates (opcional)');
});

test('documentos inválidos da LANDINGSPEC são recusados', async () => {
  const { validate } = await landingspecValidator();
  const list = await examples('landingspec');
  const webinar = list.find(({ name }) => name === 'webinar-developer-workspace.json').doc;
  const founders = list.find(({ name }) => name === 'aula-aberta-founders.json').doc;
  const edit = (base, mutate) => () => {
    const doc = structuredClone(base);
    mutate(doc);
    return doc;
  };
  const cases = {
    '301 sem rota de destino': edit(webinar, (doc) => { delete doc.lifecycle.onEnd.targetRoute; }),
    '410 com rota de destino': edit(founders, (doc) => { doc.lifecycle.onEnd.targetRoute = '/planos/'; }),
    'fim de campanha com 302': edit(webinar, (doc) => { doc.lifecycle.onEnd.httpStatus = 302; }),
    'navegação full sem justificativa': edit(founders, (doc) => { delete doc.navigation.notes; }),
    'variante de A/B no experimento': edit(webinar, (doc) => { doc.experiments[0].variants = [{ id: 'b', weight: 50 }]; }),
    'divisão de tráfego no experimento': edit(webinar, (doc) => { doc.experiments[0].trafficSplit = 50; }),
    'experimento medido sem resultado': edit(webinar, (doc) => { delete doc.experiments[0].result; }),
    'experimento planejado com resultado': edit(founders, (doc) => { doc.experiments[0].result = { effect: 'neutral', summary: 'Sem mudança.' }; }),
    'campo fora do contrato na raiz': edit(webinar, (doc) => { doc.leads = []; }),
    'kind page na LANDINGSPEC': edit(webinar, (doc) => { doc.kind = 'page'; }),
    'rota dinâmica na landing': edit(webinar, (doc) => { doc.route = '/webinars/[slug]/'; }),
    'conteúdo em src/content/pages': edit(webinar, (doc) => { doc.content.files['pt-BR'] = 'src/content/pages/webinars/developer-workspace.pt-BR.json'; }),
    'oferta sem fonte em copy/': edit(webinar, (doc) => { doc.offer.source = 'docs/oferta.md'; }),
    'oferta paga sem valor': edit(founders, (doc) => { delete doc.offer.pricing.amount; }),
    'oferta gratuita com valor': edit(webinar, (doc) => { doc.offer.pricing.amount = 97; }),
    'origem de tráfego fora dos canais': edit(webinar, (doc) => { doc.traffic.sources[0].channel = 'tv'; }),
    'utm com maiúsculas': edit(webinar, (doc) => { doc.traffic.campaign = 'Webinar Dev'; }),
    'evento de conversão fora do padrão': edit(webinar, (doc) => { doc.conversion.eventName = 'Inscrição Webinar'; }),
    'clique externo sem url': edit(founders, (doc) => { delete doc.conversion.destination.url; }),
    'clique externo com caixa de leads': edit(founders, (doc) => { doc.conversion.leadInbox = { enabled: false }; }),
    'caixa de leads ligada sem retenção': edit(webinar, (doc) => { delete doc.conversion.leadInbox.retentionDays; }),
    'lead guardado na conversão': edit(webinar, (doc) => { doc.conversion.leads = [{ email: 'pessoa@example.com' }]; }),
    'copy final no argumento': edit(webinar, (doc) => { doc.argument.headline = 'Monte seu workspace'; }),
    'argumento sem notes': edit(webinar, (doc) => { delete doc.argument.notes; }),
    'segunda ação de conversão principal': edit(webinar, (doc) => { doc.conversion.secondary = { eventName: 'clique_whatsapp' }; }),
    'landing sem ciclo de vida': edit(webinar, (doc) => { delete doc.lifecycle; }),
    'campo desconhecido dentro de templates': edit(webinar, (doc) => { doc.templates.condition = '/webinars/*'; }),
  };
  for (const [label, build] of Object.entries(cases)) {
    assert.equal(validate(build()), false, `LANDINGSPEC deveria recusar: ${label}`);
  }
  const broken = structuredClone(webinar);
  broken.lifecycle.endsAt = '2026-06-01T00:00:00-03:00';
  broken.lifecycle.onEnd.targetRoute = broken.route;
  broken.experiments[0].after.start = '2026-07-10T00:00:00-03:00';
  assert.deepEqual(landingCrossCheck(broken), ['campanha termina antes de começar', '301 para a própria rota', 'períodos fora da mudança em formulario-acima-da-dobra']);
});

test('a SITEPEC compila em modo estrito, é independente de specCore e fecha todos os objetos', async () => {
  const { ajv, validate } = await sitepecValidator();
  assert.equal(typeof validate, 'function');
  const schema = ajv.getSchema(SITEPEC_ID).schema;
  assert.equal(schema.additionalProperties, false, 'SITEPEC precisa fechar a raiz com additionalProperties: false');
  assert.ok(
    !(schema.allOf ?? []).some((entry) => entry.$ref === `${CORE_ID}#/$defs/specCore`),
    'SITEPEC deve ser independente de specCore',
  );
  const visit = (node, where) => {
    if (!node || typeof node !== 'object') return;
    if (node.type === 'object' && node.properties) {
      assert.equal(node.additionalProperties, false, `${where} precisa ser fechado`);
    }
    for (const [key, value] of Object.entries(node.properties ?? {})) {
      const described = value.description || value.$ref;
      assert.ok(described, `${where}.${key} sem description`);
      visit(value, `${where}.${key}`);
    }
    if (node.items) visit(node.items, `${where}[]`);
  };
  visit(schema, 'root');
  for (const [name, def] of Object.entries(schema.$defs)) {
    assert.ok(def.description, `$def ${name} sem description`);
    visit(def, name);
  }
});

test('os exemplos da SITEPEC convertidos do website são válidos, coerentes e cobrem measurement fechado e fila', async () => {
  const { validate } = await sitepecValidator();
  const list = await examples('sitepec');
  assert.ok(list.length >= 3, 'são esperados pelo menos três exemplos da SITEPEC');
  for (const { name, doc } of list) {
    assert.equal(validate(doc), true, `${name}: ${JSON.stringify(validate.errors)}`);
    assert.deepEqual(sitepecCrossCheck(doc), [], name);
  }
  assert.ok(
    list.some(({ doc }) => doc.status === 'done' && doc.measurement?.status === 'measured' && Boolean(doc.measurement?.result)),
    'falta exemplo de SITEPEC fechada com measurement medido',
  );
  assert.ok(
    list.some(({ doc }) => doc.status === 'queued' && Boolean(doc.queue?.waitingOnTaskId)),
    'falta exemplo de SITEPEC em fila esperando tarefa em execução',
  );
  assert.ok(
    list.some(({ doc }) => doc.status === 'done' && !doc.measurement),
    'falta exemplo de SITEPEC fechada sem measurement',
  );
});

test('documentos inválidos da SITEPEC são recusados e a conferência cruzada pega id repetido na checklist', async () => {
  const { validate } = await sitepecValidator();
  const list = await examples('sitepec');
  const measured = list.find(({ name }) => name === '0125-n8n-migracao-v3-quatro-guias.json').doc;
  const queued = list.find(({ name }) => name === '0124-blog-mcp-antigravity.json').doc;
  const edit = (base, mutate) => () => {
    const doc = structuredClone(base);
    mutate(doc);
    return doc;
  };
  const cases = {
    'tarefa fechada com measurement sem resultado': edit(measured, (doc) => {
      doc.measurement.status = 'collecting';
      delete doc.measurement.result;
    }),
    'measurement em status measured sem result': edit(measured, (doc) => {
      delete doc.measurement.result;
    }),
    'measurement em status collecting com result': edit(measured, (doc) => {
      doc.status = 'measuring';
      delete doc.completedAt;
      doc.measurement.status = 'collecting';
    }),
    'id fora do formato de quatro dígitos': edit(measured, (doc) => { doc.id = '125'; }),
    'campo fora do contrato na raiz': edit(measured, (doc) => { doc.unexpectedField = true; }),
    'tarefa em fila sem bloco queue': edit(queued, (doc) => { delete doc.queue; }),
    'tarefa fechada com bloco queue': edit(measured, (doc) => { doc.queue = { queuedAt: '2026-12-08T09:00:00-03:00' }; }),
    'tarefa fechada sem completedAt': edit(measured, (doc) => { delete doc.completedAt; }),
    'tarefa em execução sem bloco git': edit(queued, (doc) => {
      doc.status = 'in-progress';
      delete doc.queue;
    }),
    'tarefa em measuring sem measurement': edit(queued, (doc) => {
      doc.status = 'measuring';
      delete doc.queue;
    }),
    'tarefa cancelada sem cancelledReason': edit(queued, (doc) => {
      doc.status = 'cancelled';
      delete doc.queue;
    }),
    'logs despejados dentro de qualityGate': edit(measured, (doc) => { doc.qualityGate.logs = ['ok']; }),
    'pagespeed no portão antes do merge': edit(measured, (doc) => {
      doc.qualityGate.checks.pagespeed = { status: 'passed' };
    }),
    'sessões detalhadas dentro de timeSummary': edit(measured, (doc) => {
      doc.timeSummary.sessions = [{ agent: 'codex', minutes: 20 }];
    }),
    'token dentro de externalRef': edit(measured, (doc) => {
      doc.externalRef.token = 'pk_secret';
    }),
    'pull request fora do GitHub': edit(measured, (doc) => {
      doc.git.pullRequest.provider = 'gitlab';
    }),
    'checklist vazia': edit(measured, (doc) => { doc.checklist = []; }),
  };
  for (const [label, build] of Object.entries(cases)) {
    assert.equal(validate(build()), false, `SITEPEC deveria recusar: ${label}`);
  }
  const dup = structuredClone(measured);
  dup.checklist.push({ id: 'mg01', text: 'Duplicado', status: 'done' });
  dup.measurement.window.start = '2026-12-01T00:00:00-03:00';
  assert.deepEqual(sitepecCrossCheck(dup), [
    'checklist com id repetido: mg01',
    'janela anterior ao fim da linha de base',
  ]);
});

const LAYOUT_ID = 'https://astrofy.promovaweb.com/contracts/1.0/layout.schema.json';
const LAYOUT_EXAMPLES = path.join(contracts, 'examples/layout');

/** Monta o Ajv em modo estrito com o núcleo (primitivos) e o layout registrados. */
async function layoutValidator() {
  const ajv = new Ajv2020({ strict: true, allErrors: true });
  addFormats(ajv);
  ajv.addSchema(await readJson(path.join(contracts, 'schemas/core.schema.json')));
  ajv.addSchema(await readJson(path.join(contracts, 'schemas/layout.schema.json')));
  return { ajv, validate: ajv.getSchema(LAYOUT_ID) };
}

/**
 * Lê os exemplos de layout, cada um com o conteúdo de cada idioma ao lado e a
 * spec de exemplo que aponta para ele em content.layout.
 */
async function layoutExamples() {
  const specs = [...(await examples('pagespec')), ...(await examples('landingspec'))].map(({ doc }) => doc);
  const found = [];
  const walk = async (dir) => {
    for (const entry of await readdir(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) await walk(full);
      else if (entry.name.endsWith('.layout.json')) found.push(full);
    }
  };
  await walk(LAYOUT_EXAMPLES);
  return Promise.all(found.sort().map(async (file) => {
    const rel = path.relative(LAYOUT_EXAMPLES, file).split(path.sep).join('/');
    const spec = specs.find((doc) => doc.content.layout === rel);
    const contents = {};
    for (const [locale, contentFile] of Object.entries(spec?.content.files ?? {})) {
      contents[locale] = await readJson(path.join(LAYOUT_EXAMPLES, contentFile));
    }
    return { name: rel, doc: await readJson(file), spec, contents };
  }));
}

/** Resolve um caminho em notação de pontos num JSON; devolve undefined quando não existe. */
function resolvePath(data, dotted) {
  return dotted.split('.').reduce((node, key) => (node === undefined || node === null ? undefined : node[key]), data);
}

/**
 * Percorre a árvore do layout, inclusive os cartões de Loop desenhados no
 * construtor, e chama visit(nó, contexto) com inLoopCard indicando se o nó
 * está dentro de um cartão.
 */
function walkLayout(nodes, visit, context = { inLoopCard: false }) {
  for (const node of nodes) {
    visit(node, context);
    if (node.children) walkLayout(node.children, visit, context);
    if (node.loop?.card?.root) walkLayout([node.loop.card.root], visit, { inLoopCard: true });
  }
}

/** Junta as ligações de um nó: bindings, campos e mensagens do formulário, vídeo e vazio do Loop. */
function nodeBindings(node) {
  const list = Object.entries(node.bindings ?? {}).map(([prop, binding]) => ({ where: `${node.id}.${prop}`, binding }));
  if (node.form) {
    for (const field of node.form.fields) {
      for (const key of ['label', 'placeholder', 'help', 'options']) {
        if (field[key]) list.push({ where: `${node.id}.${field.name}.${key}`, binding: field[key] });
      }
      if (field.validation?.message) list.push({ where: `${node.id}.${field.name}.message`, binding: field.validation.message });
    }
    for (const step of node.form.steps ?? []) list.push({ where: `${node.id}.step.${step.id}`, binding: step.title });
    list.push({ where: `${node.id}.submitLabel`, binding: node.form.submitLabel });
    list.push({ where: `${node.id}.messages.success`, binding: node.form.messages.success });
    list.push({ where: `${node.id}.messages.error`, binding: node.form.messages.error });
  }
  if (node.video?.videoFrom) list.push({ where: `${node.id}.videoFrom`, binding: node.video.videoFrom });
  if (node.loop?.empty) list.push({ where: `${node.id}.empty`, binding: node.loop.empty });
  return list;
}

/**
 * Confere o que o JSON Schema do layout não alcança e que o astrofy check fará:
 * ids únicos na árvore, rota igual à da spec, ligações content que existem no
 * conteúdo de todos os idiomas, ligações shared citadas em content.sharedRefs,
 * ligações item só dentro de cartão de Loop, ligações entry só em rota
 * dinâmica, prop em props e em bindings ao mesmo tempo, sectionType coerente
 * com as expectedSections da PAGESPEC e formulário ligado ao evento de
 * conversão da LANDINGSPEC.
 */
function layoutCrossCheck(layout, { spec, contents }) {
  const problems = [];
  const seen = new Set();
  const sectionTypes = new Set();
  const dynamic = layout.route.includes('[');
  if (spec && spec.route !== layout.route) problems.push('rota do layout diferente da spec');
  if (spec && spec.kind !== layout.kind) problems.push('tipo do layout diferente da spec');
  walkLayout(layout.tree, (node, { inLoopCard }) => {
    if (seen.has(node.id)) problems.push(`id repetido na árvore: ${node.id}`);
    seen.add(node.id);
    if (node.sectionType) sectionTypes.add(node.sectionType);
    for (const prop of Object.keys(node.props ?? {})) {
      if (node.bindings?.[prop]) problems.push(`prop em props e em bindings: ${node.id}.${prop}`);
    }
    for (const { where, binding } of nodeBindings(node)) {
      if (binding.source === 'content') {
        for (const [locale, content] of Object.entries(contents)) {
          if (resolvePath(content, binding.path) === undefined) problems.push(`ligação sem conteúdo em ${locale}: ${where} -> ${binding.path}`);
        }
      }
      if (binding.source === 'shared' && !(spec?.content.sharedRefs ?? []).includes(binding.ref)) problems.push(`item compartilhado fora de sharedRefs: ${where} -> ${binding.ref}`);
      if (binding.source === 'item' && !inLoopCard) problems.push(`ligação item fora de cartão de Loop: ${where}`);
      if (binding.source === 'entry' && !dynamic) problems.push(`ligação entry fora de modelo de coleção: ${where}`);
    }
    if (node.form && spec?.kind === 'landing' && node.form.conversion.eventName !== spec.conversion.eventName) {
      problems.push(`formulário com evento diferente da conversão: ${node.id}`);
    }
    if (node.form) {
      const names = new Set(node.form.fields.map((field) => field.name));
      const steps = new Set((node.form.steps ?? []).map((step) => step.id));
      for (const field of node.form.fields) {
        if (field.showIf && !names.has(field.showIf.field)) problems.push(`showIf aponta para campo inexistente: ${node.id}.${field.name}`);
        if (field.step && !steps.has(field.step)) problems.push(`etapa inexistente: ${node.id}.${field.name}`);
      }
    }
  });
  if (spec?.kind === 'page') {
    const expected = new Set(spec.expectedSections.map((section) => section.sectionType));
    for (const section of spec.expectedSections) {
      if (section.required && !sectionTypes.has(section.sectionType)) problems.push(`seção obrigatória ausente: ${section.sectionType}`);
    }
    for (const type of sectionTypes) {
      if (!expected.has(type)) problems.push(`sectionType fora das expectedSections: ${type}`);
    }
  }
  return problems;
}

test('o layout compila em modo estrito, fecha os objetos e descreve toda propriedade', async () => {
  const { ajv, validate } = await layoutValidator();
  assert.equal(typeof validate, 'function');
  const schema = ajv.getSchema(LAYOUT_ID).schema;
  assert.equal(schema.additionalProperties, false, 'o layout precisa fechar a raiz');
  for (const name of ['container', 'widget', 'templateInstance', 'binding', 'responsiveStyle', 'motion', 'loop', 'form', 'video']) {
    assert.ok(schema.$defs[name], `falta o $def ${name}`);
  }
  const visit = (node, where) => {
    if (!node || typeof node !== 'object') return;
    if (node.type === 'object' && node.properties && Object.values(node.properties).some((value) => value !== true)) {
      assert.equal(node.additionalProperties, false, `${where} precisa ser fechado`);
    }
    for (const [key, value] of Object.entries(node.properties ?? {})) {
      if (value === true) continue;
      assert.ok(value.description || value.$ref, `${where}.${key} sem description`);
      visit(value, `${where}.${key}`);
    }
    for (const keyword of ['oneOf', 'anyOf']) (node[keyword] ?? []).forEach((entry, index) => visit(entry, `${where}.${keyword}[${index}]`));
    if (node.items) visit(node.items, `${where}[]`);
  };
  visit(schema, 'root');
  for (const [name, def] of Object.entries(schema.$defs)) {
    assert.ok(def.description, `$def ${name} sem description`);
    visit(def, name);
  }
});

test('os exemplos de layout tirados do website são válidos, coerentes com as specs e com o conteúdo', async () => {
  const { validate } = await layoutValidator();
  const list = await layoutExamples();
  assert.ok(list.length >= 3, 'são esperados pelo menos três layouts');
  for (const { name, doc, spec, contents } of list) {
    assert.ok(spec, `${name}: nenhuma spec de exemplo aponta para este layout`);
    assert.ok(Object.keys(contents).length > 0, `${name}: falta o conteúdo ao lado`);
    assert.equal(validate(doc), true, `${name}: ${JSON.stringify(validate.errors)}`);
    assert.deepEqual(layoutCrossCheck(doc, { spec, contents }), [], name);
  }
  const widgets = (id) => list.some(({ doc }) => {
    let hit = false;
    walkLayout(doc.tree, (node) => { if (node.widget?.id === id) hit = true; });
    return hit;
  });
  for (const id of ['loop', 'form', 'video', 'markdown-body', 'marquee', 'faq-list']) assert.ok(widgets(id), `falta exemplo com o widget ${id}`);
  assert.ok(list.some(({ doc }) => doc.kind === 'landing'), 'falta layout de landing');
  assert.ok(list.some(({ doc }) => doc.route.includes('[')), 'falta layout de modelo de coleção');
  assert.ok(list.some(({ doc }) => doc.tree.some((node) => node.nodeType === 'template')), 'falta instância de template global');
});

test('documentos inválidos de layout são recusados e a conferência cruzada pega id repetido e ligação quebrada', async () => {
  const { validate } = await layoutValidator();
  const list = await layoutExamples();
  const home = list.find(({ name }) => name === 'src/content/pages/index.layout.json');
  const landing = list.find(({ doc }) => doc.kind === 'landing');
  const blog = list.find(({ doc }) => doc.route.includes('['));
  /** Acha um nó pelo id, inclusive dentro dos cartões de Loop. */
  const find = (doc, id) => {
    let hit;
    walkLayout(doc.tree, (node) => { if (node.id === id) hit = node; });
    return hit;
  };
  const edit = (base, mutate) => () => {
    const doc = structuredClone(base.doc);
    mutate(doc);
    return doc;
  };
  const cases = {
    'texto solto num widget': edit(home, (doc) => { find(doc, 'hero-titulo').props.text = 'Aprenda vendo ser feito ao vivo'; }),
    'link solto numa prop': edit(home, (doc) => { find(doc, 'hero-cta-planos').props.href = '/planos/'; }),
    'CSS bruto guardado no estilo': edit(home, (doc) => { find(doc, 'cta').style.desktop.css = 'padding: 48px; color: #fff'; }),
    'declaração CSS dentro de um valor livre': edit(home, (doc) => { find(doc, 'cta').style.desktop.background = { value: '#000; color: red' }; }),
    'CSS gerado guardado na raiz': edit(home, (doc) => { doc.css = '.hero{color:red}'; }),
    'Loop sem fonte': edit(home, (doc) => { delete find(doc, 'artigos-loop').loop.source; }),
    'Loop sem template de cartão': edit(home, (doc) => { delete find(doc, 'artigos-loop').loop.card; }),
    'widget loop sem bloco loop': edit(home, (doc) => { delete find(doc, 'depoimentos-carrossel').loop; }),
    'bloco loop num widget comum': edit(home, (doc) => { find(doc, 'hero-lead').loop = structuredClone(find(doc, 'artigos-loop').loop); }),
    'vídeo por arquivo': edit(blog, (doc) => { find(doc, 'post-video').video = { provider: 'file', src: '/videos/aula.mp4' }; }),
    'vídeo com caminho no id': edit(blog, (doc) => { find(doc, 'post-video').video = { provider: 'youtube', videoId: '/videos/aula.mp4' }; }),
    'vídeo sem id nem ligação': edit(blog, (doc) => { find(doc, 'post-video').video = { provider: 'vimeo' }; }),
    'movimento sem versão reduzida': edit(home, (doc) => { delete find(doc, 'hero').motion.reducedMotion; }),
    'loop de movimento sem pausa': edit(home, (doc) => { delete find(doc, 'comunidade-faixa').motion.loop.pauseControl; }),
    'efeito com preset e valores ao mesmo tempo': edit(home, (doc) => { find(doc, 'hero').motion.entrance.preset = 'fade-up-suave'; }),
    'formulário sem Turnstile': edit(landing, (doc) => { delete find(doc, 'inscricao-formulario').form.spam.turnstile; }),
    'chave do Turnstile em valor': edit(landing, (doc) => { find(doc, 'inscricao-formulario').form.spam.turnstile.secretKeyRef = '0x4AAAAAAAkey-secreta'; }),
    'destino do envio dentro do formulário': edit(landing, (doc) => { find(doc, 'inscricao-formulario').form.destination = { url: 'https://newsletter.promovaweb.dev' }; }),
    'rótulo de campo escrito no layout': edit(landing, (doc) => { find(doc, 'inscricao-formulario').form.fields[0].label = 'Nome completo'; }),
    'consentimento opcional': edit(landing, (doc) => { find(doc, 'inscricao-formulario').form.fields[3].required = false; }),
    'grade com colunas em container flex': edit(home, (doc) => { find(doc, 'cta').layout.desktop.columns = 2; }),
    'widget no primeiro nível da árvore': edit(home, (doc) => { doc.tree.unshift(structuredClone(find(doc, 'hero-lead'))); }),
    'template global com árvore copiada': edit(home, (doc) => { find(doc, 'ferramentas').children = []; }),
    'nó sem id': edit(home, (doc) => { delete find(doc, 'hero-lead').id; }),
    'widget sem versão do registro': edit(home, (doc) => { delete find(doc, 'hero-lead').widget.version; }),
    'landing com rota dinâmica': edit(landing, (doc) => { doc.route = '/webinars/[slug]/'; }),
    'aparelho desconhecido no estilo': edit(home, (doc) => { find(doc, 'hero').style.watch = { color: { value: '#fff' } }; }),
  };
  for (const [label, build] of Object.entries(cases)) {
    assert.equal(validate(build()), false, `layout deveria recusar: ${label}`);
  }

  const broken = structuredClone(home.doc);
  const copy = structuredClone(find(broken, 'hero-lead'));
  find(broken, 'hero-texto').children.push(copy);
  find(broken, 'hero-nota').bindings.text = { source: 'content', path: 'hero.subtitle' };
  find(broken, 'planos-mais').bindings.text = { source: 'item', field: 'data.title' };
  find(broken, 'faq-lista').bindings.items = { source: 'shared', ref: 'faq-planos' };
  find(broken, 'eventos-link').props.title = 'eventos';
  find(broken, 'mentor').sectionType = 'team';
  delete find(broken, 'faq').sectionType;
  assert.equal(validate(broken), true, `a quebra cruzada precisa passar no schema: ${JSON.stringify(validate.errors)}`);
  assert.deepEqual(layoutCrossCheck(broken, home), [
    'ligação sem conteúdo em pt-BR: hero-nota.text -> hero.subtitle',
    'id repetido na árvore: hero-lead',
    'ligação item fora de cartão de Loop: planos-mais.text',
    'prop em props e em bindings: eventos-link.title',
    'item compartilhado fora de sharedRefs: faq-lista.items -> faq-planos',
    'seção obrigatória ausente: author',
    'seção obrigatória ausente: faq',
    'sectionType fora das expectedSections: team',
  ]);

  const wrongEvent = structuredClone(landing.doc);
  find(wrongEvent, 'inscricao-formulario').form.conversion.eventName = 'lead_generico';
  find(wrongEvent, 'cabecalho-titulo').bindings.text = { source: 'entry', field: 'data.title' };
  assert.deepEqual(layoutCrossCheck(wrongEvent, landing), [
    'ligação entry fora de modelo de coleção: cabecalho-titulo.text',
    'formulário com evento diferente da conversão: inscricao-formulario',
  ]);
});

const WIDGET_ID = 'https://astrofy.promovaweb.com/contracts/1.0/widget.schema.json';
const TEMPLATE_ID = 'https://astrofy.promovaweb.com/contracts/1.0/template.schema.json';

/** Monta o Ajv em modo estrito com núcleo, layout e widget registrados. */
async function widgetValidator() {
  const ajv = new Ajv2020({ strict: true, allErrors: true });
  addFormats(ajv);
  ajv.addSchema(await readJson(path.join(contracts, 'schemas/core.schema.json')));
  ajv.addSchema(await readJson(path.join(contracts, 'schemas/layout.schema.json')));
  ajv.addSchema(await readJson(path.join(contracts, 'schemas/widget.schema.json')));
  return { ajv, validate: ajv.getSchema(WIDGET_ID) };
}

/** Monta o Ajv em modo estrito com núcleo, layout e template registrados. */
async function templateValidator() {
  const ajv = new Ajv2020({ strict: true, allErrors: true });
  addFormats(ajv);
  ajv.addSchema(await readJson(path.join(contracts, 'schemas/core.schema.json')));
  ajv.addSchema(await readJson(path.join(contracts, 'schemas/layout.schema.json')));
  ajv.addSchema(await readJson(path.join(contracts, 'schemas/template.schema.json')));
  return { ajv, validate: ajv.getSchema(TEMPLATE_ID) };
}

/** Confere compatibilidade semântica entre a versão pedida e a versão registrada. */
function isSemverCompatible(requested, registered) {
  const [rMaj, rMin, rPat] = requested.split('.').map(Number);
  const [gMaj, gMin, gPat] = registered.split('.').map(Number);
  if (rMaj !== gMaj) return false;
  if (rMaj === 0) return rMin === gMin && gPat >= rPat;
  return gMin > rMin || (gMin === rMin && gPat >= rPat);
}

/** Confere regras internas de um registro de widget que o JSON Schema não compara. */
function widgetCrossCheck(widget) {
  const problems = [];
  for (const name of Object.keys(widget.props.style)) {
    if (widget.props.content[name]) problems.push(`prop nas duas abas: ${widget.id}.${name}`);
  }
  for (const [name, def] of Object.entries(widget.props.style)) {
    if (def.type === 'keyword' && def.default !== undefined && !def.options.includes(def.default)) {
      problems.push(`padrão fora de options: ${widget.id}.${name}`);
    }
  }
  const seen = new Set();
  for (const ex of widget.examples) {
    if (seen.has(ex.id)) problems.push(`exemplo com id repetido: ${widget.id}.${ex.id}`);
    seen.add(ex.id);
    for (const key of Object.keys(ex.props ?? {})) {
      if (!widget.props.style[key]) problems.push(`prop de exemplo fora da aba Estilo: ${widget.id}.${ex.id}.${key}`);
    }
    for (const key of Object.keys(ex.content ?? {})) {
      if (!widget.props.content[key]) problems.push(`conteúdo de exemplo fora da aba Conteúdo: ${widget.id}.${ex.id}.${key}`);
    }
  }
  return problems;
}

/** Confere um nó de árvore (de layout ou template) contra os registros de widgets e templates. */
function checkTreeAgainstRegistries(tree, originLabel, widgetMap, templateMap) {
  const problems = [];
  walkLayout(tree, (node) => {
    if (node.nodeType === 'widget') {
      const reg = widgetMap.get(node.widget.id);
      if (!reg) {
        problems.push(`${originLabel}: widget sem registro: ${node.id} -> ${node.widget.id}`);
        return;
      }
      if (!isSemverCompatible(node.widget.version, reg.version)) {
        problems.push(`${originLabel}: versão incompatível em ${node.id}: pede ${node.widget.version}, registro tem ${reg.version}`);
      }
      for (const [propName, propVal] of Object.entries(node.props ?? {})) {
        const def = reg.props.style[propName];
        if (!def) {
          problems.push(`${originLabel}: prop fora da aba Estilo: ${node.id}.${propName}`);
          continue;
        }
        if (def.type === 'boolean' && typeof propVal !== 'boolean') {
          problems.push(`${originLabel}: tipo inválido em ${node.id}.${propName} (esperado boolean)`);
        }
        if (def.type === 'number' && typeof propVal !== 'number') {
          problems.push(`${originLabel}: tipo inválido em ${node.id}.${propName} (esperado number)`);
        }
        if (def.type === 'keyword' && (typeof propVal !== 'string' || !def.options.includes(propVal))) {
          problems.push(`${originLabel}: valor fora de options em ${node.id}.${propName}: ${propVal}`);
        }
      }
      for (const bindName of Object.keys(node.bindings ?? {})) {
        if (!reg.props.content[bindName]) {
          problems.push(`${originLabel}: ligação fora da aba Conteúdo: ${node.id}.${bindName}`);
        }
      }
      if (node.loop?.card?.template) {
        const ref = node.loop.card.template;
        const tpl = templateMap.get(ref.id);
        if (!tpl) problems.push(`${originLabel}: template de cartão sem registro: ${node.id} -> ${ref.id}`);
        else if (tpl.kind !== 'loop-card') problems.push(`${originLabel}: template ${ref.id} não é loop-card`);
        else if (ref.version && !isSemverCompatible(ref.version, tpl.version)) {
          problems.push(`${originLabel}: versão incompatível no template ${ref.id}`);
        }
      }
    }
    if (node.nodeType === 'template') {
      const ref = node.template;
      const tpl = templateMap.get(ref.id);
      if (!tpl) problems.push(`${originLabel}: template sem registro: ${node.id} -> ${ref.id}`);
      else if (ref.version && !isSemverCompatible(ref.version, tpl.version)) {
        problems.push(`${originLabel}: versão incompatível no template ${ref.id}`);
      }
    }
  });
  return problems;
}

/** Confere a integridade cruzada de layouts, widgets e templates. */
function registryCrossCheck({ layouts, widgets, templates }) {
  const problems = [];
  const widgetMap = new Map(widgets.map((doc) => [doc.id, doc]));
  const templateMap = new Map(templates.map((doc) => [doc.id, doc]));
  for (const widget of widgets) problems.push(...widgetCrossCheck(widget));
  for (const template of templates) {
    const seen = new Set();
    walkLayout(template.tree, (node) => {
      if (seen.has(node.id)) problems.push(`template ${template.id}: id repetido na árvore: ${node.id}`);
      seen.add(node.id);
      if (template.sampleContent) {
        for (const { where, binding } of nodeBindings(node)) {
          if (binding.source === 'content' && resolvePath(template.sampleContent.data, binding.path) === undefined) {
            problems.push(`template ${template.id}: sampleContent sem caminho ${binding.path} (${where})`);
          }
        }
      }
    });
    problems.push(...checkTreeAgainstRegistries(template.tree, `template:${template.id}`, widgetMap, templateMap));
  }
  for (const { name, doc } of layouts) {
    problems.push(...checkTreeAgainstRegistries(doc.tree, name, widgetMap, templateMap));
  }
  return problems;
}

test('widget e template compilam em modo estrito, fecham os objetos e descrevem toda propriedade', async () => {
  const { ajv: wAjv, validate: wValidate } = await widgetValidator();
  const { ajv: tAjv, validate: tValidate } = await templateValidator();
  assert.equal(typeof wValidate, 'function');
  assert.equal(typeof tValidate, 'function');
  const visit = (node, where) => {
    if (!node || typeof node !== 'object') return;
    if (node.type === 'object' && node.properties && Object.values(node.properties).some((value) => value !== true)) {
      assert.equal(node.additionalProperties, false, `${where} precisa ser fechado`);
    }
    for (const [key, value] of Object.entries(node.properties ?? {})) {
      if (value === true) continue;
      assert.ok(value.description || value.$ref, `${where}.${key} sem description`);
      visit(value, `${where}.${key}`);
    }
    for (const keyword of ['oneOf', 'anyOf']) (node[keyword] ?? []).forEach((entry, index) => visit(entry, `${where}.${keyword}[${index}]`));
    if (node.items) visit(node.items, `${where}[]`);
  };
  const wSchema = wAjv.getSchema(WIDGET_ID).schema;
  const tSchema = tAjv.getSchema(TEMPLATE_ID).schema;
  assert.equal(wSchema.additionalProperties, false, 'widget precisa fechar a raiz');
  assert.equal(tSchema.additionalProperties, false, 'template precisa fechar a raiz');
  assert.equal(tSchema.properties.tree.items.$ref, `${LAYOUT_ID}#/$defs/rootNode`, 'template precisa reutilizar rootNode do layout');
  visit(wSchema, 'widget.root');
  for (const [name, def] of Object.entries(wSchema.$defs)) {
    assert.ok(def.description, `widget.$defs.${name} sem description`);
    visit(def, `widget.${name}`);
  }
  visit(tSchema, 'template.root');
  for (const [name, def] of Object.entries(tSchema.$defs)) {
    assert.ok(def.description, `template.$defs.${name} sem description`);
    visit(def, `template.${name}`);
  }
});

test('os exemplos de widgets e templates são válidos e batem com todos os layouts de exemplo', async () => {
  const { validate: validateWidget } = await widgetValidator();
  const { validate: validateTemplate } = await templateValidator();
  const widgetList = await examples('widget');
  const templateList = await examples('template');
  const layoutList = await layoutExamples();
  assert.ok(widgetList.length >= 5, 'são esperados pelo menos cinco registros de widget');
  assert.ok(templateList.length >= 3, 'são esperados pelo menos três registros de template');
  for (const { name, doc } of widgetList) {
    assert.equal(validateWidget(doc), true, `widget ${name}: ${JSON.stringify(validateWidget.errors)}`);
  }
  for (const { name, doc } of templateList) {
    assert.equal(validateTemplate(doc), true, `template ${name}: ${JSON.stringify(validateTemplate.errors)}`);
  }
  const tplById = new Map(templateList.map(({ doc }) => [doc.id, doc]));
  assert.ok(tplById.get('header-site-principal')?.displayConditions?.include.some((r) => r.type === 'entire-site'));
  assert.ok(tplById.get('header-site-principal')?.displayConditions?.exclude?.some((r) => r.type === 'landings'));
  assert.ok(tplById.get('header-landing-reduzido')?.displayConditions?.include.some((r) => r.type === 'landings'));
  assert.equal(tplById.get('template-bloco-faq')?.sampleContent?.placeholder, true);
  assert.deepEqual(
    registryCrossCheck({
      layouts: layoutList,
      widgets: widgetList.map(({ doc }) => doc),
      templates: templateList.map(({ doc }) => doc),
    }),
    [],
  );
});

test('documentos inválidos de widget e template são recusados e a conferência cruzada pega referências quebradas', async () => {
  const { validate: validateWidget } = await widgetValidator();
  const { validate: validateTemplate } = await templateValidator();
  const widgetList = await examples('widget');
  const templateList = await examples('template');
  const layoutList = await layoutExamples();
  const planCard = widgetList.find(({ doc }) => doc.id === 'plan-card').doc;
  const imageWidget = widgetList.find(({ doc }) => doc.id === 'image').doc;
  const formWidget = widgetList.find(({ doc }) => doc.id === 'form').doc;
  const headerSite = templateList.find(({ doc }) => doc.id === 'header-site-principal').doc;
  const faqBlock = templateList.find(({ doc }) => doc.id === 'template-bloco-faq').doc;
  const edit = (base, mutate) => () => {
    const doc = structuredClone(base);
    mutate(doc);
    return doc;
  };
  const invalidWidgets = {
    'widget sem exemplo (lista vazia)': edit(planCard, (doc) => { doc.examples = []; }),
    'widget sem campo examples': edit(planCard, (doc) => { delete doc.examples; }),
    'prop de estilo com texto livre': edit(planCard, (doc) => {
      doc.props.style.customText = { type: 'string', label: 'Texto livre', required: false };
    }),
    'prop de estilo keyword sem options': edit(planCard, (doc) => {
      delete doc.props.style.tone.options;
    }),
    'prop de estilo keyword com frase nas opções': edit(planCard, (doc) => {
      doc.props.style.tone.options.push('cor especial com espaços');
    }),
    'prop de conteúdo media sem requireAlt': edit(imageWidget, (doc) => {
      delete doc.props.content.src.requireAlt;
    }),
    'origem kit sem kitId': edit(planCard, (doc) => {
      doc.origin = { source: 'kit' };
    }),
    'ilha React sem hydration': edit(formWidget, (doc) => {
      delete doc.component.hydration;
    }),
    'widget especial loop com id divergente': edit(planCard, (doc) => {
      doc.capabilities.special = 'loop';
    }),
    'campo desconhecido na raiz do widget': edit(planCard, (doc) => {
      doc.css = '.plan-card { color: red; }';
    }),
  };
  for (const [label, build] of Object.entries(invalidWidgets)) {
    assert.equal(validateWidget(build()), false, `widget deveria recusar: ${label}`);
  }
  const invalidTemplates = {
    'template de cabeçalho sem condição': edit(headerSite, (doc) => {
      delete doc.displayConditions;
    }),
    'condição com tipo desconhecido': edit(headerSite, (doc) => {
      doc.displayConditions.include = [{ type: 'tag', value: 'n8n' }];
    }),
    'template com CSS bruto no estilo': edit(headerSite, (doc) => {
      doc.tree[0].style.desktop.css = 'padding: 20px; background: #000';
    }),
    'template com declaração CSS num valor livre': edit(headerSite, (doc) => {
      doc.tree[0].style.desktop.background = { value: '#000; color: #fff' };
    }),
    'bloco da gaveta com displayConditions': edit(faqBlock, (doc) => {
      doc.displayConditions = { priority: 10, include: [{ type: 'entire-site' }] };
    }),
    'prefixo de rota sem curinga /*': edit(headerSite, (doc) => {
      doc.displayConditions.include = [{ type: 'route-prefix', prefix: '/docs/' }];
    }),
    'sampleContent sem marcação placeholder true': edit(faqBlock, (doc) => {
      doc.sampleContent.placeholder = false;
    }),
  };
  for (const [label, build] of Object.entries(invalidTemplates)) {
    assert.equal(validateTemplate(build()), false, `template deveria recusar: ${label}`);
  }

  const brokenLayout = structuredClone(layoutList.find(({ name }) => name === 'src/content/pages/index.layout.json'));
  const find = (doc, id) => {
    let hit;
    walkLayout(doc.tree, (node) => { if (node.id === id) hit = node; });
    return hit;
  };
  find(brokenLayout.doc, 'hero-titulo').widget.version = '2.0.0';
  find(brokenLayout.doc, 'hero-cta-planos').props.variant = 'inexistente';
  find(brokenLayout.doc, 'hero-lead').bindings.subtitulo = { source: 'content', path: 'hero.text' };
  find(brokenLayout.doc, 'ferramentas').template.id = 'template-inexistente';
  const crossErrors = registryCrossCheck({
    layouts: [brokenLayout],
    widgets: widgetList.map(({ doc }) => doc),
    templates: templateList.map(({ doc }) => doc),
  });
  assert.ok(crossErrors.some((msg) => msg.includes('versão incompatível em hero-titulo')), crossErrors.join('\n'));
  assert.ok(crossErrors.some((msg) => msg.includes('valor fora de options em hero-cta-planos.variant')), crossErrors.join('\n'));
  assert.ok(crossErrors.some((msg) => msg.includes('ligação fora da aba Conteúdo: hero-lead.subtitulo')), crossErrors.join('\n'));
  assert.ok(crossErrors.some((msg) => msg.includes('template sem registro: ferramentas -> template-inexistente')), crossErrors.join('\n'));
});

const IMAGE_ID = 'https://astrofy.promovaweb.com/contracts/1.0/image.schema.json';
const SHARED_ID = 'https://astrofy.promovaweb.com/contracts/1.0/shared.schema.json';
const STRUCTURED_DATA_ID = 'https://astrofy.promovaweb.com/contracts/1.0/structured-data.schema.json';
const EVENTS_ID = 'https://astrofy.promovaweb.com/contracts/1.0/events.schema.json';

/** Monta o Ajv em modo estrito com núcleo, layout e os quatro contratos do lote 7, e devolve os validadores. */
async function lote7Validators() {
  const ajv = new Ajv2020({ strict: true, allErrors: true });
  addFormats(ajv);
  for (const name of ['core', 'layout', 'image', 'shared', 'structured-data', 'events']) {
    ajv.addSchema(await readJson(path.join(contracts, `schemas/${name}.schema.json`)));
  }
  return {
    ajv,
    manifest: ajv.getSchema(IMAGE_ID),
    image: ajv.getSchema(`${IMAGE_ID}#/$defs/image`),
    shared: ajv.getSchema(SHARED_ID),
    rule: ajv.getSchema(STRUCTURED_DATA_ID),
    block: ajv.getSchema(`${STRUCTURED_DATA_ID}#/$defs/pageBlock`),
    events: ajv.getSchema(EVENTS_ID),
  };
}

/** Lê os itens compartilhados de exemplo em examples/shared/<tipo>/<id>.<idioma>.json, com o caminho que teriam no site. */
async function sharedExamples() {
  const dir = path.join(contracts, 'examples/shared');
  const list = [];
  for (const type of (await readdir(dir)).sort()) {
    for (const name of (await readdir(path.join(dir, type))).filter((file) => file.endsWith('.json')).sort()) {
      list.push({ name: `${type}/${name}`, site: `src/content/shared/${type}/${name}`, doc: await readJson(path.join(dir, type, name)) });
    }
  }
  return list;
}

/** Junta as specs de exemplo (núcleo, PAGESPEC e LANDINGSPEC) com o nome do arquivo. */
async function allSpecExamples() {
  return [...(await examples('core')), ...(await examples('pagespec')), ...(await examples('landingspec'))];
}

/** Procura objetos de imagem (com key sob originals/) num JSON e devolve o caminho de cada um. */
function findImages(data, prefix = '') {
  const found = [];
  if (Array.isArray(data)) data.forEach((value, index) => found.push(...findImages(value, prefix ? `${prefix}.${index}` : String(index))));
  else if (data && typeof data === 'object') {
    if (typeof data.key === 'string' && data.key.startsWith('originals/')) found.push({ path: prefix, image: data });
    else for (const [key, value] of Object.entries(data)) found.push(...findImages(value, prefix ? `${prefix}.${key}` : key));
  }
  return found;
}

/**
 * Confere os itens compartilhados: arquivo no caminho do tipo, id e idioma,
 * ids únicos por idioma, toda referência das specs e toda ligação shared de
 * layouts e templates apontando para um item que existe, com o caminho
 * resolvido dentro dele.
 */
function sharedCrossCheck({ items, specs, trees }) {
  const problems = [];
  const byId = new Map();
  for (const { site, doc } of items) {
    const expected = `src/content/shared/${doc.type}/${doc.id}.${doc.locale}.json`;
    if (site !== expected) problems.push(`item fora do caminho: ${site} (esperado ${expected})`);
    const key = `${doc.id}.${doc.locale}`;
    if (byId.has(key)) problems.push(`item com id repetido: ${key}`);
    byId.set(key, doc);
  }
  for (const { name, doc } of specs) {
    for (const ref of doc.content.sharedRefs ?? []) {
      if (!byId.has(`${ref}.${doc.defaultLocale}`)) problems.push(`${name}: sharedRef sem item: ${ref}`);
    }
  }
  for (const { name, tree } of trees) {
    walkLayout(tree, (node) => {
      for (const { where, binding } of nodeBindings(node)) {
        if (binding.source !== 'shared') continue;
        const item = byId.get(`${binding.ref}.pt-BR`);
        if (!item) problems.push(`${name}: ligação shared sem item: ${where} -> ${binding.ref}`);
        else if (binding.path && resolvePath(item, binding.path) === undefined) problems.push(`${name}: caminho ausente no item ${binding.ref}: ${binding.path}`);
      }
    });
  }
  return problems;
}

/**
 * Confere o manifesto de imagens contra o conteúdo: toda imagem do conteúdo
 * tem entrada com a mesma chave, o lugar em usedIn e o perfil em renditions;
 * todo usedIn aponta para uma imagem que existe; a conferência de peso bate
 * com o peso das variantes; as chaves não se repetem.
 */
function imageCrossCheck(manifest, sources) {
  const problems = [];
  const byKey = new Map();
  for (const entry of manifest.images) {
    if (byKey.has(entry.key)) problems.push(`chave repetida no manifesto: ${entry.key}`);
    byKey.set(entry.key, entry);
    for (const rendition of entry.renditions) {
      const over = rendition.variants.some((variant) => variant.bytes > rendition.maxBytes);
      if (over && rendition.weightCheck === 'pass') problems.push(`peso acima do perfil marcado como pass: ${entry.key} (${rendition.profile})`);
      if (!over && rendition.weightCheck === 'fail') problems.push(`weightCheck fail sem variante acima do peso: ${entry.key} (${rendition.profile})`);
    }
    for (const use of entry.usedIn) {
      const source = sources.get(use.file);
      const image = source && resolvePath(source, use.path);
      if (!image || image.key !== entry.key) problems.push(`usedIn sem a imagem: ${use.file} -> ${use.path}`);
    }
  }
  for (const [file, data] of sources) {
    for (const { path: where, image } of findImages(data)) {
      const entry = byKey.get(image.key);
      if (!entry) { problems.push(`imagem fora do manifesto: ${file} -> ${where}`); continue; }
      if (!entry.usedIn.some((use) => use.file === file && use.path === where && use.profile === image.usage)) problems.push(`usedIn não registra: ${file} -> ${where}`);
      if (!entry.renditions.some((rendition) => rendition.profile === image.usage)) problems.push(`perfil sem variantes: ${image.key} (${image.usage})`);
    }
  }
  return problems;
}

/** Percorre um mapa de propriedades de JSON-LD e chama visit(valor, dentroDeLista) para cada valor. */
function walkStructuredProperties(properties, visit, inList = false) {
  for (const value of Object.values(properties)) {
    visit(value, inList);
    if (value.type && value.properties) walkStructuredProperties(value.properties, visit, inList);
    if (value.each) {
      visit(value.each, inList);
      if (value.properties) walkStructuredProperties(value.properties, visit, true);
      if (value.value) visit(value.value, true);
    }
  }
}

/**
 * Confere o grafo montado por uma regra de coleção e um bloco structuredData:
 * ids únicos, referências e desligamentos para nós existentes, ligações
 * shared citadas na spec e resolvidas no item, content resolvida no conteúdo,
 * entry só com regra de coleção, item só dentro de lista mapeada, e todos os
 * tipos esperados da spec cobertos.
 */
function structuredDataCrossCheck({ spec, rule, block, content, shared }) {
  const problems = [];
  if (rule && spec.collection?.name !== rule.collection) problems.push('regra de outra coleção');
  if (rule && spec.route !== rule.route) problems.push('regra com rota diferente da spec');
  const ruleIds = new Set((rule?.nodes ?? []).map((node) => node.id));
  const disabled = new Set(block?.disable ?? []);
  for (const id of disabled) if (!ruleIds.has(id)) problems.push(`disable de nó inexistente: ${id}`);
  for (const extension of block?.extend ?? []) if (!ruleIds.has(extension.node)) problems.push(`extend de nó inexistente: ${extension.node}`);
  const nodes = [...(rule?.nodes ?? []).filter((node) => !disabled.has(node.id)), ...(block?.nodes ?? [])];
  const ids = new Set();
  for (const node of nodes) {
    if (ids.has(node.id)) problems.push(`nó com id repetido: ${node.id}`);
    ids.add(node.id);
  }
  const types = new Set();
  const sharedRefs = new Set(spec.content.sharedRefs ?? []);
  const check = (value, inList) => {
    if (value.nodes) for (const id of value.nodes) if (!ids.has(id)) problems.push(`referência a nó inexistente: ${id}`);
    if (value.type && value.properties) types.add(value.type);
    if (value.as) types.add(value.as);
    if (value.source === 'shared') {
      if (!sharedRefs.has(value.ref)) problems.push(`item compartilhado fora de sharedRefs: ${value.ref}`);
      const item = shared.get(value.ref);
      if (!item) problems.push(`item compartilhado sem arquivo: ${value.ref}`);
      else if (value.path && resolvePath(item, value.path) === undefined) problems.push(`caminho ausente no item ${value.ref}: ${value.path}`);
    }
    if (value.source === 'content' && (!content || resolvePath(content, value.path) === undefined)) problems.push(`ligação sem conteúdo: ${value.path}`);
    if (value.source === 'entry' && !rule) problems.push(`ligação entry fora de regra de coleção: ${value.field}`);
    if (value.source === 'item' && !inList) problems.push(`ligação item fora de lista mapeada: ${value.field}`);
  };
  for (const node of nodes) {
    types.add(node.type);
    walkStructuredProperties(node.properties, check);
  }
  for (const extension of block?.extend ?? []) walkStructuredProperties(extension.properties, check);
  for (const [locale, seo] of Object.entries(spec.seo)) {
    for (const type of seo.structuredDataTypes) if (!types.has(type)) problems.push(`tipo esperado sem nó em ${locale}: ${type}`);
  }
  return problems;
}

/**
 * Confere o catálogo de eventos: nomes e parâmetros únicos, toda conversão de
 * spec e todo formulário de layout com evento no catálogo, marcado como
 * conversão, com a mesma ação e, no clique externo, o domínio do destino.
 */
function eventsCrossCheck(catalog, { specs, layouts }) {
  const problems = [];
  const byName = new Map();
  for (const event of catalog.events) {
    if (byName.has(event.name)) problems.push(`evento repetido: ${event.name}`);
    byName.set(event.name, event);
    const params = new Set();
    for (const param of event.params) {
      if (params.has(param.name)) problems.push(`parâmetro repetido em ${event.name}: ${param.name}`);
      params.add(param.name);
    }
  }
  for (const { name, doc } of specs) {
    if (!doc.conversion) continue;
    const event = byName.get(doc.conversion.eventName);
    if (!event) { problems.push(`${name}: conversão sem evento no catálogo: ${doc.conversion.eventName}`); continue; }
    if (!event.conversion) problems.push(`${name}: evento ${event.name} não está marcado como conversão`);
    if (event.trigger.action !== doc.conversion.action) problems.push(`${name}: ação do evento ${event.name} difere da conversão`);
    if (doc.conversion.action === 'outbound-click' && !event.trigger.hosts.includes(new URL(doc.conversion.destination.url).hostname)) {
      problems.push(`${name}: domínio do destino fora de ${event.name}`);
    }
  }
  for (const { name, doc } of layouts) {
    walkLayout(doc.tree, (node) => {
      if (!node.form) return;
      const event = byName.get(node.form.conversion.eventName);
      if (!event) problems.push(`${name}: formulário sem evento no catálogo: ${node.id} -> ${node.form.conversion.eventName}`);
      else if (event.trigger.action !== 'form-submit') problems.push(`${name}: evento do formulário ${node.id} não dispara no envio`);
    });
  }
  return problems;
}

/** Confere que todo objeto com propriedades é fechado e que toda propriedade tem descrição. */
function assertClosedAndDescribed(schema, label) {
  const visit = (node, where) => {
    if (!node || typeof node !== 'object') return;
    if (node.type === 'object' && node.properties && Object.values(node.properties).some((value) => value !== true)) {
      assert.equal(node.additionalProperties, false, `${where} precisa ser fechado`);
    }
    for (const [key, value] of Object.entries(node.properties ?? {})) {
      if (value === true) continue;
      assert.ok(value.description || value.$ref, `${where}.${key} sem description`);
      visit(value, `${where}.${key}`);
    }
    for (const keyword of ['oneOf', 'anyOf', 'allOf']) (node[keyword] ?? []).forEach((entry, index) => visit(entry, `${where}.${keyword}[${index}]`));
    if (node.items) visit(node.items, `${where}[]`);
    if (node.additionalProperties && typeof node.additionalProperties === 'object') visit(node.additionalProperties, `${where}{}`);
  };
  visit(schema, `${label}.root`);
  for (const [name, def] of Object.entries(schema.$defs ?? {})) {
    assert.ok(def.description, `${label}.$defs.${name} sem description`);
    visit(def, `${label}.${name}`);
  }
}

/** Reúne os exemplos do lote 7 já com as fontes de conteúdo para as conferências cruzadas. */
async function lote7Fixtures() {
  const items = await sharedExamples();
  const specs = await allSpecExamples();
  const layouts = await layoutExamples();
  const templates = await examples('template');
  const manifest = await readJson(path.join(contracts, 'examples/images/images.json'));
  const catalog = await readJson(path.join(contracts, 'examples/events/events.json'));
  const rule = await readJson(path.join(contracts, 'examples/structured-data/blog.json'));
  const herdrfyBlock = await readJson(path.join(contracts, 'examples/structured-data/portal-herdrfy.block.json'));
  const sources = new Map();
  for (const { spec, contents } of layouts) {
    for (const [locale, content] of Object.entries(contents)) sources.set(spec.content.files[locale], content);
  }
  for (const { site, doc } of items) sources.set(site, doc);
  const sharedById = new Map(items.filter(({ doc }) => doc.locale === 'pt-BR').map(({ doc }) => [doc.id, doc]));
  return { items, specs, layouts, templates, manifest, catalog, rule, herdrfyBlock, sources, sharedById };
}

test('imagem, compartilhado, JSON-LD e eventos compilam em modo estrito, fecham os objetos e descrevem toda propriedade', async () => {
  const validators = await lote7Validators();
  for (const name of ['manifest', 'image', 'shared', 'rule', 'block', 'events']) assert.equal(typeof validators[name], 'function', `falta o validador ${name}`);
  const schemas = {
    image: validators.ajv.getSchema(IMAGE_ID).schema,
    shared: validators.ajv.getSchema(SHARED_ID).schema,
    'structured-data': validators.ajv.getSchema(STRUCTURED_DATA_ID).schema,
    events: validators.ajv.getSchema(EVENTS_ID).schema,
  };
  assert.equal(schemas.image.additionalProperties, false, 'o manifesto precisa fechar a raiz');
  assert.equal(schemas.events.additionalProperties, false, 'o catálogo de eventos precisa fechar a raiz');
  assert.equal(schemas['structured-data'].$ref, '#/$defs/collectionRule', 'a raiz do JSON-LD é a regra de coleção');
  assert.ok(schemas['structured-data'].$defs.pageBlock, 'falta o $def pageBlock');
  assert.ok(schemas.image.$defs.image, 'falta o $def image');
  for (const [label, schema] of Object.entries(schemas)) assertClosedAndDescribed(schema, label);
  for (const ref of schemas.shared.oneOf) {
    const def = schemas.shared.$defs[ref.$ref.split('/').pop()];
    assert.equal(def.additionalProperties, false, `${ref.$ref} precisa ser fechado`);
    for (const field of ['contractVersion', 'id', 'type', 'locale', 'label']) assert.ok(def.required.includes(field), `${ref.$ref} sem ${field} obrigatório`);
  }
});

test('os exemplos do lote 7 são válidos e batem com specs, layouts, templates e conteúdo', async () => {
  const validators = await lote7Validators();
  const fx = await lote7Fixtures();
  assert.ok(fx.items.length >= 10, 'são esperados pelo menos dez itens compartilhados');
  for (const { name, doc } of fx.items) assert.equal(validators.shared(doc), true, `shared ${name}: ${JSON.stringify(validators.shared.errors)}`);
  const types = new Set(fx.items.map(({ doc }) => doc.type));
  for (const type of ['plan', 'faq', 'testimonial', 'author', 'cta']) assert.ok(types.has(type), `falta item compartilhado do tipo ${type}`);
  const trees = [
    ...fx.layouts.map(({ name, doc }) => ({ name, tree: doc.tree })),
    ...fx.templates.map(({ name, doc }) => ({ name: `template:${name}`, tree: doc.tree })),
  ];
  assert.deepEqual(sharedCrossCheck({ items: fx.items, specs: fx.specs, trees }), []);

  assert.equal(validators.manifest(fx.manifest), true, `manifesto: ${JSON.stringify(validators.manifest.errors)}`);
  for (const [file, data] of fx.sources) {
    for (const { path: where, image } of findImages(data)) assert.equal(validators.image(image), true, `imagem ${file} -> ${where}: ${JSON.stringify(validators.image.errors)}`);
  }
  assert.ok([...fx.sources.values()].flatMap((data) => findImages(data)).length >= 4, 'são esperadas pelo menos quatro imagens no conteúdo');
  assert.deepEqual(imageCrossCheck(fx.manifest, fx.sources), []);

  assert.equal(validators.rule(fx.rule), true, `regra: ${JSON.stringify(validators.rule.errors)}`);
  const home = fx.layouts.find(({ name }) => name === 'src/content/pages/index.layout.json');
  const homeBlock = home.contents['pt-BR'].structuredData;
  assert.equal(validators.block(homeBlock), true, `bloco da home: ${JSON.stringify(validators.block.errors)}`);
  assert.equal(validators.block(fx.herdrfyBlock), true, `bloco do Herdrfy: ${JSON.stringify(validators.block.errors)}`);
  const spec = (file) => fx.specs.find(({ name, doc }) => name === file && doc.kind === 'page').doc;
  const pagespecs = await examples('pagespec');
  const byName = (file) => pagespecs.find(({ name }) => name === file).doc;
  assert.deepEqual(structuredDataCrossCheck({ spec: byName('colecao-blog-post.json'), rule: fx.rule, shared: fx.sharedById }), []);
  assert.deepEqual(structuredDataCrossCheck({ spec: byName('home.json'), block: homeBlock, content: home.contents['pt-BR'], shared: fx.sharedById }), []);
  assert.deepEqual(structuredDataCrossCheck({ spec: byName('portal-herdrfy.json'), block: fx.herdrfyBlock, shared: fx.sharedById }), []);
  assert.ok(spec('home.json'), 'a spec da home precisa existir nos exemplos');

  assert.equal(validators.events(fx.catalog), true, `eventos: ${JSON.stringify(validators.events.errors)}`);
  const categories = new Set(fx.catalog.events.map((event) => event.consent.category));
  assert.ok(categories.has('analytics') && categories.has('marketing'), 'o catálogo precisa ter eventos de análise e de marketing');
  assert.deepEqual(eventsCrossCheck(fx.catalog, { specs: fx.specs, layouts: fx.layouts }), []);
});

test('documentos inválidos do lote 7 são recusados e as conferências cruzadas pegam referências quebradas', async () => {
  const validators = await lote7Validators();
  const fx = await lote7Fixtures();
  const edit = (base, mutate) => () => {
    const doc = structuredClone(base);
    mutate(doc);
    return doc;
  };
  const author = fx.items.find(({ doc }) => doc.id === 'autor-luiz-eduardo').doc;
  const plan = fx.items.find(({ doc }) => doc.id === 'plano-founders').doc;
  const faq = fx.items.find(({ doc }) => doc.id === 'faq-home').doc;
  const image = author.avatar;
  const homeBlock = fx.layouts.find(({ name }) => name === 'src/content/pages/index.layout.json').contents['pt-BR'].structuredData;
  const cases = [
    ['image', 'imagem sem alt', edit(image, (doc) => { delete doc.alt; })],
    ['image', 'imagem com alt vazio sem decorative', edit(image, (doc) => { doc.alt = ''; })],
    ['image', 'imagem decorativa com alt preenchido', edit(image, (doc) => { doc.decorative = true; })],
    ['image', 'imagem com caminho local no lugar da chave do R2', edit(image, (doc) => { doc.key = '/luizeof2.jpg'; })],
    ['image', 'imagem com caminho de public/ no lugar da chave do R2', edit(image, (doc) => { doc.key = 'public/luizeof2.jpg'; })],
    ['image', 'imagem com foco e recorte ao mesmo tempo', edit(image, (doc) => { doc.focus = { x: 50, y: 50 }; })],
    ['image', 'imagem do Unsplash sem crédito', edit(image, (doc) => { doc.origin = { source: 'unsplash', photoId: 'QckxruozjRg' }; })],
    ['image', 'imagem gerada por IA sem modelo', edit(image, (doc) => { doc.origin = { source: 'ai-generated', provider: 'openai' }; })],
    ['manifest', 'variante em formato fora de AVIF e WebP', edit(fx.manifest, (doc) => { doc.images[0].renditions[0].variants[0].format = 'png'; })],
    ['manifest', 'variante local sem caminho', edit(fx.manifest, (doc) => { delete doc.images[0].renditions[0].variants[0].path; })],
    ['manifest', 'variante no R2 com caminho local', edit(fx.manifest, (doc) => { doc.images[2].renditions[0].variants[0].path = 'dist/_astro/x.avif'; })],
    ['manifest', 'original sem hash', edit(fx.manifest, (doc) => { delete doc.images[0].hash; })],
    ['shared', 'item compartilhado sem id', edit(plan, (doc) => { delete doc.id; })],
    ['shared', 'item compartilhado de tipo desconhecido', edit(plan, (doc) => { doc.type = 'banner'; })],
    ['shared', 'campo de outro tipo no plano', edit(plan, (doc) => { doc.quote = 'texto'; })],
    ['shared', 'plano sem preço estruturado', edit(plan, (doc) => { doc.price = 'R$ 2.190'; })],
    ['shared', 'FAQ sem perguntas', edit(faq, (doc) => { doc.items = []; })],
    ['shared', 'autor com avatar em caminho local', edit(author, (doc) => { doc.avatar = '/luizeof2.jpg'; })],
    ['rule', 'regra de JSON-LD com tipo desconhecido', edit(fx.rule, (doc) => { doc.nodes[0].type = 'BlogPost'; })],
    ['rule', 'regra com frase como valor fixo', edit(fx.rule, (doc) => { doc.nodes[0].properties.headline = { source: 'fixed', value: 'Um título copiado na regra' }; })],
    ['rule', 'regra sem rota dinâmica', edit(fx.rule, (doc) => { doc.route = '/blog/'; })],
    ['rule', 'propriedade com nome fora do camelCase', edit(fx.rule, (doc) => { doc.nodes[0].properties['Date-Published'] = { source: 'entry', field: 'data.pubDate' }; })],
    ['block', 'bloco com texto copiado no lugar da ligação', edit(homeBlock, (doc) => { doc.nodes[0].properties.name = 'Dois planos para aprender ao vivo'; })],
    ['block', 'lista mapeada com tipo e valor simples ao mesmo tempo', edit(homeBlock, (doc) => { doc.nodes[3].properties.mainEntity.value = { source: 'item', field: 'question' }; })],
    ['events', 'evento de marketing sem consentimento', edit(fx.catalog, (doc) => { delete doc.events.find((event) => event.consent.category === 'marketing').consent; })],
    ['events', 'evento que não espera o consentimento', edit(fx.catalog, (doc) => { doc.events[0].consent.waitForConsent = false; })],
    ['events', 'categoria de marketing concedida por padrão', edit(fx.catalog, (doc) => { doc.consent.categories.marketing.default = 'granted'; })],
    ['events', 'nome de evento fora do padrão', edit(fx.catalog, (doc) => { doc.events[0].name = 'InscricaoWebinar'; })],
    ['events', 'nome de evento com mais de 40 caracteres', edit(fx.catalog, (doc) => { doc.events[0].name = 'inscricao_no_webinar_developer_workspace_2026'; })],
    ['events', 'parâmetro com dado pessoal', edit(fx.catalog, (doc) => { doc.events[0].params.push({ name: 'email', type: 'string', description: 'E-mail do lead.', required: true, source: 'fixed', personalData: true }); })],
    ['events', 'parâmetro com prefixo reservado do GA4', edit(fx.catalog, (doc) => { doc.events[0].params[0].name = 'ga_formulario'; })],
    ['events', 'destino fora do GA4', edit(fx.catalog, (doc) => { doc.events[0].destinations = ['meta-pixel']; })],
    ['events', 'clique por classe de estilo', edit(fx.catalog, (doc) => { doc.events.find((event) => event.trigger.action === 'click').trigger.selector = '.btn-discord'; })],
    ['events', 'id do GA4 que não combina com o gtm', edit(fx.catalog, (doc) => { doc.ga4.id = 'G-ABC1234'; })],
  ];
  assert.ok(cases.length >= 12, 'são esperados pelo menos doze documentos inválidos');
  for (const [validator, label, build] of cases) {
    assert.equal(validators[validator](build()), false, `${validator} deveria recusar: ${label}`);
  }
  const decorative = edit(image, (doc) => { doc.decorative = true; doc.alt = ''; })();
  assert.equal(validators.image(decorative), true, 'imagem decorativa com alt vazio é válida');
  const unsplash = edit(image, (doc) => { delete doc.crop; doc.origin = { source: 'unsplash', photoId: 'QckxruozjRg' }; doc.credit = { author: 'Autor no Unsplash', license: 'Unsplash License' }; })();
  assert.equal(validators.image(unsplash), true, `imagem do Unsplash com crédito é válida: ${JSON.stringify(validators.image.errors)}`);

  const items = structuredClone(fx.items);
  items.find(({ doc }) => doc.id === 'faq-home').doc.id = 'faq-inicio';
  const brokenShared = sharedCrossCheck({ items, specs: fx.specs, trees: [] });
  assert.ok(brokenShared.includes('item fora do caminho: src/content/shared/faq/faq-home.pt-BR.json (esperado src/content/shared/faq/faq-inicio.pt-BR.json)'), brokenShared.join('\n'));
  assert.ok(brokenShared.some((msg) => msg.endsWith('sharedRef sem item: faq-home')), brokenShared.join('\n'));

  const manifest = structuredClone(fx.manifest);
  manifest.images[0].renditions[0].variants[0].bytes = 999999;
  manifest.images[1].usedIn.pop();
  manifest.images.splice(3, 1);
  assert.deepEqual(imageCrossCheck(manifest, fx.sources), [
    'peso acima do perfil marcado como pass: originals/discord/discord.png (capture)',
    'imagem fora do manifesto: src/content/landings/webinars/developer-workspace.pt-BR.json -> details.presenters.0.image',
    'usedIn não registra: src/content/shared/author/autor-luiz-eduardo.pt-BR.json -> avatar',
  ]);

  const pagespecs = await examples('pagespec');
  const homeSpec = pagespecs.find(({ name }) => name === 'home.json').doc;
  const blogSpec = pagespecs.find(({ name }) => name === 'colecao-blog-post.json').doc;
  const block = structuredClone(homeBlock);
  block.nodes.splice(3, 1);
  block.nodes[0].properties.itemListElement.nodes.push('plano-martech');
  block.nodes[1].properties.description = { source: 'shared', ref: 'cta-comercial', path: 'title' };
  block.nodes[2].properties.name = { source: 'entry', field: 'data.title' };
  block.disable = ['artigo'];
  assert.deepEqual(structuredDataCrossCheck({ spec: homeSpec, block, content: { plans: { title: 'x' } }, shared: fx.sharedById }), [
    'disable de nó inexistente: artigo',
    'referência a nó inexistente: plano-martech',
    'item compartilhado fora de sharedRefs: cta-comercial',
    'ligação entry fora de regra de coleção: data.title',
    'tipo esperado sem nó em pt-BR: FAQPage',
  ]);
  const rule = structuredClone(fx.rule);
  rule.nodes.pop();
  rule.nodes[1].properties.name = { source: 'item', field: 'name' };
  assert.deepEqual(structuredDataCrossCheck({ spec: blogSpec, rule, shared: fx.sharedById }), [
    'ligação item fora de lista mapeada: name',
    'tipo esperado sem nó em pt-BR: BreadcrumbList',
  ]);

  const catalog = structuredClone(fx.catalog);
  catalog.events = catalog.events.filter((event) => event.name !== 'inscricao_webinar');
  catalog.events.find((event) => event.name === 'contato_founders').trigger.hosts = ['wa.me'];
  catalog.events.find((event) => event.name === 'inscricao_imersao_luma').conversion = false;
  assert.deepEqual(eventsCrossCheck(catalog, { specs: fx.specs, layouts: fx.layouts }), [
    'aula-aberta-founders.json: domínio do destino fora de contato_founders',
    'imersao-ia-aplicada-a-operacao.json: evento inscricao_imersao_luma não está marcado como conversão',
    'webinar-developer-workspace.json: conversão sem evento no catálogo: inscricao_webinar',
    'src/content/landings/webinars/developer-workspace.layout.json: formulário sem evento no catálogo: inscricao-formulario -> inscricao_webinar',
  ]);
});

const ASTROFY_TOML_ID = 'https://astrofy.promovaweb.com/contracts/1.0/astrofy-toml.schema.json';
const D1_SUITE_ID = 'https://astrofy.promovaweb.com/contracts/1.0/d1-suite.schema.json';
const D1_SITE_ID = 'https://astrofy.promovaweb.com/contracts/1.0/d1-site.schema.json';

/** Monta o Ajv em modo estrito com núcleo, imagem, astrofy.toml e os dois manifestos de D1. */
async function lote8Validators() {
  const ajv = new Ajv2020({ strict: true, allErrors: true });
  addFormats(ajv);
  for (const file of [
    'schemas/core.schema.json',
    'schemas/layout.schema.json',
    'schemas/image.schema.json',
    'schemas/astrofy-toml.schema.json',
    'schemas/d1-suite.schema.json',
    'schemas/d1-site.schema.json',
  ]) {
    ajv.addSchema(await readJson(path.join(contracts, file)));
  }
  return {
    ajv,
    toml: ajv.getSchema(ASTROFY_TOML_ID),
    d1Suite: ajv.getSchema(D1_SUITE_ID),
    d1Site: ajv.getSchema(D1_SITE_ID),
  };
}

/**
 * Interpreta o subconjunto de TOML usado nos exemplos de astrofy.toml (tabelas,
 * arrays de tabelas, strings, inteiros, booleanos e arrays inline) sem exigir
 * dependência externa.
 */
function parseSimpleToml(source) {
  const result = {};
  let current = result;
  const parseValue = (raw) => {
    const trimmed = raw.trim();
    if (trimmed === 'true') return true;
    if (trimmed === 'false') return false;
    if (/^-?[0-9]+$/.test(trimmed)) return Number.parseInt(trimmed, 10);
    if (trimmed.startsWith('"') && trimmed.endsWith('"')) return JSON.parse(trimmed);
    if (trimmed.startsWith('[') && trimmed.endsWith(']')) {
      const inner = trimmed.slice(1, -1).trim();
      if (!inner) return [];
      const items = [];
      let buf = '';
      let inString = false;
      for (let i = 0; i < inner.length; i += 1) {
        const ch = inner[i];
        if (ch === '"' && inner[i - 1] !== '\\') inString = !inString;
        if (ch === ',' && !inString) {
          items.push(parseValue(buf));
          buf = '';
        } else {
          buf += ch;
        }
      }
      if (buf.trim()) items.push(parseValue(buf));
      return items;
    }
    throw new Error(`Valor TOML não suportado: ${trimmed}`);
  };
  const ensurePath = (parts) => {
    let cursor = result;
    for (const part of parts) {
      if (!(part in cursor)) cursor[part] = {};
      cursor = cursor[part];
    }
    return cursor;
  };
  for (const rawLine of source.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    if (line.startsWith('[[') && line.endsWith(']]')) {
      const parts = line.slice(2, -2).trim().split('.');
      const parent = ensurePath(parts.slice(0, -1));
      const key = parts[parts.length - 1];
      if (!Array.isArray(parent[key])) parent[key] = [];
      const item = {};
      parent[key].push(item);
      current = item;
      continue;
    }
    if (line.startsWith('[') && line.endsWith(']')) {
      current = ensurePath(line.slice(1, -1).trim().split('.'));
      continue;
    }
    const eq = line.indexOf('=');
    if (eq === -1) throw new Error(`Linha TOML inválida: ${line}`);
    const key = line.slice(0, eq).trim();
    const value = line.slice(eq + 1);
    current[key] = parseValue(value);
  }
  return result;
}

/**
 * Confere relações do astrofy.toml que o schema não compara entre campos:
 * idioma padrão listado, URL compatível com domínio, perfis e maxBytes
 * compatíveis com o manifesto de imagens e id do GA4 igual ao catálogo de eventos.
 */
function astrofyTomlCrossCheck(config, { manifest, catalog } = {}) {
  const problems = [];
  if (!config.site.locales.includes(config.site.defaultLocale)) {
    problems.push('site.defaultLocale fora de site.locales');
  }
  if (new URL(config.site.url).hostname !== config.site.domain) {
    problems.push('site.url não corresponde a site.domain');
  }
  if (manifest) {
    for (const entry of manifest.images) {
      for (const rendition of entry.renditions) {
        const profile = config.images.profiles[rendition.profile];
        if (!profile) {
          problems.push(`perfil ausente no astrofy.toml: ${rendition.profile}`);
        } else if (profile.maxBytes !== rendition.maxBytes) {
          problems.push(`maxBytes divergente no perfil ${rendition.profile}: toml=${profile.maxBytes}, manifesto=${rendition.maxBytes}`);
        }
      }
    }
  }
  if (catalog && config.integrations.ga4.enabled && config.integrations.ga4.measurementId !== catalog.ga4.id) {
    problems.push(`ga4.measurementId difere de events.json: ${config.integrations.ga4.measurementId} != ${catalog.ga4.id}`);
  }
  return problems;
}

/**
 * Confere integridade relacional de um manifesto de tabelas D1: nomes únicos
 * de tabelas, colunas e índices, colunas declaradas em chaves e índices, e
 * chaves estrangeiras apontando para tabela e coluna existentes no mesmo banco.
 */
function d1ManifestCrossCheck(manifest) {
  const problems = [];
  const tables = new Map();
  const indexNames = new Set();
  for (const table of manifest.tables) {
    if (tables.has(table.name)) problems.push(`tabela repetida: ${table.name}`);
    const cols = new Set();
    for (const col of table.columns) {
      if (cols.has(col.name)) problems.push(`coluna repetida em ${table.name}: ${col.name}`);
      cols.add(col.name);
    }
    tables.set(table.name, cols);
  }
  for (const table of manifest.tables) {
    const cols = tables.get(table.name);
    for (const colName of table.primaryKey ?? []) {
      if (!cols.has(colName)) problems.push(`primaryKey aponta para coluna inexistente em ${table.name}: ${colName}`);
    }
    for (const group of table.uniqueConstraints ?? []) {
      for (const colName of group) {
        if (!cols.has(colName)) problems.push(`uniqueConstraint aponta para coluna inexistente em ${table.name}: ${colName}`);
      }
    }
    for (const idx of table.indexes) {
      if (indexNames.has(idx.name)) problems.push(`índice repetido no banco: ${idx.name}`);
      indexNames.add(idx.name);
      for (const colName of idx.columns) {
        if (!cols.has(colName)) problems.push(`índice ${idx.name} aponta para coluna inexistente em ${table.name}: ${colName}`);
      }
    }
    for (const col of table.columns) {
      if (!col.references) continue;
      const targetCols = tables.get(col.references.table);
      if (!targetCols) {
        problems.push(`chave estrangeira em ${table.name}.${col.name} para tabela inexistente: ${col.references.table}`);
      } else if (!targetCols.has(col.references.column)) {
        problems.push(`chave estrangeira em ${table.name}.${col.name} para coluna inexistente: ${col.references.table}.${col.references.column}`);
      }
    }
  }
  return problems;
}

test('astrofy.toml e os dois manifestos de D1 compilam em modo estrito, fecham os objetos e descrevem toda propriedade', async () => {
  const validators = await lote8Validators();
  for (const name of ['toml', 'd1Suite', 'd1Site']) {
    assert.equal(typeof validators[name], 'function', `falta o validador ${name}`);
  }
  const schemas = {
    'astrofy-toml': validators.ajv.getSchema(ASTROFY_TOML_ID).schema,
    'd1-suite': validators.ajv.getSchema(D1_SUITE_ID).schema,
    'd1-site': validators.ajv.getSchema(D1_SITE_ID).schema,
  };
  for (const [label, schema] of Object.entries(schemas)) {
    assert.equal(schema.additionalProperties, false, `${label} precisa fechar a raiz`);
    assertClosedAndDescribed(schema, label);
  }
});

test('exemplos de astrofy.toml, manifestos D1, SQL gerado e execução em node:sqlite são válidos e coerentes', async () => {
  const validators = await lote8Validators();
  const { generateSql } = await import('../contracts/d1/generate-sql.mjs');

  for (const base of ['promovaweb', 'astrofy-example']) {
    const tomlRaw = await readFile(path.join(contracts, `examples/astrofy-toml/${base}.toml`), 'utf8');
    const parsed = parseSimpleToml(tomlRaw);
    const companion = await readJson(path.join(contracts, `examples/astrofy-toml/${base}.toml.json`));
    const { $schema: _ignored, ...companionWithoutSchema } = companion;
    assert.deepEqual(parsed, companionWithoutSchema, `${base}.toml diverge de ${base}.toml.json`);
    assert.equal(validators.toml(parsed), true, `${base}.toml inválido: ${JSON.stringify(validators.toml.errors)}`);
    assert.equal(validators.toml(companion), true, `${base}.toml.json inválido: ${JSON.stringify(validators.toml.errors)}`);
  }

  const promovaweb = parseSimpleToml(await readFile(path.join(contracts, 'examples/astrofy-toml/promovaweb.toml'), 'utf8'));
  const manifest = await readJson(path.join(contracts, 'examples/images/images.json'));
  const catalog = await readJson(path.join(contracts, 'examples/events/events.json'));
  assert.deepEqual(astrofyTomlCrossCheck(promovaweb, { manifest, catalog }), []);

  const astrofyExample = parseSimpleToml(await readFile(path.join(contracts, 'examples/astrofy-toml/astrofy-example.toml'), 'utf8'));
  assert.deepEqual(astrofyTomlCrossCheck(astrofyExample), []);

  let sqliteModule = null;
  try {
    sqliteModule = await import('node:sqlite');
  } catch {
    sqliteModule = null;
  }

  for (const [kind, validator] of [['suite', validators.d1Suite], ['site', validators.d1Site]]) {
    const d1Manifest = await readJson(path.join(contracts, `d1/${kind}.tables.json`));
    assert.equal(validator(d1Manifest), true, `d1/${kind}.tables.json inválido: ${JSON.stringify(validator.errors)}`);
    assert.deepEqual(d1ManifestCrossCheck(d1Manifest), []);
    const expectedSql = generateSql(d1Manifest);
    // O checkout do Windows pode trocar LF por CRLF; a comparação ignora a quebra de linha.
    const versionedSql = (await readFile(path.join(contracts, `d1/${kind}.sql`), 'utf8')).replace(/\r\n/g, '\n');
    assert.equal(versionedSql, expectedSql, `d1/${kind}.sql diverge do SQL gerado a partir de ${kind}.tables.json`);
    if (sqliteModule?.DatabaseSync) {
      const db = new sqliteModule.DatabaseSync(':memory:');
      try {
        db.exec(versionedSql);
        const created = db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' ORDER BY name").all().map((row) => row.name);
        const expectedTables = d1Manifest.tables.map((t) => t.name).sort();
        assert.deepEqual(created, expectedTables, `tabelas criadas em memória para ${kind} diferem do manifesto`);
      } finally {
        db.close();
      }
    }
  }
});

test('documentos inválidos do lote 8 são recusados e as conferências cruzadas pegam desvios', async () => {
  const validators = await lote8Validators();
  const promovaweb = await readJson(path.join(contracts, 'examples/astrofy-toml/promovaweb.toml.json'));
  const suiteManifest = await readJson(path.join(contracts, 'd1/suite.tables.json'));
  const siteManifest = await readJson(path.join(contracts, 'd1/site.tables.json'));
  const imagesManifest = await readJson(path.join(contracts, 'examples/images/images.json'));
  const eventsCatalog = await readJson(path.join(contracts, 'examples/events/events.json'));

  const edit = (base, mutate) => () => {
    const doc = structuredClone(base);
    mutate(doc);
    return doc;
  };

  const cases = [
    ['toml', 'token na raiz do astrofy.toml', edit(promovaweb, (doc) => { doc.token = 'cf-secret-token'; })],
    ['toml', 'apiKey dentro de cloudflare', edit(promovaweb, (doc) => { doc.cloudflare.apiKey = 'abc123'; })],
    ['toml', 'secret dentro de integrations.resend', edit(promovaweb, (doc) => { doc.integrations.resend.secret = 're_123'; })],
    ['toml', 'password dentro de integrations.dataforseo', edit(promovaweb, (doc) => { doc.integrations.dataforseo.password = 'segredo'; })],
    ['toml', 'perfil de imagem sem formatos', edit(promovaweb, (doc) => { doc.images.profiles.card.formats = []; })],
    ['toml', 'perfil de imagem com formato fora de avif e webp', edit(promovaweb, (doc) => { doc.images.profiles.card.formats = ['png']; })],
    ['toml', 'originais de imagem fora do R2', edit(promovaweb, (doc) => { doc.images.originals = 'local'; })],
    ['toml', 'mais de um agente simultâneo por site', edit(promovaweb, (doc) => { doc.limits.maxConcurrentAgents = 2; })],
    ['d1Suite', 'tabela sem chave primária no D1 da suíte', edit(suiteManifest, (doc) => { delete doc.tables[0].columns[0].primaryKey; })],
    ['d1Site', 'tabela sem chave primária no D1 do site', edit(siteManifest, (doc) => { delete doc.tables[0].columns[0].primaryKey; })],
    ['d1Site', 'tabela de spec no D1 do site (item 27)', edit(siteManifest, (doc) => { doc.tables.push({ name: 'pagespecs', purpose: 'Tentativa proibida de guardar spec no D1.', planItems: [27], columns: [{ name: 'id', type: 'TEXT', nullable: false, primaryKey: true, description: 'Id da spec.' }], indexes: [] }); })],
    ['d1Suite', 'tabela de layout no D1 da suíte (item 27)', edit(suiteManifest, (doc) => { doc.tables.push({ name: 'layouts', purpose: 'Tentativa proibida de guardar layout no D1.', planItems: [27], columns: [{ name: 'id', type: 'TEXT', nullable: false, primaryKey: true, description: 'Id do layout.' }], indexes: [] }); })],
    ['d1Suite', 'chave primária anulável', edit(suiteManifest, (doc) => { doc.tables[0].columns[0].nullable = true; })],
    ['d1Site', 'coluna com default literal e defaultExpr juntos', edit(siteManifest, (doc) => { doc.tables[0].columns[8].default = 'now'; })],
    ['d1Suite', 'D1 da suíte atribuído à conta do dono do site', edit(suiteManifest, (doc) => { doc.ownerAccount = 'site-owner'; })],
    ['d1Site', 'D1 do site marcado como database suite', edit(siteManifest, (doc) => { doc.database = 'suite'; })],
  ];

  assert.ok(cases.length >= 10, 'são esperados pelo menos dez documentos inválidos no lote 8');
  for (const [validator, label, build] of cases) {
    assert.equal(validators[validator](build()), false, `${validator} deveria recusar: ${label}`);
  }

  const brokenFk = edit(suiteManifest, (doc) => {
    doc.tables[2].columns[1].references = { table: 'tabela_fantasma', column: 'id' };
    doc.tables[0].indexes[0].columns = ['coluna_inexistente'];
  })();
  const fkProblems = d1ManifestCrossCheck(brokenFk);
  assert.ok(fkProblems.includes('chave estrangeira em user_passkeys.user_id para tabela inexistente: tabela_fantasma'), fkProblems.join('\n'));
  assert.ok(fkProblems.includes('índice idx_clients_status aponta para coluna inexistente em clients: coluna_inexistente'), fkProblems.join('\n'));

  const brokenToml = edit(promovaweb, (doc) => {
    delete doc.images.profiles.capture;
    doc.images.profiles.card.maxBytes = 99999;
    doc.integrations.ga4.measurementId = 'GTM-OUTRO01';
  })();
  const tomlProblems = astrofyTomlCrossCheck(brokenToml, { manifest: imagesManifest, catalog: eventsCatalog });
  assert.ok(tomlProblems.includes('perfil ausente no astrofy.toml: capture'), tomlProblems.join('\n'));
  assert.ok(tomlProblems.includes('maxBytes divergente no perfil card: toml=99999, manifesto=120000'), tomlProblems.join('\n'));
  assert.ok(tomlProblems.includes('ga4.measurementId difere de events.json: GTM-OUTRO01 != GTM-5D24GSW'), tomlProblems.join('\n'));
});
