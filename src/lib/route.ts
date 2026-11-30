import {pages,type Language} from './navigation';
import {findProductBySlug,isProductId} from './products';
export function parseRoute(input:string){
 const url=new URL(input,'https://rvprefinery.com');
 const parts=url.pathname.split('/').filter(Boolean);
 const [lang,slug='',detailSlug,...extra]=parts;
 const language:Language=lang==='kn'?'kn':'en';
 const selected=url.searchParams.get('product');
 const known=slug==='privacy'||pages.some(page=>page.slug===slug);
 const notFound=!['en','kn'].includes(lang||'')||!known||extra.length>0||!!(detailSlug&&slug!=='products'&&slug!=='blogs')||!!(detailSlug&&slug==='products'&&!findProductBySlug(detailSlug));
 return {language,currentPage:slug,articleSlug:slug==='blogs'?detailSlug:undefined,productSlug:slug==='products'?findProductBySlug(detailSlug)?.slug:undefined,selectedProduct:isProductId(selected)?selected:undefined,section:url.searchParams.get('section')||undefined,notFound};
}
export type Route=ReturnType<typeof parseRoute>;
