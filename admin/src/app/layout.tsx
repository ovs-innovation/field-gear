import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "FIELD GEAR ADMIN | Operations & Catalog Control",
    template: "%s | FIELD GEAR ADMIN",
  },
  description: "Private administration console for Field Gear sportswear operations.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-fg-grey text-fg-black antialiased">
        {children}
      </body>
    </html>
  );
}
