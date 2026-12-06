// app/layout.tsx
import type { Metadata, Viewport } from 'next';
import { Poppins } from 'next/font/google';
import './globals.css';
import Header from './components/Header';
import FloatingWhatsApp from './components/FloatingWhatsApp';
import Footer from './components/Footer';
import { CONSTANTS } from '@/lib/seo';
import { GoogleAnalytics } from '@next/third-parties/google';
import Loading from './components/loading';

// Only the weights actually used by the design (400/500/600/700).
// Weight 300 was never used; Montserrat was loaded but never applied to any element.
const poppins = Poppins({
  weight: ['400', '500', '600', '700'],
  subsets: ['latin'],
  variable: '--font-poppins',
  display: 'swap',
});

// Site-wide defaults. Every route defines its own title, description,
// canonical and Open Graph URL; nothing page-specific is set here so that
// no route can inherit the homepage canonical or og:url.
const DEFAULT_TITLE = `Mejor IPTV España - Suscripción 4K sin Cortes y Prueba 24h`;
const DEFAULT_DESCRIPTION = `IPTV en España con +20.000 canales y cine VOD en 4K. Servidores estables sin cortes. ¡Solicita tu prueba gratis de 24 horas hoy!`;

export const metadata: Metadata = {
  metadataBase: new URL(CONSTANTS.SITE_URL),
  title: DEFAULT_TITLE,
  description: DEFAULT_DESCRIPTION,
  applicationName: CONSTANTS.BRAND_NAME,
  openGraph: {
    siteName: CONSTANTS.BRAND_NAME,
    locale: 'es_ES',
    type: 'website',
    images: [
      {
        url: `${CONSTANTS.SITE_URL}/img/og-image.jpg`,
        width: 1200,
        height: 630,
        alt: CONSTANTS.BRAND_NAME,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    images: [`${CONSTANTS.SITE_URL}/img/og-image.jpg`],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },

  icons: {
    icon: [
      { url: '/img/favicons/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
      { url: '/img/favicons/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
      { url: '/img/favicons/favicon-48x48.png', sizes: '48x48', type: 'image/png' },
      { url: '/img/favicons/favicon-64x64.png', sizes: '64x64', type: 'image/png' },
      { url: '/img/favicons/favicon-96x96.png', sizes: '96x96', type: 'image/png' },
      { url: '/img/favicons/favicon-128x128.png', sizes: '128x128', type: 'image/png' },
      { url: '/img/favicons/favicon-256x256.png', sizes: '256x256', type: 'image/png' },
      { url: '/img/favicons/android-chrome-192x192.png', sizes: '192x192', type: 'image/png' },
      { url: '/img/favicons/android-chrome-512x512.png', sizes: '512x512', type: 'image/png' },
    ],
    shortcut: '/img/favicons/favicon.ico',
    apple: [
      { url: '/img/favicons/apple-touch-icon-57x57.png', sizes: '57x57', type: 'image/png' },
      { url: '/img/favicons/apple-touch-icon-72x72.png', sizes: '72x72', type: 'image/png' },
      { url: '/img/favicons/apple-touch-icon-114x114.png', sizes: '114x114', type: 'image/png' },
      { url: '/img/favicons/apple-touch-icon-120x120.png', sizes: '120x120', type: 'image/png' },
      { url: '/img/favicons/apple-touch-icon-144x144.png', sizes: '144x144', type: 'image/png' },
      { url: '/img/favicons/apple-touch-icon-152x152.png', sizes: '152x152', type: 'image/png' },
      { url: '/img/favicons/apple-touch-icon-180x180.png', sizes: '180x180', type: 'image/png' },
    ],
    // (removed the mask-icon entry: /img/favicons/safari-pinned-tab.svg does not exist and returned 404)
  },
};

// Fixed Viewport setup to pass responsive layout audits
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#1A1A1D',
};

// Site-wide structured data: only entities that are true for every page.
// (Product/AggregateRating, FAQPage and the homepage WebPage were removed from
// here: they described content that is not present on most pages.)
const OrganizationSchema = () => (
  <script
    type="application/ld+json"
    id="organization-schema"
    dangerouslySetInnerHTML={{
      __html: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'Organization',
        '@id': `${CONSTANTS.SITE_URL}/#organization`,
        name: CONSTANTS.BRAND_NAME,
        alternateName: 'Mejor IPTV España',
        url: CONSTANTS.SITE_URL,
        logo: `${CONSTANTS.SITE_URL}/img/logo.png`,
        email: CONSTANTS.CONTACT.email,
        telephone: CONSTANTS.CONTACT.officialPhone,
        contactPoint: {
          '@type': 'ContactPoint',
          telephone: CONSTANTS.CONTACT.officialPhone,
          email: CONSTANTS.CONTACT.email,
          contactType: 'customer service',
          availableLanguage: ['Spanish', 'English'],
        },
      }),
    }}
  />
);

const WebsiteSchema = () => (
  <script
    type="application/ld+json"
    id="website-schema"
    dangerouslySetInnerHTML={{
      __html: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        '@id': `${CONSTANTS.SITE_URL}/#website`,
        name: CONSTANTS.BRAND_NAME,
        alternateName: 'Mejor IPTV España',
        url: CONSTANTS.SITE_URL,
        inLanguage: 'es-ES',
        publisher: { '@id': `${CONSTANTS.SITE_URL}/#organization` },
      }),
    }}
  />
);

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-ES" suppressHydrationWarning className={poppins.variable}>
      <head>
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="theme-color" content="#1A1A1D" />
        <meta name="thumbnail" content={`${CONSTANTS.SITE_URL}/img/og-image.jpg`} />
      </head>
      <body
        className={`${poppins.className} antialiased min-h-screen bg-[#1A1A1D] text-[#F1E8DB]`}
        suppressHydrationWarning
      >
        <OrganizationSchema />
        <WebsiteSchema />

        <a
          href="#contenido"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[10000] focus:px-4 focus:py-2 focus:rounded-full focus:bg-[#FFC400] focus:text-[#111113] focus:font-black focus:text-sm"
        >
          Saltar al contenido principal
        </a>
        <Loading />
        <Header />
        <main id="contenido">{children}</main>
        <Footer />

        <GoogleAnalytics gaId="G-J6D6ZYTLT9" />
        <FloatingWhatsApp />
      </body>
    </html>
  );
}