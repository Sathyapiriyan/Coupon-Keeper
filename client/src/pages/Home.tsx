import { useState } from "react";
import { useCoupons, useDeleteCoupon } from "@/hooks/use-coupons";
import { CouponCard } from "@/components/CouponCard";
import { AddCouponModal } from "@/components/AddCouponModal";
import { EditCouponModal } from "@/components/EditCouponModal";
import { Plus, Search, Tag, Loader2, Filter } from "lucide-react";
import { motion } from "framer-motion";

export default function Home() {
  const [search, setSearch] = useState("");
  const [showArchived, setShowArchived] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingCouponId, setEditingCouponId] = useState<number | null>(null);

  const { data: coupons, isLoading, isError } = useCoupons({ 
    search: search || undefined,
    // For this MVP, let's just fetch all and filter client side if needed, 
    // or pass archived=false by default if API supports strict filtering.
    // Based on hooks, it supports filters.
    archived: showArchived
  });

  const deleteCoupon = useDeleteCoupon();

  const handleEdit = (id: number) => {
    setEditingCouponId(id);
  };

  const handleDelete = async (id: number) => {
    if (confirm("Are you sure you want to delete this coupon?")) {
      await deleteCoupon.mutateAsync(id);
    }
  };

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-background/80 backdrop-blur-lg border-b border-border/50">
        <div className="max-w-3xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-2xl font-display font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                VoucherVault
              </h1>
              <p className="text-sm text-muted-foreground">Your smart coupon wallet</p>
            </div>
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
              VV
            </div>
          </div>

          <div className="flex gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search coupons..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-secondary/50 border-none focus:ring-2 focus:ring-primary/20 transition-all text-sm"
              />
            </div>
            {/* Filter Toggle could be expanded later */}
            <button 
              onClick={() => setShowArchived(!showArchived)}
              className={`p-2.5 rounded-xl transition-colors ${showArchived ? 'bg-primary/10 text-primary' : 'bg-secondary/50 text-muted-foreground'}`}
              aria-label="Filter archived"
            >
              <Filter className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-3xl mx-auto px-4 py-6">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
            <Loader2 className="w-10 h-10 animate-spin mb-4 text-primary" />
            <p>Loading your coupons...</p>
          </div>
        ) : isError ? (
          <div className="text-center py-20">
            <p className="text-destructive">Failed to load coupons. Please try refreshing.</p>
          </div>
        ) : coupons?.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-20 h-20 bg-secondary rounded-full flex items-center justify-center mb-6">
              <Tag className="w-10 h-10 text-muted-foreground" />
            </div>
            <h3 className="text-xl font-bold text-foreground mb-2">No coupons yet</h3>
            <p className="text-muted-foreground max-w-xs mx-auto mb-8">
              Add your first coupon manually or use our AI to extract details automatically.
            </p>
            <button
              onClick={() => setIsAddModalOpen(true)}
              className="px-6 py-3 rounded-xl font-bold bg-primary text-primary-foreground shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 transition-all"
            >
              Add First Coupon
            </button>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {coupons?.map((coupon, index) => (
              <CouponCard
                key={coupon.id}
                coupon={coupon}
                onEdit={handleEdit}
                onDelete={handleDelete}
                index={index}
              />
            ))}
          </div>
        )}
      </main>

      {/* Floating Action Button */}
      <motion.button
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsAddModalOpen(true)}
        className="fixed bottom-6 right-6 w-14 h-14 bg-primary text-primary-foreground rounded-full shadow-lg shadow-primary/40 flex items-center justify-center z-40 hover:bg-primary/90 transition-colors"
      >
        <Plus className="w-7 h-7" />
      </motion.button>

      {/* Modals */}
      <AddCouponModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
      />
      
      <EditCouponModal
        id={editingCouponId}
        onClose={() => setEditingCouponId(null)}
      />
    </div>
  );
}
