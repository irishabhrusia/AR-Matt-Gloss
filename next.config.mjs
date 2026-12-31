const nextConfig = {
  reactStrictMode: false,
  allowedDevOrigins: ['4fzzcv5v-3000.inc1.devtunnels.ms', '*.devtunnels.ms'],
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'horizons-cdn.hostinger.com',
      },
      {
        protocol: 'https',
      hostname: 'images.pexels.com',
      },
    ],
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=31536000; includeSubDomains; preload',
          },
        ],
      },
      {
        source: '/llms.txt',
        headers: [
          {
            key: 'Content-Type',
            value: 'text/plain; charset=utf-8',
          },
        ],
      },
    ];
  },
  async redirects() {
    return [
      {
        source: '/index.html',
        destination: '/',
        permanent: true,
      },
      {
        source: '/services.html',
        destination: '/services',
        permanent: true,
      },
      {
        source: '/portfolio.html',
        destination: '/portfolio',
        permanent: true,
      },
      {
        source: '/testimonials.html',
        destination: '/testimonials',
        permanent: true,
      },
      {
        source: '/contact.html',
        destination: '/contact',
        permanent: true,
      },
      {
        source: '/services/cabinet-refinishing',
        destination: '/services/spray-painting',
        permanent: true,
      },
      {
        source: '/services/cabinet-refinishing.html',
        destination: '/services/spray-painting',
        permanent: true,
      },
      {
        source: '/services/spray-refinishing',
        destination: '/services/spray-painting',
        permanent: true,
      },
      {
        source: '/services/:slug.html',
        destination: '/services/:slug',
        permanent: true,
      },
      {
        source: '/limewash-specialist',
        destination: '/services/limewash-specialist',
        permanent: true,
      },
      {
        source: '/limewash-specialist.html',
        destination: '/services/limewash-specialist',
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
