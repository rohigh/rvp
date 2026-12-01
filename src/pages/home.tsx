import ContactCta from "@/components/ui/contact-cta";
import WhyChooseUs from "@/components/ui/feature-08";
import CoreHero from "@/components/ui/syntra-hero";
import HowItWorks from "@/components/ui/svg-follow-scroll";
import WhatWeDo from "@/components/ui/what-we-do";
import WhoWeWorkWith from "@/components/ui/who-we-work-with";
import WhoWeAre from "@/components/ui/who-we-are";
import { HomeProducts } from "@/components/site/product-cards";
import type {Language} from "@/lib/navigation";
export default function HomePage({language}:{language:Language}){
 return <><CoreHero language={language}/><WhoWeAre language={language}/><WhatWeDo language={language}/><HomeProducts language={language}/><HowItWorks language={language}/><WhoWeWorkWith language={language}/><WhyChooseUs language={language}/><ContactCta language={language}/></>;
}
