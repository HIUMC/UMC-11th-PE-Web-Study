import { useSyncExternalStore } from "react";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

interface AuthStore {
  accessToken: string | null;
  // 직접 로그아웃/탈퇴했을 때 보호된 페이지에서 이동할 주소입니다. (저장하지 않음)
  // null이면 토큰 만료처럼 "로그인이 필요한" 상황으로 보고 /login으로 보냅니다.
  redirectAfterSignOut: string | null;
  setAccessToken: (accessToken: string | null) => void;
  signOut: (redirectTo?: string) => void;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      accessToken: null,
      redirectAfterSignOut: null,
      setAccessToken: (accessToken) =>
        set({ accessToken, redirectAfterSignOut: null }),
      signOut: (redirectTo = "/") =>
        set({ accessToken: null, redirectAfterSignOut: redirectTo }),
    }),
    {
      name: "umcine-auth-store",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ accessToken: state.accessToken }),
      // 서버 렌더링 결과와 첫 클라이언트 렌더링이 같아지도록,
      // localStorage 값은 마운트 후 Providers에서 직접 불러옵니다.
      skipHydration: true,
    },
  ),
);

/**
 * localStorage에서 토큰을 다 불러왔는지 알려줍니다.
 * 서버 렌더링과 하이드레이션 중에는 항상 false입니다.
 */
export function useAuthHydrated() {
  return useSyncExternalStore(
    (onStoreChange) => useAuthStore.persist.onFinishHydration(onStoreChange),
    () => useAuthStore.persist.hasHydrated(),
    () => false,
  );
}
