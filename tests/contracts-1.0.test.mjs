/** Testa os contratos do Astrofy 1.0 (núcleo comum, PAGESPEC, LANDINGSPEC, SITEPEC e layout): compila schemas, valida exemplos e recusa documentos inválidos. */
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
