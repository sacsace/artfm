import "../globals.css";
import type { ReactNode } from "react";
export const metadata = { icons: { icon: "/art-fm.png" } };
export default async function Layout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ path?: string[] }>;
}) {
  return (
    <html lang={(await params).path?.[0] === "en" ? "en" : "ko"} data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  );
}
