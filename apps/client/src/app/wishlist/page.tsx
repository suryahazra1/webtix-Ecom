"use client";

import { motion } from "framer-motion";
import { Heart, Trash2, ShoppingCart } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useWishlistStore } from "@/store/useWishlistStore";
import { useCartStore } from "@/store/useCartStore";

export default function WishlistPage() {
  const { items, removeItem } = useWishlistStore();
  const { addItem, openCart } = useCartStore();

  const handleMoveToCart = (item: (typeof items)[0]) => {
    addItem({
      id: `${item.productId}-default`,
      productId: item.productId,
      name: item.name,
      image: item.image,
      price: item.price,
      salePrice: item.salePrice,
      quantity: 1,
    });
    removeItem(item.productId);
    openCart();
  };

  return (
    <div className="container mx-auto px-4 md:px-6 py-10 max-w-4xl">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight">My Wishlist</h1>
          <p className="text-muted-foreground mt-1">
            {items.length > 0
              ? `${items.length} item${items.length !== 1 ? "s" : ""} saved`
              : "Items you love, saved for later"}
          </p>
        </div>

        {items.length === 0 ? (
          <div className="text-center py-24 flex flex-col items-center">
            <div className="w-24 h-24 rounded-full bg-muted flex items-center justify-center mb-4">
              <Heart className="w-10 h-10 text-muted-foreground" />
            </div>
            <h2 className="text-xl font-semibold mb-2">Your wishlist is empty</h2>
            <p className="text-muted-foreground mb-6 max-w-xs">
              Browse our collection and save the items you love.
            </p>
            <Button asChild>
              <Link href="/products">Start Shopping</Link>
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {items.map((item, i) => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.3, delay: i * 0.05 }}
                className="group rounded-2xl border border-border bg-card overflow-hidden"
              >
                <Link href={`/products/${item.productId}`} className="block">
                  <div className="aspect-[3/4] overflow-hidden bg-muted">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                </Link>

                <div className="p-3 space-y-2">
                  <p className="text-xs text-muted-foreground">{item.category}</p>
                  <Link href={`/products/${item.productId}`}>
                    <h3 className="text-sm font-medium line-clamp-2 hover:text-primary transition-colors">
                      {item.name}
                    </h3>
                  </Link>
                  <div className="flex items-center gap-2">
                    {item.salePrice ? (
                      <>
                        <span className="text-sm font-semibold text-primary">
                          ₹{item.salePrice.toLocaleString()}
                        </span>
                        <span className="text-xs line-through text-muted-foreground">
                          ₹{item.price.toLocaleString()}
                        </span>
                      </>
                    ) : (
                      <span className="text-sm font-semibold">₹{item.price.toLocaleString()}</span>
                    )}
                  </div>
                  <div className="flex gap-2 pt-1">
                    <button
                      onClick={() => handleMoveToCart(item)}
                      className="flex-1 flex items-center justify-center gap-1.5 bg-primary text-primary-foreground py-2 rounded-lg text-xs font-medium hover:bg-primary/90 transition-colors"
                    >
                      <ShoppingCart className="w-3.5 h-3.5" /> Add to Cart
                    </button>
                    <button
                      onClick={() => removeItem(item.productId)}
                      className="p-2 rounded-lg border border-border hover:bg-destructive/10 hover:text-destructive hover:border-destructive/30 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
}
