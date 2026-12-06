import { Metadata } from 'next';

const DOMAIN = 'mejoriptv.org';
const BRAND_NAME = 'Mejor IPTV';
const FOCUS_KEYWORD = 'Mejor IPTV España';
const SECOND_FOCUS_KEYWORD = 'IPTV España';
const THIRD_FOCUS_KEYWORD = 'Comprar IPTV';

export const CONSTANTS = {
  DOMAIN,
  BRAND_NAME,
  FOCUS_KEYWORD,
  SECOND_FOCUS_KEYWORD,
  THIRD_FOCUS_KEYWORD,
  SITE_URL: `https://${DOMAIN}`,
  
  // Primary Focus Keywords (Top Spanish Search Terms with strict prioritization)
  PRIMARY_KEYWORDS: [
    'Mejor IPTV España',
    'IPTV España',
    'Comprar IPTV',
    'MejorIPTV',
    'iptv 4k',
    'prueba iptv gratis',
    'iptv estable',
    'iptv sin cortes',
  ],

  // Secondary & High-Intent Search Terms
  SECONDARY_KEYWORDS: [
    'comprar suscripcion iptv',
    'iptv españa 4k',
    'canales iptv estables',
    'prueba iptv gratis 24 horas',
    'mejor proveedor iptv españa',
    'futbol en directo iptv',
    'smart tv iptv app',
  ],

  // Business Contact Details (Phone retained)
  CONTACT: {
    email: `support@${DOMAIN}`,
    // NOTE: `phone` is used to build WhatsApp support links (protected routing). Do not change it here.
    phone: '+44 7549 589503',
    // Official telephone number (owner-confirmed). Use for public telephone fields and schema.org `telephone`.
    officialPhone: '+34 933254558',
    whatsapp: 'https://support-tv.online',
    supportHours: 'Soporte técnico 24/7 vía WhatsApp y correo electrónico',
  },

  // Major Target Regions / Cities in Spain
  TARGET_REGIONS: [
    'Madrid',
    'Barcelona',
    'Valencia',
    'Sevilla',
    'Zaragoza',
    'Málaga',
    'Murcia',
    'Palma',
    'Bilbao',
    'Alicante',
  ],

  // Value Propositions in Native Spanish (USPs)
  USPS: [
    'Servidores anti-freeze de alta velocidad sin cortes ni buffering',
    'Más de 20.000 canales en vivo y más de 120.000 películas y series VOD',
    'Activación instantánea en menos de 5 minutos tras el pago',
    'Todo el fútbol, LaLiga, Champions y deportes en calidad 4K & Full HD',
    'Compatible con Smart TV, Firestick, Android, iOS y dispositivos MAG',
  ],
};

export const generateSEOMetadata = (
  pageName: string,
  description?: string,
  path: string = '/'
): Metadata => {
  const defaultDescription = `Contrata el mejor servicio IPTV en España: más de 20.000 canales en vivo y VOD en 4K sin cortes. Solicita tu prueba IPTV gratis de 24 horas hoy mismo.`;
  // Avoid duplicated branding (e.g. "… | Mejor IPTV | Mejor IPTV - Mejor IPTV España 4K").
  const pageTitle = pageName.includes(BRAND_NAME) ? pageName : `${pageName} | ${BRAND_NAME}`;
  const url = `https://${DOMAIN}${path === '/' ? '' : path}`;
  const ogImage = {
    url: `https://${DOMAIN}/img/og-image.jpg`,
    width: 1200,
    height: 630,
    alt: pageTitle,
  };

  return {
    title: pageTitle,
    description: description || defaultDescription,
    keywords: [
      ...CONSTANTS.PRIMARY_KEYWORDS,
      ...CONSTANTS.SECONDARY_KEYWORDS,
    ].join(', '),
    metadataBase: new URL(`https://${DOMAIN}`),
    alternates: {
      canonical: url,
      languages: {
        'es-ES': url,
        'x-default': url,
      },
    },
    openGraph: {
      title: pageTitle,
      description: description || defaultDescription,
      url,
      siteName: BRAND_NAME,
      locale: 'es_ES',
      type: 'website',
      images: [ogImage],
    },
    twitter: {
      card: 'summary_large_image',
      title: pageTitle,
      description: description || defaultDescription,
      images: [ogImage.url],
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
};

// Owner decision (2026-12-06): channel pages (/canales/*) and legal pages are
// kept out of search results but their links are still followed. They are
// also excluded from app/sitemap.ts.
export const NOINDEX_FOLLOW: Metadata['robots'] = {
  index: false,
  follow: true,
  googleBot: { index: false, follow: true },
};

/** Returns the same metadata with `noindex, follow` robots directives. */
export const withNoIndex = (metadata: Metadata): Metadata => ({ ...metadata, robots: NOINDEX_FOLLOW });
