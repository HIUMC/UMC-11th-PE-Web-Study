import { queryOptions } from "@tanstack/react-query";
import { apiClient } from "../api-client";
import { authApi } from "../auth-api";
import type { ApiResponse } from "../types";

export interface RatingItem {
  ratingId: number;
  movieId: number;
  score: number;
  comment: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateRatingRequest {
  movieId: number;
  score: number;
  comment: string;
}

export interface UpdateRatingRequest {
  score: number;
  comment: string;
}

// 유저별 평점 조회는 토큰이 필요 없는 공개 API입니다.
export async function getMemberRatings(
  memberId: number,
): Promise<RatingItem[]> {
  const response = await apiClient
    .get(`members/${memberId}/ratings`)
    .json<ApiResponse<RatingItem[]>>();
  return response.result;
}

export function createRating(body: CreateRatingRequest) {
  return authApi
    .post("ratings", { json: body })
    .json<ApiResponse<RatingItem>>();
}

export function updateRating(ratingId: number, body: UpdateRatingRequest) {
  return authApi
    .patch(`ratings/${ratingId}`, { json: body })
    .json<ApiResponse<RatingItem>>();
}

export function deleteRating(ratingId: number) {
  return authApi.delete(`ratings/${ratingId}`).json<ApiResponse<null>>();
}

export function memberRatingsQueryOptions(memberId: number | undefined) {
  return queryOptions({
    queryKey: ["members", memberId, "ratings"],
    queryFn: () => getMemberRatings(memberId as number),
    enabled: memberId !== undefined && Number.isInteger(memberId) && memberId > 0,
    staleTime: 60 * 1000,
    retry: false,
  });
}
