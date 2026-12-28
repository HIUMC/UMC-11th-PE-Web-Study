import Image from "next/image";
import { cn } from "../utils/cn";

interface ProfileAvatarProps {
  src: string | null;
  size: number;
  alt?: string;
  className?: string;
}

export function ProfileAvatar({
  src,
  size,
  alt = "프로필 이미지",
  className,
}: ProfileAvatarProps) {
  return (
    <div
      className={cn(
        "flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#e3e6eb]",
        className,
      )}
      style={{ width: size, height: size }}
    >
      {src ? (
        // 브라우저에 저장한 data URL이라 최적화 서버를 거치지 않습니다.
        <Image
          src={src}
          alt={alt}
          width={size}
          height={size}
          unoptimized
          className="h-full w-full object-cover"
        />
      ) : (
        <svg
          className="h-1/2 w-1/2 text-[#17191e]"
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
        >
          <path d="M12 12c2.76 0 5-2.24 5-5s-2.24-5-5-5-5 2.24-5 5 2.24 5 5 5zm0 2.5c-3.33 0-10 1.67-10 5v2.5h20v-2.5c0-3.33-6.67-5-10-5z" />
        </svg>
      )}
    </div>
  );
}
