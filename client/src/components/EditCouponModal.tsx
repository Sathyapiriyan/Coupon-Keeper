import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Loader2, Scissors } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertCouponSchema } from "@shared/schema";
import { z } from "zod";
import { useUpdateCoupon, useCoupon } from "@/hooks/use-coupons";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";

type FormSchema = z.infer<typeof insertCouponSchema>;

interface EditCouponModalProps {
  id: number | null;
  onClose: () => void;
}

export function EditCouponModal({ id, onClose }: EditCouponModalProps) {
  const { toast } = useToast();
  const updateCoupon = useUpdateCoupon();
  const { data: coupon, isLoading } = useCoupon(id || 0);

  const form = useForm<FormSchema>({
    resolver: zodResolver(insertCouponSchema),
  });

  useEffect(() => {
    if (coupon) {
      form.reset({
        title: coupon.title || "",
        code: coupon.code || "",
        description: coupon.description || "",
        discountAmount: coupon.discountAmount || "",
        store: coupon.store || "",
        category: coupon.category || "",
        expiryDate: coupon.expiryDate ? new Date(coupon.expiryDate) : undefined,
      });
    }
  }, [coupon, form]);

  const onSubmit = async (data: FormSchema) => {
    if (!id) return;
    try {
      await updateCoupon.mutateAsync({ id, ...data });
      toast({
        title: "Coupon Updated",
        description: "Changes saved successfully.",
      });
      onClose();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to update coupon.",
        variant: "destructive",
      });
    }
  };

  if (!id) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        />

        <motion.div
          initial={{ y: "100%" }}
          animate={{ y: 0 }}
          exit={{ y: "100%" }}
          className="relative w-full max-w-lg bg-background rounded-t-3xl sm:rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
        >
          <div className="px-6 py-4 border-b border-border flex items-center justify-between bg-secondary/30">
            <h2 className="text-xl font-display font-bold">Edit Coupon</h2>
            <button
              onClick={onClose}
              className="p-2 -mr-2 text-muted-foreground hover:text-foreground rounded-full hover:bg-secondary/80 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto p-6">
            {isLoading ? (
              <div className="h-40 flex items-center justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
              </div>
            ) : (
              <form id="edit-form" onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold ml-1">Title *</label>
                  <input
                    {...form.register("title")}
                    className="w-full px-4 py-2.5 rounded-xl bg-secondary/30 border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                  />
                  {form.formState.errors.title && (
                    <p className="text-xs text-destructive ml-1">{form.formState.errors.title.message}</p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold ml-1">Store</label>
                    <input
                      {...form.register("store")}
                      className="w-full px-4 py-2.5 rounded-xl bg-secondary/30 border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold ml-1">Discount</label>
                    <input
                      {...form.register("discountAmount")}
                      className="w-full px-4 py-2.5 rounded-xl bg-secondary/30 border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-semibold ml-1">Code</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-3 flex items-center pointer-events-none text-muted-foreground">
                      <Scissors className="w-4 h-4" />
                    </div>
                    <input
                      {...form.register("code")}
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-secondary/30 border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all font-mono"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-semibold ml-1">Description</label>
                  <textarea
                    {...form.register("description")}
                    rows={3}
                    className="w-full px-4 py-2.5 rounded-xl bg-secondary/30 border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all resize-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-semibold ml-1">Expiry Date</label>
                  <input
                    type="date"
                    // HTML date input needs yyyy-MM-dd format string
                    defaultValue={coupon?.expiryDate ? format(new Date(coupon.expiryDate), "yyyy-MM-dd") : ""}
                    {...form.register("expiryDate", { valueAsDate: true })}
                    className="w-full px-4 py-2.5 rounded-xl bg-secondary/30 border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                  />
                </div>
              </form>
            )}
          </div>

          <div className="p-4 border-t border-border bg-secondary/30">
            <button
              form="edit-form"
              type="submit"
              disabled={updateCoupon.isPending || isLoading}
              className="w-full py-3 rounded-xl font-bold bg-primary text-primary-foreground shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 active:scale-[0.98] disabled:opacity-50 transition-all"
            >
              {updateCoupon.isPending ? "Saving Changes..." : "Update Coupon"}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
