import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // src/lib/fuente.ts lee los datos con fs; así se incluyen si una página se renderiza en el servidor.
  outputFileTracingIncludes: {
    "/**": ["./src/data/**/*.json"],
  },
};

export default nextConfig;
