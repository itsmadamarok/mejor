// app/planes/layout.tsx
import type { Metadata } from 'next';
import { CONSTANTS, generateSEOMetadata } from '@/lib/seo';
import PageSchema from '../components/PageSchema';
import { getAllPlans, CURRENCY } from '@/lib/pricing';

// Optimized Title & Description without numbers (Strict SERP Length Constraints)
const PAGE_TITLE = `Suscripción IPTV España - Fútbol, Cine y Series sin Cortes`; // 59 chars
const PAGE_DESCRIPTION = `La televisión IPTV más estable de España. Canales de fútbol en directo, cine 4K y series. Activación inmediata. ¡Prueba gratis hoy!`; // 158 chars

export const metadata: Metadata = {
  ...generateSEOMetadata(
    'Suscripción IPTV España',
    PAGE_DESCRIPTION,
    '/planes'
  ),
  title: `${PAGE_TITLE}`,
  description: PAGE_DESCRIPTION,
  keywords: [
    'planes iptv españa',
    'precios suscripcion iptv',
    'comprar iptv calidad 4k',
    'iptv canales futbol españa',
    'iptv sin cortes alta definicion',
    'proveedor iptv estable españa',
    'prueba iptv sin compromiso',
    CONSTANTS.BRAND_NAME,
  ],
  metadataBase: new URL(`https://${CONSTANTS.DOMAIN}`),
  alternates: {
    canonical: `https://${CONSTANTS.DOMAIN}/planes`,
    languages: {
      'es-ES': `https://${CONSTANTS.DOMAIN}/planes`,
      'x-default': `https://${CONSTANTS.DOMAIN}/planes`,
    },
  },
  openGraph: {
    title: `${PAGE_TITLE}`,
    description: PAGE_DESCRIPTION,
    url: `https://${CONSTANTS.DOMAIN}/planes`,
    siteName: CONSTANTS.BRAND_NAME,
    locale: 'es_ES',
    type: 'website',
    images: [
      {
        url: `https://${CONSTANTS.DOMAIN}/img/og-image.jpg`,
        width: 1200,
        height: 630,
        alt: `Planes y Suscripciones IPTV Premium - ${CONSTANTS.BRAND_NAME}`,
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

// JSON-LD Product & Offers Schema — generated from the single approved price
// source (lib/pricing.ts), so it always matches the prices shown on this page.
// No rating/review data: none has been verified.
const PricingPageSchema = () => (
  <script
    type="application/ld+json"
    id="pricing-page-schema"
    dangerouslySetInnerHTML={{
      __html: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: `Suscripción ${CONSTANTS.BRAND_NAME} - IPTV España`,
        image: `https://${CONSTANTS.DOMAIN}/img/og-image.jpg`,
        description: PAGE_DESCRIPTION,
        brand: {
          '@type': 'Brand',
          name: CONSTANTS.BRAND_NAME,
        },
        offers: getAllPlans().map((plan) => ({
          '@type': 'Offer',
          name: `${plan.months} meses - ${plan.devices} ${plan.devices > 1 ? 'dispositivos' : 'dispositivo'}`,
          price: plan.price.toFixed(2),
          priceCurrency: CURRENCY,
          availability: 'https://schema.org/InStock',
          url: `https://${CONSTANTS.DOMAIN}/planes`,
        })),
      }),
    }}
  />
);

// Breadcrumb Schema
const BreadcrumbSchema = () => (
  <script
    type="application/ld+json"
    id="breadcrumb-schema"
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
            name: 'Planes y Precios',
            item: `https://${CONSTANTS.DOMAIN}/planes`,
          },
        ],
      }),
    }}
  />
);

export default function PkgLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <PricingPageSchema />
      <BreadcrumbSchema />
      <PageSchema path="/planes" name={PAGE_TITLE} description={PAGE_DESCRIPTION} />
      {children}
    </>
  );
}