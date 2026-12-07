import './globals.css';
import Script from 'next/script';
import ClientLayoutWrapper from '@/components/ClientLayoutWrapper';

export const metadata = {
  title: 'AR Matt & Gloss Decorators | Make your walls unforgettable',
  description: 'Professional interior & exterior painting, limewash and spray finishes across London and Surrey. Fully insured, spotlessly tidy.',
  icons: {
    icon: '/assets/graphics/favicon.svg',
  },
};

// Synchronously attach only the active route's stylesheet in <head> before <body> parses
const ROUTE_CSS_BOOT_SCRIPT = `(function(){try{var p=(window.location.pathname||'/').replace(/\\/$/,'').split('?')[0].split('#')[0];var h='/assets/css/home.css';if(p==='/services')h='/assets/css/services.css';else if(p==='/portfolio')h='/assets/css/portfolio.css';else if(p==='/testimonials')h='/assets/css/testimonials.css';else if(p==='/contact')h='/assets/css/contact.css';else if(p.indexOf('/services/interior-painting')!==-1)h='/assets/css/interior-painting.css';else if(p.indexOf('/services/exterior-painting')!==-1)h='/assets/css/exterior-painting.css';else if(p.indexOf('/services/limewash-specialist')!==-1)h='/assets/css/limewash-specialist.css';else if(p.indexOf('/services/decorative-finishes')!==-1)h='/assets/css/decorative-finishes.css';else if(p.indexOf('/services/cabinet-refinishing')!==-1||p.indexOf('/services/spray-refinishing')!==-1)h='/assets/css/cabinet-refinishing.css';else if(p.indexOf('/services/commercial-painting')!==-1)h='/assets/css/commercial-painting.css';else if(p.indexOf('/services/')===0){var s=p.split('/')[2];if(s)h='/assets/css/'+s+'.css';}else if(p.indexOf('/admin')===0){h='/assets/css/admin.css';}var d=document.documentElement;var l=document.getElementById('ssr-page-style');if(!l){l=document.createElement('link');l.id='ssr-page-style';l.rel='stylesheet';l.href=h;document.head.appendChild(l);}var done=false;var mark=function(st){if(done)return;done=true;l.dataset.cssStatus=st;d.dataset.readyPageCss=h;d.classList.remove('ar-css-pending');};try{if(l.sheet){mark('loaded');return;}}catch(e){mark('loaded');return;}d.classList.add('ar-css-pending');setTimeout(function(){mark('timeout');},800);l.addEventListener('load',function(){mark('loaded');},{once:true});l.addEventListener('error',function(){mark('error');},{once:true});}catch(e){document.documentElement.classList.remove('ar-css-pending');}})();`;

export default function RootLayout({ children }) {
  return (
    <html lang="en-GB" className="ar-css-pending" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <style dangerouslySetInnerHTML={{ __html: 'html.ar-css-pending body{opacity:0!important}' }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Poppins:wght@300;400;500;600;700;800&display=swap" rel="stylesheet" />
        <link rel="icon" type="image/svg+xml" href="/assets/graphics/favicon.svg" />
        <Script
          id="route-css-boot"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{ __html: ROUTE_CSS_BOOT_SCRIPT }}
        /> 
      </head>
      <body suppressHydrationWarning>
        <ClientLayoutWrapper>
          {children}
        </ClientLayoutWrapper>
      </body>
    </html>
  ); 
}
