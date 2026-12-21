"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthHydrated, useAuthStore } from "../../stores/auth-store";

/**
 * 로그인하지 않은 사용자만 볼 수 있는 화면(로그인, 회원가입)을 감쌉니다.
 * 이미 로그인했다면 홈으로 보냅니다.
 */
export function GuestOnly({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const hasHydrated = useAuthHydrated();
  const accessToken = useAuthStore((state) => state.accessToken);

  useEffect(() => {
    if (hasHydrated && accessToken) {
      router.replace("/");
    }
  }, [hasHydrated, accessToken, router]);

  if (!hasHydrated || accessToken) {
    return null;
  }

  return <>{children}</>;
}
