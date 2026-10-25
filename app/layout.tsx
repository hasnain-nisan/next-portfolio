import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Hasnain Nisan — Portfolio",
  description: "Developer portfolio of Hasnain Nisan.",
};
export const dynamic = "force-dynamic";
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="dark">
      <body>{children}</body>
    </html>
  );
}
