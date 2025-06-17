/** @type {import('next').NextConfig} */
import { withNextVideo } from "next-video/process";

const nextConfig = {
  output: "standalone",
  images: {
    remotePatterns: [
      {
        // eslint-disable-next-line turbo/no-undeclared-env-vars -- 历史遗留问题，暂时忽略
        protocol: process.env.OSS_PROTOCOL || "https",
        // eslint-disable-next-line turbo/no-undeclared-env-vars -- 历史遗留问题，暂时忽略
        hostname: process.env.OSS_HOST || "minio-api.z-ctyun-stage.36node.com",
        port: "",
        // eslint-disable-next-line turbo/no-undeclared-env-vars -- 历史遗留问题，暂时忽略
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
        source: "/giztoy/getapp",
        destination: "/giztoy-application",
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
