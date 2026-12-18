import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // cacheComponents(PPR)를 켜면 라우트마다 정적 셸과 동적 함수가 따로 생겨
  // 서버리스 함수 개수가 늘어납니다. Vercel Hobby 플랜의 배포당 12개 제한에
  // 걸려서 배포 환경에서는 껐습니다. Suspense 스트리밍은 그대로 동작합니다.
  // cacheComponents: true,
  // partialPrefetching: true,
  // next/image로 외부 이미지를 쓰려면 가져올 서버를 허용 목록에 등록해야 합니다.
  images: {
    remotePatterns: [{ protocol: "https", hostname: "image.tmdb.org" }],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },

  /**
   * 백엔드(ALB)로 요청을 넘겨주는 프록시입니다.
   *
   * Vercel 은 HTTPS, 우리 ALB 는 HTTP 라서 브라우저가 직접 호출하면
   * 혼합 콘텐츠로 차단됩니다. 브라우저는 같은 출처인 /api/backend/* 만 부르고
   * Vercel 이 서버 쪽에서 ALB 를 호출합니다.
   *
   * 라우트 핸들러로도 같은 일을 할 수 있지만, 그러면 서버리스 함수를 하나 더 씁니다.
   * Hobby 플랜은 배포당 함수 12개가 상한이라 rewrite 로 처리했습니다.
   * rewrite 는 Vercel 라우팅 계층이 담당해 함수를 쓰지 않습니다.
   */
  async rewrites() {
    const origin = process.env.API_ORIGIN;
    if (!origin) return [];
    return [
      {
        source: "/api/backend/:path*",
        destination: `${origin}/:path*`,
      },
    ];
  },
};

export default nextConfig;
