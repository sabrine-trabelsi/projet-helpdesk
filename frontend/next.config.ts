import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // TypeScript strict : échoue le build si des erreurs de type existent
  typescript: { ignoreBuildErrors: false },
};

export default nextConfig;
