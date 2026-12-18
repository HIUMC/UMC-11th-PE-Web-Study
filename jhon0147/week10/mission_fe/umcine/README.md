# UMCine 10주차 — Vercel 배포

9주차 Next.js 16.4 App Router 기반 UMCine를 Vercel에 배포하고, 환경 변수 등록과 운영 브랜치 자동 재배포를 검증했습니다.

- 운영 배포 주소: [https://umcine-jhon0147.vercel.app](https://umcine-jhon0147.vercel.app)
- 배포 연동 저장소: [https://github.com/jhon0147/umcine](https://github.com/jhon0147/umcine) (`main`)

| 주소 | 기능 |
| --- | --- |
| `/` | 지금 인기 있는 영화 목록·페이지 이동 |
| `/search?query=검색어&page=2` | 영화 검색 |
| `/movies/550` | 서버에서 상세 조회 후 Query 캐시 전달, 즐겨찾기·평점 |
| `/suspense/550` | Suspense를 사용하는 상세 화면 |
| `/signup`, `/login` | 회원가입·로그인 |
| `/mypage`, `/edit-profile` | 로그인 전용 회원 정보·즐겨찾기·닉네임 수정 |

## 로컬 실행

Node.js 22.12 이상과 pnpm이 필요합니다.

```powershell
cd C:\dev\UMC_11th_Study\jhon0147\week10\mission_fe\umcine
pnpm install --frozen-lockfile
Copy-Item .env.example .env.local
```

`.env.local`의 `TMDB_TOKEN`에 TMDB Read Access Token을 입력한 뒤 실행합니다. `NEXT_PUBLIC_` 접두어는 붙이지 않습니다.

```powershell
pnpm dev
```

기본 주소는 [http://localhost:3000](http://localhost:3000)입니다.

## Vercel 배포 설정

- Framework Preset: `Next.js`
- Node.js Version: `22.x`
- Root Directory: `./` (`jhon0147/umcine` 저장소 기준)
- Production Branch: `main`
- Environment Variables:
  - `TMDB_TOKEN` (Secret, Production)
  - `TMDB_BASE_URL=https://api.themoviedb.org/3` (Production, Preview)
  - `NEXT_PUBLIC_API_BASE_URL=https://workbook.devnoco.com/v8` (Production, Preview)

## 이번 주차 변경 사항

- `src/screens/movies/movie-list-page.tsx`: 홈 화면 목록 제목을 `인기 영화`에서 `지금 인기 있는 영화`로 변경해 운영 브랜치 푸시 시 Vercel 자동 배포 반영 확인
- `.gitignore`: `.vercel/` 제외 규칙 추가

## 검증

```powershell
pnpm lint
pnpm test
pnpm typecheck
pnpm build
```

- 로컬 린트(0 warnings, 0 errors)·자동 테스트 35개·타입 검사·프로덕션 빌드 통과
- 운영 배포 8개 라우트 HTTP 200, 운영 번들의 `지금 인기 있는 영화` 반영, TMDB 목록·검색·상세 SSR·`next/image` 포스터 최적화·허용 외 경로 404 차단 및 Vercel 런타임 오류 0건 확인
- 공식 회원 서버(`https://workbook.devnoco.com/v8`)는 TLS 인증서 만료(`2026-12-06`)로 실연동이 차단되며, 인증서 갱신 또는 대체 HTTPS 백엔드 설정 후 재확인이 필요함

## 제출

Git 제출 경로는 `jhon0147/week10/mission_fe`입니다. `.env.local`, `node_modules`, `.next`, `.vercel`은 제외됩니다. 노션 정리본과 실행·제출 안내는 상위 폴더의 `WEEK10_NOTION_fe.md`, `SUBMISSION_fe.md`에 있습니다.

## 참고

- [10주차 워크북](https://app.notion.com/p/4378e9fe59ca80eebb1fd04734638535)
- [Vercel - Deployments](https://vercel.com/docs/deployments)
- [Next.js - Environment Variables](https://nextjs.org/docs/app/guides/environment-variables)
