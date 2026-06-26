export type ProductCategory = "face" | "body-hair" | "extras";

export interface ProductEnvironment {
  background: string;
  lighting: string;
  particles: string;
}

export interface ProductMetadata {
  handle?: string;
  vendor?: string;
  productType?: string;
  productUrl?: string;
}

export interface ProductFormData {
  name: string;
  description: string;
  price: number;
  category: ProductCategory;
  subcategory: string;
  images: string[];
  videos: string[];
  ingredients: string[];
  benefits: string[];
  tags?: string[];
  isBestSeller: boolean;
  isFeatured: boolean;
  environment: ProductEnvironment;
  metadata?: ProductMetadata;
}

export interface Product extends ProductFormData {
  id: string;
  slug: string;
}
