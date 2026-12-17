#!/usr/bin/env node
/**
 * Conferência cruzada de layouts, registros de widgets e templates de um site
 * Astrofy 1.0, sem o Astrofy Studio.
 *
 * O JSON Schema valida cada arquivo sozinho (use o validar-contrato.mjs da
 * skill astrofy para isso). Este script confere o que o schema não alcança e
 * que o `astrofy check` do Studio faz:
 *
 * - no layout: ids únicos na árvore, rota e tipo iguais aos da spec, ligações
 *   content presentes no conteúdo de todos os idiomas, ligações shared citadas
 *   em content.sharedRefs, ligações item só dentro de cartão de Loop, ligações
 *   entry só em rota dinâmica, prop em props e em bindings ao mesmo tempo,
 *   sectionType coerente com as expectedSections da PAGESPEC, formulário com o
 *   evento da conversão da LANDINGSPEC, showIf e etapas existentes;
 * - nos registros: prop nas duas abas, padrão fora das opções, exemplos com id
 *   repetido ou com props fora das abas;
 * - nos templates: ids únicos e sampleContent com todos os caminhos ligados;
 * - em instâncias de template com contentBase: ligações content do template
 *   presentes sob o prefixo, no conteúdo de cada idioma;
 * - em layouts e templates: widget e template existentes no registro, versão
 *   compatível, props da aba Estilo com tipo e opção válidos, ligações só em
 *   props da aba Conteúdo e cartão de Loop apontando para um loop-card.
 *
 * Uso, a partir da raiz do site:
 *   node conferir-layout.mjs [layout.json...] [--raiz <pasta>]
 *     [--spec <arquivo>] [--conteudo <idioma>=<arquivo>]...
 *     [--specs <pasta>]... [--widgets <pasta>]... [--templates <pasta>]...
 *     [--json]
 *
 * Sem layouts na linha de comando, confere todos os *.layout.json de
 * <raiz>/src/content. A spec de cada layout é a que aponta para ele em
 * content.layout, procurada em <raiz>/specs/pages, <raiz>/specs/landings e nas
 * pastas de --specs. Os registros vêm de todos os *.widget.json de <raiz>/src,
 * de <raiz>/src/content/templates e das pastas de --widgets e --templates.
 *
 * Códigos de saída: 0 sem problemas, 1 algum problema, 2 uso incorreto.
 * Usa só Node.js, sem dependências.
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';

/** Lê os argumentos da linha de comando. */
function parseArgs(argv) {
  const out = { layouts: [], root: process.cwd(), spec: null, contents: {}, specs: [], widgets: [], templates: [], json: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    const next = () => {
      const value = argv[(i += 1)];
      if (value === undefined) throw new Error(`falta o valor de ${arg}`);
      return value;
    };
    if (arg === '--raiz') out.root = path.resolve(next());
    else if (arg === '--spec') out.spec = next();
    else if (arg === '--conteudo') {
      const [locale, ...rest] = next().split('=');
      if (!locale || rest.length === 0) throw new Error('use --conteudo <idioma>=<arquivo>');
      out.contents[locale] = rest.join('=');
    } else if (arg === '--specs') out.specs.push(next());
    else if (arg === '--widgets') out.widgets.push(next());
    else if (arg === '--templates') out.templates.push(next());
    else if (arg === '--json') out.json = true;
    else if (arg === '--help' || arg === '-h') out.help = true;
    else if (arg.startsWith('--')) throw new Error(`opção desconhecida: ${arg}`);
    else out.layouts.push(arg);
  }
  return out;
}

/** Lê um JSON e devolve o objeto, ou lança erro com o caminho. */
function readJson(file) {
  try {
    return JSON.parse(readFileSync(file, 'utf8'));
  } catch (error) {
    throw new Error(`não foi possível ler ${file}: ${error.message}`);
  }
}

/** Lista arquivos de uma pasta, recursivamente, que atendem ao teste. */
function listFiles(dir, test, recursive = true) {
  if (!existsSync(dir) || !statSync(dir).isDirectory()) return [];
  const found = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name.startsWith('.')) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (recursive) found.push(...listFiles(full, test, recursive));
    } else if (test(entry.name)) found.push(full);
  }
  return found.sort();
}

/** Arquivo JSON de template: ignora registros de widget e layouts que estejam na mesma pasta. */
function isTemplateFile(name) {
  return name.endsWith('.json') && !name.endsWith('.widget.json') && !name.endsWith('.layout.json');
}

/** Resolve um caminho em notação de pontos num JSON; devolve undefined quando não existe. */
function resolvePath(data, dotted) {
  return dotted.split('.').reduce((node, key) => (node === undefined || node === null ? undefined : node[key]), data);
}

