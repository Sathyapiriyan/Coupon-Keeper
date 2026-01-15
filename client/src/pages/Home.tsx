import { useState, useMemo } from "react";
import { useCoupons, useDeleteCoupon } from "@/hooks/use-coupons";
import { CouponCard } from "@/components/CouponCard";
import { CouponListItem } from "@/components/CouponListItem";
import { AddCouponModal } from "@/components/AddCouponModal";
import { EditCouponModal } from "@/components/EditCouponModal";
import { FilterDropdown, type FilterState } from "@/components/FilterDropdown";
import { Plus, Search, Tag, Loader2, LayoutGrid, List } from "lucide-react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";

export default function Home() {
  const [search, setSearch] = useState("");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [activeFilters, setActiveFilters] = useState<FilterState>({
    stores: [],
    expiryRange: "active",
  });
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingCouponId, setEditingCouponId] = useState<number | null>(null);

  const { data: coupons, isLoading, isError } = useCoupons();

  const availableStores = useMemo(() => {
    if (!coupons) return [];
    const stores = new Set<string>();
    coupons.forEach(c => {
      if (c.store) stores.add(c.store);
    });
    return Array.from(stores).sort();
  }, [coupons]);

  const filteredCoupons = useMemo(() => {
    if (!coupons) return [];
    
    const searchTerm = search.toLowerCase().trim();
    
    const filtered = coupons.filter(coupon => {
      // Search filter - match against all attributes
      if (searchTerm) {
        const matchesSearch = [
          coupon.title,
          coupon.store,
          coupon.code,
          coupon.description,
          coupon.category,
          coupon.discountAmount
        ].some(attr => attr?.toLowerCase().includes(searchTerm));
        
        if (!matchesSearch) return false;
      }

      // Store filter
      if (activeFilters.stores.length > 0) {
        if (!coupon.store || !activeFilters.stores.includes(coupon.store)) {
          return false;
        }
      }

      // Expiry filter
      if (activeFilters.expiryRange !== "all") {
        if (!coupon.expiryDate) return activeFilters.expiryRange === "active"; // Keep coupons without expiry in "active" view
        
        const expiry = new Date(coupon.expiryDate);
        const now = new Date();
        now.setHours(0, 0, 0, 0); // Reset time for date comparison
        const diffDays = Math.ceil((expiry.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
        
        if (activeFilters.expiryRange === "active") {
          if (diffDays < 0) return false;
        } else if (activeFilters.expiryRange === "7days") {
          if (diffDays < 0 || diffDays > 7) return false;
        } else if (activeFilters.expiryRange === "month") {
          const nextMonth = new Date();
          nextMonth.setMonth(now.getMonth() + 1);
          if (expiry < now || expiry > nextMonth) return false;
        } else if (activeFilters.expiryRange === "3months") {
          const in3Months = new Date();
          in3Months.setMonth(now.getMonth() + 3);
          if (expiry < now || expiry > in3Months) return false;
        }
      }

      return true;
    });

    // Sort by expiry date ascending (nearest first)
    // Coupons with no expiry date go to the end
    return [...filtered].sort((a, b) => {
      if (!a.expiryDate && !b.expiryDate) return 0;
      if (!a.expiryDate) return 1;
      if (!b.expiryDate) return -1;
      
      return new Date(a.expiryDate).getTime() - new Date(b.expiryDate).getTime();
    });
  }, [coupons, activeFilters, search]);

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
            <FilterDropdown 
              onFilterChange={setActiveFilters}
              availableStores={availableStores}
            />
            <div className="flex bg-secondary/50 rounded-xl p-1">
              <Button
                variant="ghost"
                size="icon"
                className={`h-9 w-9 rounded-lg transition-all ${viewMode === 'grid' ? 'bg-background shadow-sm text-primary' : 'text-muted-foreground'}`}
                onClick={() => setViewMode("grid")}
              >
                <LayoutGrid className="w-4 h-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                className={`h-9 w-9 rounded-lg transition-all ${viewMode === 'list' ? 'bg-background shadow-sm text-primary' : 'text-muted-foreground'}`}
                onClick={() => setViewMode("list")}
              >
                <List className="w-4 h-4" />
              </Button>
            </div>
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
        ) : filteredCoupons?.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-20 h-20 bg-secondary rounded-full flex items-center justify-center mb-6">
              <Tag className="w-10 h-10 text-muted-foreground" />
            </div>
            <h3 className="text-xl font-bold text-foreground mb-2">No coupons found</h3>
            <p className="text-muted-foreground max-w-xs mx-auto mb-8">
              Try adjusting your search or filters to find what you're looking for.
            </p>
            {(search || activeFilters.stores.length > 0 || activeFilters.expiryRange !== "active") ? (
              <Button 
                variant="outline" 
                onClick={() => {
                  setSearch("");
                  setActiveFilters({ stores: [], expiryRange: "active" });
                }}
              >
                Clear all filters
              </Button>
            ) : (
              <button
                onClick={() => setIsAddModalOpen(true)}
                className="px-6 py-3 rounded-xl font-bold bg-primary text-primary-foreground shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 transition-all"
              >
                Add First Coupon
              </button>
            )}
          </div>
        ) : (
          <div className={viewMode === "grid" ? "grid gap-4 sm:grid-cols-2" : "flex flex-col gap-3"}>
            {filteredCoupons?.map((coupon, index) => (
              viewMode === "grid" ? (
                <CouponCard
                  key={coupon.id}
                  coupon={coupon}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                  index={index}
                />
              ) : (
                <CouponListItem
                  key={coupon.id}
                  coupon={coupon}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                />
              )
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
