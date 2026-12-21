# UMCINE (Web)

TMDB 영화 목록·검색과 영화 평점 서비스 백엔드(회원, 평점, 즐겨찾기)를 연결한 Next.js(App Router) 프로젝트입니다.

## 실행하기

```bash
cp .env.example .env.local   # 값 채우기
pnpm install
pnpm dev                     # http://localhost:3000
```

백엔드(`../../backend/movie`)를 `http://localhost:8080`에서 함께 실행해야 로그인, 평점, 즐겨찾기가 동작합니다.

## 환경 변수

| 이름 | 설명 |
| --- | --- |
| `NEXT_PUBLIC_TMDB_API_BASE_URL` | TMDB API 주소 (`https://api.themoviedb.org/3`) |
| `NEXT_PUBLIC_TMDB_ACCESS_TOKEN` | TMDB 읽기 전용 액세스 토큰 |
| `NEXT_PUBLIC_API_BASE_URL` | 영화 평점 서비스 백엔드 주소 |

`NEXT_PUBLIC_`으로 시작하는 값은 빌드할 때 코드에 들어가 브라우저에 공개됩니다.

## Vercel 배포

1. Vercel에서 **Add New → Project**로 GitHub 저장소를 가져옵니다.
2. **Root Directory**를 `mir/week10/web/umcine`로 지정합니다. (Framework는 Next.js로 자동 인식)
3. **Environment Variables**에 위 세 값을 등록합니다. `NEXT_PUBLIC_API_BASE_URL`은 배포한 백엔드 주소입니다.
4. 기본 운영 배포 브랜치는 `main`입니다. `mir` 브랜치를 운영으로 쓰려면 **Settings → Environments → Production → Branch Tracking**에서 바꾸고, 아니면 미리보기(Preview) 배포 주소로 확인합니다.
5. 환경 변수를 바꿨다면 **Redeploy**해야 반영됩니다. (`NEXT_PUBLIC_` 값은 빌드할 때 코드에 들어갑니다)
6. 배포 주소(`https://xxx.vercel.app`)를 백엔드의 `CORS_ALLOWED_ORIGINS`에 추가합니다.

## 폴더 구조

```text
app/          라우트(페이지, 레이아웃, 메타데이터)
screens/      페이지 단위 화면(Client Component)
components/   공통 컴포넌트 (layout, auth, movies)
api/          API 요청 함수와 TanStack Query 옵션
hooks/        mutation, 로그아웃 등 커스텀 훅
stores/       Zustand 상태 (로그인 토큰, 카드 크기)
utils/        변환, 이미지 URL 등 도우미 함수
```