/** Percorre a árvore, inclusive os cartões de Loop desenhados no construtor. */
function walk(nodes, visit, context = { inLoopCard: false }) {
  for (const node of nodes) {
    visit(node, context);
    if (node.children) walk(node.children, visit, context);
    if (node.loop?.card?.root) walk([node.loop.card.root], visit, { inLoopCard: true });
  }
}

/** Junta as ligações de um nó: bindings, campos e mensagens do formulário, vídeo e vazio do Loop. */
function nodeBindings(node) {
  const list = Object.entries(node.bindings ?? {}).map(([prop, binding]) => ({ where: `${node.id}.${prop}`, binding }));
  if (node.form) {
    for (const field of node.form.fields ?? []) {
      for (const key of ['label', 'placeholder', 'help', 'options']) {
        if (field[key]) list.push({ where: `${node.id}.${field.name}.${key}`, binding: field[key] });
      }
      if (field.validation?.message) list.push({ where: `${node.id}.${field.name}.message`, binding: field.validation.message });
    }
    for (const step of node.form.steps ?? []) list.push({ where: `${node.id}.step.${step.id}`, binding: step.title });
    if (node.form.submitLabel) list.push({ where: `${node.id}.submitLabel`, binding: node.form.submitLabel });
    if (node.form.messages?.success) list.push({ where: `${node.id}.messages.success`, binding: node.form.messages.success });
    if (node.form.messages?.error) list.push({ where: `${node.id}.messages.error`, binding: node.form.messages.error });
  }
  if (node.video?.videoFrom) list.push({ where: `${node.id}.videoFrom`, binding: node.video.videoFrom });
  if (node.loop?.empty) list.push({ where: `${node.id}.empty`, binding: node.loop.empty });
  return list;
}

/** Confere o layout contra a spec dona e o conteúdo de cada idioma. */
function layoutCrossCheck(layout, { spec, contents }) {
  const problems = [];
  const seen = new Set();
  const sectionTypes = new Set();
  const dynamic = layout.route.includes('[');
  if (spec && spec.route !== layout.route) problems.push('rota do layout diferente da spec');
  if (spec && spec.kind !== layout.kind) problems.push('tipo do layout diferente da spec');
  walk(layout.tree, (node, { inLoopCard }) => {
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
      if (binding.source === 'shared' && spec && !(spec.content?.sharedRefs ?? []).includes(binding.ref)) {
        problems.push(`item compartilhado fora de sharedRefs: ${where} -> ${binding.ref}`);
      }
      if (binding.source === 'item' && !inLoopCard) problems.push(`ligação item fora de cartão de Loop: ${where}`);
      if (binding.source === 'entry' && !dynamic) problems.push(`ligação entry fora de modelo de coleção: ${where}`);
    }
    if (node.form && spec?.kind === 'landing' && node.form.conversion?.eventName !== spec.conversion?.eventName) {
      problems.push(`formulário com evento diferente da conversão: ${node.id}`);
    }
    if (node.form) {
      const names = new Set((node.form.fields ?? []).map((field) => field.name));
      const steps = new Set((node.form.steps ?? []).map((step) => step.id));
      for (const field of node.form.fields ?? []) {
        if (field.showIf && !names.has(field.showIf.field)) problems.push(`showIf aponta para campo inexistente: ${node.id}.${field.name}`);
        if (field.step && !steps.has(field.step)) problems.push(`etapa inexistente: ${node.id}.${field.name}`);
      }
    }
  });
  if (spec?.kind === 'page') {
    const expected = new Set((spec.expectedSections ?? []).map((section) => section.sectionType));
    for (const section of spec.expectedSections ?? []) {
      if (section.required && !sectionTypes.has(section.sectionType)) problems.push(`seção obrigatória ausente: ${section.sectionType}`);
    }
    for (const type of sectionTypes) {
      if (!expected.has(type)) problems.push(`sectionType fora das expectedSections: ${type}`);
    }
  }
  return problems;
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
  const content = widget.props?.content ?? {};
  const style = widget.props?.style ?? {};
  for (const name of Object.keys(style)) {
    if (content[name]) problems.push(`prop nas duas abas: ${widget.id}.${name}`);
  }
  for (const [name, def] of Object.entries(style)) {
    if (def.type === 'keyword' && def.default !== undefined && !def.options.includes(def.default)) {
      problems.push(`padrão fora de options: ${widget.id}.${name}`);
    }
  }
  const seen = new Set();
  for (const example of widget.examples ?? []) {
    if (seen.has(example.id)) problems.push(`exemplo com id repetido: ${widget.id}.${example.id}`);
    seen.add(example.id);
    for (const key of Object.keys(example.props ?? {})) {
      if (!style[key]) problems.push(`prop de exemplo fora da aba Estilo: ${widget.id}.${example.id}.${key}`);
    }
    for (const key of Object.keys(example.content ?? {})) {
      if (!content[key]) problems.push(`conteúdo de exemplo fora da aba Conteúdo: ${widget.id}.${example.id}.${key}`);
    }
  }
  if ((widget.examples ?? []).length === 0) problems.push(`widget sem exemplo: ${widget.id}`);
  return problems;
}

