import { Suspense } from "react";
import type { Metadata } from "next";
import { StatusMessage } from "../../components/status-message";
import { SearchPage } from "../../screens/movies/search-page";

export const metadata: Metadata = {
  title: "영화 검색",
};

export default function SearchRoutePage() {
  return (
    // useSearchParams를 쓰는 화면이라 Suspense 경계 안에 둡니다.
    <Suspense
      fallback={<StatusMessage>검색 화면을 불러오는 중이에요.</StatusMessage>}
    >
      <SearchPage />
    </Suspense>
  );
}
