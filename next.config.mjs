/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'cmjqbfnpzahghxlmgbzv.supabase.co',
      },

      {
        protocol: 'https',
        hostname: 'via.placeholder.com',
      },

      // URLs públicas de Supabase Storage
      {
        protocol: 'https',
        hostname: '*.supabase.co',
      },
    ],
  },
};

export default nextConfig;