import type { Metadata } from "next";
import { GuestOnly } from "../../components/auth/guest-only";
import { SignupPage } from "../../screens/auth/signup-page";

export const metadata: Metadata = {
  title: "회원가입",
};

export default function SignupRoutePage() {
  return (
    <GuestOnly>
      <SignupPage />
    </GuestOnly>
  );
}
