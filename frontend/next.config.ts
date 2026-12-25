import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
    remotePatterns: [
      { protocol: 'https', hostname: 'admissions.rgukt.in' },
      { protocol: 'https', hostname: 'cmsrkv.rgukt.in' },
      { protocol: 'https', hostname: 'www.rgukt.in' },
    ],
  },
};

export default nextConfig;
