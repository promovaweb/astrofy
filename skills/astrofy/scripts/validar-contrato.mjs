#!/usr/bin/env node
/**
 * Valida arquivos de um site Astrofy 1.0 contra os JSON Schemas dos
 * contratos, sem o Astrofy Studio.
 *
 * Uso:
 *   node validar-contrato.mjs <arquivo...> [--schemas <pasta>] [--contrato <nome>] [--json]
 *
 * - A pasta dos schemas vem de --schemas, da variável ASTROFY_CONTRACTS ou,
 *   por padrão, de .astrofy/contracts/schemas na pasta atual.
 * - O contrato de cada arquivo é deduzido pelo caminho; --contrato força um
 *   nome (por exemplo pagespec ou astrofy-toml) para todos os arquivos.
 * - Arquivos .toml são lidos com smol-toml antes da validação.
 * - As dependências (ajv, ajv-formats e smol-toml) são procuradas no projeto,
 *   em .astrofy/tools e ao lado deste script.
 *
 * Códigos de saída: 0 tudo válido, 1 algum arquivo inválido ou sem contrato,
 * 2 uso incorreto, 3 dependência ou pasta de schemas ausente.
 */
import { createRequire } from 'node:module';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const cwd = process.cwd();

/** Lê os argumentos da linha de comando. */
function parseArgs(argv) {
  const out = { files: [], schemas: null, contract: null, json: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--schemas') out.schemas = argv[(i += 1)];
    else if (arg === '--contrato') out.contract = argv[(i += 1)];
    else if (arg === '--json') out.json = true;
    else if (arg === '--help' || arg === '-h') out.help = true;
    else if (arg.startsWith('--')) throw new Error(`opção desconhecida: ${arg}`);
    else out.files.push(arg);
  }
  return out;
}

/** Carrega um módulo procurando no projeto, em .astrofy/tools e ao lado do script. */
function load(name) {
  const bases = [
    path.join(cwd, 'package.json'),
    path.join(cwd, '.astrofy', 'tools', 'package.json'),
    path.join(scriptDir, 'package.json'),
  ];
  for (const base of bases) {
    try {
      return createRequire(base)(name);
    } catch {
      // tenta a próxima base
    }
  }
  return null;
}

/** Deduz o contrato pelo caminho do arquivo. */
function inferContract(file) {
  const p = file.split(path.sep).join('/');
  const base = path.posix.basename(p);
  if (base.endsWith('.toml')) return 'astrofy-toml';
  if (/(^|\/)specs\/pages\/.+\.json$/.test(p)) return 'pagespec';
  if (/(^|\/)specs\/landings\/.+\.json$/.test(p)) return 'landingspec';
  if (/(^|\/)specs\/tasks\/[^/]+\.json$/.test(p)) return 'sitepec';
  if (base.endsWith('.layout.json')) return 'layout';
  if (base.endsWith('.widget.json')) return 'widget';
  if (/(^|\/)src\/content\/templates\/[^/]+\.json$/.test(p)) return 'template';
  if (/(^|\/)src\/content\/shared\/.+\.json$/.test(p)) return 'shared';
  if (/(^|\/)src\/content\/structured-data\/[^/]+\.json$/.test(p)) return 'structured-data';
  if (/(^|\/)src\/content\/events\.json$/.test(p)) return 'events';
  if (/(^|\/)\.astrofy\/images\.json$/.test(p)) return 'image';
  return null;
}

/** Lê o documento em JSON ou TOML. */
function readDocument(file, toml) {
  const text = readFileSync(file, 'utf8');
  if (file.endsWith('.toml')) {
    if (!toml) throw new Error('smol-toml não encontrado para ler TOML');
    return toml.parse(text);
  }
  return JSON.parse(text);
}

function main() {
  let args;
  try {
    args = parseArgs(process.argv.slice(2));
  } catch (error) {
    console.error(error.message);
    process.exit(2);
  }
  if (args.help || args.files.length === 0) {
    console.error('uso: node validar-contrato.mjs <arquivo...> [--schemas <pasta>] [--contrato <nome>] [--json]');
    process.exit(args.help ? 0 : 2);
  }

  const schemasDir = path.resolve(
    args.schemas || process.env.ASTROFY_CONTRACTS || path.join(cwd, '.astrofy', 'contracts', 'schemas'),
  );
  if (!existsSync(schemasDir)) {
    console.error(`pasta de schemas não encontrada: ${schemasDir}`);
    process.exit(3);
  }

  const ajvModule = load('ajv/dist/2020.js');
  const formatsModule = load('ajv-formats');
  const toml = load('smol-toml');
  if (!ajvModule || !formatsModule) {
    console.error('ajv e ajv-formats não encontrados. Instale fora do site com:');
    console.error('  npm install --prefix .astrofy/tools ajv@8 ajv-formats@3 smol-toml@1');
    process.exit(3);
  }
  const Ajv2020 = ajvModule.default || ajvModule;
  const addFormats = formatsModule.default || formatsModule;

  const ajv = new Ajv2020({ strict: true, allErrors: true });
  addFormats(ajv);
  const ids = new Map();
  for (const name of readdirSync(schemasDir).filter((f) => f.endsWith('.schema.json')).sort()) {
    const schema = JSON.parse(readFileSync(path.join(schemasDir, name), 'utf8'));
    ajv.addSchema(schema);
    ids.set(name.replace(/\.schema\.json$/, ''), schema.$id);
  }

  const results = [];
  for (const file of args.files) {
    const contract = args.contract || inferContract(file);
    const result = { file, contract, valid: false, errors: [] };
    try {
      if (!contract) throw new Error('sem contrato para este caminho; use --contrato <nome>');
      if (!ids.has(contract)) throw new Error(`contrato desconhecido: ${contract}`);
      const validate = ajv.getSchema(ids.get(contract));
      const doc = readDocument(file, toml);
      result.valid = validate(doc);
      result.errors = (validate.errors || []).map((e) => ({
        path: e.instancePath || '/',
        message: e.message,
        params: e.params,
      }));
    } catch (error) {
      result.errors = [{ path: '', message: error.message }];
    }
    results.push(result);
  }

  if (args.json) {
    console.log(JSON.stringify({ ok: results.every((r) => r.valid), schemas: schemasDir, results }, null, 2));
  } else {
    for (const r of results) {
      console.log(`${r.valid ? 'válido  ' : 'inválido'}  ${r.file}  (${r.contract || 'sem contrato'})`);
      for (const e of r.errors) console.log(`  ${e.path}: ${e.message}`);
    }
  }
  process.exit(results.every((r) => r.valid) ? 0 : 1);
}

main();
