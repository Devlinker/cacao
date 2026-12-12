import type { Metadata } from "next";
import { getBasePath } from "@/lib/flavors";
import "./globals.css";

export const metadata: Metadata = {
  title: "Brisk — Plant Protein Bars",
  description:
    "Cold-pressed plant protein bars coated in tempered dark chocolate. Explore Mint Cacao, Raspberry Almond, Pistachio Crunch, Salted Maple, and Espresso Nib.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const basePath = getBasePath();
  const fontFaceCss = `
@font-face {
  font-family: "Inter";
  src: url("${basePath}/media/inter-latin.woff2") format("woff2");
  font-weight: 100 900;
  font-style: normal;
  font-display: swap;
}
@font-face {
  font-family: "Archivo Black";
  src: url("${basePath}/media/archivo-black.ttf") format("truetype");
  font-weight: 900;
  font-style: normal;
  font-display: swap;
}
`;

  return (
    <html lang="en">
      <head>
        <style dangerouslySetInnerHTML={{ __html: fontFaceCss }} />
      </head>
      <body className="antialiased selection:bg-[#C5D59D] selection:text-[#17201C]">
        {children}
      </body>
    </html>
  );
}

