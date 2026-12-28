import Image from "next/image";
import { cn } from "../../utils/cn";

const VISIBLE_PAGE_COUNT = 5;

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

// 현재 페이지를 가운데에 두고 최대 5개의 페이지 번호를 보여 줍니다.
function getVisiblePages(currentPage: number, totalPages: number) {
  const half = Math.floor(VISIBLE_PAGE_COUNT / 2);
  const start = Math.max(
    1,
    Math.min(currentPage - half, totalPages - VISIBLE_PAGE_COUNT + 1),
  );
  const end = Math.min(totalPages, start + VISIBLE_PAGE_COUNT - 1);

  return Array.from({ length: end - start + 1 }, (_, index) => start + index);
}

export function Pagination({
  currentPage,
  totalPages,
  onPageChange,
}: PaginationProps) {
  if (totalPages <= 1) {
    return null;
  }

  const pages = getVisiblePages(currentPage, totalPages);

  // 화살표 버튼과 숫자 버튼의 공통 스타일
  const baseButtonClass =
    "flex h-8 min-w-8 cursor-pointer items-center justify-center rounded-md border border-[#e2e8f0] bg-transparent px-1 text-[0.85rem] font-medium text-[#475569] transition-all duration-200";

  return (
    <nav
      className="mt-10 flex items-center justify-center gap-3"
      aria-label="페이지 이동"
    >
      <button
        type="button"
        className={cn(
          baseButtonClass,
          "disabled:cursor-not-allowed disabled:opacity-[0.35]",
        )}
        disabled={currentPage <= 1}
        onClick={() => onPageChange(currentPage - 1)}
        aria-label="이전 페이지"
      >
        <Image src="/icons/chevron-left.svg" alt="" width={16} height={16} />
      </button>

      <div className="flex gap-1.5">
        {pages.map((page) => (
          <button
            key={page}
            type="button"
            className={cn(
              baseButtonClass,
              currentPage === page
                ? "border-[#3b82f6] bg-[#3b82f6] text-[#F6F7F9]"
                : "hover:bg-[#F6F7F9]",
            )}
            onClick={() => onPageChange(page)}
            aria-current={currentPage === page ? "page" : undefined}
          >
            {page}
          </button>
        ))}
      </div>

      <button
        type="button"
        className={cn(
          baseButtonClass,
          "disabled:cursor-not-allowed disabled:opacity-[0.35]",
        )}
        disabled={currentPage >= totalPages}
        onClick={() => onPageChange(currentPage + 1)}
        aria-label="다음 페이지"
      >
        <Image src="/icons/chevron-right.svg" alt="" width={16} height={16} />
      </button>
    </nav>
  );
}
