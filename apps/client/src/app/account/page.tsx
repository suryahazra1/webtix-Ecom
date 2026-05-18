"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  User,
  Mail,
  Phone,
  MapPin,
  Package,
  Heart,
  Edit3,
  Save,
  X,
  Camera,
  LogOut,
  ChevronRight,
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Avatar } from "@/components/ui/avatar";
import { MOCK_ORDERS } from "@/lib/mockData";
import { useWishlistStore } from "@/store/useWishlistStore";

const MOCK_USER = {
  name: "Rahul Sharma",
  email: "rahul.sharma@example.com",
  phone: "+91 98765 43210",
  image: null,
  joinedDate: "May 2025",
};

export default function AccountPage() {
  const [isEditing, setIsEditing] = useState(false);
  const [user, setUser] = useState(MOCK_USER);
  const [formData, setFormData] = useState(MOCK_USER);
  const wishlistCount = useWishlistStore((s) => s.totalItems());

  const handleSave = () => {
    setUser(formData);
    setIsEditing(false);
  };
  const handleCancel = () => {
    setFormData(user);
    setIsEditing(false);
  };

  const QUICK_LINKS = [
    { label: "My Orders", href: "/orders", icon: Package, count: MOCK_ORDERS.length },
    { label: "My Wishlist", href: "/wishlist", icon: Heart, count: wishlistCount },
    { label: "Saved Addresses", href: "/account/addresses", icon: MapPin, count: 2 },
  ];

  return (
    <div className="container mx-auto px-4 md:px-6 py-10 max-w-4xl">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="space-y-6"
      >
        <div>
          <h1 className="text-3xl font-bold tracking-tight">My Account</h1>
          <p className="text-muted-foreground mt-1">Manage your profile and preferences</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* LEFT: Profile Card */}
          <div className="md:col-span-1">
            <div className="rounded-2xl border border-border bg-card p-6 space-y-4">
              {/* Avatar */}
              <div className="flex flex-col items-center gap-3">
                <div className="relative">
                  <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center text-3xl font-bold text-primary">
                    {user.name.charAt(0)}
                  </div>
                  <button className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center hover:bg-primary/90 transition-colors shadow-md">
                    <Camera className="w-4 h-4" />
                  </button>
                </div>
                <div className="text-center">
                  <h2 className="font-semibold text-lg">{user.name}</h2>
                  <p className="text-sm text-muted-foreground">{user.email}</p>
                  <Badge variant="secondary" className="mt-1 text-xs">
                    Member since {user.joinedDate}
                  </Badge>
                </div>
              </div>

              <Separator />

              {/* Quick Links */}
              <div className="space-y-1">
                {QUICK_LINKS.map((link) => (
                  <Link
                    key={link.label}
                    href={link.href}
                    className="flex items-center justify-between px-3 py-2.5 rounded-lg hover:bg-muted transition-colors group"
                  >
                    <div className="flex items-center gap-3">
                      <link.icon className="w-4 h-4 text-muted-foreground" />
                      <span className="text-sm font-medium">{link.label}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      {link.count > 0 && (
                        <Badge variant="secondary" className="text-xs px-1.5 py-0">
                          {link.count}
                        </Badge>
                      )}
                      <ChevronRight className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                  </Link>
                ))}
              </div>

              <Separator />

              <button className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg hover:bg-destructive/10 text-destructive transition-colors">
                <LogOut className="w-4 h-4" />
                <span className="text-sm font-medium">Logout</span>
              </button>
            </div>
          </div>

          {/* RIGHT: Profile Details */}
          <div className="md:col-span-2 space-y-6">
            {/* Personal Info */}
            <div className="rounded-2xl border border-border bg-card p-6">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h3 className="font-semibold">Personal Information</h3>
                  <p className="text-sm text-muted-foreground">Update your personal details</p>
                </div>
                {!isEditing ? (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setIsEditing(true)}
                    className="flex items-center gap-2"
                  >
                    <Edit3 className="w-4 h-4" /> Edit
                  </Button>
                ) : (
                  <div className="flex gap-2">
                    <Button size="sm" onClick={handleSave} className="flex items-center gap-2">
                      <Save className="w-4 h-4" /> Save
                    </Button>
                    <Button variant="outline" size="sm" onClick={handleCancel}>
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  { label: "Full Name", field: "name", icon: User, type: "text" },
                  { label: "Email Address", field: "email", icon: Mail, type: "email" },
                  { label: "Phone Number", field: "phone", icon: Phone, type: "tel" },
                ].map(({ label, field, icon: Icon, type }) => (
                  <div key={field} className={field === "phone" ? "sm:col-span-2" : ""}>
                    <label className="block text-xs font-medium text-muted-foreground uppercase tracking-wider mb-1.5">
                      {label}
                    </label>
                    {isEditing ? (
                      <input
                        type={type}
                        value={formData[field as keyof typeof formData] ?? ""}
                        onChange={(e) => setFormData({ ...formData, [field]: e.target.value })}
                        className="w-full h-10 px-3 rounded-lg border border-input bg-background text-sm outline-none focus:ring-2 focus:ring-primary/20 transition-all"
                      />
                    ) : (
                      <div className="flex items-center gap-2 h-10 px-3 rounded-lg bg-muted/50">
                        <Icon className="w-4 h-4 text-muted-foreground shrink-0" />
                        <span className="text-sm">{user[field as keyof typeof user] || "—"}</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Recent Orders Summary */}
            <div className="rounded-2xl border border-border bg-card p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold">Recent Orders</h3>
                <Link href="/orders" className="text-sm font-medium text-primary hover:underline">
                  View all
                </Link>
              </div>
              <div className="space-y-3">
                {MOCK_ORDERS.slice(0, 2).map((order) => (
                  <Link
                    key={order.id}
                    href="/orders"
                    className="flex items-center justify-between p-3 rounded-xl hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg overflow-hidden bg-muted shrink-0">
                        <img
                          src={order.items[0].image}
                          alt={order.items[0].name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div>
                        <p className="text-sm font-medium">{order.id}</p>
                        <p className="text-xs text-muted-foreground">{order.date}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-semibold">₹{order.total.toLocaleString()}</span>
                      <Badge
                        className={
                          order.status === "DELIVERED"
                            ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400"
                            : "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400"
                        }
                      >
                        {order.status}
                      </Badge>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
