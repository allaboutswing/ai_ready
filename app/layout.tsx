import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CJ AI-Ready Studio",
  description: "AI 기반 비정형 업무지식 표준화 및 품질관리",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ko">
      <body>{children}</body>
    </html>
  );
}
