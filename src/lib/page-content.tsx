import type {Route} from './route';
import {findProductBySlug} from './products';

export function pageModulePath(route:Route){
 const page=route.notFound?'not-found':route.currentPage==='products'?(route.productSlug?'product-detail':'products'):route.currentPage==='used-oil-collection'?'collection':route.currentPage||'home';
 return `src/pages/${page}.tsx`;
}

export async function loadPageContent(route:Route){
 const language=route.language;
 if(route.notFound){const {default:Page}=await import('../pages/not-found');return <Page language={language}/>;}
 switch(route.currentPage){
  case 'privacy':{const {default:Page}=await import('../pages/privacy');return <Page language={language}/>;}
  case 'used-oil-collection':{const {default:Page}=await import('../pages/collection');return <Page language={language}/>;}
  case 'products':{
   const product=findProductBySlug(route.productSlug);
   if(product){const {default:Page}=await import('../pages/product-detail');return <Page language={language} product={product}/>;}
   const {default:Page}=await import('../pages/products');return <Page language={language} selectedProduct={route.selectedProduct}/>;
  }
  case 'about':{const {default:Page}=await import('../pages/about');return <Page language={language}/>;}
  case 'contact':{const {default:Page}=await import('../pages/contact');return <Page language={language} selectedProduct={route.selectedProduct}/>;}
  case 'blogs':{const {default:Page}=await import('../pages/blogs');return <Page language={language} articleSlug={route.articleSlug}/>;}
  default:{const {default:Page}=await import('../pages/home');return <Page language={language}/>;}
 }
}
