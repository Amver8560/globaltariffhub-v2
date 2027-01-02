import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Un solo dominio para buscadores: www → sin www. /api queda afuera para no
  // afectar webhooks que pudieran apuntar a www.
  async redirects() {
    return [
      {
        source: "/:path((?!api/).*)",
        has: [{ type: "host", value: "www.globaltariffhub.com" }],
        destination: "https://globaltariffhub.com/:path",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
