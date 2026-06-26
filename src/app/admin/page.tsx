"use client";

import { useState, useRef } from "react";
import { useProducts } from "@/lib/products-context";
import { Product, ProductCategory, ProductFormData } from "@/types";
import { motion, AnimatePresence } from "framer-motion";
import Button from "@/components/ui/Button";

function createEmptyProductForm(): ProductFormData {
  return {
    name: "",
    description: "",
    price: 0,
    category: "face",
    subcategory: "",
    images: [],
    videos: [],
    ingredients: [],
    benefits: [],
    tags: [],
    isBestSeller: false,
    isFeatured: false,
    environment: {
      background: "#ffffff",
      lighting: "#ffffff",
      particles: "default",
    },
  };
}

function productToFormData(product: Product): ProductFormData {
  return {
    name: product.name,
    description: product.description,
    price: product.price,
    category: product.category,
    subcategory: product.subcategory,
    images: product.images ?? [],
    videos: product.videos ?? [],
    ingredients: product.ingredients ?? [],
    benefits: product.benefits ?? [],
    tags: product.tags ?? [],
    isBestSeller: product.isBestSeller,
    isFeatured: product.isFeatured,
    environment: product.environment ?? createEmptyProductForm().environment,
    metadata: product.metadata,
  };
}

export default function AdminDashboard() {
  const { products, addProduct, updateProduct, deleteProduct } = useProducts();
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState<ProductFormData>(createEmptyProductForm);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newImages = await Promise.all(
        Array.from(e.target.files).map(file => fileToBase64(file))
      );
      setFormData(prev => ({
        ...prev,
        images: [...prev.images, ...newImages]
      }));
    }
  };

  const handleVideoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const newVideos = await Promise.all(
        Array.from(e.target.files).map(file => fileToBase64(file))
      );
      setFormData(prev => ({
        ...prev,
        videos: [...prev.videos, ...newVideos]
      }));
    }
  };

  const removeImage = (index: number) => {
    setFormData(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }));
  };

  const removeVideo = (index: number) => {
    setFormData(prev => ({
      ...prev,
      videos: prev.videos.filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingProduct) {
      updateProduct(editingProduct.id, formData);
    } else {
      addProduct(formData);
    }
    setIsModalOpen(false);
    setEditingProduct(null);
    setFormData(createEmptyProductForm());
  };

  const handleEdit = (product: Product) => {
    setEditingProduct(product);
    setFormData(productToFormData(product));
    setIsModalOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm("Are you sure you want to delete this product?")) {
      deleteProduct(id);
    }
  };

  const splitComma = (str: string) => str.split(",").map(s => s.trim()).filter(Boolean);

  return (
    <div className="py-12">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex justify-between items-center mb-12">
          <div>
            <h1 className="text-4xl font-bold">Admin Dashboard</h1>
            <p className="text-gray-600 mt-2">Manage your products</p>
          </div>
          <Button onClick={() => setIsModalOpen(true)}>
            Add Product
          </Button>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left px-6 py-4 text-sm font-semibold text-gray-700">
                  Product
                </th>
                <th className="text-left px-6 py-4 text-sm font-semibold text-gray-700">
                  Price
                </th>
                <th className="text-left px-6 py-4 text-sm font-semibold text-gray-700">
                  Category
                </th>
                <th className="text-left px-6 py-4 text-sm font-semibold text-gray-700">
                  Status
                </th>
                <th className="text-right px-6 py-4 text-sm font-semibold text-gray-700">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {products.map((product, index) => (
                <motion.tr
                  key={product.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.03 }}
                  className="hover:bg-gray-50"
                >
                  <td className="px-6 py-4">
                    <p className="font-semibold">{product.name}</p>
                    <p className="text-sm text-gray-500 truncate max-w-xs">{product.description}</p>
                  </td>
                  <td className="px-6 py-4 font-medium">${product.price}</td>
                  <td className="px-6 py-4 capitalize">{product.category}</td>
                  <td className="px-6 py-4">
                    <div className="flex gap-2">
                      {product.isBestSeller && (
                        <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs font-medium rounded-full">
                          Best Seller
                        </span>
                      )}
                      {product.isFeatured && (
                        <span className="px-2 py-1 bg-yellow-100 text-yellow-700 text-xs font-medium rounded-full">
                          Featured
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => handleEdit(product)}
                        className="p-2 text-gray-600 hover:text-black transition-colors"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                      </button>
                      <button
                        onClick={() => handleDelete(product.id)}
                        className="p-2 text-gray-600 hover:text-red-500 transition-colors"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>

        <AnimatePresence>
          {isModalOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/30 backdrop-blur-sm">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="bg-white rounded-2xl border border-gray-100 w-full max-w-2xl max-h-[90vh] overflow-y-auto"
              >
                <div className="p-8">
                  <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold">
                      {editingProduct ? "Edit Product" : "Add Product"}
                    </h2>
                    <button
                      onClick={() => {
                        setIsModalOpen(false);
                        setEditingProduct(null);
                      }}
                      className="text-gray-500 hover:text-gray-700"
                    >
                      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                  <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                      <label className="block text-sm font-medium mb-2">Name</label>
                      <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) =>
                          setFormData({ ...formData, name: e.target.value })
                        }
                        className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:border-gray-300"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">Description</label>
                      <textarea
                        required
                        value={formData.description}
                        onChange={(e) =>
                          setFormData({ ...formData, description: e.target.value })
                        }
                        className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:border-gray-300 min-h-[120px] resize-vertical"
                      />
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-sm font-medium mb-2">Price</label>
                        <input
                          type="number"
                          step="0.01"
                          required
                          value={formData.price}
                          onChange={(e) =>
                            setFormData({ ...formData, price: parseFloat(e.target.value) || 0 })
                          }
                          className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:border-gray-300"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium mb-2">Category</label>
                        <select
                          required
                          value={formData.category}
                          onChange={(e) =>
                            setFormData({
                              ...formData,
                              category: e.target.value as ProductCategory,
                            })
                          }
                          className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:border-gray-300"
                        >
                          <option value="face">Face</option>
                          <option value="body-hair">Body & Hair</option>
                          <option value="extras">Extras</option>
                        </select>
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">Subcategory</label>
                      <input
                        type="text"
                        value={formData.subcategory}
                        onChange={(e) =>
                          setFormData({ ...formData, subcategory: e.target.value })
                        }
                        className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:border-gray-300"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">Images</label>
                      <div className="space-y-3">
                        <div className="flex gap-3">
                          <input
                            ref={imageInputRef}
                            type="file"
                            accept="image/*"
                            multiple
                            hidden
                            onChange={handleImageUpload}
                          />
                          <Button
                            variant="secondary"
                            type="button"
                            onClick={() => imageInputRef.current?.click()}
                          >
                            Upload Images
                          </Button>
                          <input
                            type="text"
                            placeholder="Or add image URLs (comma separated)"
                            value={formData.images.filter(img => img.startsWith('http')).join(", ")}
                            onChange={(e) => {
                              const urls = splitComma(e.target.value);
                              const base64 = formData.images.filter(img => !img.startsWith('http'));
                              setFormData({ ...formData, images: [...base64, ...urls] });
                            }}
                            className="flex-1 px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:border-gray-300"
                          />
                        </div>
                        {formData.images.length > 0 && (
                          <div className="grid grid-cols-4 gap-3">
                            {formData.images.map((image, index) => (
                              <div key={index} className="relative aspect-square rounded-xl overflow-hidden border border-gray-200">
                                <img src={image} alt="Product" className="w-full h-full object-cover" />
                                <button
                                  type="button"
                                  onClick={() => removeImage(index)}
                                  className="absolute top-2 right-2 p-1 bg-white rounded-full shadow hover:bg-gray-100"
                                >
                                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                  </svg>
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">Videos</label>
                      <div className="space-y-3">
                        <div className="flex gap-3">
                          <input
                            ref={videoInputRef}
                            type="file"
                            accept="video/*"
                            multiple
                            hidden
                            onChange={handleVideoUpload}
                          />
                          <Button
                            variant="secondary"
                            type="button"
                            onClick={() => videoInputRef.current?.click()}
                          >
                            Upload Videos
                          </Button>
                          <input
                            type="text"
                            placeholder="Or add video URLs (comma separated)"
                            value={formData.videos.filter(vid => vid.startsWith('http')).join(", ")}
                            onChange={(e) => {
                              const urls = splitComma(e.target.value);
                              const base64 = formData.videos.filter(vid => !vid.startsWith('http'));
                              setFormData({ ...formData, videos: [...base64, ...urls] });
                            }}
                            className="flex-1 px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:border-gray-300"
                          />
                        </div>
                        {formData.videos.length > 0 && (
                          <div className="grid grid-cols-2 gap-3">
                            {formData.videos.map((video, index) => (
                              <div key={index} className="relative">
                                <video src={video} className="w-full rounded-xl" />
                                <button
                                  type="button"
                                  onClick={() => removeVideo(index)}
                                  className="absolute top-2 right-2 p-1 bg-white rounded-full shadow hover:bg-gray-100"
                                >
                                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                  </svg>
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">
                        Ingredients (comma separated)
                      </label>
                      <input
                        type="text"
                        value={formData.ingredients.join(", ")}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            ingredients: splitComma(e.target.value),
                          })
                        }
                        className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:border-gray-300"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-2">
                        Benefits (comma separated)
                      </label>
                      <input
                        type="text"
                        value={formData.benefits.join(", ")}
                        onChange={(e) =>
                          setFormData({
                            ...formData,
                            benefits: splitComma(e.target.value),
                          })
                        }
                        className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:outline-none focus:border-gray-300"
                      />
                    </div>
                    <div className="flex gap-6">
                      <label className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={formData.isBestSeller}
                          onChange={(e) =>
                            setFormData({ ...formData, isBestSeller: e.target.checked })
                          }
                          className="w-4 h-4"
                        />
                        <span className="text-sm font-medium">Best Seller</span>
                      </label>
                      <label className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={formData.isFeatured}
                          onChange={(e) =>
                            setFormData({ ...formData, isFeatured: e.target.checked })
                          }
                          className="w-4 h-4"
                        />
                        <span className="text-sm font-medium">Featured</span>
                      </label>
                    </div>
                    <div className="flex justify-end gap-4 pt-4">
                      <Button
                        variant="secondary"
                        type="button"
                        onClick={() => {
                          setIsModalOpen(false);
                          setEditingProduct(null);
                        }}
                      >
                        Cancel
                      </Button>
                      <Button type="submit">
                        {editingProduct ? "Update" : "Add"} Product
                      </Button>
                    </div>
                  </form>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
