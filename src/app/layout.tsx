import type { Metadata } from "next";
import "./globals.css";
import LenisProvider from "@/components/layout/LenisProvider";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import BackgroundLayer from "@/components/layout/BackgroundLayer";
import { CartProvider } from "@/lib/cart-context";
import { ProductsProvider } from "@/lib/products-context";

export const metadata: Metadata = {
  title: "Ursa Major | Premium Skincare",
  description: "Premium 3D skincare experience",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased relative">
        <BackgroundLayer />
        <ProductsProvider>
          <CartProvider>
            <LenisProvider>
              <div className="relative z-10">
                <Navbar />
                {children}
                <Footer />
              </div>
            </LenisProvider>
          </CartProvider>
        </ProductsProvider>
      </body>
    </html>
  );
}
