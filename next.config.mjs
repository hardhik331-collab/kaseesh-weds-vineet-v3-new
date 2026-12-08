/** @type {import('next').NextConfig} */
// GitHub Pages serves the site from /<repo-name>/. Override with NEXT_PUBLIC_BASE_PATH="" for a root domain.
const repo = "kaseesh-weds-vineet-v3-new";
const isProd = process.env.NODE_ENV === "production";
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? (isProd ? `/${repo}` : "");

const nextConfig = {
  output: "export",
  basePath: basePath || undefined,
  assetPrefix: basePath ? `${basePath}/` : undefined,
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
};

export default nextConfig;
