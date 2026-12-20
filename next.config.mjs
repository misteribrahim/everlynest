/** @type {import('next').NextConfig} */
const nextConfig = { async redirects() { return [ { source: '/blog/:path*', destination: '/', permanent: true }, { source: '/posts/:path*', destination: '/', permanent: true }, { source: '/category/:path*', destination: '/', permanent: true }, { source: '/media/:path*', destination: '/', permanent: true }, { source: '/admin/:path*', destination: '/', permanent: true } ]; } };
export default nextConfig;
