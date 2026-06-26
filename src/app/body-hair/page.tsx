"use client";

import CategoryPage from "@/components/sections/CategoryPage";
import { useProducts } from "@/lib/products-context";

const subcategories = [
  "Body Care",
  "Deodorant",
  "Hair Care",
  "Hand Care",
  "Men's Favorites",
];

export default function BodyHairCategoryPage() {
  const { products } = useProducts();
  const bodyHairProducts = products.filter(p => p.category === "body-hair");

  return (
    <CategoryPage
      title="Body & Hair"
      description="Care for your whole self with our body care, deodorant, and hair care products."
      products={bodyHairProducts}
      subcategories={subcategories}
      categorySlug="body-hair"
    />
  );
}
