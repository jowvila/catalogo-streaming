import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Imagens vêm do CDN do TMDB já otimizadas e no tamanho pedido; servir
    // direto evita a reotimização da Vercel (mais nítido e sem gastar cota).
    unoptimized: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "image.tmdb.org",
        pathname: "/t/p/**",
      },
    ],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
