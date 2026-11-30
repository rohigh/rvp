import http from 'node:http';
import {readFile,stat} from 'node:fs/promises';
import path from 'node:path';
import render from '../api/render.mjs';
const base=path.resolve('dist');
const types={'.js':'text/javascript','.css':'text/css','.html':'text/html','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml','.woff2':'font/woff2','.txt':'text/plain'};
http.createServer(async(req,res)=>{
 try{
  const url=new URL(req.url,'http://127.0.0.1:4173');
  if(url.pathname==='/'){res.writeHead(301,{Location:'/en/'});return res.end();}
  const target=path.resolve(base,'.'+decodeURIComponent(url.pathname));
  if(!target.startsWith(base+path.sep)){res.writeHead(404);return res.end();}
  if(url.pathname.startsWith('/studio')){const studio=url.pathname.includes('/static/')?target:path.join(base,'studio/index.html');const data=await readFile(studio);res.setHeader('Content-Type',types[path.extname(studio)]||'application/octet-stream');return res.end(data);}
  if(url.pathname!=='/index.html'){try{if((await stat(target)).isFile()){res.setHeader('Content-Type',types[path.extname(target)]||'application/octet-stream');return res.end(await readFile(target));}}catch{}}
  await render(req,res);
 }catch{res.writeHead(500);res.end('Preview error');}
}).listen(4173,'127.0.0.1',()=>console.log('SSR preview: http://127.0.0.1:4173'));
