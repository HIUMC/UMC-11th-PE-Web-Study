import type { Metadata } from "next";
import { GuestOnly } from "../../components/auth/guest-only";
import { LoginPage } from "../../screens/auth/login-page";

export const metadata: Metadata = {
  title: "로그인",
};

// 페이지는 Server Component로 두고, 로그인 여부 확인만 Client Component(GuestOnly)에 맡깁니다.
export default function LoginRoutePage() {
  return (
    <GuestOnly>
      <LoginPage />
    </GuestOnly>
  );
}
