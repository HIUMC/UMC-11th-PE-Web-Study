"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { getMoviesQueryOptions } from "../../api/movies/get-movies";
import { TMDB_MAX_PAGE } from "../../api/movies/models";
import { StatusMessage } from "../../components/status-message";
import { CardSizeToggle } from "../../components/movies/card-size-toggle";
import { MovieGrid } from "../../components/movies/movie-grid";
import { Pagination } from "../../components/movies/pagination";
import { toMovie } from "../../utils/movies/movie-adapter";
import { parsePageParam } from "../../utils/parse-page-param";

export function MovieListPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  // TMDB는 500페이지까지만 조회할 수 있습니다
  const currentPage = Math.min(
    parsePageParam(searchParams.get("page")),
    TMDB_MAX_PAGE,
  );

  const moviesQuery = useQuery(getMoviesQueryOptions({ page: currentPage }));

  const movies = moviesQuery.data?.results.map(toMovie) ?? [];
  const totalPages = Math.min(moviesQuery.data?.total_pages ?? 1, TMDB_MAX_PAGE);

  const handlePageChange = (newPage: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", String(newPage));
    router.push(`/?${params.toString()}`);
  };

  return (
    <main className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col gap-5 px-5 py-6 md:px-[80px]">
      <CardSizeToggle />

      {moviesQuery.isPending ? (
        <StatusMessage>영화 목록을 불러오는 중이에요.</StatusMessage>
      ) : moviesQuery.isError ? (
        <StatusMessage
          tone="error"
          action={
            <button
              type="button"
              onClick={() => moviesQuery.refetch()}
              className="cursor-pointer rounded bg-[#2563EB] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#1D4ED8]"
            >
              다시 시도
            </button>
          }
        >
          영화 목록을 불러오지 못했어요.
        </StatusMessage>
      ) : movies.length === 0 ? (
        <StatusMessage>조건에 맞는 영화가 없어요.</StatusMessage>
      ) : (
        <>
          <MovieGrid title="영화 목록" movies={movies} />
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={handlePageChange}
          />
        </>
      )}
    </main>
  );
}
