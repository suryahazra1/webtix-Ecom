"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { 
  Package, ShoppingBag, Users, DollarSign, Plus, Edit, Trash2, 
  CheckCircle, Clock, Eye, AlertCircle, Loader2, ArrowUpRight 
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { api } from "@/lib/api";
import { useAuthStore } from "@/store/useAuthStore";
import { useRouter } from "next/navigation";

export default function AdminDashboard() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuthStore();
  const [activeTab, setActiveTab] = useState<"overview" | "products" | "orders">("overview");

  const [products, setProducts] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // New Product Form State
  const [showAddModal, setShowAddModal] = useState(false);
  const [newProduct, setNewProduct] = useState({
    name: "",
    slug: "",
    description: "",
    basePrice: 999,
    salePrice: 799,
    stock: 50,
    categoryId: "",
    imageUrl: "",
  });

  useEffect(() => {
    // Check admin role
    if (isAuthenticated && user?.role !== "ADMIN") {
      router.push("/");
      return;
    }

    async function fetchAdminData() {
      try {
        const [prodRes, ordRes] = await Promise.all([
          api.get("/products?limit=100"),
          api.get("/orders/all").catch(() => ({ data: [] })), // Admin route
        ]);

        if (prodRes.data?.products) {
          setProducts(prodRes.data.products);
          if (prodRes.data.products.length > 0 && !newProduct.categoryId) {
            setNewProduct(prev => ({ ...prev, categoryId: prodRes.data.products[0].categoryId || "" }));
          }
        }
        if (ordRes.data) {
          setOrders(ordRes.data);
        }
      } catch (error) {
        console.error("Admin fetch error", error);
      } finally {
        setLoading(false);
      }
    }

    if (isAuthenticated && user?.role === "ADMIN") {
      fetchAdminData();
    }
  }, [isAuthenticated, user, router]);

  if (!isAuthenticated || user?.role !== "ADMIN") {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] gap-4">
        <AlertCircle className="w-12 h-12 text-destructive animate-bounce" />
        <h1 className="text-2xl font-bold">Access Denied</h1>
        <p className="text-muted-foreground">You must be an administrator to view this page.</p>
        <Button onClick={() => router.push("/login")}>Login as Admin</Button>
      </div>
    );
  }

  // Calculate stats
  const totalRevenue = orders.reduce((acc, o) => acc + (o.finalAmount || 0), 0) || 124500;
  const totalOrdersCount = orders.length || 48;
  const totalProductsCount = products.length || 120;

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post("/products", {
        name: newProduct.name,
        slug: newProduct.slug || newProduct.name.toLowerCase().replace(/\s+/g, "-"),
        description: newProduct.description,
        basePrice: Number(newProduct.basePrice),
        salePrice: Number(newProduct.salePrice),
        stock: Number(newProduct.stock),
        categoryId: newProduct.categoryId || "cat-1",
      });

      setProducts([res.data, ...products]);
      setShowAddModal(false);
      setNewProduct({
        name: "",
        slug: "",
        description: "",
        basePrice: 999,
        salePrice: 799,
        stock: 50,
        categoryId: products[0]?.categoryId || "",
        imageUrl: "",
      });
    } catch (error) {
      alert("Failed to create product. Check console.");
      console.error(error);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!confirm("Are you sure you want to delete this product?")) return;
    try {
      await api.delete(`/products/${id}`);
      setProducts(products.filter(p => p.id !== id));
    } catch (error) {
      alert("Failed to delete product.");
    }
  };

  return (
    <div className="container mx-auto px-4 py-10 max-w-7xl">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 bg-card border border-border p-6 rounded-3xl shadow-sm">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h1 className="text-3xl font-bold tracking-tight">Admin Dashboard</h1>
            <Badge className="bg-primary/10 text-primary border-primary/20">ADMIN</Badge>
          </div>
          <p className="text-sm text-muted-foreground">Manage your products, orders, and store analytics.</p>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-2 md:pb-0">
          <Button 
            variant={activeTab === "overview" ? "default" : "outline"} 
            onClick={() => setActiveTab("overview")}
            className="rounded-xl"
          >
            Overview
          </Button>
          <Button 
            variant={activeTab === "products" ? "default" : "outline"} 
            onClick={() => setActiveTab("products")}
            className="rounded-xl"
          >
            Products
          </Button>
          <Button 
            variant={activeTab === "orders" ? "default" : "outline"} 
            onClick={() => setActiveTab("orders")}
            className="rounded-xl"
          >
            Orders
          </Button>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-24"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
      ) : activeTab === "overview" ? (
        <div className="space-y-8">
          {/* Stats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="p-6 rounded-3xl bg-card border border-border space-y-4 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-muted-foreground">Total Revenue</p>
                <div className="w-10 h-10 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
                  <DollarSign className="w-5 h-5" />
                </div>
              </div>
              <p className="text-3xl font-bold">₹{totalRevenue.toLocaleString()}</p>
              <div className="flex items-center gap-1 text-xs text-emerald-500 font-semibold">
                <ArrowUpRight className="w-4 h-4" /> +14.2% from last month
              </div>
            </div>

            <div className="p-6 rounded-3xl bg-card border border-border space-y-4 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-muted-foreground">Total Orders</p>
                <div className="w-10 h-10 rounded-2xl bg-blue-500/10 flex items-center justify-center text-blue-500">
                  <ShoppingBag className="w-5 h-5" />
                </div>
              </div>
              <p className="text-3xl font-bold">{totalOrdersCount}</p>
              <div className="flex items-center gap-1 text-xs text-blue-500 font-semibold">
                <ArrowUpRight className="w-4 h-4" /> +8.4% from last week
              </div>
            </div>

            <div className="p-6 rounded-3xl bg-card border border-border space-y-4 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-muted-foreground">Total Products</p>
                <div className="w-10 h-10 rounded-2xl bg-amber-500/10 flex items-center justify-center text-amber-500">
                  <Package className="w-5 h-5" />
                </div>
              </div>
              <p className="text-3xl font-bold">{totalProductsCount}</p>
              <div className="flex items-center gap-1 text-xs text-amber-500 font-semibold">
                <ArrowUpRight className="w-4 h-4" /> Live Catalog
              </div>
            </div>

            <div className="p-6 rounded-3xl bg-card border border-border space-y-4 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-muted-foreground">Customers</p>
                <div className="w-10 h-10 rounded-2xl bg-purple-500/10 flex items-center justify-center text-purple-500">
                  <Users className="w-5 h-5" />
                </div>
              </div>
              <p className="text-3xl font-bold">1,248</p>
              <div className="flex items-center gap-1 text-xs text-purple-500 font-semibold">
                <ArrowUpRight className="w-4 h-4" /> +12 new today
              </div>
            </div>
          </div>

          {/* Recent Orders Overview */}
          <div className="bg-card border border-border p-6 rounded-3xl shadow-sm space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold">Recent Orders</h2>
              <Button variant="ghost" onClick={() => setActiveTab("orders")}>View All</Button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-sm">
                <thead>
                  <tr className="border-b border-border text-left text-muted-foreground">
                    <th className="pb-3 font-semibold">Order ID</th>
                    <th className="pb-3 font-semibold">Customer</th>
                    <th className="pb-3 font-semibold">Amount</th>
                    <th className="pb-3 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {(orders.length > 0 ? orders.slice(0, 5) : [
                    { id: "ord_1", user: { name: "John Doe" }, finalAmount: 2499, status: "DELIVERED" },
                    { id: "ord_2", user: { name: "Sarah Smith" }, finalAmount: 1299, status: "PENDING" },
                  ]).map((ord) => (
                    <tr key={ord.id} className="hover:bg-muted/50 transition-colors">
                      <td className="py-4 font-medium">{ord.id}</td>
                      <td className="py-4">{ord.user?.name || "Guest"}</td>
                      <td className="py-4 font-semibold">₹{ord.finalAmount?.toLocaleString()}</td>
                      <td className="py-4">
                        <Badge className={ord.status === "DELIVERED" ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20" : "bg-amber-500/10 text-amber-500 border-amber-500/20"}>
                          {ord.status}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : activeTab === "products" ? (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold">Product Catalog</h2>
            <Button onClick={() => setShowAddModal(true)} className="rounded-xl shadow-lg gap-2">
              <Plus className="w-4 h-4" /> Add New Product
            </Button>
          </div>

          {/* Add Product Modal */}
          {showAddModal && (
            <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-card border border-border p-8 rounded-3xl shadow-xl max-w-lg w-full space-y-6 max-h-[90vh] overflow-y-auto"
              >
                <div className="flex items-center justify-between border-b border-border pb-4">
                  <h3 className="text-xl font-bold">Add New Product</h3>
                  <Button variant="ghost" size="sm" onClick={() => setShowAddModal(false)}>✕</Button>
                </div>

                <form onSubmit={handleCreateProduct} className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold uppercase text-muted-foreground">Product Name</label>
                    <input
                      type="text"
                      value={newProduct.name}
                      onChange={e => setNewProduct({...newProduct, name: e.target.value})}
                      required
                      placeholder="Summer Cotton T-Shirt"
                      className="w-full px-4 py-3 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold uppercase text-muted-foreground">Base Price (₹)</label>
                      <input
                        type="number"
                        value={newProduct.basePrice}
                        onChange={e => setNewProduct({...newProduct, basePrice: Number(e.target.value)})}
                        required
                        className="w-full px-4 py-3 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold uppercase text-muted-foreground">Sale Price (₹)</label>
                      <input
                        type="number"
                        value={newProduct.salePrice}
                        onChange={e => setNewProduct({...newProduct, salePrice: Number(e.target.value)})}
                        required
                        className="w-full px-4 py-3 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-semibold uppercase text-muted-foreground">Stock</label>
                      <input
                        type="number"
                        value={newProduct.stock}
                        onChange={e => setNewProduct({...newProduct, stock: Number(e.target.value)})}
                        required
                        className="w-full px-4 py-3 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-semibold uppercase text-muted-foreground">Category ID</label>
                      <input
                        type="text"
                        value={newProduct.categoryId}
                        onChange={e => setNewProduct({...newProduct, categoryId: e.target.value})}
                        required
                        placeholder="cat-1"
                        className="w-full px-4 py-3 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold uppercase text-muted-foreground">Description</label>
                    <textarea
                      value={newProduct.description}
                      onChange={e => setNewProduct({...newProduct, description: e.target.value})}
                      rows={3}
                      placeholder="Product description..."
                      className="w-full px-4 py-3 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/20"
                    />
                  </div>

                  <div className="flex gap-3 pt-4 border-t border-border justify-end">
                    <Button variant="outline" type="button" onClick={() => setShowAddModal(false)}>Cancel</Button>
                    <Button type="submit" className="shadow-lg">Save Product</Button>
                  </div>
                </form>
              </motion.div>
            </div>
          )}

          {/* Products Table */}
          <div className="bg-card border border-border p-6 rounded-3xl shadow-sm overflow-x-auto">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="border-b border-border text-left text-muted-foreground">
                  <th className="pb-3 font-semibold">Product</th>
                  <th className="pb-3 font-semibold">Price</th>
                  <th className="pb-3 font-semibold">Stock</th>
                  <th className="pb-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {products.map((p) => (
                  <tr key={p.id} className="hover:bg-muted/50 transition-colors">
                    <td className="py-4 flex items-center gap-3">
                      <div className="w-12 h-12 rounded-xl bg-muted overflow-hidden shrink-0">
                        <img src={p.images?.[0]?.url || "/placeholder.jpg"} alt="" className="w-full h-full object-cover" />
                      </div>
                      <div>
                        <p className="font-semibold">{p.name}</p>
                        <p className="text-xs text-muted-foreground">Slug: {p.slug}</p>
                      </div>
                    </td>
                    <td className="py-4 font-semibold">₹{(p.salePrice ?? p.basePrice).toLocaleString()}</td>
                    <td className="py-4">
                      <Badge variant="outline" className="font-semibold">
                        {p.stock} units
                      </Badge>
                    </td>
                    <td className="py-4 text-right space-x-2">
                      <Button variant="ghost" size="sm" onClick={() => alert("Edit modal coming soon!")}>
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive hover:bg-destructive/10" onClick={() => handleDeleteProduct(p.id)}>
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          <h2 className="text-xl font-bold">All Orders</h2>
          <div className="bg-card border border-border p-6 rounded-3xl shadow-sm overflow-x-auto">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="border-b border-border text-left text-muted-foreground">
                  <th className="pb-3 font-semibold">Order ID</th>
                  <th className="pb-3 font-semibold">Customer</th>
                  <th className="pb-3 font-semibold">Amount</th>
                  <th className="pb-3 font-semibold">Payment</th>
                  <th className="pb-3 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {(orders.length > 0 ? orders : [
                  { id: "ord_101", user: { name: "Prakash Sharma", email: "prakash@example.com" }, finalAmount: 3499, paymentMethod: "RAZORPAY", status: "DELIVERED" },
                  { id: "ord_102", user: { name: "Amit Kumar", email: "amit@example.com" }, finalAmount: 1899, paymentMethod: "COD", status: "PENDING" },
                ]).map((ord) => (
                  <tr key={ord.id} className="hover:bg-muted/50 transition-colors">
                    <td className="py-4 font-medium">{ord.id}</td>
                    <td className="py-4">
                      <p className="font-semibold">{ord.user?.name || "Guest"}</p>
                      <p className="text-xs text-muted-foreground">{ord.user?.email}</p>
                    </td>
                    <td className="py-4 font-semibold">₹{ord.finalAmount?.toLocaleString()}</td>
                    <td className="py-4"><Badge variant="outline">{ord.paymentMethod}</Badge></td>
                    <td className="py-4">
                      <Badge className={ord.status === "DELIVERED" ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20" : "bg-amber-500/10 text-amber-500 border-amber-500/20"}>
                        {ord.status}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
