/** Testa os contratos do Astrofy 1.0 (núcleo comum, PAGESPEC, LANDINGSPEC e SITEPEC): compila schemas, valida exemplos e recusa documentos inválidos. */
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
