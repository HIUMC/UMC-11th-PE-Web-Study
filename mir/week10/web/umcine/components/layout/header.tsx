"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { meQueryOptions } from "../../api/members/me";
import { useLogout } from "../../hooks/use-logout";
import { useAuthHydrated, useAuthStore } from "../../stores/auth-store";
import { cn } from "../../utils/cn";

const NAV_ITEMS = [
  { href: "/", label: "영화", isActive: (pathname: string) => pathname === "/" },
  {
    href: "/search",
    label: "검색",
    isActive: (pathname: string) => pathname.startsWith("/search"),
  },
  {
    href: "/my",
    label: "내 정보",
    isActive: (pathname: string) => pathname.startsWith("/my"),
  },
];

export function Header() {
  const pathname = usePathname();
  const hasHydrated = useAuthHydrated();
  const accessToken = useAuthStore((state) => state.accessToken);
  const logout = useLogout();
  const meQuery = useQuery(meQueryOptions(Boolean(accessToken)));

  return (
    <header className="flex h-[91px] items-center border-b border-[#E3E6EB] bg-white px-5 md:px-[80px]">
      <div className="mx-auto flex w-full max-w-[1440px] items-center justify-between">
        <div className="flex items-center gap-8">
          <Link href="/" className="flex items-center gap-2 no-underline">
            <Image
              src="/icons/movie.svg"
              alt="UMCINE 로고"
              width={32}
              height={32}
              className="h-8 w-8 rounded-lg border-2 border-[#17191E] p-0.5"
            />
            <span className="text-xl font-black tracking-[-0.7px] text-[#17191E]">
              UMCINE
            </span>
          </Link>

          <nav className="hidden items-center gap-6 sm:flex">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "text-sm font-bold text-[#606774] transition-all duration-150 ease-in-out hover:text-[#17191E] hover:underline",
                  item.isActive(pathname) && "text-[#17191E] underline",
                )}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            href="/search"
            className="flex h-[42px] w-[42px] items-center justify-center rounded-lg border border-[#E3E6EB] bg-white transition-colors duration-200 hover:bg-[#F6F7F9]"
            aria-label="검색 페이지로 이동"
          >
            <Image src="/icons/search.svg" alt="" width={24} height={24} />
          </Link>

          {!hasHydrated || (accessToken && meQuery.isLoading) ? (
            <span className="h-[42px] w-[96px] animate-pulse rounded-lg bg-gray-200" />
          ) : !accessToken ? (
            <Link
              href="/login"
              className="flex h-[42px] w-[71px] items-center justify-center rounded-lg bg-[#2563EB] text-sm font-extrabold text-white no-underline transition-colors duration-200 hover:bg-[#1d4ed8]"
            >
              로그인
            </Link>
          ) : (
            <>
              <Link
                href="/my"
                className="flex h-[42px] items-center justify-center rounded-lg bg-[#2563EB] px-4 text-sm font-extrabold text-white no-underline transition-colors duration-200 hover:bg-[#1d4ed8]"
              >
                마이페이지
              </Link>
              <button
                type="button"
                onClick={logout}
                className="flex h-[42px] cursor-pointer items-center justify-center rounded-lg border border-[#E3E6EB] bg-white px-4 text-sm font-bold text-[#606774] transition-colors duration-200 hover:bg-[#F6F7F9] hover:text-[#17191E]"
              >
                로그아웃
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
