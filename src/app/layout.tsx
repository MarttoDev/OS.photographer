import type { Metadata } from "next";
import { Zen_Kaku_Gothic_Antique } from "next/font/google";
import CustomCursor from "@/components/layout/CustomCursor";
import "./globals.css";

const brandFont = Zen_Kaku_Gothic_Antique({
  variable: "--font-brand",
  subsets: ["latin"],
  weight: ["300", "400", "500", "700", "900"],
});

export const metadata: Metadata = {
  title: "OCTAVIOSKIAFFOS",
  description: "Portafolio fotográfico de Octavio Skiaffos.",
  icons: { icon: "/favicon.png" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${brandFont.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        {children}
        <CustomCursor />
      </body>
    </html>
  );
}
