"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Mail, ShoppingBag, ChevronRight, Sparkles, Zap, Loader2 } from "lucide-react";
import { ProductCard } from "@/components/product/ProductCard";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MOCK_PRODUCTS, MOCK_CATEGORIES } from "@/lib/mockData";
import { api } from "@/lib/api";

const fadeUp = {
  initial: { opacity: 0, y: 30 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.6, ease: "easeOut" as const },
};

export default function Home() {
  const [products, setProducts] = useState<any[]>(MOCK_PRODUCTS);
  const [categories, setCategories] = useState<any[]>(MOCK_CATEGORIES);
  const [loading, setLoading] = useState(true);

  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  useEffect(() => {
    async function fetchData() {
      try {
        const [prodRes, catRes] = await Promise.all([
          api.get("/products?limit=12"),
          api.get("/products/categories"),
        ]);

        if (prodRes.data.products && prodRes.data.products.length > 0) {
          // Format real products to match ProductCard props
          const formattedProducts = prodRes.data.products.map((p: any) => ({
            id: p.id,
            name: p.name,
            slug: p.slug,
            price: p.basePrice,
            salePrice: p.salePrice,
            image: p.images?.[0]?.url || MOCK_PRODUCTS[0].image,
            category: p.category?.name || "General",
            isNew: p.isFeatured, // Example mapping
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
  }, []);

  const featured = products.filter((p) => p.isFeatured);
  const newArrivals = products.filter((p) => p.isNew).slice(0, 4);
  const trending = products.slice(0, 4);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) setSubscribed(true);
  };

  return (
    <div className="flex flex-col">
      {/* ─────────────── HERO ─────────────── */}
      <section className="relative min-h-[85vh] flex items-center justify-center overflow-hidden bg-gradient-to-b from-muted/60 via-background to-background">
        {/* Background decoration */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 -left-20 w-72 h-72 bg-primary/5 rounded-full blur-3xl" />
          <div className="absolute bottom-1/4 -right-20 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
        </div>

        <div className="container relative mx-auto px-4 md:px-6 py-20 flex flex-col lg:flex-row items-center gap-12 lg:gap-20">
          {/* Text */}
          <div className="flex-1 text-center lg:text-left space-y-6 max-w-xl">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <Badge className="mb-4 px-4 py-1.5 text-sm font-medium bg-primary/10 text-primary border-primary/20 hover:bg-primary/10">
                <Sparkles className="w-3.5 h-3.5 mr-1.5" />
                New Summer Collection 2026
              </Badge>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 25 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="text-5xl md:text-6xl lg:text-7xl font-bold tracking-tighter leading-none"
            >
              Elevate Your
              <br />
              <span className="bg-gradient-to-r from-primary to-primary/50 bg-clip-text text-transparent">
                Everyday Style
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="text-lg text-muted-foreground leading-relaxed"
            >
              Discover our latest arrivals designed for the modern individual. Premium quality meets timeless aesthetics.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="flex flex-col sm:flex-row gap-3 justify-center lg:justify-start"
            >
              <Button size="lg" className="h-12 px-8 text-base shadow-lg" asChild>
                <Link href="/categories">
                  <ShoppingBag className="mr-2 w-5 h-5" /> Shop Now
                </Link>
              </Button>
              <Button size="lg" variant="outline" className="h-12 px-8 text-base" asChild>
                <Link href="/categories">
                  Browse Collections <ArrowRight className="ml-2 w-4 h-4" />
                </Link>
              </Button>
            </motion.div>

            {/* Stats */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.5 }}
              className="flex items-center gap-8 pt-4 justify-center lg:justify-start"
            >
              {[
                { value: "500+", label: "Products" },
                { value: "10K+", label: "Happy Customers" },
                { value: "4.9★", label: "Rating" },
              ].map((stat) => (
                <div key={stat.label} className="text-center lg:text-left">
                  <p className="text-xl font-bold">{stat.value}</p>
                  <p className="text-xs text-muted-foreground">{stat.label}</p>
                </div>
              ))}
            </motion.div>
          </div>

          {/* Hero Image Grid */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="flex-1 grid grid-cols-2 gap-3 max-w-sm lg:max-w-md"
          >
            <div className="space-y-3">
              <div className="rounded-2xl overflow-hidden aspect-[3/4] bg-muted shadow-md">
                <img
                  src={MOCK_PRODUCTS[0].image}
                  alt={MOCK_PRODUCTS[0].name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="rounded-2xl overflow-hidden aspect-square bg-muted shadow-md">
                <img
                  src={MOCK_PRODUCTS[4].image}
                  alt={MOCK_PRODUCTS[4].name}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
            <div className="space-y-3 pt-8">
              <div className="rounded-2xl overflow-hidden aspect-square bg-muted shadow-md">
                <img
                  src={MOCK_PRODUCTS[2].image}
                  alt={MOCK_PRODUCTS[2].name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="rounded-2xl overflow-hidden aspect-[3/4] bg-muted shadow-md">
                <img
                  src={MOCK_PRODUCTS[1].image}
                  alt={MOCK_PRODUCTS[1].name}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ─────────────── PROMO STRIP ─────────────── */}
      <div className="bg-primary text-primary-foreground py-3">
        <div className="container mx-auto px-4 flex items-center justify-center gap-8 text-sm font-medium overflow-x-auto">
          {["Free Shipping on orders ₹999+", "Easy 30-Day Returns", "100% Authentic Products", "Secure Payments"].map(
            (item) => (
              <div key={item} className="flex items-center gap-2 whitespace-nowrap">
                <Zap className="w-3.5 h-3.5 shrink-0" />
                <span>{item}</span>
              </div>
            ),
          )}
        </div>
      </div>

      {/* ─────────────── CATEGORIES ─────────────── */}
      <section className="container mx-auto px-4 md:px-6 py-16">
        <motion.div {...fadeUp} className="flex items-end justify-between mb-8">
          <div>
            <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-1">Browse</p>
            <h2 className="text-3xl font-bold tracking-tight">Shop by Category</h2>
          </div>
          <Link href="/categories" className="flex items-center gap-1 text-sm font-medium text-primary hover:underline hidden sm:flex">
            View all <ChevronRight className="w-4 h-4" />
          </Link>
        </motion.div>

        {loading ? (
          <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {categories.map((cat, i) => (
              <motion.div
                key={cat.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.07 }}
              >
                <Link
                  href={`/categories/${cat.slug}`}
                  className="group flex flex-col items-center gap-3 p-4 rounded-2xl border border-border hover:border-primary/40 hover:bg-muted/50 transition-all duration-200 bg-card shadow-sm"
                >
                  <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                    <ShoppingBag className="w-6 h-6 text-primary" />
                  </div>
                  <div className="text-center">
                    <p className="text-sm font-semibold">{cat.name}</p>
                    <p className="text-xs text-muted-foreground">{cat.count} items</p>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </section>

      {/* ─────────────── FEATURED PRODUCTS ─────────────── */}
      <section className="container mx-auto px-4 md:px-6 py-8">
        <motion.div {...fadeUp} className="flex items-end justify-between mb-8">
          <div>
            <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-1">Handpicked</p>
            <h2 className="text-3xl font-bold tracking-tight">Featured Products</h2>
          </div>
          <Link href="/categories" className="flex items-center gap-1 text-sm font-medium text-primary hover:underline hidden sm:flex">
            View all <ChevronRight className="w-4 h-4" />
          </Link>
        </motion.div>

        {loading ? (
          <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {featured.map((p, i) => (
              <motion.div
                key={p.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.08 }}
              >
                <ProductCard {...p} />
              </motion.div>
            ))}
          </div>
        )}
      </section>

      {/* ─────────────── PROMO BANNER ─────────────── */}
      <section className="container mx-auto px-4 md:px-6 py-8">
        <motion.div
          {...fadeUp}
          className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-slate-900 to-slate-700 dark:from-primary/20 dark:to-primary/5 text-white p-10 md:p-16 shadow-xl"
        >
          <div className="absolute inset-0 overflow-hidden">
            <div className="absolute -right-20 -top-20 w-80 h-80 bg-white/5 rounded-full" />
            <div className="absolute -left-10 -bottom-10 w-60 h-60 bg-white/5 rounded-full" />
          </div>
          <div className="relative max-w-lg">
            <Badge className="mb-4 bg-white/20 text-white border-white/30 hover:bg-white/20">
              Limited Time Offer
            </Badge>
            <h2 className="text-4xl md:text-5xl font-bold mb-4 leading-tight">
              Summer Sale
              <br />
              Up to 50% Off
            </h2>
            <p className="text-white/70 mb-6 text-lg">
              Shop our massive summer clearance. New deals added every day.
            </p>
            <Button size="lg" className="bg-white text-slate-900 hover:bg-white/90 shadow-lg" asChild>
              <Link href="/categories">Shop the Sale</Link>
            </Button>
          </div>
        </motion.div>
      </section>

      {/* ─────────────── NEW ARRIVALS ─────────────── */}
      <section className="container mx-auto px-4 md:px-6 py-8">
        <motion.div {...fadeUp} className="flex items-end justify-between mb-8">
          <div>
            <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-1">Just Landed</p>
            <h2 className="text-3xl font-bold tracking-tight">New Arrivals</h2>
          </div>
          <Link href="/categories" className="flex items-center gap-1 text-sm font-medium text-primary hover:underline hidden sm:flex">
            View all <ChevronRight className="w-4 h-4" />
          </Link>
        </motion.div>

        {loading ? (
          <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {newArrivals.map((p, i) => (
              <motion.div
                key={p.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.08 }}
              >
                <ProductCard {...p} />
              </motion.div>
            ))}
          </div>
        )}
      </section>

      {/* ─────────────── TRENDING ─────────────── */}
      <section className="container mx-auto px-4 md:px-6 py-8">
        <motion.div {...fadeUp} className="flex items-end justify-between mb-8">
          <div>
            <p className="text-sm font-medium text-muted-foreground uppercase tracking-wider mb-1">🔥 Trending</p>
            <h2 className="text-3xl font-bold tracking-tight">Most Popular</h2>
          </div>
          <Link href="/categories" className="flex items-center gap-1 text-sm font-medium text-primary hover:underline hidden sm:flex">
            View all <ChevronRight className="w-4 h-4" />
          </Link>
        </motion.div>

        {loading ? (
          <div className="flex justify-center py-12"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {trending.map((p, i) => (
              <motion.div
                key={p.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.08 }}
              >
                <ProductCard {...p} />
              </motion.div>
            ))}
          </div>
        )}
      </section>

      {/* ─────────────── NEWSLETTER ─────────────── */}
      <section className="container mx-auto px-4 md:px-6 py-16">
        <motion.div
          {...fadeUp}
          className="rounded-3xl border border-border bg-muted/30 px-6 py-12 md:p-16 text-center max-w-2xl mx-auto shadow-sm"
        >
          <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
            <Mail className="w-7 h-7 text-primary" />
          </div>
          <h2 className="text-3xl font-bold mb-3">Stay in the Loop</h2>
          <p className="text-muted-foreground mb-8 max-w-md mx-auto">
            Subscribe for exclusive deals, new arrivals, and style tips. Join 10,000+ fashion lovers.
          </p>
          {subscribed ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex flex-col items-center gap-2"
            >
              <div className="w-12 h-12 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                <span className="text-2xl">✓</span>
              </div>
              <p className="font-semibold text-green-600 dark:text-green-400">You&apos;re subscribed!</p>
              <p className="text-sm text-muted-foreground">Welcome to the Webtix family 🎉</p>
            </motion.div>
          ) : (
            <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                required
                className="flex-1 h-12 px-4 rounded-xl border border-input bg-background text-sm outline-none focus:ring-2 focus:ring-primary/20 transition-all shadow-sm"
              />
              <Button type="submit" className="h-12 px-6 shrink-0 shadow-md">
                Subscribe
              </Button>
            </form>
          )}
          <p className="text-xs text-muted-foreground mt-4">No spam. Unsubscribe anytime.</p>
        </motion.div>
      </section>
    </div>
  );
}
