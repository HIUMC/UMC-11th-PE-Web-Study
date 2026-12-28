"use client";

import { useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { TMDB_MAX_PAGE } from "../../api/movies/models";
import { searchMoviesQueryOptions } from "../../api/movies/search-movies";
import { StatusMessage } from "../../components/status-message";
import { CardSizeToggle } from "../../components/movies/card-size-toggle";
import { MovieGrid } from "../../components/movies/movie-grid";
import { Pagination } from "../../components/movies/pagination";
import { toMovie } from "../../utils/movies/movie-adapter";
import { parsePageParam } from "../../utils/parse-page-param";

export function SearchPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const query = (searchParams.get("query") ?? "").trim();
  const currentPage = Math.min(
    parsePageParam(searchParams.get("page")),
    TMDB_MAX_PAGE,
  );

  // 주소의 검색어가 바뀌면(뒤로 가기 등) 입력창도 맞춰 줍니다.
  const [prevQuery, setPrevQuery] = useState(query);
  const [searchText, setSearchText] = useState(query);
  if (query !== prevQuery) {
    setPrevQuery(query);
    setSearchText(query);
  }

  const searchQuery = useQuery(
    searchMoviesQueryOptions({ query, page: currentPage }),
  );

  const movies = searchQuery.data?.results.map(toMovie) ?? [];
  const totalResults = searchQuery.data?.total_results ?? 0;
  const totalPages = Math.min(searchQuery.data?.total_pages ?? 1, TMDB_MAX_PAGE);

  const moveTo = (nextQuery: string, page = 1) => {
    if (!nextQuery) {
      router.push("/search");
      return;
    }
    const params = new URLSearchParams({ query: nextQuery });
    if (page > 1) params.set("page", String(page));
    router.push(`/search?${params.toString()}`);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    moveTo(searchText.trim());
  };

  return (
    <main className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col gap-5 px-5 py-6 md:px-[80px]">
      <h1 className="text-[34px] font-bold tracking-[-1.53px] text-[#17191e]">
        영화 검색
      </h1>

      <form onSubmit={handleSubmit} className="flex w-full max-w-[640px] gap-2">
        <div className="flex min-h-12 flex-1 items-center gap-2.5 rounded-lg border border-[#e3e6eb] bg-white px-[13px] focus-within:border-[#2563eb]">
          <svg
            className="h-4 w-4 shrink-0 text-[#969da8]"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.3-4.3" />
          </svg>
          <input
            type="search"
            aria-label="검색어"
            placeholder="영화 제목을 입력해 주세요"
            value={searchText}
            onChange={(event) => setSearchText(event.target.value)}
            className="w-full flex-1 border-0 bg-transparent text-sm text-[#17191e] outline-none placeholder:text-[#969da8]"
          />
        </div>
        <button
          type="submit"
          className="h-12 shrink-0 cursor-pointer rounded-lg border-0 bg-[#2563eb] px-5 text-sm font-extrabold text-white transition-colors hover:bg-[#1d4ed8]"
        >
          검색
        </button>
      </form>

      {!query ? (
        <StatusMessage>검색어를 입력해 주세요.</StatusMessage>
      ) : searchQuery.isPending ? (
        <StatusMessage>검색 결과를 불러오는 중이에요.</StatusMessage>
      ) : searchQuery.isError ? (
        <StatusMessage
          tone="error"
          action={
            <button
              type="button"
              onClick={() => searchQuery.refetch()}
              className="cursor-pointer rounded bg-[#2563EB] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#1D4ED8]"
            >
              다시 시도
            </button>
          }
        >
          검색 결과를 불러오지 못했어요.
        </StatusMessage>
      ) : movies.length === 0 && totalResults > 0 ? (
        // 주소에 마지막 페이지보다 큰 page가 들어온 경우
        <StatusMessage
          action={
            <button
              type="button"
              onClick={() => moveTo(query)}
              className="cursor-pointer rounded bg-[#2563EB] px-4 py-2 text-sm font-medium text-white transition hover:bg-[#1D4ED8]"
            >
              첫 페이지로
            </button>
          }
        >
          이 페이지에는 검색 결과가 없어요.
        </StatusMessage>
      ) : movies.length === 0 ? (
        <StatusMessage>‘{query}’에 대한 검색 결과가 없어요.</StatusMessage>
      ) : (
        <>
          <CardSizeToggle />
          <MovieGrid
            title={`‘${query}’ 검색 결과 (${totalResults.toLocaleString()}편)`}
            movies={movies}
          />
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={(page) => moveTo(query, page)}
          />
        </>
      )}
    </main>
  );
}
