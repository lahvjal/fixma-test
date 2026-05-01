/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // The Fixma editor renders this app inside an iframe. Allow it from
  // any localhost origin during development.
  async headers() {
    if (process.env.NODE_ENV !== "development") return [];
    return [
      {
        source: "/:path*",
        headers: [
          {
            key: "Content-Security-Policy",
            value:
              "frame-ancestors 'self' http://localhost:* http://127.0.0.1:*;",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
