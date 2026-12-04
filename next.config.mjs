/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  images: { formats: ['image/webp','image/avif'] },
};
export default nextConfig;
