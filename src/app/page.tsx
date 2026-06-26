"use client";

import Hero from "@/components/sections/Hero";
import BestSellerCarousel from "@/components/sections/BestSellerCarousel";
import FeaturedProducts from "@/components/sections/FeaturedProducts";
import Reviews from "@/components/sections/Reviews";
import AboutUs from "@/components/sections/AboutUs";
import ScrollReveal from "@/components/ui/ScrollReveal";
import { useProducts } from "@/lib/products-context";

export default function Home() {
  const { products } = useProducts();
  
  return (
    <div>
      <Hero />
      <ScrollReveal delay={0.1}>
        <BestSellerCarousel products={products} />
      </ScrollReveal>
      <ScrollReveal delay={0.2}>
        <FeaturedProducts products={products} />
      </ScrollReveal>
      <ScrollReveal delay={0.3}>
        <Reviews />
      </ScrollReveal>
      <ScrollReveal delay={0.4}>
        <AboutUs />
      </ScrollReveal>
    </div>
  );
}
