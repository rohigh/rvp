import React, { useEffect } from "react";

import FooterInverse from "@/components/ui/footer-inverse";
import MobileContactButtons from "@/components/site/mobile-contact-buttons";
import Navbar from "@/components/ui/navbar-02";
import { findProductBySlug } from "@/lib/products";
import { metadata, setPageMeta, tx } from "@/lib/company";
import {type Route} from "@/lib/route";

export function App({route,content}:{route:Route;content:React.ReactNode}){
 const product=findProductBySlug(route.productSlug);
 useEffect(()=>{const update=()=>{if(location.hash.startsWith("#/"))location.replace(location.hash.slice(1));};window.addEventListener("hashchange",update);return()=>window.removeEventListener("hashchange",update);},[]);
 useEffect(()=>{
  document.documentElement.lang=route.language;
  if(route.currentPage==="blogs"&&route.articleSlug)return;
  if(route.notFound){setPageMeta(tx(route.language,"Page not found | RVP Refinery","ಪುಟ ಸಿಗಲಿಲ್ಲ | ಆರ್‌ವಿಪಿ"),"RVP Refinery");return;}
  if(product){setPageMeta(`${product.name[route.language]} — RVP Refinery`,product.description[route.language]);return;}
  const [title,description]=(metadata[route.currentPage]||metadata[""])[route.language];
  setPageMeta(title,description);
 },[route.language,route.currentPage,route.articleSlug,product]);
 useEffect(()=>{
  const main=document.getElementById("main-content");
  if(!route.section){window.scrollTo({top:0,behavior:"instant"});main?.focus({preventScroll:true});return;}
  function scrollToSection(){
   const element=document.getElementById(route.section!);
   if(!element)return false;
   element.scrollIntoView({block:"start",behavior:"instant"});
   element.tabIndex=-1;element.focus({preventScroll:true});
   return true;
  }
  if(scrollToSection()||!main)return;
  const observer=new MutationObserver(()=>{if(scrollToSection())observer.disconnect();});
  observer.observe(main,{childList:true,subtree:true});
  return()=>observer.disconnect();
 },[route.currentPage,route.articleSlug,route.productSlug,route.selectedProduct,route.section,route.language]);
 return <><Navbar {...route}/><main id="main-content" tabIndex={-1}><React.Fragment key={route.currentPage+"/"+(route.articleSlug||route.productSlug||"")}>{content}</React.Fragment></main><FooterInverse {...route}/><div className="bg-brand text-white text-center py-4"><a href={`/${route.language}/privacy`}>{tx(route.language,"Privacy policy","ಗೌಪ್ಯತಾ ನೀತಿ")}</a></div><MobileContactButtons language={route.language}/></>;
}
