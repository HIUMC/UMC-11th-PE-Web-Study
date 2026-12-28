import Link from "next/link";
import { StatusMessage } from "../components/status-message";

export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col">
      <StatusMessage
        action={
          <Link
            href="/"
            className="rounded-lg bg-[#2563eb] px-4 py-2 text-sm font-extrabold text-white no-underline hover:bg-[#1d4ed8]"
          >
            영화 목록으로 가기
          </Link>
        }
      >
        페이지를 찾을 수 없어요.
      </StatusMessage>
    </main>
  );
}
