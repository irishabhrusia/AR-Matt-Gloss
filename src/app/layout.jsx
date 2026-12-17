import './globals.css';
import { headers } from 'next/headers';
import ClientLayoutWrapper from '@/components/ClientLayoutWrapper';
import { getStylesheetForPath } from '@/lib/routeCss';

export const metadata = {
  title: 'AR Matt & Gloss Decorators | Make your walls unforgettable',
  description: 'Professional interior & exterior painting, limewash and spray finishes across London and Surrey. Fully insured, spotlessly tidy.',
  icons: {
    icon: '/assets/graphics/favicon.svg',
  },
};

export default async function RootLayout({ children }) {
  const headersList = await headers();
  const pathname = headersList.get('x-pathname') || '/';
  const ssrCssHref = getStylesheetForPath(pathname);

  return (
    <html lang="en-GB" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <link id="ssr-page-style" rel="stylesheet" href={ssrCssHref} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Poppins:wght@300;400;500;600;700;800&display=swap" rel="stylesheet" />
        <link rel="icon" type="image/svg+xml" href="/assets/graphics/favicon.svg" />
      </head>
      <body suppressHydrationWarning>
        <ClientLayoutWrapper>
          {children}
        </ClientLayoutWrapper>
      </body>
    </html>
  ); 
}
