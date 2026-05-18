"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Star, Heart, ShoppingBag, ArrowLeft, Truck, ShieldCheck, RefreshCw, Loader2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useCartStore } from "@/store/useCartStore";
import { useWishlistStore } from "@/store/useWishlistStore";
import { MOCK_PRODUCTS } from "@/lib/mockData";
import { api } from "@/lib/api";
import { cn } from "@/lib/utils";

const SIZES = ["XS", "S", "M", "L", "XL", "XXL"];
const COLORS = [
  { name: "Midnight Black", class: "bg-zinc-900" },
  { name: "Pristine White", class: "bg-white border border-zinc-200" },
  { name: "Ocean Blue", class: "bg-blue-600" },
  { name: "Sage Green", class: "bg-emerald-600" },
];

export default function ProductDetailPage({ params }: { params: { slug: string } }) {
  const router = useRouter();
  const [product, setProduct] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  const [selectedImage, setSelectedImage] = useState<string>("");
  const [selectedSize, setSelectedSize] = useState("M");
  const [selectedColor, setSelectedColor] = useState(COLORS[0].name);
  const [quantity, setQuantity] = useState(1);

  const addToCart = useCartStore((s) => s.addItem);
  const openCart = useCartStore((s) => s.openCart);
  const { addItem: addToWishlist, removeItem: removeFromWishlist, isInWishlist } = useWishlistStore();

  useEffect(() => {
    async function fetchProduct() {
      try {
        const res = await api.get(`/products/${params.slug}`);
        if (res.data) {
          const p = res.data;
          const formatted = {
            id: p.id,
            name: p.name,
            slug: p.slug,
            description: p.description,
            price: p.basePrice,
            salePrice: p.salePrice,
            images: p.images?.length > 0 ? p.images.map((img: any) => img.url) : [MOCK_PRODUCTS[0].image, MOCK_PRODUCTS[1].image, MOCK_PRODUCTS[2].image],
            category: p.category?.name || "General",
            rating: 4.8,
            reviewCount: 124,
            stock: p.stock,
          };
          setProduct(formatted);
          setSelectedImage(formatted.images[0]);
        }
      } catch (error) {
        console.error("Failed to fetch product, using mock fallback", error);
        // Fallback to mock
        const mockP = MOCK_PRODUCTS.find((m) => m.slug === params.slug) || MOCK_PRODUCTS[0];
        const formattedMock = {
          id: mockP.id,
          name: mockP.name,
          slug: mockP.slug,
          description: "Premium quality crafted product designed with premium materials for maximum durability and comfort. Perfect for everyday wear or special occasions.",
          price: mockP.price,
          salePrice: mockP.salePrice,
          images: [mockP.image, MOCK_PRODUCTS[1].image, MOCK_PRODUCTS[2].image],
          category: mockP.category,
          rating: mockP.rating || 4.8,
          reviewCount: mockP.reviewCount || 98,
          stock: 15,
        };
        setProduct(formattedMock);
        setSelectedImage(formattedMock.images[0]);
      } finally {
        setLoading(false);
      }
    }
    fetchProduct();
  }, [params.slug]);

  if (loading) {
    return <div className="flex justify-center items-center min-h-[70vh]"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  if (!product) {
    return (
      <div className="container mx-auto px-4 py-24 text-center">
        <h1 className="text-2xl font-bold mb-4">Product Not Found</h1>
        <Button asChild><Link href="/products">Browse All Products</Link></Button>
      </div>
    );
  }

  const wishlisted = isInWishlist(product.id);
  const discount = product.salePrice ? Math.round(((product.price - product.salePrice) / product.price) * 100) : 0;

  const handleAddToCart = () => {
    addToCart({
      id: `${product.id}-${selectedSize}-${selectedColor}`,
      productId: product.id,
      name: `${product.name} (${selectedSize} / ${selectedColor})`,
      image: product.images[0],
      price: product.price,
      salePrice: product.salePrice,
      quantity,
    });
    openCart();
  };

  const handleBuyNow = () => {
    addToCart({
      id: `${product.id}-${selectedSize}-${selectedColor}`,
      productId: product.id,
      name: `${product.name} (${selectedSize} / ${selectedColor})`,
      image: product.images[0],
      price: product.price,
      salePrice: product.salePrice,
      quantity,
    });
    router.push("/checkout");
  };

  const handleWishlistToggle = () => {
    if (wishlisted) {
      removeFromWishlist(product.id);
    } else {
      addToWishlist({
        id: `wish-${product.id}`,
        productId: product.id,
        name: product.name,
        image: product.images[0],
        price: product.price,
        salePrice: product.salePrice,
        category: product.category,
      });
    }
  };

  return (
    <div className="container mx-auto px-4 md:px-6 py-10">
      <Link href="/products" className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground mb-8 transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to Products
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
        {/* Left: Image Gallery */}
        <div className="space-y-4 sticky top-24">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="aspect-square rounded-3xl overflow-hidden bg-muted border border-border relative shadow-lg"
          >
            <img src={selectedImage} alt={product.name} className="w-full h-full object-cover" />
            {discount > 0 && (
              <Badge className="absolute top-4 left-4 bg-red-500 hover:bg-red-500 text-white px-3 py-1 text-xs font-bold rounded-full shadow-md">
                {discount}% OFF
              </Badge>
            )}
          </motion.div>

          {/* Thumbnails */}
          <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
            {product.images.map((img: string, index: number) => (
              <button
                key={index}
                onClick={() => setSelectedImage(img)}
                className={cn(
                  "w-20 h-20 rounded-2xl overflow-hidden border-2 bg-muted shrink-0 transition-all duration-200",
                  selectedImage === img ? "border-primary ring-2 ring-primary/20 scale-105" : "border-transparent opacity-70 hover:opacity-100"
                )}
              >
                <img src={img} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>

        {/* Right: Product Info */}
        <div className="space-y-8">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold uppercase tracking-wider text-primary">{product.category}</p>
              <button
                onClick={handleWishlistToggle}
                className={cn(
                  "p-3 rounded-full border border-border transition-all flex items-center justify-center shadow-sm",
                  wishlisted ? "bg-red-500 border-red-500 text-white shadow-red-500/20 shadow-lg" : "bg-card hover:bg-muted text-foreground"
                )}
              >
                <Heart className={cn("w-5 h-5", wishlisted && "fill-current")} />
              </button>
            </div>
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight">{product.name}</h1>
            
            <div className="flex items-center gap-4 pt-1">
              <div className="flex items-center gap-1 bg-amber-500/10 text-amber-500 px-2.5 py-1 rounded-full text-xs font-semibold border border-amber-500/20">
                <Star className="w-3.5 h-3.5 fill-current" />
                <span>{product.rating}</span>
              </div>
              <span className="text-sm text-muted-foreground hover:underline cursor-pointer">{product.reviewCount} customer reviews</span>
            </div>
          </div>

          {/* Pricing */}
          <div className="flex items-baseline gap-4 p-6 rounded-3xl bg-muted/40 border border-border">
            {product.salePrice ? (
              <>
                <span className="text-4xl font-bold text-primary">₹{product.salePrice.toLocaleString()}</span>
                <span className="text-xl line-through text-muted-foreground">₹{product.price.toLocaleString()}</span>
              </>
            ) : (
              <span className="text-4xl font-bold text-foreground">₹{product.price.toLocaleString()}</span>
            )}
            <span className="text-xs font-medium text-emerald-500 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20 ml-auto">
              In Stock
            </span>
          </div>

          {/* Color Selection */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Color</label>
              <span className="text-sm font-medium">{selectedColor}</span>
            </div>
            <div className="flex gap-3">
              {COLORS.map((c) => (
                <button
                  key={c.name}
                  onClick={() => setSelectedColor(c.name)}
                  className={cn(
                    "w-10 h-10 rounded-full transition-all flex items-center justify-center ring-offset-background",
                    c.class,
                    selectedColor === c.name ? "ring-2 ring-primary ring-offset-2 scale-110 shadow-md" : "opacity-80 hover:opacity-100"
                  )}
                />
              ))}
            </div>
          </div>

          {/* Size Selection */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-sm font-semibold uppercase tracking-wider text-muted-foreground">Size</label>
              <span className="text-xs font-medium text-primary hover:underline cursor-pointer">Size Guide</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {SIZES.map((s) => (
                <button
                  key={s}
                  onClick={() => setSelectedSize(s)}
                  className={cn(
                    "h-12 flex-1 min-w-[60px] rounded-2xl border font-semibold text-sm transition-all flex items-center justify-center",
                    selectedSize === s
                      ? "bg-primary text-primary-foreground border-primary shadow-lg shadow-primary/20 scale-105"
                      : "border-border bg-card hover:border-primary/40 text-foreground"
                  )}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Quantity & Actions */}
          <div className="space-y-4 pt-4">
            <div className="flex gap-4">
              <div className="flex items-center border border-border rounded-2xl p-1 bg-card shadow-sm">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="w-10 h-10 rounded-xl flex items-center justify-center hover:bg-muted transition-colors font-bold text-lg"
                >
                  -
                </button>
                <span className="w-12 text-center font-bold text-base">{quantity}</span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="w-10 h-10 rounded-xl flex items-center justify-center hover:bg-muted transition-colors font-bold text-lg"
                >
                  +
                </button>
              </div>

              <Button onClick={handleAddToCart} size="lg" className="flex-1 h-14 rounded-2xl font-bold text-base shadow-lg shadow-primary/20 gap-2">
                <ShoppingBag className="w-5 h-5" /> Add to Cart
              </Button>
            </div>

            <Button onClick={handleBuyNow} variant="secondary" size="lg" className="w-full h-14 rounded-2xl font-bold text-base shadow-md border border-border">
              Buy It Now
            </Button>
          </div>

          {/* Description */}
          <div className="space-y-3 pt-6 border-t border-border">
            <h3 className="font-semibold text-base">Product Description</h3>
            <p className="text-sm text-muted-foreground leading-relaxed">{product.description}</p>
          </div>

          {/* Features Strip */}
          <div className="grid grid-cols-3 gap-4 pt-6 border-t border-border text-center">
            <div className="space-y-1.5 p-4 rounded-2xl bg-muted/30 border border-border/50">
              <Truck className="w-5 h-5 text-primary mx-auto" />
              <p className="text-xs font-semibold">Free Express Shipping</p>
              <p className="text-[10px] text-muted-foreground">Orders over ₹999</p>
            </div>
            <div className="space-y-1.5 p-4 rounded-2xl bg-muted/30 border border-border/50">
              <RefreshCw className="w-5 h-5 text-primary mx-auto" />
              <p className="text-xs font-semibold">30-Day Returns</p>
              <p className="text-[10px] text-muted-foreground">No questions asked</p>
            </div>
            <div className="space-y-1.5 p-4 rounded-2xl bg-muted/30 border border-border/50">
              <ShieldCheck className="w-5 h-5 text-primary mx-auto" />
              <p className="text-xs font-semibold">100% Secure</p>
              <p className="text-[10px] text-muted-foreground">Encrypted checkout</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
