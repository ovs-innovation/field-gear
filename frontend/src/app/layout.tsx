import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "FIELD GEAR | Custom Sportswear, Team Kits & Uniforms",
    template: "%s | FIELD GEAR",
  },
  description:
    "Custom teamwear designed around your identity, your colours and your performance. Explore sportswear, design your kit online and submit team enquiries.",
  openGraph: {
    title: "FIELD GEAR | Custom Sportswear, Team Kits & Uniforms",
    description:
      "Custom team kits for every sport. Designed, made and delivered by Fieldgear.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-white text-fg-black antialiased selection:bg-fg-orange selection:text-white">
        {children}
      </body>
    </html>
  );
}
