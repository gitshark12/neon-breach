import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const base=resolve(fileURLToPath(new URL('../src',import.meta.url)));
const mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8'};
const server=createServer(async (req,res)=>{
  try {
    let path=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
    if(path==='/neon-breach') {res.writeHead(302,{Location:'/neon-breach/'}).end();return;}
    path=path.replace(/^\/neon-breach\//,'/');
    const file=resolve(base,'.'+(path==='/'?'/index.html':path));
    if(!file.startsWith(base+sep) || !(await stat(file)).isFile()) throw new Error('Missing file');
    res.writeHead(200,{'Content-Type':mime[extname(file)] || 'application/octet-stream'});
    createReadStream(file).pipe(res);
  } catch {res.writeHead(404).end('Not found');}
});
const port=Number(process.env.NEON_BREACH_PORT||4173);
server.listen(port,'127.0.0.1',()=>console.log('Neon Breach at http://127.0.0.1:'+server.address().port+'/neon-breach/'));
