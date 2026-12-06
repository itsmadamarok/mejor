// app/instalacion/layout.tsx
import type { Metadata } from 'next';
import { CONSTANTS, generateSEOMetadata } from '@/lib/seo';

const PAGE_TITLE = `Cómo Instalar IPTV en España - Guía Paso a Paso`;
const PAGE_DESCRIPTION = `Configura IPTV en Smart TV, Firestick y Android. Tutorial paso a paso para una instalación rápida, estable y fácil. ¡Empieza hoy!`;

export const metadata: Metadata = {
  ...generateSEOMetadata(
    'Cómo Instalar IPTV en España',
    PAGE_DESCRIPTION,
    '/instalacion'
  ),
  title: `${PAGE_TITLE}`,
  description: PAGE_DESCRIPTION,
  keywords: [
    'guia instalacion iptv',
    'como instalar iptv firestick',
    'configurar iptv smart tv',
    'instalar iptv android tv',
    'codigo downloader iptv',
    'instalar tivimate españa',
    'ibo player smart tv tutorial',
    'iptv smarters pro instalacion',
    'configuracion iptv españa',
    'iptv sin cortes instalacion',
    CONSTANTS.BRAND_NAME,
  ],
  metadataBase: new URL(`https://${CONSTANTS.DOMAIN}`),
  alternates: {
    canonical: `https://${CONSTANTS.DOMAIN}/instalacion`,
    languages: {
      'es-ES': `https://${CONSTANTS.DOMAIN}/instalacion`,
      'x-default': `https://${CONSTANTS.DOMAIN}/instalacion`,
    },
  },
  openGraph: {
    title: `${PAGE_TITLE}`,
    description: PAGE_DESCRIPTION,
    url: `https://${CONSTANTS.DOMAIN}/instalacion`,
    siteName: CONSTANTS.BRAND_NAME,
    locale: 'es_ES',
    type: 'article',
    images: [
      {
        url: `https://${CONSTANTS.DOMAIN}/img/og-image.jpg`,
        width: 1200,
        height: 630,
        alt: `Guía de Instalación IPTV para todos los dispositivos - ${CONSTANTS.BRAND_NAME}`,
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: `${PAGE_TITLE}`,
    description: PAGE_DESCRIPTION,
    images: [`https://${CONSTANTS.DOMAIN}/img/og-image.jpg`],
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
};

// HowTo (rich result retired by Google) and an FAQPage whose questions did not
// match the visible FAQ were removed in Phase 1.

const BreadcrumbSchema = () => (
  <script
    type="application/ld+json"
    id="breadcrumb-schema"
    suppressHydrationWarning
    dangerouslySetInnerHTML={{
      __html: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Inicio',
            item: `https://${CONSTANTS.DOMAIN}`,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'Guía de Instalación',
            item: `https://${CONSTANTS.DOMAIN}/instalacion`,
          },
        ],
      }),
    }}
  />
);

// Organization is declared once site-wide in app/layout.tsx.

const WebPageSchema = () => (
  <script
    type="application/ld+json"
    id="webpage-schema"
    suppressHydrationWarning
    dangerouslySetInnerHTML={{
      __html: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        name: `${PAGE_TITLE}`,
        description: PAGE_DESCRIPTION,
        url: `https://${CONSTANTS.DOMAIN}/instalacion`,
        primaryImageOfPage: {
          '@type': 'ImageObject',
          url: `https://${CONSTANTS.DOMAIN}/img/og-image.jpg`,
          width: '1200',
          height: '630',
        },
      }),
    }}
  />
);

export default function InstallationLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <WebPageSchema />
      <BreadcrumbSchema />
      {children}
    </>
  );
}