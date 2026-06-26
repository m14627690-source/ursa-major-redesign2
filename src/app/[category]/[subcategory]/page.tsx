"use client";

import { useParams } from "next/navigation";
import { useProducts } from "@/lib/products-context";
import { motion } from "framer-motion";
import Button from "@/components/ui/Button";
import ProductCard from "@/components/ui/ProductCard";
import Link from "next/link";

export default function SubcategoryPage() {
  const params = useParams<{ category: string; subcategory: string }>();
  const category = params?.category ?? "";
  const subcategory = params?.subcategory ?? "";

  const categoryMap: Record<string, string> = {
    face: "Face",
    "body-hair": "Body & Hair",
    extras: "Extras",
  };

  const subcategoryMap: Record<string, string> = {
    moisturizers: "Moisturizers",
    "cleansers-toners": "Cleansers + Toners",
    eye: "Eye",
    serums: "Serums",
    spf: "SPF",
    treatments: "Treatments",
    "mens-favorites": "Men's Favorites",
    "body-care": "Body Care",
    deodorant: "Deodorant",
    "hair-care": "Hair Care",
    "hand-care": "Hand Care",
    "travel-essentials": "Travel Essentials",
    "ursa-major-goods": "Ursa Major Goods",
    goods: "Goods",
    "gift-cards": "Gift Cards",
  };

  const { products } = useProducts();
  const filteredProducts = products.filter(
    (p) =>
      p.category === category &&
      p.subcategory === subcategory
  );

  const categoryName = categoryMap[category] || category;
  const subcategoryName = subcategoryMap[subcategory] || subcategory;

  return (
    <div className="py-20 min-h-screen">
      <div className="max-w-7xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-16"
        >
          <div className="flex items-center gap-2 text-sm text-gray-500 mb-6" style={{ fontFamily: "var(--font-sans)" }}>
            <Link href="/" className="hover:text-gray-800 transition-colors">Home</Link>
            <span>/</span>
            <Link href={`/${category}`} className="hover:text-gray-800 transition-colors">{categoryName}</Link>
            <span>/</span>
            <span className="text-gray-800">{subcategoryName}</span>
          </div>
          <h1 className="text-5xl md:text-6xl font-light mb-4" style={{ fontFamily: "var(--font-serif)" }}>{subcategoryName}</h1>
          <p className="text-gray-500" style={{ fontFamily: "var(--font-sans)" }}>
            {filteredProducts.length} product{filteredProducts.length !== 1 ? "s" : ""}
          </p>
        </motion.div>

        {filteredProducts.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredProducts.map((product, index) => (
              <ProductCard key={product.id} product={product} index={index} />
            ))}
          </div>
        ) : (
          <div className="text-center py-32">
            <p className="text-gray-400 text-2xl mb-6" style={{ fontFamily: "var(--font-serif)" }}>No products found</p>
            <Link href={`/${category}`}>
              <Button variant="secondary">Browse {categoryName}</Button>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
