import { useQueryClient } from "@tanstack/react-query";
import { useAuthStore } from "../stores/auth-store";

/**
 * 토큰을 지우고 로그인한 회원의 캐시(내 정보, 평점, 즐겨찾기)를 비웁니다.
 * 보호된 페이지에 있었다면 AuthGuard가 홈으로 보냅니다.
 */
export function useLogout() {
  const queryClient = useQueryClient();
  const signOut = useAuthStore((state) => state.signOut);

  return () => {
    signOut("/");
    queryClient.removeQueries({ queryKey: ["members"] });
    queryClient.removeQueries({ queryKey: ["favorites"] });
  };
}
