import { NextRequest } from "next/server";

/**
 * 백엔드(ALB)로 요청을 대신 보내주는 프록시입니다.
 *
 * Vercel 은 HTTPS 로 서비스하는데 우리 ALB 는 HTTP 입니다.
 * 브라우저가 HTTPS 페이지에서 HTTP 를 직접 호출하면 혼합 콘텐츠로 차단되므로,
 * 브라우저는 같은 출처인 /api/backend/* 만 부르고 서버가 대신 ALB 를 호출합니다.
 * 서버 대 서버 통신에는 이 제약이 없습니다.
 *
 * 덤으로 백엔드 주소가 브라우저 번들에 노출되지 않습니다.
 */
async function proxy(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> },
) {
  const origin = process.env.API_ORIGIN;
  if (!origin) {
    return Response.json(
      { isSuccess: false, code: "PROXY500_1", message: "API_ORIGIN 환경 변수가 필요해요.", result: null },
      { status: 500 },
    );
  }

  const { path } = await context.params;
  const target = `${origin}/${path.join("/")}${request.nextUrl.search}`;

  // 필요한 헤더만 넘깁니다. host 같은 값을 그대로 넘기면 백엔드가 혼란스러워합니다.
  const headers = new Headers();
  const contentType = request.headers.get("content-type");
  if (contentType) headers.set("content-type", contentType);
  const authorization = request.headers.get("authorization");
  if (authorization) headers.set("authorization", authorization);

  const hasBody = request.method !== "GET" && request.method !== "HEAD";

  let upstream: Response;
  try {
    upstream = await fetch(target, {
      method: request.method,
      headers,
      body: hasBody ? await request.text() : undefined,
      cache: "no-store",
    });
  } catch {
    return Response.json(
      { isSuccess: false, code: "PROXY502_1", message: "백엔드에 연결하지 못했어요.", result: null },
      { status: 502 },
    );
  }

  const responseHeaders = new Headers();
  const upstreamContentType = upstream.headers.get("content-type");
  if (upstreamContentType) responseHeaders.set("content-type", upstreamContentType);

  return new Response(upstream.body, {
    status: upstream.status,
    headers: responseHeaders,
  });
}

export const GET = proxy;
export const POST = proxy;
export const PATCH = proxy;
export const PUT = proxy;
export const DELETE = proxy;
