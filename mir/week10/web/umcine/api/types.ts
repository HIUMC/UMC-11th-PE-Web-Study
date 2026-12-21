// 백엔드의 모든 응답은 { isSuccess, code, message, result } 형태로 내려옵니다.
export interface ApiResponse<T> {
  isSuccess: boolean;
  code: string;
  message: string;
  result: T;
}
