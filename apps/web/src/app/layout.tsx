import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Fixma — visual editor for real frontend code",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-editor-bg text-editor-ink">{children}</body>
    </html>
  );
}
