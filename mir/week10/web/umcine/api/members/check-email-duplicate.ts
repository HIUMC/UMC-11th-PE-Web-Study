import { apiClient } from "../api-client";
import type { ApiResponse } from "../types";

export interface CheckEmailDuplicateResult {
  available: boolean;
}

export async function checkEmailDuplicate(email: string) {
  const response = await apiClient
    .get(`members/email/${encodeURIComponent(email)}`)
    .json<ApiResponse<CheckEmailDuplicateResult>>();
  return response.result;
}
