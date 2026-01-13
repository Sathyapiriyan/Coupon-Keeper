import { motion } from "framer-motion";
import { Clock, Copy, Scissors, Tag, Trash2, Edit2 } from "lucide-react";
import { format } from "date-fns";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

interface Coupon {
  id: number;
  title: string;
  code: string | null;
  description: string | null;
  discountAmount: string | null;
  store: string | null;
  expiryDate: Date | string | null;
  category: string | null;
}

interface CouponCardProps {
  coupon: Coupon;
  onEdit: (id: number) => void;
  onDelete: (id: number) => void;
  index: number;
}

export function CouponCard({ coupon, onEdit, onDelete, index }: CouponCardProps) {
  const { toast } = useToast();
  const [isCopied, setIsCopied] = useState(false);

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (coupon.code) {
      navigator.clipboard.writeText(coupon.code);
      setIsCopied(true);
      toast({
        title: "Copied!",
        description: "Coupon code copied to clipboard",
      });
      setTimeout(() => setIsCopied(false), 2000);
    }
  };

  const formattedDate = coupon.expiryDate 
    ? format(new Date(coupon.expiryDate), "MMM dd, yyyy")
    : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.3 }}
      className="group relative bg-card rounded-2xl border border-border/50 shadow-sm hover:shadow-lg hover:border-primary/20 transition-all duration-300 overflow-hidden"
    >
      {/* Decorative top strip */}
      <div className="h-2 bg-gradient-to-r from-primary to-accent w-full" />
      
      <div className="p-5">
        <div className="flex justify-between items-start mb-4">
          <div>
            {coupon.store && (
              <span className="inline-flex items-center text-xs font-semibold text-primary bg-primary/10 px-2 py-1 rounded-full mb-2">
                <Tag className="w-3 h-3 mr-1" />
                {coupon.store}
              </span>
            )}
            <h3 className="text-lg font-bold font-display text-card-foreground leading-tight">
              {coupon.title}
            </h3>
          </div>
          {coupon.discountAmount && (
            <div className="flex flex-col items-end">
              <span className="text-2xl font-bold text-primary font-display">
                {coupon.discountAmount}
              </span>
              <span className="text-xs text-muted-foreground uppercase font-medium tracking-wider">OFF</span>
            </div>
          )}
        </div>

        {coupon.description && (
          <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
            {coupon.description}
          </p>
        )}

        <div className="flex items-center justify-between mt-auto pt-4 border-t border-dashed border-border">
          <div className="flex items-center text-xs text-muted-foreground">
            {formattedDate ? (
              <>
                <Clock className="w-3.5 h-3.5 mr-1.5" />
                <span>Expires {formattedDate}</span>
              </>
            ) : (
              <span className="italic">No expiry date</span>
            )}
          </div>

          <div className="flex gap-2">
            <button
              onClick={(e) => { e.stopPropagation(); onEdit(coupon.id); }}
              className="p-2 rounded-full hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors"
              aria-label="Edit coupon"
            >
              <Edit2 className="w-4 h-4" />
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); onDelete(coupon.id); }}
              className="p-2 rounded-full hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"
              aria-label="Delete coupon"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {coupon.code ? (
          <div 
            onClick={handleCopy}
            className="mt-4 flex items-center justify-between bg-secondary/50 border border-primary/10 rounded-xl p-3 cursor-pointer hover:bg-secondary transition-colors group/code"
          >
            <div className="flex items-center gap-3">
              <div className="bg-background p-2 rounded-lg text-primary shadow-sm">
                <Scissors className="w-4 h-4" />
              </div>
              <span className="font-mono font-bold text-foreground tracking-wide text-sm md:text-base">
                {coupon.code}
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-xs font-semibold text-primary opacity-0 group-hover/code:opacity-100 transition-opacity">
              {isCopied ? "COPIED" : "COPY"}
              <Copy className="w-3.5 h-3.5" />
            </div>
          </div>
        ) : (
          <div className="mt-4 p-3 text-center text-sm text-muted-foreground bg-secondary/30 rounded-xl border border-border/50 border-dashed">
            No code required
          </div>
        )}
      </div>
    </motion.div>
  );
}
