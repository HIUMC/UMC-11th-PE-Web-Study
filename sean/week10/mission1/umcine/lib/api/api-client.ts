import ky from "ky";
import { env } from "@/config/env";

/**
 * 로컬에서는 "http://localhost:8080" 처럼 절대 주소가,
 * 배포 환경에서는 "/api/backend" 처럼 상대 경로가 들어옵니다.
 * 상대 경로면 브라우저의 현재 출처를 붙여 절대 주소로 만듭니다.
 */
function resolveBaseUrl(): string {
  const base = env.apiBaseUrl;
  if (!base.startsWith("/")) return base;
  if (typeof window !== "undefined") return `${window.location.origin}${base}`;
  // 이 클라이언트는 브라우저에서만 쓰이므로 서버 빌드 시의 대체값입니다.
  return `http://localhost:3000${base}`;
}

export const apiClient = ky.create({
  baseUrl: `${resolveBaseUrl()}/`,
});
