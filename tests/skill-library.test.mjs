/** Confere a biblioteca de skills do Astrofy 1.0: catálogo, frontmatter, links, termos vetados e modelos de assets/. */
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile,readdir,access} from 'node:fs/promises';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import GithubSlugger from 'github-slugger';
import matter from 'gray-matter';
import {skillCatalog} from '../dist/core/skills.js';

const execute=promisify(execFile);
const root=fileURLToPath(new URL('../',import.meta.url));
const library=path.join(root,'skills');
const EXPECTED=['astrofy','astrofy-setup','astrofy-tasks','astrofy-pages','astrofy-landings','astrofy-content','astrofy-copy','astrofy-brand','astrofy-design','astrofy-theme','astrofy-layout','astrofy-widgets','astrofy-collections','astrofy-seo','astrofy-structured-data','astrofy-images','astrofy-performance','astrofy-accessibility','astrofy-data','astrofy-quality','astrofy-deploy'];

/** Lista os arquivos de uma pasta, inclusive os aninhados. */
async function files(directory) {
  const result=[];
  for(const entry of await readdir(directory,{withFileTypes:true})) {
    const target=path.join(directory,entry.name);
    result.push(...(entry.isDirectory()?await files(target):[target]));
  }
  return result;
}

/** Lê um arquivo de texto com fim de linha LF: o checkout do Windows troca LF por CRLF. */
async function readText(file) {
  return normalizeNewlines(await readFile(file,'utf8'));
}

/** Troca CRLF e CR soltos por LF. */
function normalizeNewlines(text) {
  return text.replace(/\r\n?/g,'\n');
}

/** Lê o frontmatter YAML com o parser estrito, como os agentes leem; aceita CRLF. */
function frontmatter(source) {
  const text=normalizeNewlines(source);
  assert.match(text,/^---\n[\s\S]*?\n---\n/,'SKILL.md sem frontmatter');
  return matter(text,{cache:false}).data;
}

test('catálogo traz a orquestradora e as 20 skills de área, iguais às pastas',async()=>{
  const catalog=await skillCatalog();
  assert.deepEqual(catalog.map(skill=>skill.name),EXPECTED);
  const folders=(await readdir(library,{withFileTypes:true})).filter(entry=>entry.isDirectory()).map(entry=>entry.name).sort();
  assert.deepEqual(folders,[...EXPECTED].sort());
});

test('frontmatter com fim de linha CRLF, como no checkout do Windows, é lido igual',async()=>{
  const lf=await readFile(path.join(library,'astrofy','SKILL.md'),'utf8');
  const crlf=lf.replace(/\r?\n/g,'\r\n');
  assert.ok(crlf.startsWith('---\r\n'));
  assert.deepEqual(frontmatter(crlf),frontmatter(lf));
  assert.equal(frontmatter(crlf).name,'astrofy');
});

test('frontmatter é YAML válido e a descrição do catálogo vem dele',async()=>{
  for(const skill of await skillCatalog()) {
    const text=await readText(path.join(library,skill.name,'SKILL.md'));
    const data=frontmatter(text);
    assert.equal(data.name,skill.name,`${skill.name}: name diferente da pasta`);
    assert.equal(typeof data.description,'string');
    assert.ok(data.description.length<=1024,`${skill.name}: descrição acima de 1024 caracteres`);
    assert.equal(skill.description,data.description,`${skill.name}: catálogo fora de sincronia com o frontmatter`);
    assert.equal(skill.title,text.match(/^# (.+)$/m)[1].trim(),`${skill.name}: título diferente do h1`);
  }
});

test('links locais das skills resolvem dentro do pacote da própria skill, com âncoras existentes',async()=>{
  for(const skill of await skillCatalog()) {
    const base=path.join(library,skill.name);
    for(const file of (await files(base)).filter(name=>name.endsWith('.md'))) {
      const text=(await readText(file)).replace(/```[\s\S]*?```/g,'');
      for(const match of text.matchAll(/\]\(([^)\s]+)\)/g)) {
        const [target,anchor]=match[1].split('#');
        if(/^[a-z]+:/i.test(match[1]))continue;
        const resolved=target?path.resolve(path.dirname(file),target):file;
        assert.ok(resolved.startsWith(base+path.sep),`${path.relative(root,file)}: link fora do pacote ${match[1]}`);
        await access(resolved).catch(()=>assert.fail(`${path.relative(root,file)}: link quebrado ${match[1]}`));
        if(anchor&&resolved.endsWith('.md')) {
          const slugger=new GithubSlugger(),linked=await readText(resolved);
          const headings=[...linked.matchAll(/^#{1,6} (.+)$/gm)].map(heading=>slugger.slug(heading[1]));
          assert.ok(headings.includes(decodeURIComponent(anchor)),`${path.relative(root,file)}: seção ausente ${anchor}`);
        }
      }
    }
  }
});

test('texto das skills não usa termos vetados nem travessão como pontuação',async()=>{
  const vetoed=/risco|decis[aã]o|decis[oõ]es|evid[eê]ncia|crit[eé]rio|invent[aá]rio|atrito|bloquei| — /i;
  for(const file of await files(library)) {
    const lines=(await readText(file)).split('\n');
    lines.forEach((line,index)=>assert.ok(!vetoed.test(line),`${path.relative(root,file)}:${index+1}: ${line.trim()}`));
  }
});

/** Contrato de cada modelo pelo nome do arquivo; conteúdo de página não tem schema próprio e só precisa ser JSON válido. */
function contractOf(name) {
  if(name.endsWith('.toml'))return 'astrofy-toml';
  if(name.endsWith('.layout.json'))return 'layout';
  if(name.endsWith('.widget.json'))return 'widget';
  for(const [prefix,contract] of [['pagespec-','pagespec'],['landingspec-','landingspec'],['sitepec-','sitepec'],['regra-colecao-','structured-data'],['events-','events'],['shared-','shared'],['template-','template']]) if(name.startsWith(prefix))return contract;
  return null;
}

test('modelos de assets/ passam no validador da orquestradora',async()=>{
  const validator=path.join(library,'astrofy/scripts/validar-contrato.mjs');
  const models=(await files(library)).filter(file=>file.includes(`${path.sep}assets${path.sep}`)&&/\.(json|toml)$/.test(file));
  assert.ok(models.length>=30,'modelos de assets/ ausentes');
  const byContract=new Map();
  for(const file of models) {
    const contract=contractOf(path.basename(file));
    if(!contract){JSON.parse(await readText(file));continue;}
    byContract.set(contract,[...(byContract.get(contract)??[]),file]);
  }
  for(const [contract,list] of byContract) {
    const {stdout}=await execute(process.execPath,[validator,'--schemas',path.join(root,'contracts/schemas'),'--contrato',contract,'--json',...list],{cwd:root}).catch(error=>assert.fail(`${contract}: ${error.stdout||error.message}`));
    assert.ok(stdout.length>0);
  }
});
