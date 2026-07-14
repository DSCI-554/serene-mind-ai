import type { Metadata } from "next";
import { Roboto } from "next/font/google";
import "./globals.css";
import "@fortawesome/fontawesome-svg-core/styles.css";
import { config } from "@fortawesome/fontawesome-svg-core";
import Providers from "@/components/Providers";
config.autoAddCss = false;

const roboto = Roboto({
  variable: "--font-roboto",
  subsets: ["latin"],
  weight: ["300", "400", "500", "700"],
});

export const metadata: Metadata = {
  title: "SereneMind AI - Mental Health Assessment",
  description: "Your Guided Mental Health Assessment Experience",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${roboto.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-[var(--font-roboto)]">
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
