import React from 'react';
import {hydrateRoot,createRoot} from 'react-dom/client';
import {App} from './app';
import {BlogDataProvider} from './lib/use-blog-posts';
import type {BlogPost} from './lib/sanity';
import './index.css';
import {parseRoute} from './lib/route';
import {loadPageContent} from './lib/page-content';
if(location.hash.startsWith('#/')) location.replace(location.hash.slice(1));
else {
 async function hydratePage(){
 const route=parseRoute(location.pathname+location.search);
 const content=await loadPageContent(route);
 const data=document.getElementById('rvp-page-data');
 const posts=data?JSON.parse(data.textContent||'null') as BlogPost[]|null:null;
 const root=document.getElementById('root')!;
 const app=<React.StrictMode><BlogDataProvider value={posts}><App route={route} content={content}/></BlogDataProvider></React.StrictMode>;
 if(root.hasChildNodes())hydrateRoot(root,app);else createRoot(root).render(app);
 }
 void hydratePage().catch(error=>{
  console.error('Page hydration failed:',error);
  // Server-rendered links and content remain usable if a chunk cannot load.
 });
}
