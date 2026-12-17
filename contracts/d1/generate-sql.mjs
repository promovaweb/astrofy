/**
 * Arquivo: contracts/d1/generate-sql.mjs
 * Descrição: Gera os scripts SQLite/D1 (suite.sql e site.sql) a partir dos manifestos JSON de tabelas.
 * Uso: node astrofy/contracts/d1/generate-sql.mjs [--check]
 * Referências: astrofy/contracts/schemas/d1-suite.schema.json, d1-site.schema.json.
 */
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const currentDir = path.dirname(fileURLToPath(import.meta.url));

/**
 * Formata um valor literal padrão para sintaxe SQLite.
 * @param {string | number | boolean} value Valor padrão literal da coluna.
 * @returns {string} Expressão SQL literal segura.
 */
function formatDefaultLiteral(value) {
  if (typeof value === 'boolean') return value ? '1' : '0';
  if (typeof value === 'number') return String(value);
  return `'${String(value).replace(/'/g, "''")}'`;
}

/**
 * Monta a definição SQL de uma coluna de tabela.
 * @param {object} column Definição da coluna no manifesto.
 * @returns {string} Linha SQL da coluna.
 */
function renderColumn(column) {
  const parts = [`  ${column.name}`, column.type];
  if (column.primaryKey) parts.push('PRIMARY KEY');
  if (!column.nullable) parts.push('NOT NULL');
  if (column.unique) parts.push('UNIQUE');
  if (column.defaultExpr !== undefined) parts.push(`DEFAULT ${column.defaultExpr}`);
  else if (column.default !== undefined) parts.push(`DEFAULT ${formatDefaultLiteral(column.default)}`);
  if (column.check) parts.push(`CHECK (${column.check})`);
  if (column.references) {
    let fk = `REFERENCES ${column.references.table}(${column.references.column})`;
    if (column.references.onDelete) fk += ` ON DELETE ${column.references.onDelete}`;
    parts.push(fk);
  }
  return parts.join(' ');
}

/**
 * Gera o SQL determinístico de criação das tabelas e índices de um manifesto D1.
 * @param {object} manifest Manifesto validado contra d1-suite.schema.json ou d1-site.schema.json.
 * @returns {string} Script SQL completo terminado com quebra de linha.
 */
export function generateSql(manifest) {
  const lines = [
    `-- Gerado automaticamente por contracts/d1/generate-sql.mjs a partir de ${manifest.database}.tables.json.`,
    `-- Contrato: ${manifest.contractVersion} | Banco: ${manifest.database} | Conta: ${manifest.ownerAccount}.`,
    '-- Não edite este arquivo manualmente; altere o manifesto JSON e rode o gerador.',
    '',
    'PRAGMA foreign_keys = ON;',
    '',
  ];

  for (const table of manifest.tables) {
    const itemsLabel = table.planItems.map((item) => `#${item}`).join(', ');
    lines.push(`-- ${table.name} (itens ${itemsLabel}): ${table.purpose}`);
    lines.push(`CREATE TABLE IF NOT EXISTS ${table.name} (`);

    const body = table.columns.map(renderColumn);
    if (table.primaryKey && table.primaryKey.length > 0) {
      body.push(`  PRIMARY KEY (${table.primaryKey.join(', ')})`);
    }
    for (const uniqueCols of table.uniqueConstraints ?? []) {
      body.push(`  UNIQUE (${uniqueCols.join(', ')})`);
    }
    lines.push(body.join(',\n'));
    lines.push(');');

    for (const idx of table.indexes ?? []) {
      const uniqueKeyword = idx.unique ? 'UNIQUE ' : '';
      const whereClause = idx.where ? ` WHERE ${idx.where}` : '';
      lines.push(`CREATE ${uniqueKeyword}INDEX IF NOT EXISTS ${idx.name} ON ${table.name} (${idx.columns.join(', ')})${whereClause};`);
    }
    lines.push('');
  }

  return `${lines.join('\n').trimEnd()}\n`;
}

/**
 * Processa os dois manifestos canônicos (suite e site), gravando ou conferindo os arquivos SQL.
 * @param {{ check?: boolean }} options Quando check é true, apenas compara com o arquivo versionado.
 */
export async function syncAllSql({ check = false } = {}) {
  for (const name of ['suite', 'site']) {
    const manifestPath = path.join(currentDir, `${name}.tables.json`);
    const sqlPath = path.join(currentDir, `${name}.sql`);
    const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
    const generated = generateSql(manifest);
    if (check) {
      const current = await readFile(sqlPath, 'utf8');
      if (current !== generated) {
        throw new Error(`${name}.sql diverge do manifesto ${name}.tables.json`);
      }
    } else {
      await writeFile(sqlPath, generated, 'utf8');
    }
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const check = process.argv.includes('--check');
  await syncAllSql({ check });
}
