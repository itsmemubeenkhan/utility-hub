/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Inline critical CSS to eliminate render-blocking stylesheets
  experimental: {
    optimizeCss: true,
  },
  async redirects() {
    // Canonical domain is https://www.theutilityhub.online - consolidate link
    // equity by 301-redirecting the apex domain (and any other host variants).
    return [
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'theutilityhub.online' }],
        destination: 'https://www.theutilityhub.online/:path*',
        permanent: true,
      },
      // 2026-12-09 SEO: exact-match head-term slugs were 404 (GSC live test).
      // Redirect them to the real calculators so the URLs resolve + any links
      // to the generic slugs consolidate onto the live pages.
      {
        source: '/tools/loan-calculator',
        destination: '/tools/loan-payment-calculator',
        permanent: true,
      },
      {
        source: '/tools/salary-calculator',
        destination: '/tools/salary-paycheck-calculator',
        permanent: true,
      },
    ];
  },
};
module.exports = nextConfig;
