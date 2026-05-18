"use client";

import Link from "next/link";
import { Share2, MessageCircle, Link2, PlayCircle, Mail, Phone, MapPin } from "lucide-react";
import { Separator } from "@/components/ui/separator";

const FOOTER_LINKS = {
  Shop: [
    { name: "New Arrivals", href: "/products?sort=new" },
    { name: "Men", href: "/categories/men" },
    { name: "Women", href: "/categories/women" },
    { name: "Kids", href: "/categories/kids" },
    { name: "Accessories", href: "/categories/accessories" },
    { name: "Sale", href: "/products?sale=true" },
  ],
  Help: [
    { name: "FAQ", href: "/faq" },
    { name: "Shipping & Returns", href: "/shipping" },
    { name: "Size Guide", href: "/size-guide" },
    { name: "Track Order", href: "/orders" },
    { name: "Contact Us", href: "/contact" },
  ],
  Company: [
    { name: "About Us", href: "/about" },
    { name: "Careers", href: "/careers" },
    { name: "Privacy Policy", href: "/privacy" },
    { name: "Terms of Service", href: "/terms" },
  ],
};

export function Footer() {
  return (
    <footer className="bg-muted/40 border-t border-border mt-16">
      <div className="container mx-auto px-4 md:px-6 py-12 md:py-16">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 lg:gap-12">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1 space-y-4">
            <Link href="/" className="block">
              <span className="text-2xl font-bold tracking-tight">WEBTIX</span>
            </Link>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Premium clothing for the modern individual. Timeless quality meets contemporary design.
            </p>
            <div className="flex items-center gap-3">
              {[
                { icon: Share2, href: "#", label: "Instagram" },
                { icon: MessageCircle, href: "#", label: "Twitter" },
                { icon: Link2, href: "#", label: "Facebook" },
                { icon: PlayCircle, href: "#", label: "YouTube" },
              ].map(({ icon: Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  className="w-9 h-9 rounded-full border border-border flex items-center justify-center hover:bg-primary hover:text-primary-foreground hover:border-primary transition-all duration-200"
                >
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Links */}
          {Object.entries(FOOTER_LINKS).map(([title, links]) => (
            <div key={title} className="space-y-4">
              <h4 className="font-semibold text-sm uppercase tracking-wider">{title}</h4>
              <ul className="space-y-2.5">
                {links.map((link) => (
                  <li key={link.name}>
                    <Link
                      href={link.href}
                      className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                    >
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Contact Info */}
        <Separator className="my-8" />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          {[
            { icon: Mail, text: "support@webtix.in" },
            { icon: Phone, text: "+91 98765 43210" },
            { icon: MapPin, text: "Mumbai, Maharashtra, India" },
          ].map(({ icon: Icon, text }) => (
            <div key={text} className="flex items-center gap-2 text-sm text-muted-foreground">
              <Icon className="w-4 h-4 shrink-0" />
              <span>{text}</span>
            </div>
          ))}
        </div>

        <Separator className="mb-8" />

        {/* Bottom Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
          <p>© {new Date().getFullYear()} Webtix Ecommerce. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <Link href="/privacy" className="hover:text-foreground transition-colors">Privacy</Link>
            <Link href="/terms" className="hover:text-foreground transition-colors">Terms</Link>
            <Link href="/sitemap.xml" className="hover:text-foreground transition-colors">Sitemap</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
