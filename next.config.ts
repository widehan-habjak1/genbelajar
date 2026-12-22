import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  // Jui sekarang bernama GenjuAI; alamat lama tetap diarahkan ke halaman baru.
  async redirects() {
    return [{ source: "/jui", destination: "/genjuai", permanent: true }];
  },
};

export default nextConfig;
