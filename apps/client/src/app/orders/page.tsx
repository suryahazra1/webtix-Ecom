"use client";

import { motion } from "framer-motion";
import { Package, Truck, CheckCircle, Clock, ChevronDown, ChevronUp, Download, RotateCcw, XCircle } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { MOCK_ORDERS } from "@/lib/mockData";
import { cn } from "@/lib/utils";

const STATUS_CONFIG: Record<
  string,
  { label: string; color: string; icon: React.ElementType }
> = {
  PROCESSING: { label: "Processing", color: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400", icon: Clock },
  SHIPPED: { label: "Shipped", color: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400", icon: Truck },
  OUT_FOR_DELIVERY: { label: "Out for Delivery", color: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400", icon: Truck },
  DELIVERED: { label: "Delivered", color: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400", icon: CheckCircle },
  CANCELLED: { label: "Cancelled", color: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400", icon: XCircle },
};

const TIMELINE_ICONS: Record<string, React.ElementType> = {
  "Order Placed": Package,
  Processing: Clock,
  Shipped: Truck,
  "Out for Delivery": Truck,
  Delivered: CheckCircle,
};

export default function OrdersPage() {
  const [expandedId, setExpandedId] = useState<string | null>(MOCK_ORDERS[0].id);

  return (
    <div className="container mx-auto px-4 md:px-6 py-10 max-w-3xl">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight">My Orders</h1>
          <p className="text-muted-foreground mt-1">Track and manage your orders</p>
        </div>

        {MOCK_ORDERS.length === 0 ? (
          <div className="text-center py-20">
            <Package className="w-16 h-16 text-muted-foreground/40 mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">No orders yet</h2>
            <p className="text-muted-foreground mb-6">Start shopping to see your orders here.</p>
            <Button asChild><a href="/">Shop Now</a></Button>
          </div>
        ) : (
          <div className="space-y-4">
            {MOCK_ORDERS.map((order, index) => {
              const status = STATUS_CONFIG[order.status] ?? STATUS_CONFIG.PROCESSING;
              const StatusIcon = status.icon;
              const isExpanded = expandedId === order.id;

              return (
                <motion.div
                  key={order.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: index * 0.1 }}
                  className="rounded-2xl border border-border overflow-hidden bg-card shadow-sm"
                >
                  {/* Order Header */}
                  <div
                    className="p-5 cursor-pointer hover:bg-muted/30 transition-colors"
                    onClick={() => setExpandedId(isExpanded ? null : order.id)}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-semibold">{order.id}</span>
                          <span className={cn("inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium", status.color)}>
                            <StatusIcon className="w-3 h-3" />
                            {status.label}
                          </span>
                        </div>
                        <p className="text-sm text-muted-foreground">Ordered on {order.date}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-semibold">₹{order.total.toLocaleString()}</span>
                        {isExpanded ? (
                          <ChevronUp className="w-4 h-4 text-muted-foreground" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-muted-foreground" />
                        )}
                      </div>
                    </div>

                    {/* Products preview */}
                    <div className="flex items-center gap-2 mt-3">
                      {order.items.slice(0, 3).map((item) => (
                        <div key={item.name} className="w-12 h-12 rounded-lg overflow-hidden bg-muted">
                          <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                        </div>
                      ))}
                      {order.items.length > 3 && (
                        <div className="w-12 h-12 rounded-lg bg-muted flex items-center justify-center text-xs text-muted-foreground font-medium">
                          +{order.items.length - 3}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Expanded Details */}
                  {isExpanded && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.3 }}
                    >
                      <Separator />
                      <div className="p-5 space-y-6">
                        {/* Order Items */}
                        <div>
                          <h3 className="font-semibold mb-3 text-sm uppercase tracking-wider text-muted-foreground">
                            Order Items
                          </h3>
                          <div className="space-y-3">
                            {order.items.map((item) => (
                              <div key={item.name} className="flex items-center gap-3">
                                <div className="w-14 h-14 rounded-lg overflow-hidden bg-muted shrink-0">
                                  <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <p className="text-sm font-medium truncate">{item.name}</p>
                                  <p className="text-xs text-muted-foreground">Qty: {item.qty}</p>
                                </div>
                                <span className="text-sm font-semibold">₹{item.price.toLocaleString()}</span>
                              </div>
                            ))}
                          </div>
                        </div>

                        <Separator />

                        {/* Tracking Timeline */}
                        <div>
                          <h3 className="font-semibold mb-4 text-sm uppercase tracking-wider text-muted-foreground">
                            Order Tracking
                          </h3>
                          <div className="relative">
                            {order.timeline.map((step, i) => {
                              const Icon = TIMELINE_ICONS[step.label] ?? Package;
                              const isLast = i === order.timeline.length - 1;
                              return (
                                <div key={step.label} className="flex gap-4">
                                  {/* Icon + Line */}
                                  <div className="flex flex-col items-center">
                                    <div
                                      className={cn(
                                        "w-8 h-8 rounded-full flex items-center justify-center shrink-0",
                                        step.done
                                          ? "bg-primary text-primary-foreground"
                                          : "bg-muted text-muted-foreground",
                                      )}
                                    >
                                      <Icon className="w-4 h-4" />
                                    </div>
                                    {!isLast && (
                                      <div className={cn("w-0.5 flex-1 my-1", step.done ? "bg-primary" : "bg-muted")} style={{ minHeight: 24 }} />
                                    )}
                                  </div>
                                  {/* Text */}
                                  <div className={cn("pb-4 pt-1", isLast && "pb-0")}>
                                    <p className={cn("text-sm font-medium", !step.done && "text-muted-foreground")}>
                                      {step.label}
                                    </p>
                                    {step.date && (
                                      <p className="text-xs text-muted-foreground mt-0.5">{step.date}</p>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        <Separator />

                        {/* Actions */}
                        <div className="flex flex-wrap gap-2">
                          <Button variant="outline" size="sm" className="flex items-center gap-2">
                            <Download className="w-4 h-4" /> Invoice
                          </Button>
                          {order.status !== "DELIVERED" && order.status !== "CANCELLED" && (
                            <Button variant="outline" size="sm" className="flex items-center gap-2 text-destructive border-destructive/30 hover:bg-destructive/10">
                              <XCircle className="w-4 h-4" /> Cancel Order
                            </Button>
                          )}
                          {order.status === "DELIVERED" && (
                            <Button variant="outline" size="sm" className="flex items-center gap-2">
                              <RotateCcw className="w-4 h-4" /> Return Request
                            </Button>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </motion.div>
              );
            })}
          </div>
        )}
      </motion.div>
    </div>
  );
}