/** Confere uma árvore (de layout ou template) contra os registros de widgets e templates. */
function checkTreeAgainstRegistries(tree, label, widgetMap, templateMap) {
  const problems = [];
  walk(tree, (node) => {
    if (node.nodeType === 'widget') {
      const reg = widgetMap.get(node.widget.id);
      if (!reg) {
        problems.push(`${label}: widget sem registro: ${node.id} -> ${node.widget.id}`);
        return;
      }
      if (!isSemverCompatible(node.widget.version, reg.version)) {
        problems.push(`${label}: versão incompatível em ${node.id}: pede ${node.widget.version}, registro tem ${reg.version}`);
      }
      for (const [propName, propVal] of Object.entries(node.props ?? {})) {
        const def = reg.props.style[propName];
        if (!def) {
          problems.push(`${label}: prop fora da aba Estilo: ${node.id}.${propName}`);
          continue;
        }
        if (def.type === 'boolean' && typeof propVal !== 'boolean') problems.push(`${label}: tipo inválido em ${node.id}.${propName} (esperado boolean)`);
        if (def.type === 'number' && typeof propVal !== 'number') problems.push(`${label}: tipo inválido em ${node.id}.${propName} (esperado number)`);
        if (def.type === 'keyword' && (typeof propVal !== 'string' || !def.options.includes(propVal))) {
          problems.push(`${label}: valor fora de options em ${node.id}.${propName}: ${propVal}`);
        }
      }
      for (const bindName of Object.keys(node.bindings ?? {})) {
        if (!reg.props.content[bindName]) problems.push(`${label}: ligação fora da aba Conteúdo: ${node.id}.${bindName}`);
      }
      if (node.loop?.card?.template) {
        const ref = node.loop.card.template;
        const tpl = templateMap.get(ref.id);
        if (!tpl) problems.push(`${label}: template de cartão sem registro: ${node.id} -> ${ref.id}`);
        else if (tpl.kind !== 'loop-card') problems.push(`${label}: template ${ref.id} não é loop-card`);
        else if (ref.version && !isSemverCompatible(ref.version, tpl.version)) problems.push(`${label}: versão incompatível no template ${ref.id}`);
      }
    }
    if (node.nodeType === 'template') {
      const ref = node.template;
      const tpl = templateMap.get(ref.id);
      if (!tpl) problems.push(`${label}: template sem registro: ${node.id} -> ${ref.id}`);
      else if (ref.version && !isSemverCompatible(ref.version, tpl.version)) problems.push(`${label}: versão incompatível no template ${ref.id}`);
    }
  });
  return problems;
}

