// app/atencion-al-cliente/layout.tsx
// The page is a Client Component and cannot export metadata, so this layout
// provides it. Without it the route inherited the homepage title and canonical.
import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { CONSTANTS, generateSEOMetadata } from '@/lib/seo';

const PAGE_TITLE = `Atención al Cliente - Contacta con ${CONSTANTS.BRAND_NAME}`;
const PAGE_DESCRIPTION = `Contacta con el equipo de ${CONSTANTS.BRAND_NAME}: soporte técnico 24/7 por WhatsApp y correo electrónico para dudas sobre instalación, planes y tu suscripción IPTV.`;
const PATH = '/atencion-al-cliente';

export const metadata: Metadata = generateSEOMetadata(PAGE_TITLE, PAGE_DESCRIPTION, PATH);

const contactPageSchema = {
  '@context': 'https://schema.org',
  '@type': 'ContactPage',
  name: PAGE_TITLE,
  description: PAGE_DESCRIPTION,
  url: `${CONSTANTS.SITE_URL}${PATH}`,
  inLanguage: 'es-ES',
  isPartOf: { '@id': `${CONSTANTS.SITE_URL}/#website` },
  about: { '@id': `${CONSTANTS.SITE_URL}/#organization` },
};

const breadcrumbSchema = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Inicio', item: CONSTANTS.SITE_URL },
    { '@type': 'ListItem', position: 2, name: 'Atención al Cliente', item: `${CONSTANTS.SITE_URL}${PATH}` },
  ],
};

export default function CustomerServiceLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <script
        type="application/ld+json"
        id="contact-page-schema"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(contactPageSchema) }}
      />
      <script
        type="application/ld+json"
        id="contact-breadcrumb-schema"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      {children}
    </>
  );
}
