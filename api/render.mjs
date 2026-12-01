import {readFile} from 'node:fs/promises';
import {renderPage} from '../server/entry-server.js';
let template,manifest;
export default async function handler(req,res){
 try{
  template ||= await readFile(new URL('../dist/index.html',import.meta.url),'utf8');
  manifest ||= JSON.parse(await readFile(new URL('../dist/.vite/manifest.json',import.meta.url),'utf8'));
  const page=await renderPage(req.url,template,manifest);
  res.statusCode=page.status;res.setHeader('Content-Type',page.type);
  res.setHeader('Cache-Control',page.status===200?'public, s-maxage=15, stale-while-revalidate=30':'no-store');
  res.end(page.html);
 }catch(error){console.error('Page rendering failed:',error.message);res.statusCode=503;res.setHeader('Content-Type','text/html; charset=utf-8');res.setHeader('Retry-After','60');res.setHeader('Cache-Control','no-store');res.end('<!doctype html><html lang="en"><title>Temporarily unavailable | RVP Refinery</title><meta name="robots" content="noindex"><h1>Please try again shortly.</h1><p><a href="/en/">Return to RVP Refinery</a></p></html>');}
}
