import {pageHref,type Language} from '@/lib/navigation';
import {tx} from '@/lib/company';
import {LinkButton,PageFrame} from '@/components/site/shared';
export default function NotFound({language:l}:{language:Language}){return <PageFrame><section className="site-section"><div className="page-shell site-empty"><p className="site-eyebrow">404</p><h1>{tx(l,'This page could not be found.','ಈ ಪುಟ ಸಿಗಲಿಲ್ಲ.')}</h1><p>{tx(l,'Explore our products or return to RVP Refinery’s home page.','ನಮ್ಮ ಉತ್ಪನ್ನಗಳನ್ನು ನೋಡಿ ಅಥವಾ ಆರ್‌ವಿಪಿ ಮುಖಪುಟಕ್ಕೆ ಹಿಂತಿರುಗಿ.')}</p><div className="site-actions justify-center"><LinkButton href={pageHref(l,'')}>{tx(l,'Home','ಮುಖಪುಟ')}</LinkButton><LinkButton href={pageHref(l,'products')} outline>{tx(l,'Products','ಉತ್ಪನ್ನಗಳು')}</LinkButton></div></div></section></PageFrame>}