/** Confere ids e sampleContent de um template salvo. */
function templateCrossCheck(template) {
  const problems = [];
  const seen = new Set();
  walk(template.tree ?? [], (node) => {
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
  return problems;
}

/**
 * Confere as instâncias de template com contentBase: cada ligação content da
 * árvore do template precisa existir sob o prefixo, no conteúdo de cada idioma
 * da rota. Esta conferência vai além do teste dos contratos e acompanha a
 * descrição de contentBase no layout.schema.json.
 */
function contentBaseCheck(layout, { contents, templateMap }) {
  const problems = [];
  walk(layout.tree, (node) => {
    if (node.nodeType !== 'template' || !node.contentBase) return;
    const tpl = templateMap.get(node.template.id);
    if (!tpl) return;
    walk(tpl.tree ?? [], (inner) => {
      for (const { where, binding } of nodeBindings(inner)) {
        if (binding.source !== 'content') continue;
        const full = `${node.contentBase}.${binding.path}`;
        for (const [locale, content] of Object.entries(contents)) {
          if (resolvePath(content, full) === undefined) problems.push(`ligação do template sem conteúdo em ${locale}: ${node.id} (${where}) -> ${full}`);
        }
      }
    });
  });
  return problems;
}

/** Caminho em barras normais, relativo à raiz do site. */
function relative(root, file) {
  return path.relative(root, path.resolve(file)).split(path.sep).join('/');
}

/** Executa a conferência e devolve { problems, warnings, checked }. */
function run(options) {
  const { root } = options;
  const problems = [];
  const warnings = [];
  const fromRoot = (file) => (path.isAbsolute(file) ? file : path.resolve(file));

  const widgetFiles = [
    ...listFiles(path.join(root, 'src'), (name) => name.endsWith('.widget.json')),
    ...options.widgets.flatMap((dir) => listFiles(fromRoot(dir), (name) => name.endsWith('.widget.json'))),
  ];
  const templateFiles = [
    ...listFiles(path.join(root, 'src', 'content', 'templates'), isTemplateFile, false),
    ...options.templates.flatMap((dir) => listFiles(fromRoot(dir), isTemplateFile, false)),
  ];
  const widgetMap = new Map();
  for (const file of widgetFiles) {
    const doc = readJson(file);
    if (widgetMap.has(doc.id)) problems.push(`widget registrado duas vezes: ${doc.id}`);
    widgetMap.set(doc.id, doc);
    problems.push(...widgetCrossCheck(doc));
  }
  const templateMap = new Map();
  for (const file of templateFiles) {
    const doc = readJson(file);
    if (templateMap.has(doc.id)) problems.push(`template registrado duas vezes: ${doc.id}`);
    templateMap.set(doc.id, doc);
    problems.push(...templateCrossCheck(doc));
  }
  const registries = widgetMap.size > 0;
  if (!registries) warnings.push('nenhum registro de widget encontrado: a conferência contra o registro ficou de fora (use --widgets)');
  else {
    for (const doc of templateMap.values()) problems.push(...checkTreeAgainstRegistries(doc.tree ?? [], `template:${doc.id}`, widgetMap, templateMap));
  }

  const specFiles = [
    ...listFiles(path.join(root, 'specs', 'pages'), (name) => name.endsWith('.json')),
    ...listFiles(path.join(root, 'specs', 'landings'), (name) => name.endsWith('.json')),
    ...options.specs.flatMap((dir) => listFiles(fromRoot(dir), (name) => name.endsWith('.json'))),
  ];
  const specs = specFiles.map(readJson);
  const layouts = options.layouts.length > 0
    ? options.layouts.map(fromRoot)
    : listFiles(path.join(root, 'src', 'content'), (name) => name.endsWith('.layout.json'));
  if (options.spec && layouts.length !== 1) throw new Error('--spec vale para um layout só');
  if (Object.keys(options.contents).length > 0 && layouts.length !== 1) throw new Error('--conteudo vale para um layout só');

  for (const file of layouts) {
    const rel = relative(root, file);
    const doc = readJson(file);
    const spec = options.spec ? readJson(fromRoot(options.spec)) : specs.find((candidate) => candidate.content?.layout === rel);
    if (!spec) warnings.push(`${rel}: nenhuma spec aponta para este layout; rota, sectionType, sharedRefs e evento ficaram sem conferir`);
    const contents = {};
    if (Object.keys(options.contents).length > 0) {
      for (const [locale, contentFile] of Object.entries(options.contents)) contents[locale] = readJson(fromRoot(contentFile));
    } else {
      for (const [locale, contentFile] of Object.entries(spec?.content?.files ?? {})) {
        const full = path.join(root, contentFile);
        if (existsSync(full)) contents[locale] = readJson(full);
        else problems.push(`${rel}: conteúdo ausente em ${locale}: ${contentFile}`);
      }
    }
    for (const problem of layoutCrossCheck(doc, { spec, contents })) problems.push(`${rel}: ${problem}`);
    for (const problem of contentBaseCheck(doc, { contents, templateMap })) problems.push(`${rel}: ${problem}`);
    if (registries) problems.push(...checkTreeAgainstRegistries(doc.tree, rel, widgetMap, templateMap));
  }
  return { problems, warnings, checked: { layouts: layouts.length, widgets: widgetMap.size, templates: templateMap.size, specs: specs.length } };
}

const HELP = `Uso: node conferir-layout.mjs [layout.json...] [--raiz <pasta>] [--spec <arquivo>]
  [--conteudo <idioma>=<arquivo>]... [--specs <pasta>]... [--widgets <pasta>]...
  [--templates <pasta>]... [--json]`;

let options;
try {
  options = parseArgs(process.argv.slice(2));
} catch (error) {
  console.error(error.message);
  console.error(HELP);
  process.exit(2);
}
if (options.help) {
  console.log(HELP);
  process.exit(0);
}
let result;
try {
  result = run(options);
} catch (error) {
  console.error(error.message);
  process.exit(2);
}
if (options.json) {
  console.log(JSON.stringify({ ok: result.problems.length === 0, ...result }, null, 2));
} else {
  const { checked } = result;
  console.log(`conferidos: ${checked.layouts} layout(s), ${checked.widgets} widget(s), ${checked.templates} template(s), ${checked.specs} spec(s)`);
  for (const warning of result.warnings) console.log(`aviso     ${warning}`);
  for (const problem of result.problems) console.log(`problema  ${problem}`);
  if (result.problems.length === 0) console.log('sem problemas na conferência cruzada');
}
process.exit(result.problems.length === 0 ? 0 : 1);
