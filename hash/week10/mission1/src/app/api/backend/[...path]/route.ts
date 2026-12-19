import "server-only";
import { type NextRequest, NextResponse } from "next/server";

const allowedRoutes: Record<string, RegExp[]> = {
  GET: [/^members\/(email|nickname)\/[^/]+$/, /^members\/me$/, /^members\/[1-9]\d*\/ratings$/, /^favorites(?:\/[1-9]\d*)?$/],
  POST: [/^auth\/login$/, /^members$/, /^favorites$/, /^ratings$/],
  PATCH: [/^members\/me$/, /^ratings\/[1-9]\d*$/],
  DELETE: [/^favorites\/[1-9]\d*$/, /^ratings\/[1-9]\d*$/],
};

async function proxy(request: NextRequest, context: RouteContext<"/api/backend/[...path]">) {
  const { path } = await context.params;
  const route = path.join("/");
  if (!allowedRoutes[request.method]?.some((pattern) => pattern.test(route))) {
    return NextResponse.json({ message: "지원하지 않는 회원 API 경로예요." }, { status: 404 });
  }

  const base = process.env.BACKEND_API_BASE_URL?.trim() ||
    (process.env.VERCEL ? "" : "http://localhost:8080");
  if (!base) {
    return NextResponse.json({ message: "회원 서비스 연결을 준비 중이에요. 잠시 후 다시 시도해 주세요." }, { status: 503 });
  }

  try {
    const target = new URL(base.replace(/\/+$/, "") + "/" + path.map(encodeURIComponent).join("/"));
    if (process.env.VERCEL && target.protocol !== "https:") {
      return NextResponse.json({ message: "회원 서비스 연결 설정을 확인해 주세요." }, { status: 503 });
    }
    target.search = request.nextUrl.search;
    const headers = new Headers({ Accept: "application/json" });
    for (const name of ["authorization", "content-type"]) {
      const value = request.headers.get(name);
      if (value) headers.set(name, value);
    }
    const response = await fetch(target, {
      method: request.method,
      headers,
      body: ["GET", "HEAD"].includes(request.method) ? undefined : await request.arrayBuffer(),
      cache: "no-store",
      redirect: "manual",
      signal: AbortSignal.timeout(10000),
    });
    if (response.status >= 300 && response.status < 400) {
      return NextResponse.json({ message: "회원 서비스 주소를 확인해 주세요." }, { status: 502 });
    }
    return new NextResponse(response.body, {
      status: response.status,
      headers: {
        "Content-Type": response.headers.get("content-type") || "application/json",
        "Cache-Control": "no-store",
      },
    });
  } catch {
    return NextResponse.json({ message: "회원 서비스에 연결하지 못했어요. 잠시 후 다시 시도해 주세요." }, { status: 502 });
  }
}

export { proxy as GET, proxy as POST, proxy as PATCH, proxy as DELETE };
