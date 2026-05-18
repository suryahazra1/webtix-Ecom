import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { CartDrawer } from "@/components/cart/CartDrawer";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: {
    default: "Webtix Ecommerce — Premium Clothing Store",
    template: "%s | Webtix Ecommerce",
  },
  description:
    "Discover premium clothing and accessories at Webtix Ecommerce. Shop the latest trends in men, women and kids fashion.",
  keywords: ["clothing", "fashion", "ecommerce", "premium", "webtix"],
  openGraph: {
    type: "website",
    siteName: "Webtix Ecommerce",
    title: "Webtix Ecommerce — Premium Clothing Store",
    description: "Discover premium clothing and accessories at Webtix Ecommerce.",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem>
          <div className="flex flex-col min-h-screen">
            <Navbar />
            <main className="flex-1">{children}</main>
            <Footer />
          </div>
          <CartDrawer />
        </ThemeProvider>
      </body>
    </html>
  );
}
