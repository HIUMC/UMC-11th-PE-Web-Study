"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthHydrated, useAuthStore } from "../../stores/auth-store";

/**
 * 로그인한 회원만 볼 수 있는 화면을 감쌉니다.
 * 토큰이 없으면 /login으로, 직접 로그아웃/탈퇴했다면 지정한 주소로 보냅니다.
 */
export function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const hasHydrated = useAuthHydrated();
  const accessToken = useAuthStore((state) => state.accessToken);
  const redirectAfterSignOut = useAuthStore(
    (state) => state.redirectAfterSignOut,
  );

  useEffect(() => {
    if (hasHydrated && !accessToken) {
      router.replace(redirectAfterSignOut ?? "/login");
    }
  }, [hasHydrated, accessToken, redirectAfterSignOut, router]);

  if (!hasHydrated || !accessToken) {
    return null;
  }

  return <>{children}</>;
}
