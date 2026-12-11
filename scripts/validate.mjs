import assert from 'node:assert/strict';
import { readFileSync,readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { Script } from 'node:vm';
import { join } from 'node:path';
import { VERSION } from '../src/js/config.js';
import { build } from './build.mjs';

const read=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
const files=['README.md','CHANGELOG.md','VERSION','package.json','.gitignore','.github/workflows/deploy.yml',
  'docs/ARCHITECTURE.md','docs/REQUIREMENTS.md','docs/TEST_PLAN.md','docs/ROADMAP.md','docs/QA_REPORT.md',
  'src/index.html','src/style.css','src/js/main.js','neon-breach-standalone.html'];
for(const file of files) assert.ok(read(file).trim(),'Missing or empty '+file);
assert.match(VERSION,/^\d+\.\d+\.\d+$/);
assert.equal(read('VERSION').trim(),VERSION);
assert.equal(JSON.parse(read('package.json')).version,VERSION);
assert.ok(read('CHANGELOG.md').includes('## '+VERSION));
const html=read('neon-breach-standalone.html');
assert.equal(html,build(),'Regenerate stale standalone HTML with node scripts/build.mjs');
new Script(html.split('<script>')[1].split('</script>')[0]);
assert.ok(!/<(?:script|link)[^>]+(?:src|href)=/.test(html),'Standalone references an external source');
let count=0;
for(const dir of ['src','tests','scripts']) {
  const folder=new URL('../'+dir+'/',import.meta.url);
  for(const entry of readdirSync(folder,{recursive:true,withFileTypes:true})) {
    if(!entry.isFile() || !/\.(m?js)$/.test(entry.name)) continue;
    execFileSync(process.execPath,['--check',join(entry.parentPath,entry.name)],{stdio:'inherit'});
    count++;
  }
}
console.log('Validated '+count+' JavaScript files, version '+VERSION+', release files and offline HTML');
