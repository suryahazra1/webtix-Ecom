"use client";

import { useState } from "react";
import Link from "next/link";
import { Heart, ShoppingBag, Star } from "lucide-react";
import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { useCartStore } from "@/store/useCartStore";
import { useWishlistStore } from "@/store/useWishlistStore";
import { cn } from "@/lib/utils";

interface ProductCardProps {
  id: string;
  name: string;
  slug: string;
  price: number;
  salePrice?: number;
  image: string;
  category: string;
  rating?: number;
  reviewCount?: number;
  isNew?: boolean;
  isFeatured?: boolean;
}

export function ProductCard({
  id,
  name,
  slug,
  price,
  salePrice,
  image,
  category,
  rating,
  reviewCount,
  isNew,
}: ProductCardProps) {
  const [hovered, setHovered] = useState(false);
  const addToCart = useCartStore((s) => s.addItem);
  const openCart = useCartStore((s) => s.openCart);
  const { addItem, removeItem, isInWishlist } = useWishlistStore();
  const wishlisted = isInWishlist(id);
  const discount = salePrice ? Math.round(((price - salePrice) / price) * 100) : 0;

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    addToCart({ id: `${id}-default`, productId: id, name, image, price, salePrice, quantity: 1 });
    openCart();
  };

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    if (wishlisted) {
      removeItem(id);
    } else {
      addItem({ id: `wish-${id}`, productId: id, name, image, price, salePrice, category });
    }
  };

  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      className="group relative"
    >
      <Link href={`/products/${slug}`} className="block">
        {/* Image */}
        <div className="relative overflow-hidden rounded-xl bg-muted aspect-[3/4]">
          <img
            src={image}
            alt={name}
            className={cn(
              "w-full h-full object-cover transition-transform duration-500",
              hovered && "scale-105",
            )}
          />

          {/* Badges */}
          <div className="absolute top-3 left-3 flex flex-col gap-1.5">
            {isNew && (
              <Badge className="bg-emerald-500 hover:bg-emerald-500 text-white text-[10px] px-2 py-0.5">
                NEW
              </Badge>
            )}
            {discount > 0 && (
              <Badge className="bg-red-500 hover:bg-red-500 text-white text-[10px] px-2 py-0.5">
                -{discount}%
              </Badge>
            )}
          </div>

          {/* Wishlist */}
          <button
            onClick={handleWishlist}
            className={cn(
              "absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center transition-all duration-200 shadow-sm",
              wishlisted
                ? "bg-red-500 text-white opacity-100"
                : "bg-white/90 dark:bg-zinc-800/90 text-foreground opacity-0 group-hover:opacity-100",
            )}
            aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
          >
            <Heart className={cn("w-4 h-4", wishlisted && "fill-current")} />
          </button>

          {/* Add to Cart */}
          <motion.button
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: hovered ? 1 : 0, y: hovered ? 0 : 10 }}
            transition={{ duration: 0.2 }}
            onClick={handleAddToCart}
            className="absolute bottom-3 left-3 right-3 flex items-center justify-center gap-2 bg-primary text-primary-foreground py-2.5 rounded-lg text-sm font-medium shadow-lg hover:bg-primary/90 transition-colors"
          >
            <ShoppingBag className="w-4 h-4" />
            Add to Cart
          </motion.button>
        </div>

        {/* Info */}
        <div className="mt-3 space-y-1">
          <p className="text-xs text-muted-foreground">{category}</p>
          <h3 className="font-medium text-sm leading-snug line-clamp-2 group-hover:text-primary transition-colors">
            {name}
          </h3>
          {rating && reviewCount && (
            <div className="flex items-center gap-1">
              <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
              <span className="text-xs font-medium">{rating}</span>
              <span className="text-xs text-muted-foreground">({reviewCount})</span>
            </div>
          )}
          <div className="flex items-center gap-2 pt-0.5">
            {salePrice ? (
              <>
                <span className="font-semibold text-primary">₹{salePrice.toLocaleString()}</span>
                <span className="text-sm line-through text-muted-foreground">
                  ₹{price.toLocaleString()}
                </span>
              </>
            ) : (
              <span className="font-semibold">₹{price.toLocaleString()}</span>
            )}
          </div>
        </div>
      </Link>
    </motion.div>
  );
}
