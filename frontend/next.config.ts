import type { NextConfig } from "next";

// Laravel（API）の住所。開発は backend/serve.ps1 で起動する 8000（詳細設計書 3.2・3.3）
const apiOrigin = process.env.API_ORIGIN ?? "http://localhost:8000";

const nextConfig: NextConfig = {
  // 本番は、動かすのに要るものだけを1つのフォルダにまとめる（詳細設計書 7.1）
  output: "standalone",
  // 守りのヘッダー（AWS 構成設計書 4章）。本番の /api は Next.js を通らないので、Nginx が付ける
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          // ほかのサイトの中に埋め込ませない（見えないボタンを押させる攻撃を防ぐ）
          { key: "X-Frame-Options", value: "DENY" },
          // ファイルの種類を、ブラウザに推測させない
          { key: "X-Content-Type-Options", value: "nosniff" },
          // ほかのサイトへ移るとき、見ていたページの細かい URL を渡さない
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
    ];
  },
  // 開発中は、/api と /sanctum を Laravel へ転送する。
  // ブラウザから見ると画面と API が同じ住所になり、Sanctum の SPA 認証がそのまま動く。
  // 本番は Nginx が振り分けるので、ここまで届かない
  async rewrites() {
    return [
      { source: "/api/:path*", destination: `${apiOrigin}/api/:path*` },
      { source: "/sanctum/:path*", destination: `${apiOrigin}/sanctum/:path*` },
    ];
  },
};

export default nextConfig;
