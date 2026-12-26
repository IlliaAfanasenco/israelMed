import { networkInterfaces } from 'node:os';
import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts');

const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
];

/** Addresses of this computer in the local network, for example 192.168.0.244. */
const localNetworkAddresses = Object.values(networkInterfaces())
  .flatMap((addresses) => addresses ?? [])
  .filter((address) => address.family === 'IPv4' && !address.internal)
  .map((address) => address.address);

const nextConfig: NextConfig = {
  // Lets a phone open the development server. Without it the page loads, but no button works
  allowedDevOrigins: localNetworkAddresses,
  // A clinic photo can be 5 MB, and the form around it needs a little more
  experimental: { serverActions: { bodySizeLimit: '5500kb' } },
  poweredByHeader: false,
  serverExternalPackages: ['@libsql/client', 'libsql'],
  async headers() {
    return [{ source: '/:path*', headers: securityHeaders }];
  },
};

export default withNextIntl(nextConfig);
