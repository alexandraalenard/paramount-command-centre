/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  eslint: {
    // Don't let code-style warnings block a deploy. Real type errors are still
    // caught (TypeScript checking stays on), so this only skips lint nags.
    ignoreDuringBuilds: true,
  },
};

export default nextConfig;
