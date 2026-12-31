import { fileURLToPath } from 'node:url';

const API_ORIGIN = process.env.API_ORIGIN || 'http://localhost:5001';

/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  turbopack: { root: fileURLToPath(new URL('.', import.meta.url)) },
  images: {
    qualities: [75],
    remotePatterns: [{ protocol: 'https', hostname: 'res.cloudinary.com' }],
  },
  // The browser only talks to this site, so the session cookie stays first-party.
  async rewrites() {
    return [{ source: '/api/:path*', destination: `${API_ORIGIN}/api/:path*` }];
  },
  async headers() {
    return [{
      source: '/:path*',
      headers: [
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
        { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      ],
    }];
  },
};
export default nextConfig;
