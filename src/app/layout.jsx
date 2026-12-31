import './globals.css';
import { headers } from 'next/headers';
import ClientLayoutWrapper from '@/components/ClientLayoutWrapper';
import { getStylesheetForPath } from '@/lib/routeCss';

const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || 'https://ar-mattandgloss-decorators.com'
).replace(/\/+$/, '');

export async function generateMetadata() {
  const headersList = await headers();
  const rawPathname = headersList.get('x-pathname') || '/';
  const pathname =
    rawPathname === '/' ? '/' : rawPathname.replace(/\/+$/, '');
  const isAdmin = pathname.startsWith('/admin');
  const pageUrl = `${SITE_URL}${pathname}`;

  return {
    metadataBase: new URL(SITE_URL),
    title: 'AR Matt & Gloss Decorators | Make your walls unforgettable',
    description: 'Professional interior & exterior painting, limewash and spray finishes across London and Surrey. Fully insured, spotlessly tidy.',
    ...(isAdmin
      ? {}
      : {
          alternates: {
            canonical: pageUrl,
          },
        }),
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
    openGraph: {
      title: 'AR Matt & Gloss Decorators | Make your walls unforgettable',
      description: 'Professional interior & exterior painting, limewash and spray finishes across London and Surrey. Fully insured, spotlessly tidy.',
      url: pageUrl,
      siteName: 'AR Matt & Gloss Decorators',
      locale: 'en_GB',
      type: 'website',
    },
    icons: {
      icon: '/assets/graphics/favicon.svg',
    },
  };
}

export default async function RootLayout({ children }) {
  const headersList = await headers();
  const pathname = headersList.get('x-pathname') || '/';
  const ssrCssHref = getStylesheetForPath(pathname);

  return (
    <html lang="en-GB" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
        <meta name="format-detection" content="telephone=no, date=no, email=no, address=no" />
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
