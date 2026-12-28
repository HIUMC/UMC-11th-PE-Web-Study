"use client"; // 오류 경계(error.tsx)는 Client Component여야 합니다.

import { useEffect } from "react";
import { StatusMessage } from "../components/status-message";

export default function Error({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex flex-1 flex-col">
      <StatusMessage
        tone="error"
        action={
          <button
            type="button"
            onClick={() => retry()}
            className="cursor-pointer rounded-lg bg-[#2563eb] px-4 py-2 text-sm font-extrabold text-white hover:bg-[#1d4ed8]"
          >
            다시 시도
          </button>
        }
      >
        예상하지 못한 오류가 발생했어요.
      </StatusMessage>
    </main>
  );
}
