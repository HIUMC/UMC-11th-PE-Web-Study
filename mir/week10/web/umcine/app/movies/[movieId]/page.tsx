import { Suspense } from "react";
import type { Metadata } from "next";
import type { TmdbMovieDetail } from "../../../api/movies/models";
import { StatusMessage } from "../../../components/status-message";
import { env } from "../../../config/env";
import { MovieDetailPage } from "../../../screens/movies/movie-detail-page";
import { getTmdbPosterUrl } from "../../../utils/movies/tmdb-image";

interface MovieDetailRouteProps {
  params: Promise<{ movieId: string }>;
}

// 서버에서 영화 정보를 조회해 브라우저 탭 제목과 링크 공유 미리보기(Open Graph)를 채웁니다.
export async function generateMetadata({
  params,
}: MovieDetailRouteProps): Promise<Metadata> {
  const { movieId } = await params;
  const id = Number(movieId);

  if (!Number.isInteger(id) || id <= 0) {
    return { title: "영화 정보" };
  }

  try {
    const response = await fetch(
      `${env.tmdbApiBaseUrl}/movie/${id}?language=ko-KR`,
      {
        headers: { Authorization: `Bearer ${env.tmdbAccessToken}` },
        next: { revalidate: 60 * 60 }, // 영화 정보는 자주 바뀌지 않으므로 1시간 동안 재사용합니다.
      },
    );

    if (!response.ok) {
      return { title: "영화 정보" };
    }

    const movie: TmdbMovieDetail = await response.json();
    const description = movie.overview || `${movie.title}의 정보를 확인해 보세요.`;
    const posterUrl = getTmdbPosterUrl(movie.poster_path);

    return {
      title: movie.title,
      description,
      openGraph: {
        title: movie.title,
        description,
        images: posterUrl ? [posterUrl] : undefined,
      },
    };
  } catch {
    return { title: "영화 정보" };
  }
}

export default function MovieDetailRoutePage() {
  return (
    <Suspense
      fallback={<StatusMessage>영화 정보를 불러오는 중이에요.</StatusMessage>}
    >
      <MovieDetailPage />
    </Suspense>
  );
}
