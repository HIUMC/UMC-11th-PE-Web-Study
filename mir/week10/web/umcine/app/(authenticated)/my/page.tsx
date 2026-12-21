import type { Metadata } from "next";
import { MyPage } from "../../../screens/auth/my-page";

export const metadata: Metadata = {
  title: "내 정보",
};

export default function MyRoutePage() {
  return <MyPage />;
}
