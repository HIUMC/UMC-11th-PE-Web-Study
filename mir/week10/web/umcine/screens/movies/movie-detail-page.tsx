"use client";

import { useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { meQueryOptions } from "../../api/members/me";
import { getMovieDetailQueryOptions } from "../../api/movies/get-movie-detail";
import { memberRatingsQueryOptions } from "../../api/ratings/ratings";
import { BookmarkButton } from "../../components/bookmark-button";
import { StatusMessage } from "../../components/status-message";
import {
  useCreateRatingMutation,
  useDeleteRatingMutation,
  useUpdateRatingMutation,
} from "../../hooks/use-rating-mutation";
import { useAuthStore } from "../../stores/auth-store";
import { cn } from "../../utils/cn";
import { getMovieDetailErrorMessage } from "../../utils/movies/get-movie-detail-error-message";
import {
  getTmdbBackdropUrl,
  getTmdbPosterUrl,
} from "../../utils/movies/tmdb-image";

const SCORES = [1, 2, 3, 4, 5];
const DEFAULT_SCORE = 5;

function formatRuntime(runtime: number | null) {
  if (runtime === null) {
    return "상영 시간 정보 없음";
  }
  const hours = Math.floor(runtime / 60);
  const minutes = runtime % 60;
  if (hours > 0 && minutes > 0) {
    return `${hours}시간 ${minutes}분`;
  }
  if (hours > 0) {
    return `${hours}시간`;
  }
  return `${minutes}분`;
}

export function MovieDetailPage() {
  const params = useParams<{ movieId: string }>();
  const movieId = Number(params?.movieId);
  const isValidMovieId = Number.isInteger(movieId) && movieId > 0;

  const accessToken = useAuthStore((state) => state.accessToken);
  const isLoggedIn = Boolean(accessToken);

  const movieDetailQuery = useQuery(getMovieDetailQueryOptions(movieId));
  // 내 평점을 찾으려면 memberId가 필요해서 내 정보를 먼저 조회합니다.
  const meQuery = useQuery(meQueryOptions(isLoggedIn));
  const memberId = meQuery.data?.memberId;

  const memberRatingsQuery = useQuery(memberRatingsQueryOptions(memberId));
  const myRating = memberRatingsQuery.data?.find(
    (item) => item.movieId === movieId,
  );

  const createRatingMutation = useCreateRatingMutation(memberId);
  const updateRatingMutation = useUpdateRatingMutation(memberId);
  const deleteRatingMutation = useDeleteRatingMutation(memberId);

  const [score, setScore] = useState(DEFAULT_SCORE);
  const [comment, setComment] = useState("");
  const [isEditing, setIsEditing] = useState(false);

  if (!isValidMovieId) {
    return (
      <main className="flex flex-1 flex-col">
        <StatusMessage tone="error">올바르지 않은 영화 번호예요.</StatusMessage>
      </main>
    );
  }

  if (movieDetailQuery.isPending) {
    return (
      <main className="flex flex-1 flex-col">
        <StatusMessage>영화 정보를 불러오는 중이에요.</StatusMessage>
      </main>
    );
  }

  if (movieDetailQuery.isError) {
    return (
      <main className="flex flex-1 flex-col">
        <StatusMessage
          tone="error"
          action={
            <Link
              href="/"
              className="text-sm font-bold text-[#2563eb] no-underline"
            >
              영화 목록으로 돌아가기
            </Link>
          }
        >
          {getMovieDetailErrorMessage(movieDetailQuery.error)}
        </StatusMessage>
      </main>
    );
  }

  const movie = movieDetailQuery.data;
  const posterUrl = getTmdbPosterUrl(movie.poster_path);
  const backdropUrl = getTmdbBackdropUrl(movie.backdrop_path);
  const isRatingSubmitting =
    createRatingMutation.isPending || updateRatingMutation.isPending;

  const resetRatingForm = () => {
    setScore(DEFAULT_SCORE);
    setComment("");
    setIsEditing(false);
  };

  const handleSubmitRating = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isRatingSubmitting) return;

    const body = { score, comment: comment.trim() };

    if (isEditing && myRating) {
      updateRatingMutation.mutate(
        { ratingId: myRating.ratingId, body },
        { onSuccess: () => setIsEditing(false) },
      );
      return;
    }

    createRatingMutation.mutate(
      { movieId, ...body },
      { onSuccess: resetRatingForm },
    );
  };

  const handleStartEdit = () => {
    if (!myRating) return;
    setScore(myRating.score);
    setComment(myRating.comment ?? "");
    setIsEditing(true);
  };

  const handleDeleteRating = () => {
    if (!myRating || deleteRatingMutation.isPending) return;
    if (!window.confirm("등록한 평점을 삭제할까요?")) return;

    deleteRatingMutation.mutate(myRating.ratingId, {
      onSuccess: resetRatingForm,
    });
  };

  return (
    <main className="mx-auto w-full max-w-[1000px] px-5 py-8">
      {backdropUrl && (
        <div className="relative mb-4 h-[200px] w-full overflow-hidden rounded-xl bg-[#e3e6eb] md:h-[360px]">
          <Image
            src={backdropUrl}
            alt=""
            fill
            preload
            sizes="(max-width: 1000px) 100vw, 1000px"
            className="object-cover"
          />
        </div>
      )}
      <Link href="/" className="text-sm font-bold text-[#2563eb] no-underline">
        ← 영화 목록
      </Link>

      <div className="mt-4 flex flex-col gap-6 md:flex-row">
        <div className="relative aspect-[2/3] w-[220px] shrink-0 overflow-hidden rounded-xl bg-[#e3e6eb]">
          {posterUrl ? (
            <Image
              src={posterUrl}
              alt={`${movie.title} 포스터`}
              fill
              sizes="220px"
              className="object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-xs text-[#969da8]">
              이미지 없음
            </div>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <h1 className="text-2xl font-bold text-[#17191e]">{movie.title}</h1>
          <p className="text-sm text-[#606774]">{movie.original_title}</p>
          <p className="text-sm text-[#606774]">
            {[
              movie.release_date,
              movie.genres.map((genre) => genre.name).join(", "),
              formatRuntime(movie.runtime),
            ]
              .filter(Boolean)
              .join(" · ")}
          </p>
          {movie.tagline && (
            <h2 className="text-base font-semibold text-[#17191e]">
              {movie.tagline}
            </h2>
          )}
          <p className="text-sm leading-relaxed text-[#17191e]">
            {movie.overview || "줄거리 정보가 없어요."}
          </p>

          <div className="mt-4 flex items-center gap-3">
            <BookmarkButton movieId={movie.id} />
            <span className="text-xs font-semibold text-[#606774]">
              즐겨찾기
            </span>
          </div>
        </div>
      </div>

      <section className="mt-10 rounded-xl border border-[#e3e6eb] bg-white p-6">
        <h2 className="mb-4 text-lg font-extrabold text-[#17191e]">내 평점</h2>

        {!isLoggedIn ? (
          <div className="flex items-center justify-between">
            <p className="text-sm text-[#606774]">
              로그인 후 이 영화에 평점을 남길 수 있어요.
            </p>
            <Link
              href="/login"
              className="rounded-lg bg-[#2563eb] px-4 py-2 text-xs font-extrabold text-white no-underline hover:bg-[#1d4ed8]"
            >
              로그인
            </Link>
          </div>
        ) : meQuery.isPending || memberRatingsQuery.isPending ? (
          <p className="text-sm text-[#606774]">
            평점 정보를 불러오는 중이에요...
          </p>
        ) : meQuery.isError || memberRatingsQuery.isError ? (
          <p className="text-sm text-[#d92d20]" role="alert">
            평점 정보를 불러오지 못했어요. 잠시 후 다시 시도해 주세요.
          </p>
        ) : myRating && !isEditing ? (
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="text-base font-extrabold text-[#2563eb]">
                ★ {myRating.score} / 5
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleStartEdit}
                  className="cursor-pointer rounded-lg border border-[#e3e6eb] bg-white px-3 py-1.5 text-xs font-bold text-[#17191e] hover:bg-[#f6f7f9]"
                >
                  수정
                </button>
                <button
                  type="button"
                  disabled={deleteRatingMutation.isPending}
                  onClick={handleDeleteRating}
                  className="cursor-pointer rounded-lg border border-[#f97066] bg-white px-3 py-1.5 text-xs font-bold text-[#d92d20] hover:bg-[#fee4e2] disabled:opacity-50"
                >
                  {deleteRatingMutation.isPending ? "삭제 중" : "삭제"}
                </button>
              </div>
            </div>
            <p className="text-sm text-[#17191e]">
              {myRating.comment || "작성한 한줄평이 없어요."}
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmitRating} className="flex flex-col gap-4">
            <div
              className="flex items-center gap-2"
              role="radiogroup"
              aria-label="별점"
            >
              <span className="text-sm font-bold text-[#17191e]">별점</span>
              {SCORES.map((value) => (
                <button
                  key={value}
                  type="button"
                  role="radio"
                  aria-checked={score === value}
                  onClick={() => setScore(value)}
                  className={cn(
                    "h-9 w-9 cursor-pointer rounded-lg border text-sm font-extrabold transition-colors",
                    score === value
                      ? "border-[#2563eb] bg-[#2563eb] text-white"
                      : "border-[#e3e6eb] bg-white text-[#606774] hover:bg-[#f6f7f9]",
                  )}
                >
                  {value}
                </button>
              ))}
            </div>

            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="영화에 대한 한줄평을 남겨 보세요."
              aria-label="한줄평"
              maxLength={500}
              rows={3}
              className="w-full rounded-lg border border-[#e3e6eb] p-3 text-sm text-[#17191e] outline-none focus:border-[#2563eb]"
            />

            <div className="flex items-center justify-end gap-2">
              {isEditing && (
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="cursor-pointer rounded-lg border border-[#e3e6eb] bg-white px-4 py-2 text-xs font-bold text-[#606774] hover:bg-[#f6f7f9]"
                >
                  취소
                </button>
              )}
              <button
                type="submit"
                disabled={isRatingSubmitting}
                className="cursor-pointer rounded-lg border-0 bg-[#2563eb] px-4 py-2 text-xs font-extrabold text-white hover:bg-[#1d4ed8] disabled:opacity-50"
              >
                {isEditing
                  ? updateRatingMutation.isPending
                    ? "저장 중"
                    : "평점 수정"
                  : createRatingMutation.isPending
                    ? "등록 중"
                    : "평점 등록"}
              </button>
            </div>
          </form>
        )}
      </section>
    </main>
  );
}
