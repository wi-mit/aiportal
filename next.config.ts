import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin();

const nextConfig: NextConfig = {
  output: "standalone",
  webpack(config) {
    config.module.rules.push({
      test: /\.svg$/,
      use: ["@svgr/webpack"],
    });
    return config;
  },
  images: {
    localPatterns: [
      {
        pathname: "/**",
      },
    ],
  },
  turbopack: {
    root: __dirname,
    rules: {
      "*.svg": {
        loaders: ["@svgr/webpack"],
        as: "*.js",
      },
    },
  },
  redirects() {
    return [
      {
        source: "/buttons-group",
        destination: "/buttons",
        permanent: true,
      },
      {
        source: "/modals",
        destination: "/dialogs",
        permanent: true,
      },
      {
        source: "/text-generator",
        destination: "/ai-chat/text",
        permanent: true,
      },
      {
        source: "/image-generator",
        destination: "/ai-chat/image",
        permanent: true,
      },
      {
        source: "/code-generator",
        destination: "/ai-chat/code",
        permanent: true,
      },
      {
        source: "/video-generator",
        destination: "/ai-chat/video",
        permanent: true,
      },
      {
        source: "/ai-settings",
        destination: "/ai-settings/account",
        permanent: true,
      },
      {
        source: "/:locale(en|ar)/ai-models/notebooks/:id/workspace",
        destination: "/:locale/ai-models/notebooks/:id",
        permanent: true,
      },
      {
        source: "/:locale(en|ar)/ai-models/model-serving",
        destination: "/:locale/ai-models/agentic-harness",
        permanent: true,
      },
      {
        source: "/:locale(en|ar)/ai-models/model-serving/:path*",
        destination: "/:locale/ai-models/agentic-harness/:path*",
        permanent: true,
      },
      {
        source: "/:locale(en|ar)/ai-models/agentic-harness/har-dep-chat-demo",
        destination: "/:locale/ai-models/agentic-harness/har-dep-seed-chat",
        permanent: true,
      },
    ];
  },
};

export default withNextIntl(nextConfig);
