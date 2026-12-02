import {Phone} from "lucide-react";
import {company, tx, whatsappHref} from "@/lib/company";
import type {Language} from "@/lib/navigation";

export default function MobileContactButtons({language}:{language:Language}) {
 const buttonClass="grid size-[52px] place-items-center rounded-full border border-white/70 shadow-[0_4px_20px_rgba(9,34,67,0.22)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand";
 return (
  <nav aria-label={tx(language,"Quick contact","ತ್ವರಿತ ಸಂಪರ್ಕ")} className="fixed z-40 flex flex-col gap-3 md:hidden" style={{right:"max(16px, env(safe-area-inset-right))",bottom:"max(24px, env(safe-area-inset-bottom))"}}>
   <a href={`tel:${company.phone}`} aria-label={tx(language,"Call RVP Refinery","ಆರ್‌ವಿಪಿ ರಿಫೈನರಿಗೆ ಕರೆ ಮಾಡಿ")} title={tx(language,"Call us","ಕರೆ ಮಾಡಿ")} className={`${buttonClass} bg-[#E59833] text-[#092243]`}>
    <Phone aria-hidden="true" className="size-6" strokeWidth={2}/>
   </a>
   <a href={whatsappHref()} target="_blank" rel="noopener noreferrer" aria-label={tx(language,"Chat with RVP Refinery on WhatsApp","ವಾಟ್ಸಾಪ್‌ನಲ್ಲಿ ಆರ್‌ವಿಪಿ ರಿಫೈನರಿಯನ್ನು ಸಂಪರ್ಕಿಸಿ")} title={tx(language,"WhatsApp us","ವಾಟ್ಸಾಪ್‌ನಲ್ಲಿ ಸಂಪರ್ಕಿಸಿ")} className={`${buttonClass} bg-[#168A48] text-white`}>
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="size-7">
     <path d="M20.5 11.6a8.5 8.5 0 0 1-12.6 7.5L3 20.5l1.4-4.7a8.5 8.5 0 1 1 16.1-4.2Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round"/>
     <path d="m8.3 7.2 1.4 2.5-1 1.1c.8 1.7 1.9 2.8 3.7 3.6l1.1-1 2.5 1.4c.2.1.3.4.2.6-.4 1.1-1.2 1.6-2.3 1.4-3.5-.7-6.7-3.8-7.4-7.2-.2-1.1.2-1.9 1.2-2.5.2-.1.5-.1.6.1Z" fill="currentColor"/>
    </svg>
   </a>
  </nav>
 );
}
