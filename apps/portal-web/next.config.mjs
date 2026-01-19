/** @type {import('next').NextConfig} */

// 路由重定向配置
const redirectsConfig = [
  {
    source: "/pwc",
    destination: "/portal-website-config/base-info",
    permanent: true, // 如果这是一个永久重定向，请设置为 true
  },
  {
    source: "/pp",
    destination: "/partner-profile/info",
    permanent: true, // 如果这是一个永久重定向，请设置为 true
  },
  {
    source: "/pm",
    destination: "/partners",
    permanent: true, // 如果这是一个永久重定向，请设置为 true
  },
  {
    source: "/sm",
    destination: "/stock/stats",
    permanent: true, // 如果这是一个永久重定向，请设置为 true
  },
  {
    source: "/sl",
    destination: "/sn-lookup/sn",
    permanent: true, // 如果这是一个永久重定向，请设置为 true
  },
  {
    source: "/rm",
    destination: "/resources",
    permanent: true, // 如果这是一个永久重定向，请设置为 true
  },
  {
    source: "/dcpam",
    destination: "/dcpam/partners",
    permanent: true, // 如果这是一个永久重定向，请设置为 true
  },
  {
    source: "/dcps",
    destination: "/dcps/series",
    permanent: true, // 如果这是一个永久重定向，请设置为 true
  },
  {
    source: "/dce",
    destination: "/dce/character",
    permanent: true, // 如果这是一个永久重定向，请设置为 true
  },
  {
    source: "/cdcc",
    destination: "/cdcc/character",
    permanent: true, // 如果这是一个永久重定向，请设置为 true
  },
  {
    source: "/dsppm",
    destination: "/dsppm/product",
    permanent: true, // 如果这是一个永久重定向，请设置为 true
  },
  {
    source: "/dca",
    destination: "/dca/pending-review",
    permanent: true, // 如果这是一个永久重定向，请设置为 true
  },
  {
    source: "/dlm",
    destination: "/dlm/license",
    permanent: true, // 如果这是一个永久重定向，请设置为 true
  },
  {
    source: "/mpm",
    destination: "/mpm/message",
    permanent: true, // 如果这是一个永久重定向，请设置为 true
  },
  {
    source: "/owc",
    destination: "/owc/home",
    permanent: true, // 如果这是一个永久重定向，请设置为 true
  },
  {
    source: "/rpc",
    destination: "/rpc/resource-policy",
    permanent: true, // 如果这是一个永久重定向，请设置为 true
  },
  {
    source: "/mm",
    destination: "/mm/audio-track",
    permanent: true, // 如果这是一个永久重定向，请设置为 true
  },
  {
    source: "/cpb",
    destination: "/cpb/overview",
    permanent: true, // 如果这是一个永久重定向，请设置为 true
  },
  {
    source: "/apc",
    destination: "/apc/access-policy",
    permanent: true, // 如果这是一个永久重定向，请设置为 true
  },
  {
    source: "/bm",
    destination: "/bm/material",
    permanent: true, // 如果这是一个永久重定向，请设置为 true
  },
  {
    source: "/cf",
    destination: "/cf/app-wish-list",
    permanent: true, // 如果这是一个永久重定向，请设置为 true
  },
  {
    source: "/rcm",
    destination: "/rcm/campaign",
    permanent: true, // 如果这是一个永久重定向，请设置为 true
  },
  {
    source: "/am",
    destination: "/aiot/project",
    permanent: true, // 如果这是一个永久重定向，请设置为 true
  },
  {
    source: "/um",
    destination: "/um/user-figurine-tokens",
    permanent: true, // 如果这是一个永久重定向，请设置为 true
  },
  {
    source: "/ach",
    destination: "/ach/achievement-config",
    permanent: true, // 如果这是一个永久重定向，请设置为 true
  },
  {
    source: "/fm",
    destination: "/fm/firmwares",
    permanent: true, // 如果这是一个永久重定向，请设置为 true
  },
];

const nextConfig = {
  output: "standalone",
  reactStrictMode: true,
  transpilePackages: ["next-mdx-remote"],
  // Ensure local GeoIP mmdb files under src/lib/geoip/data are available in standalone output.
  outputFileTracingIncludes: {
    "*": ["src/lib/geoip/data/*.mmdb"],
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*",
      },
    ],
  },
  eslint: {
    // Warning: This allows production builds to successfully complete even if
    // your project has ESLint errors.
    ignoreDuringBuilds: true,
  },
  logging: {
    incomingRequests: {
      ignore: [/\/src\//, /^\/_next.*/],
    },
  },
  async redirects() {
    return redirectsConfig;
  },
};

export default nextConfig;
