# UMCine · 10주차 Vercel 배포

9주차 Next.js App Router 앱을 배포 환경에 맞게 옮긴 프로젝트입니다.

- 운영: https://umcine-lyart.vercel.app/
- Preview: https://umcine-git-preview-week10-ww123ok.vercel.app/
- 개인 배포 저장소: https://github.com/ww123ok/umcine
- 개인 배포 저장소의 프로젝트 루트: `./`
- 운영 브랜치: `main`, Preview 브랜치: `preview/week10`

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

## 배포 확인 결과

- 첫 운영 배포: `92f0ee0`, 완료 화면 기준 24초
- Preview: `c5b7f0c`, Ready까지 26초. Preview 문구와 당시 운영 문구가 분리되는 것을 확인했습니다.
- 운영 문구 변경: `9308b42`, Ready까지 27초. 기존 운영 주소에서 `지금 인기 있는 영화`가 표시됩니다.
- Instant Rollback으로 첫 배포의 `영화 목록`을 복구한 뒤 최신 배포를 다시 승격했습니다. 운영 자동 도메인 할당도 활성 상태입니다.
- 배포 주소에서 TMDB 목록·검색·상세 조회와 북마크 새로고침 유지를 확인했습니다.
- Hobby Web Analytics를 켰으며 첫 집계에서 방문자 1명·페이지 조회 3건을 확인했습니다.

회원 API는 공개 HTTPS 백엔드를 `BACKEND_API_BASE_URL`에 등록해 연결합니다. 현재 프론트 배포에는 TMDB 서버 토큰을 등록했습니다.
