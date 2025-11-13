/** @type {import('next').NextConfig} */
import { withNextVideo } from "next-video/process";

const nextConfig = {
  output: "standalone",
  images: {
    remotePatterns: [
      {
        protocol: process.env.OSS_PROTOCOL || "https",
        hostname: process.env.OSS_HOST || "minio-api.z-ctyun-stage.36node.com",
        port: "",
        pathname: process.env.OSS_PATHNAME || "/haivivi-uat/**",
      },
      {
        protocol: "https",
        hostname: "avatars.githubusercontent.com",
      },
      {
        protocol: "https",
        hostname: "cloudflare-ipfs.com",
      },
      {
        protocol: "https",
        hostname: "static.haivivi.cn",
      },
      {
        protocol: "https",
        hostname: "s3.haivivi.cn",
      },
    ],
    loaderFile: "./image-loader.js",
  },
  async redirects() {
    return [
      {
        source: "/bubblepal/getapp",
        destination: "/application",
        permanent: false, // 如果这是一个永久重定向，请设置为 true
      },
      {
        source: "/product",
        destination: "https://shops.haivivi.com/",
        permanent: false, // 如果这是一个永久重定向，请设置为 true
      },
      {
        source: "/zh/product",
        destination: "https://shops.haivivi.com/",
        permanent: false, // 如果这是一个永久重定向，请设置为 true
      },
      {
        source: "/en/product",
        destination: "https://shops.haivivi.com/",
        permanent: false, // 如果这是一个永久重定向，请设置为 true
      },
      {
        source: "/en/product/bubblepal ",
        destination: "https://shops.haivivi.com/",
        permanent: false, // 如果这是一个永久重定向，请设置为 true
      },
      {
        source: "/zh/product/bubblepal ",
        destination: "https://shops.haivivi.com/",
        permanent: false, // 如果这是一个永久重定向，请设置为 true
      },
    ];
  },
  experimental: {
    swcPlugins: [["@lingui/swc-plugin", {}]],
  },
  webpack: (config) => {
    config.module.rules.push({
      test: /\.po$/,
      use: {
        loader: "@lingui/loader",
      },
    });

    return config;
  },
  transpilePackages: ["@repo/i18n"],
  eslint: {
    // Warning: This allows production builds to successfully complete even if
    // your project has ESLint errors.
    ignoreDuringBuilds: true,
  },
};

export default withNextVideo(nextConfig, {
  folder: "src/videos",
  provider: "",
});
