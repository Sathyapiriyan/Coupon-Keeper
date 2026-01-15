import { useState, useRef, useEffect } from "react";
import { Filter, ChevronDown, Check, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

interface FilterDropdownProps {
  onFilterChange: (filters: FilterState) => void;
  availableStores: string[];
}

export interface FilterState {
  stores: string[];
  expiryRange: "all" | "active" | "7days" | "month" | "3months";
}

export function FilterDropdown({ onFilterChange, availableStores }: FilterDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [filters, setFilters] = useState<FilterState>({
    stores: [],
    expiryRange: "active",
  });
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const toggleStore = (store: string) => {
    const newStores = filters.stores.includes(store)
      ? filters.stores.filter((s) => s !== store)
      : [...filters.stores, store];
    const newFilters = { ...filters, stores: newStores };
    setFilters(newFilters);
  };

  const setExpiryRange = (range: FilterState["expiryRange"]) => {
    const newFilters = { ...filters, expiryRange: range };
    setFilters(newFilters);
  };

  const handleApply = () => {
    onFilterChange(filters);
    setIsOpen(false);
  };

  const handleClear = () => {
    const cleared = { stores: [], expiryRange: "active" as const };
    setFilters(cleared);
    onFilterChange(cleared);
    setIsOpen(false);
  };

  const activeCount = filters.stores.length + (filters.expiryRange !== "active" ? 1 : 0);

  return (
    <div className="relative" ref={dropdownRef}>
      <Button
        variant="outline"
        onClick={() => setIsOpen(!isOpen)}
        className="gap-2 rounded-xl bg-secondary/50 border-none hover-elevate active-elevate-2"
        data-testid="button-filter-dropdown"
      >
        <Filter className="w-4 h-4" />
        <span className="text-sm font-medium">Filter</span>
        {activeCount > 0 && (
          <Badge variant="default" className="ml-1 h-5 min-w-[20px] px-1 flex items-center justify-center text-[10px] bg-primary text-primary-foreground">
            {activeCount}
          </Badge>
        )}
        <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? "rotate-180" : ""}`} />
      </Button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            className="absolute right-0 mt-2 w-72 bg-background border border-border rounded-2xl shadow-xl z-50 overflow-hidden"
          >
            <div className="p-4 space-y-4">
              {/* Store Section */}
              <div className="space-y-3">
                <h3 className="text-sm font-bold text-foreground flex items-center justify-between">
                  Store
                  {filters.stores.length > 0 && (
                    <button onClick={() => setFilters({ ...filters, stores: [] })} className="text-[10px] text-primary hover:underline">
                      Clear
                    </button>
                  )}
                </h3>
                <div className="grid grid-cols-1 gap-1 max-h-40 overflow-y-auto pr-2 custom-scrollbar">
                  {availableStores.map((store) => (
                    <button
                      key={store}
                      onClick={() => toggleStore(store)}
                      className="flex items-center justify-between w-full p-2 rounded-lg hover:bg-secondary/50 transition-colors group"
                    >
                      <span className="text-sm text-muted-foreground group-hover:text-foreground">
                        {store}
                      </span>
                      {filters.stores.includes(store) && (
                        <Check className="w-4 h-4 text-primary" />
                      )}
                    </button>
                  ))}
                  {availableStores.length === 0 && (
                    <p className="text-xs text-muted-foreground py-2 italic text-center">No stores available</p>
                  )}
                </div>
              </div>

              <Separator />

              {/* Expiry Date Section */}
              <div className="space-y-3">
                <h3 className="text-sm font-bold text-foreground">Expiry Date</h3>
                <div className="grid grid-cols-1 gap-1">
                  {[
                    { id: "all", label: "Show All" },
                    { id: "active", label: "Hide Expired" },
                    { id: "7days", label: "Expiring Soon (7 days)" },
                    { id: "month", label: "This Month" },
                    { id: "3months", label: "Next 3 Months" },
                  ].map((option) => (
                    <button
                      key={option.id}
                      onClick={() => setExpiryRange(option.id as FilterState["expiryRange"])}
                      className="flex items-center justify-between w-full p-2 rounded-lg hover:bg-secondary/50 transition-colors group"
                    >
                      <span className={`text-sm ${filters.expiryRange === option.id ? "text-foreground font-medium" : "text-muted-foreground group-hover:text-foreground"}`}>
                        {option.label}
                      </span>
                      {filters.expiryRange === option.id && (
                        <div className="w-2 h-2 rounded-full bg-primary" />
                      )}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-4 bg-secondary/20 flex items-center justify-between gap-3 border-t border-border">
              <Button variant="ghost" size="sm" onClick={handleClear} className="text-xs text-muted-foreground hover:text-foreground">
                Clear All
              </Button>
              <Button size="sm" onClick={handleApply} className="text-xs px-6 rounded-lg">
                Apply
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
