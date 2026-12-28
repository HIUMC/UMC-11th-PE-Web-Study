import { AuthGuard } from "../../components/auth/auth-guard";

// URL에는 영향을 주지 않는 Route Group입니다. 이 안의 페이지(/my, /my/edit)는 로그인이 필요합니다.
export default function AuthenticatedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AuthGuard>{children}</AuthGuard>;
}
