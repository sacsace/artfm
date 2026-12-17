import "../globals.css";
import "./admin.css";
export const metadata = {
  title: "Art FM India | Admin",
  icons: { icon: "/art-fm.png" },
  robots: { index: false, follow: false },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko" data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  );
}
