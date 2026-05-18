"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import {
  ShoppingBag,
  Heart,
  Search,
  Menu,
  X,
  Sun,
  Moon,
  User,
  ChevronDown,
  Package,
  LogOut,
  MapPin,
  LogIn,
  UserPlus,
} from "lucide-react";
import { useTheme } from "next-themes";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetTrigger, SheetClose } from "@/components/ui/sheet";
import { useCartStore } from "@/store/useCartStore";
import { useWishlistStore } from "@/store/useWishlistStore";
import { useSearchStore } from "@/store/useSearchStore";
import { useAuthStore } from "@/store/useAuthStore";
import { SearchModal } from "@/components/search/SearchModal";
import { useMounted } from "@/hooks/useMounted";
import { cn } from "@/lib/utils";

const CATEGORIES = [
  { name: "Men", href: "/categories/men" },
  { name: "Women", href: "/categories/women" },
  { name: "Kids", href: "/categories/kids" },
  { name: "Accessories", href: "/categories/accessories" },
  { name: "Summer Collection", href: "/categories/summer-collection" },
  { name: "Winter Collection", href: "/categories/winter-collection" },
];

const NAV_LINKS = [
  { name: "Home", href: "/" },
  { name: "My Orders", href: "/orders" },
  { name: "Account", href: "/account" },
];

