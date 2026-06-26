"use client";

import CategoryPage from "@/components/sections/CategoryPage";
import { useProducts } from "@/lib/products-context";

const subcategories = [
  "Travel Essentials",
  "Ursa Major Goods",
  "Gift Cards",
];

export default function ExtrasCategoryPage() {
  const { products } = useProducts();
  const extrasProducts = products.filter(p => p.category === "extras");

  return (
    <CategoryPage
      title="Extras"
      description="Travel-sized essentials, branded goods, and perfect gift cards."
      products={extrasProducts}
      subcategories={subcategories}
      categorySlug="extras"
    />
  );
}
