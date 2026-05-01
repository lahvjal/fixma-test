/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Allow the editor to talk to the workspace packages directly so we
  // don't need a build step in dev.
  transpilePackages: ["@fixma/shared-types", "@fixma/tailwind-intelligence"],
};

export default nextConfig;