function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const mounted = useMounted();
  if (!mounted) return <div className="w-9 h-9" />;
  return (
    <button
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
      className="p-2 rounded-full hover:bg-muted transition-colors"
      aria-label="Toggle theme"
    >
      {theme === "dark" ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
    </button>
  );
}

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);
  const mounted = useMounted();

  const cartCountRaw = useCartStore((s) => s.totalItems());
  const wishlistCountRaw = useWishlistStore((s) => s.totalItems());
  const openCart = useCartStore((s) => s.openCart);
  const openSearch = useSearchStore((s) => s.openSearch);

  const { user: userRaw, isAuthenticated: isAuthRaw, logout, checkAuth } = useAuthStore();

  // Hydration safe values
  const cartCount = mounted ? cartCountRaw : 0;
  const wishlistCount = mounted ? wishlistCountRaw : 0;
  const isAuthenticated = mounted ? isAuthRaw : false;
  const user = mounted ? userRaw : null;

  useEffect(() => {
    checkAuth();
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, [checkAuth]);

  const handleLogout = () => {
    logout();
    router.push("/");
  };

  return (
    <>
      <SearchModal />
      <header
        className={cn(
          "fixed top-0 left-0 right-0 z-50 transition-all duration-300",
          scrolled
            ? "bg-background/95 backdrop-blur-md border-b border-border shadow-sm"
            : "bg-background/80 backdrop-blur-sm",
        )}
      >
        <nav className="container mx-auto px-4 md:px-6">
          <div className="flex items-center justify-between h-16 gap-4">
            {/* Logo */}
            <Link href="/" className="flex items-center space-x-2 shrink-0">
              <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
                WEBTIX
              </span>
            </Link>

            {/* Desktop Center Navigation */}
            <div className="hidden md:flex items-center space-x-1">
              <Link
                href="/"
                className={cn(
                  "px-4 py-2 rounded-md text-sm font-medium transition-colors",
                  pathname === "/"
                    ? "text-primary"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                Home
              </Link>

              {/* Categories Dropdown */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="flex items-center gap-1 px-4 py-2 rounded-md text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
                    Categories <ChevronDown className="w-4 h-4" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="center" className="w-48">
                  {CATEGORIES.map((cat) => (
                    <DropdownMenuItem key={cat.name} asChild>
                      <Link href={cat.href} className="w-full cursor-pointer">
                        {cat.name}
                      </Link>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>

              <Link
                href="/orders"
                className={cn(
                  "px-4 py-2 rounded-md text-sm font-medium transition-colors",
                  pathname === "/orders"
                    ? "text-primary"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                My Orders
              </Link>

              {/* Account / Auth Dropdown */}
              {isAuthenticated ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button className="flex items-center gap-1 px-4 py-2 rounded-md text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
                      {user?.name || "Account"} <ChevronDown className="w-4 h-4" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-52">
                    <DropdownMenuItem asChild>
                      <Link href="/account" className="w-full cursor-pointer flex items-center gap-2">
                        <User className="w-4 h-4" /> Profile
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/wishlist" className="w-full cursor-pointer flex items-center gap-2">
                        <Heart className="w-4 h-4" /> Wishlist
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/account/addresses" className="w-full cursor-pointer flex items-center gap-2">
                        <MapPin className="w-4 h-4" /> Saved Addresses
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem asChild>
                      <Link href="/orders" className="w-full cursor-pointer flex items-center gap-2">
                        <Package className="w-4 h-4" /> Order History
                      </Link>
                    </DropdownMenuItem>
                    {user?.role === "ADMIN" && (
                      <>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem asChild>
                          <Link href="/admin" className="w-full cursor-pointer flex items-center gap-2 font-semibold text-primary">
                            <Package className="w-4 h-4" /> Admin Dashboard
                          </Link>
                        </DropdownMenuItem>
                      </>
                    )}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={handleLogout} className="text-destructive flex items-center gap-2 cursor-pointer">
                      <LogOut className="w-4 h-4" /> Logout
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <div className="flex items-center gap-2 pl-2">
                  <Button variant="ghost" size="sm" asChild>
                    <Link href="/login">Login</Link>
                  </Button>
                  <Button size="sm" asChild>
                    <Link href="/register">Sign Up</Link>
                  </Button>
                </div>
              )}
            </div>

            {/* Right Icons */}
            <div className="flex items-center space-x-1 shrink-0">
              {/* Search */}
              <button
                onClick={openSearch}
                className="p-2 rounded-full hover:bg-muted transition-colors"
                aria-label="Search"
              >
                <Search className="w-5 h-5" />
              </button>

              {/* Wishlist */}
              <Link href="/wishlist" className="relative p-2 rounded-full hover:bg-muted transition-colors">
                <Heart className="w-5 h-5" />
                {wishlistCount > 0 && (
                  <Badge className="absolute -top-1 -right-1 w-4 h-4 p-0 flex items-center justify-center text-[10px]">
                    {wishlistCount}
                  </Badge>
                )}
               </Link>

              {/* Cart */}
              <button
                onClick={openCart}
                className="relative p-2 rounded-full hover:bg-muted transition-colors"
                aria-label="Cart"
              >
                <ShoppingBag className="w-5 h-5" />
                {cartCount > 0 && (
                  <Badge className="absolute -top-1 -right-1 w-4 h-4 p-0 flex items-center justify-center text-[10px]">
                    {cartCount}
                  </Badge>
                )}
              </button>

              <ThemeToggle />

              {/* Mobile Hamburger */}
              <MobileMenu />
            </div>
          </div>
        </nav>
      </header>

      {/* Spacer for fixed navbar */}
      <div className="h-16" />
    </>
  );
}

function MobileMenu() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const mounted = useMounted();
  const { user: userRaw, isAuthenticated: isAuthRaw, logout } = useAuthStore();

  const isAuthenticated = mounted ? isAuthRaw : false;
  const user = mounted ? userRaw : null;

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <button className="md:hidden p-2 rounded-full hover:bg-muted transition-colors" aria-label="Menu">
          <Menu className="w-5 h-5" />
        </button>
      </SheetTrigger>
      <SheetContent side="right" className="w-[280px] sm:w-[320px] p-0 flex flex-col">
        <div className="flex items-center justify-between p-4 border-b">
          <span className="text-lg font-bold tracking-tight">WEBTIX</span>
          <SheetClose asChild>
            <button className="p-2 rounded-full hover:bg-muted">
              <X className="w-4 h-4" />
            </button>
          </SheetClose>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          <div className="space-y-1">
            {NAV_LINKS.map((link) => (
              <SheetClose key={link.href} asChild>
                <Link
                  href={link.href}
                  className={cn(
                    "flex items-center px-4 py-3 rounded-lg text-sm font-medium transition-colors",
                    pathname === link.href
                      ? "bg-primary/10 text-primary"
                      : "hover:bg-muted text-foreground",
                  )}
                >
                  {link.name}
                </Link>
              </SheetClose>
            ))}
          </div>

          <div>
            <p className="px-4 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Categories
            </p>
            <div className="space-y-1">
              {CATEGORIES.map((cat) => (
                <SheetClose key={cat.href} asChild>
                  <Link
                    href={cat.href}
                    className="flex items-center px-4 py-2.5 rounded-lg text-sm hover:bg-muted transition-colors font-medium text-foreground"
                  >
                    {cat.name}
                  </Link>
                </SheetClose>
              ))}
            </div>
          </div>
        </div>

        <div className="p-4 border-t space-y-2 bg-muted/20">
          {isAuthenticated ? (
            <>
              <div className="px-4 py-2 mb-2 bg-background rounded-xl border border-border flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center font-bold text-primary">
                  {user?.name?.[0] || "U"}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold truncate">{user?.name}</p>
                  <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
                </div>
              </div>
              <SheetClose asChild>
                <Link href="/account" className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-muted transition-colors text-sm font-medium">
                  <User className="w-4 h-4 text-muted-foreground" /> Account Dashboard
                </Link>
              </SheetClose>
              <SheetClose asChild>
                <Link href="/wishlist" className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-muted transition-colors text-sm font-medium">
                  <Heart className="w-4 h-4 text-muted-foreground" /> Wishlist
                </Link>
              </SheetClose>
              {user?.role === "ADMIN" && (
                <SheetClose asChild>
                  <Link href="/admin" className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-muted transition-colors text-sm font-semibold text-primary">
                    <Package className="w-4 h-4" /> Admin Panel
                  </Link>
                </SheetClose>
              )}
              <button
                onClick={() => logout()}
                className="flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-destructive/10 transition-colors text-sm font-medium text-destructive w-full"
              >
                <LogOut className="w-4 h-4" /> Logout
              </button>
            </>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              <SheetClose asChild>
                <Button variant="outline" className="w-full py-5 rounded-xl font-semibold" asChild>
                  <Link href="/login"><LogIn className="w-4 h-4 mr-2" /> Login</Link>
                </Button>
              </SheetClose>
              <SheetClose asChild>
                <Button className="w-full py-5 rounded-xl font-semibold shadow-md" asChild>
                  <Link href="/register"><UserPlus className="w-4 h-4 mr-2" /> Sign Up</Link>
                </Button>
              </SheetClose>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
