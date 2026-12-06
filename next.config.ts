import type {NextConfig} from 'next';

const APEX_HOST = 'mejoriptv.org';

const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), browsing-topics=()' },
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: false,
  },
  // NOTE: `output: 'standalone'` (Cloud Run / AI Studio leftover) removed — the site
  // is deployed on Vercel, which does not use it. Unused `picsum.photos` image host
  // and `transpilePackages: ['motion']` (package never imported) also removed.

  async redirects() {
    return [
      // Canonical host: www -> apex (single 308 hop for https://www.*).
      {
        source: '/:path*',
        has: [{ type: 'host', value: `www.${APEX_HOST}` }],
        destination: `https://${APEX_HOST}/:path*`,
        permanent: true,
      },
      // Legacy URL from the previous (Dutch) template, crawled by Google and
      // previously linked from /opiniones as "Ver Planes".
      {
        source: '/pakketten',
        destination: '/planes',
        permanent: true,
      },
    ];
  },

  async headers() {
    return [
      {
        source: '/:path*',
        headers: securityHeaders,
      },
    ];
  },

  webpack: (config, {dev}) => {
    // HMR is disabled in AI Studio via DISABLE_HMR env var.
    // Do not modify - file watching is disabled to prevent flickering during agent edits.
    if (dev && process.env.DISABLE_HMR === 'true') {
      config.watchOptions = {
        ignored: /.*/,
      };
    }
    return config;
  },
};

export default nextConfig;
