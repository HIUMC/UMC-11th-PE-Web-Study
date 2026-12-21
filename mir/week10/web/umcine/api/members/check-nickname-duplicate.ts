import { apiClient } from "../api-client";
import type { ApiResponse } from "../types";

export interface CheckNicknameDuplicateResult {
  available: boolean;
}

export async function checkNicknameDuplicate(nickname: string) {
  const response = await apiClient
    .get(`members/nickname/${encodeURIComponent(nickname)}`)
    .json<ApiResponse<CheckNicknameDuplicateResult>>();
  return response.result;
}
