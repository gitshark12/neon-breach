import { readFileSync, writeFileSync } from 'node:fs';
import { posix } from 'node:path';
import { fileURLToPath } from 'node:url';

const root=new URL('../',import.meta.url);
const read=path=>readFileSync(new URL(path,root),'utf8');

export function build() {
  const modules=new Map();
  function visit(path) {
    if(modules.has(path)) return;
    const symbols=[];
    const source=read(path)
      .replace(/^import \{([^}]+)\} from '([^']+)';$/gm,(_,names,target)=>{
        const resolved=posix.normalize(posix.join(posix.dirname(path),target));
        visit(resolved);
        return 'const {'+names+'} = modules['+JSON.stringify(resolved)+'];';
      })
      .replace(/^export (const|function|class) ([\w$]+)/gm,(_,kind,name)=>{
        symbols.push(name);
        return kind+' '+name;
      });
    if(/^(import|export)\s/m.test(source)) throw new Error('Unsupported module syntax in '+path);
    modules.set(path, 'modules['+JSON.stringify(path)+'] = (()=>{\n'+source+
      '\nreturn {'+symbols.join(',')+'};\n})();');
  }
  visit('src/js/main.js');
  const bundle="'use strict';\n(() => {\nconst modules = Object.create(null);\n"+
    [...modules.values()].join('\n')+'\n})();';
  return read('src/index.html')
    .replace('<link rel="stylesheet" href="./style.css">',()=>'<style>\n'+read('src/style.css')+'</style>')
    .replace('<script type="module" src="./js/main.js"></script>',()=>'<script>\n'+bundle+'</script>');
}
if(process.argv[1] && fileURLToPath(import.meta.url)===process.argv[1]) {
  writeFileSync(new URL('neon-breach-standalone.html',root),build());
  console.log('Built neon-breach-standalone.html');
}
