"use client";

import CategoryPage from "@/components/sections/CategoryPage";
import { useProducts } from "@/lib/products-context";

const subcategories = [
  "Moisturizers",
  "Cleansers + Toners",
  "Eye",
  "Serums",
  "SPF",
  "Treatments",
  "Men's Favorites",
];

export default function FaceCategoryPage() {
  const { products } = useProducts();
  const faceProducts = products.filter(p => p.category === "face");

  return (
    <CategoryPage
      title="Face"
      description="Complete your routine with our full line of face care products, from cleansers to serums."
      products={faceProducts}
      subcategories={subcategories}
      categorySlug="face"
    />
  );
}
