import type { Metadata } from "next";
import "./globals.css";
import { FixmaPicker } from "@/components/FixmaPicker";

export const metadata: Metadata = {
  title: "Fixma Demo",
  description: "Sample Next.js + Tailwind app for the Fixma editor",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        {children}
        {process.env.NODE_ENV !== "production" ? <FixmaPicker /> : null}
      </body>
    </html>
  );
}
