import type { NextConfig } from "next";

const securityHeaders = [
  // يمنع عرض الموقع داخل iframe في موقع ثاني (حماية من clickjacking)
  { key: "X-Frame-Options", value: "DENY" },
  // يمنع المتصفح من تخمين نوع الملفات
  { key: "X-Content-Type-Options", value: "nosniff" },
  // يحدّ من المعلومات المرسلة للمواقع الأخرى عند الضغط على روابط خارجية
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // الموقع ما بحتاج الكاميرا ولا المايك ولا الموقع الجغرافي
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
];

const nextConfig: NextConfig = {
  /* config options here */
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [{ source: "/(.*)", headers: securityHeaders }];
  },
};

export default nextConfig;