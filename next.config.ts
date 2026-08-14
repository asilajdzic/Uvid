import { loadEnvConfig } from "@next/env";
import type { NextConfig } from "next";
import path from "node:path";

const projectDir = path.join(__dirname);
loadEnvConfig(projectDir, process.env.NODE_ENV !== "production", undefined, true);

const nextConfig: NextConfig = {
  serverExternalPackages: ["@google/genai"],
  turbopack: {
    root: projectDir,
  },
};

export default nextConfig;
