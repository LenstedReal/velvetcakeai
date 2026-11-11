/** @type {import('next').NextConfig} */
const dev = process.env.NODE_ENV !== 'production';

const nextConfig = {
  reactStrictMode: true,
  eslint: { ignoreDuringBuilds: true },
  typescript: { ignoreBuildErrors: true },
  allowedDevOrigins: ['*'],
  async rewrites() {
    // Dev: proxy to the local uvicorn server.
    // Production (Vercel): hand every /api/* request to the Python function in
    // api/index.py. Without this the catch-all page answered /api/* with HTML,
    // so the site loaded but had no characters, no login and no chat.
    return [
      { source: '/api', destination: dev ? 'http://127.0.0.1:8000/api/' : '/api/' },
      { source: '/api/:path*', destination: dev ? 'http://127.0.0.1:8000/api/:path*' : '/api/' },
    ];
  },
};

export default nextConfig;
