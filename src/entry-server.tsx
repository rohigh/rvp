import React from 'react';
import {renderToString} from 'react-dom/server';
import {App} from './app';
import {loadPageContent,pageModulePath} from './lib/page-content';
import {parseRoute} from './lib/route';
import {BlogDataProvider} from './lib/use-blog-posts';
import {fetchBlogPosts,type BlogPost} from './lib/sanity';
import {metadata,company,tx} from './lib/company';
import {products,findProductBySlug} from './lib/products';
import {pages} from './lib/navigation';
const origin='https://rvprefinery.com';
let cached:BlogPost[]|null=null,expires=0;
async function posts(){if(cached&&Date.now()<expires)return cached;const result=await fetchBlogPosts(AbortSignal.timeout(10000));cached=result;expires=Date.now()+15000;return result;}
const escape=(s:string)=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
const json=(value:unknown)=>JSON.stringify(value).replaceAll('<','\\u003c').replaceAll('\u2028','\\u2028').replaceAll('\u2029','\\u2029');
type Manifest=Record<string,{file:string;imports?:string[];css?:string[]}>;
function pagePreloads(route:ReturnType<typeof parseRoute>,manifest:Manifest){
 const seen=new Set<string>(),files=new Set<string>(),styles=new Set<string>();
 function visit(key:string){
  if(seen.has(key)||!manifest[key])return;
  seen.add(key);const chunk=manifest[key];
  files.add(chunk.file);chunk.css?.forEach(file=>styles.add(file));chunk.imports?.forEach(visit);
 }
 visit(pageModulePath(route));
 return [...files].map(file=>`<link rel="modulepreload" crossorigin href="/${escape(file)}"/>`).join('')+[...styles].map(file=>`<link rel="stylesheet" crossorigin href="/${escape(file)}"/>`).join('');
}
export async function renderPage(input:string,template:string,manifest:Manifest={}){
 const url=new URL(input,origin),route=parseRoute(input),l=route.language;
 if(url.pathname==='/sitemap.xml'){
  const articles=await posts();
  const slugs=[...pages.map(p=>p.slug),'privacy',...products.map(p=>'products/'+p.slug),...articles.map(p=>'blogs/'+p.slug)];
  return {status:200,type:'application/xml; charset=utf-8',html:'<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">'+slugs.flatMap(slug=>(['en','kn'] as const).map(lang=>`<url><loc>${origin}/${lang}${slug?"/"+slug:""}</loc>${['en','kn'].map(alt=>`<xhtml:link rel="alternate" hreflang="${alt}" href="${origin}/${alt}${slug?"/"+slug:""}"/>`).join('')}</url>`)).join('')+'</urlset>'};
 }
 const data=route.currentPage==='blogs'?await posts():null;
 const article=data?.find(p=>p.slug===route.articleSlug);
 const missing=route.notFound||!!(route.articleSlug&&!article);
 const product=findProductBySlug(route.productSlug);
 let [title,description]=(metadata[route.currentPage]||metadata[''])[l];
 if(product){title=product.name[l]+' | RVP Refinery';description=product.description[l];}
 if(article){title=(article[l].seo?.title||article[l].title)+' | RVP Refinery';description=article[l].seo?.description||article[l].excerpt;}
 if(missing){title=tx(l,'Page not found | RVP Refinery','ಪುಟ ಸಿಗಲಿಲ್ಲ | ಆರ್‌ವಿಪಿ');description=tx(l,'Find products, used oil collection and contact details at RVP Refinery.','ಆರ್‌ವಿಪಿಯ ಉತ್ಪನ್ನಗಳು, ತೈಲ ಸಂಗ್ರಹಣೆ ಮತ್ತು ಸಂಪರ್ಕ ವಿವರಗಳನ್ನು ನೋಡಿ.');}
 const slug=[route.currentPage,route.articleSlug||route.productSlug].filter(Boolean).join('/');
 const canonical=`${origin}/${l}${slug?"/"+slug:""}`;
 const image=article?.image||origin+'/images/rvp-social.jpg';
 const org={'@type':'Organization','@id':origin+'/#organization',name:company.name,url:origin,logo:origin+'/brand/rvp-logo.png',email:company.email,telephone:company.phone,address:{'@type':'PostalAddress',streetAddress:'Sy. No. 26, Shed No. 2, Plot No. 97-B, Vasanthanarasapura Industrial Area, Nagenahalli, Kora Hobli',addressLocality:'Tumakuru',addressRegion:'Karnataka',postalCode:'572128',addressCountry:'IN'}};
 const crumbs=[{'@type':'ListItem',position:1,name:tx(l,'Home','ಮುಖಪುಟ'),item:`${origin}/${l}`}];
 if(route.currentPage)crumbs.push({'@type':'ListItem',position:2,name:pages.find(p=>p.slug===route.currentPage)?.[l]||tx(l,'Privacy policy','ಗೌಪ್ಯತಾ ನೀತಿ'),item:`${origin}/${l}/${route.currentPage}`});
 if(article||product)crumbs.push({'@type':'ListItem',position:3,name:article?.[l].title||product!.name[l],item:canonical});
 const graph:unknown[]=[org];
 if(!missing&&crumbs.length>1)graph.push({'@type':'BreadcrumbList',itemListElement:crumbs});
 if(article)graph.push({'@type':'BlogPosting',headline:article[l].title,description,image,datePublished:article.publishedAt,author:{'@type':'Organization',name:article.author},publisher:{'@id':origin+'/#organization'},mainEntityOfPage:canonical,inLanguage:l});
 const head=`<title>${escape(title)}</title><meta name="description" content="${escape(description)}"/>${missing?'<meta name="robots" content="noindex,follow"/>':`<link rel="canonical" href="${canonical}"/>${['en','kn','x-default'].map(lang=>`<link rel="alternate" hreflang="${lang}" href="${origin}/${lang==='x-default'?'en':lang}${slug?"/"+slug:""}"/>`).join('')}`}<meta property="og:type" content="${article?'article':'website'}"/><meta property="og:title" content="${escape(title)}"/><meta property="og:description" content="${escape(description)}"/><meta property="og:url" content="${canonical}"/><meta property="og:site_name" content="RVP Refinery"/><meta property="og:locale" content="${l==='kn'?'kn_IN':'en_IN'}"/><meta property="og:image" content="${escape(image)}"/><meta property="og:image:alt" content="${escape(article?.imageAlt[l]||'RVP Refinery — A new life for used oil')}"/><meta name="twitter:card" content="summary_large_image"/><meta name="twitter:title" content="${escape(title)}"/><meta name="twitter:description" content="${escape(description)}"/><meta name="twitter:image" content="${escape(image)}"/><script type="application/ld+json">${json({'@context':'https://schema.org','@graph':graph})}</script>`;
 const content=await loadPageContent(route);
 const app=renderToString(<BlogDataProvider value={data}><App route={route} content={content}/></BlogDataProvider>);
 return {status:missing?404:200,type:'text/html; charset=utf-8',html:template.replace('lang="en"','lang="'+l+'"').replace('<!--page-head-->',head+pagePreloads(route,manifest)).replace('<div id="root"></div>','<div id="root">'+app+'</div><script id="rvp-page-data" type="application/json">'+json(data)+'</script>')};
}
