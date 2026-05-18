"use client";

import { useEffect, useRef, useState } from "react";
import { Search, X, ArrowRight, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

import Link from "next/link";
import { useSearchStore, SearchResult } from "@/store/useSearchStore";
import { MOCK_PRODUCTS } from "@/lib/mockData";


function useDebounce<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}

function searchProducts(query: string): SearchResult[] {
  if (!query.trim()) return [];
  const q = query.toLowerCase();
  return MOCK_PRODUCTS.filter(
    (p) =>
      p.name.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q) ||
      p.slug.toLowerCase().includes(q),
  ).map((p) => ({
    id: p.id,
    name: p.name,
    image: p.image,
    price: p.price,
    salePrice: p.salePrice,
    category: p.category,
    slug: p.slug,
  }));
}

export function SearchModal() {
  const inputRef = useRef<HTMLInputElement>(null);
  const { isOpen, query, results, isLoading, setQuery, setResults, setLoading, closeSearch } =
    useSearchStore();
  const debouncedQuery = useDebounce(query, 300);

  useEffect(() => {
    if (!isOpen) return;
    setTimeout(() => inputRef.current?.focus(), 100);
  }, [isOpen]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeSearch();
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        useSearchStore.getState().openSearch();
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [closeSearch]);

  useEffect(() => {
    if (!debouncedQuery.trim()) {
      setResults([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const timer = setTimeout(() => {
      const found = searchProducts(debouncedQuery);
      setResults(found);
      setLoading(false);
    }, 150);
    return () => clearTimeout(timer);
  }, [debouncedQuery, setResults, setLoading]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeSearch}
            className="fixed inset-0 z-[100] bg-black/50 backdrop-blur-sm"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: -20 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="fixed top-[10%] left-1/2 -translate-x-1/2 z-[101] w-full max-w-2xl mx-4"
          >
            <div className="bg-background rounded-2xl shadow-2xl border border-border overflow-hidden">
              {/* Input */}
              <div className="flex items-center gap-3 px-4 py-4 border-b border-border">
                <Search className="w-5 h-5 text-muted-foreground shrink-0" />
                <input
                  ref={inputRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search products, categories..."
                  className="flex-1 bg-transparent text-base outline-none placeholder:text-muted-foreground"
                />
                {query && (
                  <button onClick={() => setQuery("")} className="p-1 rounded-full hover:bg-muted transition-colors">
                    <X className="w-4 h-4 text-muted-foreground" />
                  </button>
                )}
                <button
                  onClick={closeSearch}
                  className="text-xs text-muted-foreground border border-border rounded px-2 py-1 hover:bg-muted transition-colors hidden sm:block"
                >
                  Esc
                </button>
              </div>

              {/* Results */}
              <div className="max-h-[60vh] overflow-y-auto">
                {isLoading && (
                  <div className="flex items-center justify-center py-12">
                    <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
                  </div>
                )}

                {!isLoading && query && results.length === 0 && (
                  <div className="py-12 text-center">
                    <Search className="w-12 h-12 text-muted-foreground/40 mx-auto mb-3" />
                    <p className="text-muted-foreground text-sm">No results for &quot;{query}&quot;</p>
                    <p className="text-muted-foreground/60 text-xs mt-1">Try a different keyword</p>
                  </div>
                )}

                {!isLoading && results.length > 0 && (
                  <div className="p-2">
                    <p className="px-3 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      {results.length} result{results.length !== 1 ? "s" : ""}
                    </p>
                    {results.map((result) => (
                      <SearchResultItem
                        key={result.id}
                        result={result}
                        onSelect={closeSearch}
                      />
                    ))}
                  </div>
                )}

                {!query && (
                  <div className="p-4">
                    <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
                      Popular Searches
                    </p>
                    {["Linen Shirt", "Floral Dress", "Denim Jacket", "Summer Collection"].map((term) => (
                      <button
                        key={term}
                        onClick={() => setQuery(term)}
                        className="flex items-center gap-3 w-full px-3 py-2 rounded-lg hover:bg-muted text-sm text-left transition-colors"
                      >
                        <Search className="w-4 h-4 text-muted-foreground" />
                        {term}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

function SearchResultItem({
  result,
  onSelect,
}: {
  result: SearchResult;
  onSelect: () => void;
}) {
  return (
    <Link
      href={`/products/${result.slug}`}
      onClick={onSelect}
      className="flex items-center gap-4 px-3 py-3 rounded-xl hover:bg-muted transition-colors group"
    >
      <div className="w-14 h-14 rounded-lg overflow-hidden bg-muted shrink-0">
        <img
          src={result.image}
          alt={result.name}
          className="w-full h-full object-cover"
        />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium truncate">{result.name}</p>
        <p className="text-xs text-muted-foreground">{result.category}</p>
        <div className="flex items-center gap-2 mt-0.5">
          {result.salePrice ? (
            <>
              <span className="text-sm font-semibold text-primary">₹{result.salePrice.toLocaleString()}</span>
              <span className="text-xs line-through text-muted-foreground">₹{result.price.toLocaleString()}</span>
            </>
          ) : (
            <span className="text-sm font-semibold">₹{result.price.toLocaleString()}</span>
          )}
        </div>
      </div>
      <ArrowRight className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
    </Link>
  );
}
