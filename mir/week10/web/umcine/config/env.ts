// NEXT_PUBLIC_ 값은 빌드할 때 코드에 들어갑니다.
// Vercel에서 값을 바꿨다면 새로 배포(Redeploy)해야 반영돼요.
const tmdbApiBaseUrl = process.env.NEXT_PUBLIC_TMDB_API_BASE_URL;
const tmdbAccessToken = process.env.NEXT_PUBLIC_TMDB_ACCESS_TOKEN;
const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;

if (!tmdbApiBaseUrl || !tmdbAccessToken) {
  throw new Error(
    "TMDB 환경 변수(NEXT_PUBLIC_TMDB_API_BASE_URL, NEXT_PUBLIC_TMDB_ACCESS_TOKEN)가 필요해요.",
  );
}

// 비어 있으면 요청이 프론트 자기 주소로 가서 404가 나므로, 처음부터 알려 줍니다.
if (!apiBaseUrl) {
  throw new Error(
    "백엔드 주소 환경 변수(NEXT_PUBLIC_API_BASE_URL)가 필요해요. 예: http://localhost:8080",
  );
}

// 끝의 /를 지워 "주소//members"처럼 되지 않게 합니다.
const trimTrailingSlash = (url: string) => url.replace(/\/+$/, "");

export const env = {
  tmdbApiBaseUrl: trimTrailingSlash(tmdbApiBaseUrl),
  tmdbAccessToken,
  apiBaseUrl: trimTrailingSlash(apiBaseUrl),
};
