import assert from 'node:assert/strict';
import {readFile,access} from 'node:fs/promises';
import {renderPage} from '../server/entry-server.js';
const template=await readFile('dist/index.html','utf8');
const manifest=JSON.parse(await readFile('dist/.vite/manifest.json','utf8'));
const render=(path)=>renderPage(path,template,manifest);
const sitemap=await render('/sitemap.xml');
assert.equal(sitemap.status,200);
const urls=[...sitemap.html.matchAll(/<loc>(.*?)<\/loc>/g)].map(match=>new URL(match[1]));
assert.ok(urls.length>=34,'Both languages and current CMS posts must appear in sitemap');
const titles=new Set(),descriptions=new Set(),known=new Set(urls.map(u=>u.pathname));
for(const url of urls){
 const page=await render(url.pathname),html=page.html;
 assert.equal(page.status,200,url.pathname);
 assert.match(html,/rel="modulepreload"/,'Route chunk must be preloaded in the server HTML');
 for(const match of html.matchAll(/<link[^>]+href="(\/assets\/[^"]+)"/g))await access('dist'+match[1]);
 const blogChunk=manifest['src/pages/blogs.tsx'].file,homeChunk=manifest['src/pages/home.tsx'].file;
 if(!url.pathname.includes('/blogs'))assert.ok(!html.includes('/'+blogChunk),'Unrelated blog code must not be preloaded');
 if(!['/en','/kn'].includes(url.pathname))assert.ok(!html.includes('/'+homeChunk),'Unrelated home code must not be preloaded');
 assert.equal((html.match(/<h1\b/g)||[]).length,1,url.pathname+' H1 count');
 const title=html.match(/<title>(.*?)<\/title>/s)?.[1];assert.ok(title);assert.ok(!titles.has(title),'Duplicate title: '+title);titles.add(title);
 const description=html.match(/<meta name="description" content="([^"]+)"/)?.[1];assert.ok(description);assert.ok(!descriptions.has(description),'Duplicate description: '+description);descriptions.add(description);
 assert.ok(html.includes(`rel="canonical" href="https://rvprefinery.com${url.pathname}"`),url.pathname+' canonical');
 assert.ok(html.includes('hreflang="en"')&&html.includes('hreflang="kn"'));
 assert.ok(html.includes('og:image')&&html.includes('GTM-W9N2MVZ4'));
 const schema=JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)[1]);assert.ok(schema['@graph'].some(item=>item['@type']==='Organization'));
 if(url.pathname.split('/').filter(Boolean).length>1)assert.ok(schema['@graph'].some(item=>item['@type']==='BreadcrumbList'));
 for(const match of html.matchAll(/<img\b[^>]*>/g)){assert.match(match[0],/\balt=/);const src=match[0].match(/src="([^"]+)"/)?.[1];if(src?.startsWith('/'))await access('public'+src);}
 for(const match of html.matchAll(/href="(\/(?:en|kn)(?:\/[^"?#]*)?)/g))assert.ok(known.has(match[1]),'Broken internal link '+match[1]);
}
for(const path of ['/en/no-such-page','/en/products/no-such-product','/kn/blogs/no-such-article','/en/about/extra']){const page=await render(path);assert.equal(page.status,404,path);assert.ok(page.html.includes('noindex'));assert.equal((page.html.match(/<h1\b/g)||[]).length,1);}
const robots=await readFile('public/robots.txt','utf8');assert.ok(robots.includes('Sitemap: https://rvprefinery.com/sitemap.xml'));assert.ok(robots.includes('Disallow: /studio'));
console.log(`PASS: ${urls.length} server-rendered pages; unique titles/descriptions; one H1; canonical/hreflang; schema; internal links; image assets/alt; four real 404 cases; robots/sitemap.`);
