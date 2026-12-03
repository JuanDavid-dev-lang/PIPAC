import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // El Dockerfile copia .next/standalone: requiere salida standalone.
  output: "standalone",
};

export default nextConfig;
