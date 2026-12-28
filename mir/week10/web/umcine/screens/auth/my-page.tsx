"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useQueries, useQuery } from "@tanstack/react-query";
import { favoritesQueryOptions } from "../../api/favorites/favorites";
import { meQueryOptions } from "../../api/members/me";
import { getMovieDetailQueryOptions } from "../../api/movies/get-movie-detail";
import type { TmdbMovieDetail } from "../../api/movies/models";
import { ProfileAvatar } from "../../components/profile-avatar";
import { Pagination } from "../../components/movies/pagination";
import { useProfileImage } from "../../hooks/use-profile-image";
import { useAuthStore } from "../../stores/auth-store";
import { getTmdbPosterUrl } from "../../utils/movies/tmdb-image";

const ITEMS_PER_PAGE = 4;

export function MyPage() {
  const accessToken = useAuthStore((state) => state.accessToken);
  const isLoggedIn = Boolean(accessToken);

  const meQuery = useQuery(meQueryOptions(isLoggedIn));
  const favoritesQuery = useQuery(favoritesQueryOptions(isLoggedIn));
  const avatarUrl = useProfileImage(meQuery.data?.memberId);
  const [currentPage, setCurrentPage] = useState(1);

  const favoriteMovieIds = (favoritesQuery.data ?? []).map(
    (item) => item.movieId,
  );
  const favoriteMovieQueries = useQueries({
    queries: favoriteMovieIds.map((movieId) =>
      getMovieDetailQueryOptions(movieId),
    ),
  });
  const favoriteMovies = favoriteMovieQueries
    .map((query) => query.data)
    .filter((movie): movie is TmdbMovieDetail => Boolean(movie));

  const totalPages = Math.max(
    1,
    Math.ceil(favoriteMovies.length / ITEMS_PER_PAGE),
  );
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const pagedMovies = favoriteMovies.slice(
    (safeCurrentPage - 1) * ITEMS_PER_PAGE,
    safeCurrentPage * ITEMS_PER_PAGE,
  );

  const placeholder = meQuery.isError ? "정보를 불러오지 못했어요" : "불러오는 중...";

  return (
    <main className="min-h-[calc(100vh-91px)] bg-[#f6f7f9] px-5 py-10 md:px-[80px]">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col">
        <div className="flex items-center justify-between pb-6">
          <h1 className="text-[34px] font-bold tracking-[-1.53px] text-[#17191e]">
            내 정보
          </h1>
          <Link
            href="/my/edit"
            className="flex h-[42px] items-center justify-center rounded-lg bg-[#2563eb] px-4 text-sm font-extrabold text-white no-underline transition-colors hover:bg-[#1d4ed8]"
          >
            정보 수정
          </Link>
        </div>

        <section className="border-t border-b border-[#e3e6eb] py-6">
          <h2 className="mb-5 text-base font-extrabold text-[#17191e]">
            기본 정보
          </h2>
          <div className="flex flex-wrap items-center gap-8">
            <ProfileAvatar src={avatarUrl} size={80} />

            <div className="flex flex-wrap items-center gap-16 md:gap-40">
              <div className="flex flex-col gap-1">
                <span className="text-xs font-medium text-[#969da8]">
                  닉네임
                </span>
                <span className="text-base font-extrabold text-[#17191e]">
                  {meQuery.data?.nickname ?? placeholder}
                </span>
              </div>

              <div className="flex flex-col gap-1">
                <span className="text-xs font-medium text-[#969da8]">
                  이메일
                </span>
                <span className="text-base font-extrabold text-[#17191e]">
                  {meQuery.data?.email ?? placeholder}
                </span>
              </div>
            </div>
          </div>
        </section>

        <section className="py-8">
          <h2 className="mb-5 text-base font-extrabold text-[#17191e]">
            내 즐겨찾기
          </h2>

          {favoritesQuery.isPending ? (
            <p className="text-sm text-[#606774]">
              즐겨찾기 목록을 불러오는 중이에요...
            </p>
          ) : favoritesQuery.isError ? (
            <p className="text-sm text-[#d92d20]" role="alert">
              즐겨찾기 목록을 불러오지 못했어요.
            </p>
          ) : favoriteMovieIds.length === 0 ? (
            <p className="text-sm text-[#606774]">
              아직 즐겨찾기한 영화가 없어요.
            </p>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                {pagedMovies.map((movie) => {
                  const posterUrl = getTmdbPosterUrl(movie.poster_path);
                  return (
                    <Link
                      key={movie.id}
                      href={`/movies/${movie.id}`}
                      className="flex flex-col gap-2.5 no-underline"
                    >
                      <div className="relative aspect-[2/3] w-full overflow-hidden rounded-2xl bg-[#e3e6eb]">
                        {posterUrl && (
                          <Image
                            src={posterUrl}
                            alt={`${movie.title} 포스터`}
                            fill
                            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 33vw, 25vw"
                            className="object-cover transition-transform duration-200 hover:scale-105"
                          />
                        )}
                      </div>
                      <div className="flex flex-col gap-0.5">
                        <h3 className="text-sm font-extrabold text-[#17191e]">
                          {movie.title}
                        </h3>
                        <span className="text-xs font-normal text-[#969da8]">
                          {movie.release_date.replaceAll("-", ".")}
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>

              <Pagination
                currentPage={safeCurrentPage}
                totalPages={totalPages}
                onPageChange={setCurrentPage}
              />
            </>
          )}
        </section>
      </div>
    </main>
  );
}
