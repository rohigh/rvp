import React from 'react';
import {hydrateRoot,createRoot} from 'react-dom/client';
import {App} from './app';
import {BlogDataProvider} from './lib/use-blog-posts';
import type {BlogPost} from './lib/sanity';
import './index.css';
if(location.hash.startsWith('#/')) location.replace(location.hash.slice(1));
else {
 const data=document.getElementById('rvp-page-data');
 const posts=data?JSON.parse(data.textContent||'null') as BlogPost[]|null:null;
 const root=document.getElementById('root')!;
 const app=<React.StrictMode><BlogDataProvider value={posts}><App/></BlogDataProvider></React.StrictMode>;
 if(root.hasChildNodes())hydrateRoot(root,app);else createRoot(root).render(app);
}
