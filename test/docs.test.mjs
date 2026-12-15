import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile, access, readdir} from 'node:fs/promises';
import {dirname, join, normalize} from 'node:path';
const text = path => readFile(path, 'utf8');
const sections = source => new Set([...source.matchAll(/^#{1,6} +(.*)$/gm)].map(m =>
  m[1].trim().toLowerCase().replace(/[^\p{L}\p{N}_ -]/gu, '').replaceAll(' ', '-').replace(/^-|-$/g, '')
));
test('source docs link locally and keep the README contents current', async () => {
  const paths = [];
  for (const folder of ['.', 'docs', 'counterforce', 'charge', 'transfer', 'chain', 'polarity', 'reservoir']) {
    for (const entry of await readdir(folder,{withFileTypes:true})) {
      if (entry.isFile() && entry.name.endsWith('.md')) paths.push(join(folder,entry.name));
    }
  }
  let links = 0;
  for (const path of paths) {
    const source = await text(path);
    for (const [,link] of source.matchAll(/\]\(([^\s)]+)\)/g)) {
      if (/^[a-z]+:/i.test(link)) continue;
      const [target, hash] = link.split('#');
      if (target) {
        await assert.doesNotReject(access(normalize(join(dirname(path), target))), path + ': ' + link);
        links++;
      }
      if (path === 'README.md' && !target && hash) {
        assert.ok(sections(source).has(hash), path + ': ' + link);
      }
    }
  }
  assert.ok(links >= 45, 'Docs guides should be cross-linked');
});
test('reader indexes agree and link the host fixture and public guide', async () => {
  const index = await text('llms.txt');
  assert.ok((await text('llm.txt')).includes('(llms.txt)'));
  for (const path of ['docs/API.md','docs/ARCHITECTURE.md','docs/VERIFICATION.md']) {
    assert.ok(index.includes(path));
    await assert.doesNotReject(access(path));
  }
});
