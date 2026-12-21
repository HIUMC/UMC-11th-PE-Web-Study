import { authApi } from "../auth-api";
import type { ApiResponse } from "../types";

// 회원 탈퇴: 내 평점과 즐겨찾기까지 함께 삭제됩니다.
export function deleteMe() {
  return authApi.delete("members/me").json<ApiResponse<null>>();
}
