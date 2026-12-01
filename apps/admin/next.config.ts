import path from 'node:path';

import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // The shared package ships TypeScript source, so Next compiles it too.
  transpilePackages: ['@bairho/shared'],
  // Hide the floating Next.js dev badge; it covers the sidebar footer.
  devIndicators: false,
  // npm workspaces install packages at the repo root.
  turbopack: { root: path.join(__dirname, '../..') },
};

export default nextConfig;
