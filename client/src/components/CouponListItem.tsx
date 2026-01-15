import { format } from "date-fns";
import { Tag, Calendar, Trash2, Edit2, ExternalLink } from "lucide-react";
import type { Coupon } from "@shared/schema";
import { Button } from "@/components/ui/button";

interface CouponListItemProps {
  coupon: Coupon;
  onEdit: (id: number) => void;
  onDelete: (id: number) => void;
}

export function CouponListItem({ coupon, onEdit, onDelete }: CouponListItemProps) {
  return (
    <div className="flex items-center gap-4 p-4 bg-card border border-border rounded-xl hover:bg-secondary/20 transition-all group">
      <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center text-primary shrink-0">
        <Tag className="w-6 h-6" />
      </div>
      
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-0.5">
          <span className="text-xs font-bold uppercase tracking-wider text-primary truncate">
            {coupon.store || "Generic"}
          </span>
          {coupon.expiryDate && (
            <span className="flex items-center gap-1 text-[10px] text-muted-foreground whitespace-nowrap">
              <Calendar className="w-3 h-3" />
              {format(new Date(coupon.expiryDate), "MMM d, yyyy")}
            </span>
          )}
        </div>
        <h3 className="font-bold text-foreground truncate">{coupon.title}</h3>
        {coupon.code && (
          <code className="text-xs font-mono bg-secondary px-1.5 py-0.5 rounded text-muted-foreground">
            {coupon.code}
          </code>
        )}
      </div>

      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 text-muted-foreground hover:text-foreground"
          onClick={() => onEdit(coupon.id)}
        >
          <Edit2 className="w-4 h-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 text-muted-foreground hover:text-destructive"
          onClick={() => onDelete(coupon.id)}
        >
          <Trash2 className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}
