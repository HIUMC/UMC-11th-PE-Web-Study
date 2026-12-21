import { Suspense } from "react";
import { StatusMessage } from "../components/status-message";
import { MovieListPage } from "../screens/movies/movie-list-page";

export default function HomePage() {
  return (
    // useSearchParams를 쓰는 화면이라 Suspense 경계 안에 둡니다.
    <Suspense
      fallback={<StatusMessage>영화 목록을 불러오는 중이에요.</StatusMessage>}
    >
      <MovieListPage />
    </Suspense>
  );
}
