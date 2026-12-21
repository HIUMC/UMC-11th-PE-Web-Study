import { cn } from "../utils/cn";

interface StatusMessageProps {
  children: React.ReactNode;
  tone?: "default" | "error";
  action?: React.ReactNode;
  className?: string;
}

// 로딩, 빈 목록, 오류처럼 본문 대신 보여 줄 안내 문구입니다.
export function StatusMessage({
  children,
  tone = "default",
  action,
  className,
}: StatusMessageProps) {
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        "flex flex-1 flex-col items-center justify-center gap-3 py-20 text-center text-sm",
        tone === "error" ? "text-[#d92d20]" : "text-[#606774]",
        className,
      )}
    >
      <p>{children}</p>
      {action}
    </div>
  );
}
