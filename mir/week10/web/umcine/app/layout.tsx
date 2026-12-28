import type { Metadata } from "next";
import { Footer } from "../components/layout/footer";
import { Header } from "../components/layout/header";
import { Providers } from "./providers";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "UMCINE",
    template: "%s | UMCINE",
  },
  description: "영화를 탐색하고 나만의 즐겨찾기와 평점을 기록해 보세요.",
  openGraph: {
    title: "UMCINE",
    description: "영화를 탐색하고 나만의 즐겨찾기와 평점을 기록해 보세요.",
    siteName: "UMCINE",
    locale: "ko_KR",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body className="min-h-screen flex flex-col">
        <Providers>
          <Header />
          {children}
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
