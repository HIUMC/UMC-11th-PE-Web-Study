import { queryOptions } from "@tanstack/react-query";
import { authApi } from "../auth-api";
import type { ApiResponse } from "../types";

export interface MemberInfo {
  memberId: number;
  email: string;
  nickname: string;
  createdAt: string;
}

export async function getMe(): Promise<MemberInfo> {
  const response = await authApi
    .get("members/me")
    .json<ApiResponse<MemberInfo>>();
  return response.result;
}

// 헤더, 마이페이지, 영화 상세에서 같은 설정으로 내 정보를 조회합니다.
export function meQueryOptions(enabled: boolean) {
  return queryOptions({
    queryKey: ["members", "me"],
    queryFn: getMe,
    enabled,
    staleTime: 5 * 60 * 1000,
    retry: false,
  });
}
