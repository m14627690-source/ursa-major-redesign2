"use client";

import React, { createContext, useContext, useState, ReactNode } from "react";
import { Product, ProductFormData } from "@/types";
import { products as initialProducts } from "./products";

interface ProductsContextType {
  products: Product[];
  addProduct: (product: ProductFormData) => void;
  updateProduct: (id: string, product: ProductFormData) => void;
  deleteProduct: (id: string) => void;
}

const ProductsContext = createContext<ProductsContextType | undefined>(undefined);

function slugifyProductName(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function ProductsProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>(initialProducts);

  const addProduct = (product: ProductFormData) => {
    const newProduct: Product = {
      ...product,
      id: Date.now().toString(),
      slug: slugifyProductName(product.name),
    };
    setProducts(prev => [...prev, newProduct]);
  };

  const updateProduct = (id: string, productUpdate: ProductFormData) => {
    setProducts(prev =>
      prev.map(p =>
        p.id === id
          ? {
              ...p,
              ...productUpdate,
              slug: productUpdate.name ? slugifyProductName(productUpdate.name) : p.slug,
            }
          : p
      )
    );
  };

  const deleteProduct = (id: string) => {
    setProducts(prev => prev.filter(p => p.id !== id));
  };

  return (
    <ProductsContext.Provider
      value={{ products, addProduct, updateProduct, deleteProduct }}
    >
      {children}
    </ProductsContext.Provider>
  );
}

export function useProducts() {
  const context = useContext(ProductsContext);
  if (!context) {
    throw new Error("useProducts must be used within a ProductsProvider");
  }
  return context;
}
