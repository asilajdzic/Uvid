import type { NextConfig } from "next";
import path from "node:path";

const nextConfig: NextConfig = {
  turbopack: {
    // Keep resolution rooted in this app (parent folders may have lockfiles).
    root: path.join(__dirname),
  },
};

export default nextConfig;
