import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MẮT KỂ MEDIA — Newsroom & Creator Studio",
  description: "Nhìn sự kiện – Hiểu bản chất – Kể sự thật.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi">
      <body>{children}</body>
    </html>
  );
}
