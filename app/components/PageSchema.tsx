import { CONSTANTS } from '@/lib/seo';

type PageSchemaProps = {
  /** Route path, e.g. "/politica-dmca". */
  path: string;
  /** Visible page name (without the brand suffix). */
  name: string;
  description: string;
  /** Breadcrumb label for this page; omit when the route already has its own BreadcrumbList. */
  breadcrumb?: string;
};

// Per-page WebPage (+ optional Spanish BreadcrumbList) JSON-LD, linked to the
// site-wide Organization and WebSite nodes defined in app/layout.tsx.
export default function PageSchema({ path, name, description, breadcrumb }: PageSchemaProps) {
  const url = `${CONSTANTS.SITE_URL}${path}`;
  const graph: Record<string, unknown>[] = [
    {
      '@type': 'WebPage',
      '@id': `${url}#webpage`,
      url,
      name,
      description,
      inLanguage: 'es-ES',
      isPartOf: { '@id': `${CONSTANTS.SITE_URL}/#website` },
      about: { '@id': `${CONSTANTS.SITE_URL}/#organization` },
    },
  ];

  if (breadcrumb) {
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'Inicio', item: CONSTANTS.SITE_URL },
        { '@type': 'ListItem', position: 2, name: breadcrumb, item: url },
      ],
    });
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }),
      }}
    />
  );
}
