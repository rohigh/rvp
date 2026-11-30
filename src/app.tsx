import React, { Suspense, lazy, useEffect, useState } from "react";

import FooterInverse from "@/components/ui/footer-inverse";
import ContactCta from "@/components/ui/contact-cta";
import WhyChooseUs from "@/components/ui/feature-08";
import CoreHero from "@/components/ui/syntra-hero";
import HowItWorks from "@/components/ui/svg-follow-scroll";
import WhatWeDo from "@/components/ui/what-we-do";
import WhoWeWorkWith from "@/components/ui/who-we-work-with";
import WhoWeAre from "@/components/ui/who-we-are";
import Navbar from "@/components/ui/navbar-02";
import { HomeProducts } from "@/components/site/product-cards";
import { pages, type Language } from "@/lib/navigation";
import { findProductBySlug, isProductId } from "@/lib/products";
import { metadata, setPageMeta, tx } from "@/lib/company";
import "./index.css";
import {parseRoute, type Route} from "@/lib/route";
import PrivacyPage from "./pages/privacy";
import NotFoundPage from "./pages/not-found";

import CollectionPage from "./pages/collection";
import ProductsPage from "./pages/products";
import ProductDetailPage from "./pages/product-detail";
import AboutPage from "./pages/about";
import ContactPage from "./pages/contact";
import BlogsPage from "./pages/blogs";
function HomePage({language}:{language:Language}){
 return <><CoreHero language={language}/><WhoWeAre language={language}/><WhatWeDo language={language}/><HomeProducts language={language}/><HowItWorks language={language}/><WhoWeWorkWith language={language}/><WhyChooseUs language={language}/><ContactCta language={language}/></>;
}
export function App({initialRoute}:{initialRoute?:Route}){
 const [route,setRoute]=useState(()=>initialRoute || parseRoute(location.pathname+location.search));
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
 let content:React.ReactNode;
 switch(route.notFound?"404":route.currentPage){
  case "404":content=<NotFoundPage language={route.language}/>;break;
  case "privacy":content=<PrivacyPage language={route.language}/>;break;
  case "used-oil-collection":content=<CollectionPage language={route.language}/>;break;
  case "products":content=product?<ProductDetailPage language={route.language} product={product}/>:<ProductsPage language={route.language} selectedProduct={route.selectedProduct}/>;break;
  case "about":content=<AboutPage language={route.language}/>;break;
  case "contact":content=<ContactPage language={route.language} selectedProduct={route.selectedProduct}/>;break;
  case "blogs":content=<BlogsPage language={route.language} articleSlug={route.articleSlug}/>;break;
  default:content=<HomePage language={route.language}/>;
 }
 return <><Navbar {...route}/><main id="main-content" tabIndex={-1}><Suspense fallback={<div className="mx-auto min-h-[70vh] max-w-7xl px-6 py-24" role="status">{tx(route.language,"Loading page…","ಪುಟ ಲೋಡ್ ಆಗುತ್ತಿದೆ…")}</div>}><React.Fragment key={route.currentPage+"/"+(route.articleSlug||route.productSlug||"")}>{content}</React.Fragment></Suspense></main><FooterInverse {...route}/><div className="bg-brand text-white text-center py-4"><a href={`/${route.language}/privacy`}>{tx(route.language,"Privacy policy","ಗೌಪ್ಯತಾ ನೀತಿ")}</a></div></>;
}
