"use client";

import { motion } from "framer-motion";
import { SlidersHorizontal, ChevronDown, Loader2, Search } from "lucide-react";
import { useState, useEffect, Suspense } from "react";
import { ProductCard } from "@/components/product/ProductCard";
import { Button } from "@/components/ui/button";
import { MOCK_PRODUCTS, MOCK_CATEGORIES } from "@/lib/mockData";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";
import { api } from "@/lib/api";

const SORT_OPTIONS = [
  { label: "Newest First", value: "new" },
  { label: "Price: Low to High", value: "price-asc" },
  { label: "Price: High to Low", value: "price-desc" },
  { label: "Best Rating", value: "rating" },
];

function ProductsContent() {
  const searchParams = useSearchParams();
  const initialCategory = searchParams.get("category") || "all";
  const searchQuery = searchParams.get("q") || "";

  const [products, setProducts] = useState<any[]>(MOCK_PRODUCTS);
  const [categories, setCategories] = useState<any[]>(MOCK_CATEGORIES);
  const [loading, setLoading] = useState(true);

  const [activeCategory, setActiveCategory] = useState(initialCategory);
  const [sortBy, setSortBy] = useState("new");
  const [showSort, setShowSort] = useState(false);

  useEffect(() => {
    async function fetchData() {
      try {
        const [prodRes, catRes] = await Promise.all([
          api.get(`/products?limit=50${searchQuery ? `&search=${searchQuery}` : ""}`),
          api.get("/products/categories"),
        ]);

        if (prodRes.data.products && prodRes.data.products.length > 0) {
          const formattedProducts = prodRes.data.products.map((p: any) => ({
            id: p.id,
            name: p.name,
            slug: p.slug,
            price: p.basePrice,
            salePrice: p.salePrice,
            image: p.images?.[0]?.url || MOCK_PRODUCTS[0].image,
            category: p.category?.name || "General",
            isNew: p.isFeatured,
            isFeatured: p.isFeatured,
          }));
          setProducts(formattedProducts);
        }

        if (catRes.data && catRes.data.length > 0) {
          const formattedCategories = catRes.data.map((c: any) => ({
            id: c.id,
            name: c.name,
            slug: c.slug,
            count: c._count?.products || 0,
            image: c.image,
          }));
          setCategories(formattedCategories);
        }
      } catch (error) {
        console.error("Failed to fetch real data, using mock fallback", error);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, [searchQuery]);

  const filtered =
    activeCategory === "all"
      ? products
      : products.filter(
          (p) => p.category.toLowerCase() === activeCategory.toLowerCase(),
        );

  const sorted = [...filtered].sort((a, b) => {
    if (sortBy === "price-asc") return (a.salePrice ?? a.price) - (b.salePrice ?? b.price);
    if (sortBy === "price-desc") return (b.salePrice ?? b.price) - (a.salePrice ?? a.price);
    if (sortBy === "rating") return (b.rating ?? 0) - (a.rating ?? 0);
    return 0;
  });

  return (
    <div className="container mx-auto px-4 md:px-6 py-10">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight">
            {searchQuery ? `Search Results for "${searchQuery}"` : "All Products"}
          </h1>
          <p className="text-muted-foreground mt-1">
            {searchQuery ? "Explore matching items from our catalog" : "Browse our complete collection"}
          </p>
        </div>

        {/* Category filter pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-6 scrollbar-hide">
          <button
            onClick={() => setActiveCategory("all")}
            className={cn(
              "px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all border",
              activeCategory === "all"
                ? "bg-primary text-primary-foreground border-primary shadow-sm"
                : "border-border hover:border-primary/40 hover:bg-muted/50 bg-card",
            )}
          >
            All ({products.length})
          </button>
          {categories.map((cat) => {
            const count = products.filter(
              (p) => p.category.toLowerCase() === cat.name.toLowerCase(),
            ).length;
            return (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.name)}
                className={cn(
                  "px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all border",
                  activeCategory === cat.name
                    ? "bg-primary text-primary-foreground border-primary shadow-sm"
                    : "border-border hover:border-primary/40 hover:bg-muted/50 bg-card",
                )}
              >
                {cat.name} {count > 0 && `(${count})`}
              </button>
            );
          })}
        </div>

        {/* Sort bar */}
        <div className="flex items-center justify-between mb-6">
          <p className="text-sm text-muted-foreground">
            Showing <span className="font-medium text-foreground">{sorted.length}</span> products
          </p>
          <div className="relative">
            <button
              onClick={() => setShowSort(!showSort)}
              className="flex items-center gap-2 px-3 py-2 rounded-lg border border-border bg-card text-sm hover:bg-muted transition-colors shadow-sm"
            >
              <SlidersHorizontal className="w-4 h-4" />
              {SORT_OPTIONS.find((s) => s.value === sortBy)?.label}
              <ChevronDown className="w-4 h-4" />
            </button>
            {showSort && (
              <div className="absolute right-0 top-full mt-1 bg-background border border-border rounded-xl shadow-lg z-10 w-48 py-1">
                {SORT_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => { setSortBy(opt.value); setShowSort(false); }}
                    className={cn(
                      "w-full text-left px-4 py-2.5 text-sm hover:bg-muted transition-colors",
                      sortBy === opt.value && "font-medium text-primary",
                    )}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-24"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
        ) : sorted.length === 0 ? (
          <div className="text-center py-24 space-y-3">
            <Search className="w-12 h-12 text-muted-foreground mx-auto opacity-50" />
            <p className="text-muted-foreground font-medium">No products found matching your criteria.</p>
            <Button variant="outline" onClick={() => { setActiveCategory("all"); }}>Reset Filters</Button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {sorted.map((p, i) => (
              <motion.div
                key={p.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: i * 0.05 }}
              >
                <ProductCard {...p} />
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<div className="flex justify-center py-24"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>}>
      <ProductsContent />
    </Suspense>
  );
}
