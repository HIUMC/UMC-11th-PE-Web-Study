import Image from "next/image";

// TMDB API 이용 조건에 따라 모든 페이지 하단에 출처를 표시합니다.
export function Footer() {
  return (
    <footer className="mt-auto flex min-h-[57px] items-center border-t border-[#E3E6EB] bg-white px-5 py-4 md:px-[80px]">
      <div className="mx-auto flex w-full max-w-[1440px] items-center justify-end gap-2 text-xs font-normal leading-none text-[#606774]">
        <Image
          src="/images/logos/tmdb-logo.svg"
          alt="TMDB 로고"
          width={24}
          height={24}
          className="block h-6 w-6"
        />
        <p>
          This product uses the TMDB API but is not endorsed or certified by{" "}
          <span className="underline decoration-solid">TMDB</span>.
        </p>
      </div>
    </footer>
  );
}
