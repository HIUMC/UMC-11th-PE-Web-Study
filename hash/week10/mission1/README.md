# UMCine · 10주차 Vercel 배포

9주차 Next.js App Router 앱을 배포 환경에 맞게 옮긴 프로젝트입니다.

## 로컬 실행

```sh
pnpm install --frozen-lockfile
cp .env.example .env.local
pnpm dev
```

`.env.local`에 `TMDB_ACCESS_TOKEN`을 입력합니다. 이전 주차의 로컬 TMDB 설정도 읽을 수 있습니다.
공통 레이아웃에는 Vercel Web Analytics를 연결했습니다. Vercel 대시보드에서 해당 프로젝트의 Analytics를 활성화해 사용합니다.

회원 API는 `BACKEND_API_BASE_URL`을 사용하며, 로컬 기본값은 `http://localhost:8080`입니다.

## Vercel 설정

- 플랜: 개인 학습용 Hobby
- Framework Preset: Next.js
- 스터디 저장소 Root Directory: `hash/week10/mission1`
- Build Command: `pnpm build`
- Install Command: `pnpm install --frozen-lockfile`
- Node.js: 24.x
- 환경 변수: `TMDB_ACCESS_TOKEN`, `TMDB_API_BASE_URL`, `BACKEND_API_BASE_URL`
- Production과 Preview에 필요한 값을 각각 등록한 뒤 배포합니다.

TMDB 토큰은 서버 Route Handler에서만 사용합니다. 브라우저는 같은 출처의 `/api/tmdb`와 `/api/backend`를 호출합니다. 배포된 브라우저에서 방문자의 localhost로 요청하지 않도록 회원 API를 서버 경유 방식으로 변경했습니다. Vercel에서 회원 API를 연결하려면 외부에서 접근할 수 있는 HTTPS 백엔드 주소가 필요합니다.

## 확인

```sh
pnpm lint
pnpm typecheck
pnpm build
```

배포 후에는 홈·검색·상세·북마크를 확인하고, 회원 API가 연결된 환경에서는 회원가입·로그인·내 정보·즐겨찾기·평점도 확인합니다. 운영 배포의 문구 수정은 `src/screens/movies/movie-list-page.tsx`에서 진행합니다.
