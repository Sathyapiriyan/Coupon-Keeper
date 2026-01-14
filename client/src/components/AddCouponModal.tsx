import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Sparkles, Loader2, Image as ImageIcon, Type, UploadCloud, Scissors } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertCouponSchema } from "@shared/schema";
import { z } from "zod";
import { useCreateCoupon, useParseCoupon, useUploadImage } from "@/hooks/use-coupons";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { api } from "@shared/routes";

type FormSchema = z.infer<typeof insertCouponSchema>;

interface AddCouponModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AddCouponModal({ isOpen, onClose }: AddCouponModalProps) {
  const [activeTab, setActiveTab] = useState<"manual" | "ai">("ai");
  const [parsing, setParsing] = useState(false);
  const [parseText, setParseText] = useState("");
  
  const { toast } = useToast();
  const createCoupon = useCreateCoupon();
  const parseCoupon = useParseCoupon();
  // const uploadImage = useUploadImage(); // Assuming this is implemented, but commenting out for now to ensure reliability

  const form = useForm<FormSchema>({
    resolver: zodResolver(insertCouponSchema),
    defaultValues: {
      title: "",
      code: "",
      description: "",
      discountAmount: "",
      store: "",
      category: "",
    },
  });

  const handleParse = async () => {
    if (!parseText.trim()) return;
    
    setParsing(true);
    try {
      const result = await parseCoupon.mutateAsync({ text: parseText });
      
      // Populate form with AI results
      form.setValue("title", result.title || "");
      form.setValue("code", result.code || "");
      form.setValue("description", result.description || "");
      form.setValue("discountAmount", result.discountAmount || "");
      form.setValue("store", result.store || "");
      form.setValue("category", result.category || "");
      
      if (result.expiryDate) {
        // @ts-expect-error - handling date conversion
        form.setValue("expiryDate", result.expiryDate); // Backend sends string, input type=date handles it or we parse
      }

      toast({
        title: "Magic! ✨",
        description: "Coupon details extracted successfully. Please review.",
      });
      setActiveTab("manual"); // Switch to manual to review/save
    } catch (error) {
      toast({
        title: "Parsing failed",
        description: "Could not extract details. Please enter manually.",
        variant: "destructive",
      });
    } finally {
      setParsing(false);
    }
  };

  const onSubmit = async (data: FormSchema) => {
    try {
      await createCoupon.mutateAsync(data);
      toast({
        title: "Coupon Saved",
        description: "Your new coupon has been added to the wallet.",
      });
      form.reset();
      setParseText("");
      onClose();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save coupon. Please try again.",
        variant: "destructive",
      });
    }
  };

  // Reset form when modal opens
  useEffect(() => {
    if (isOpen) {
      form.reset();
      setParseText("");
      setActiveTab("ai");
    }
  }, [isOpen, form]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        />

        {/* Modal Content */}
        <motion.div
          initial={{ y: "100%" }}
          animate={{ y: 0 }}
          exit={{ y: "100%" }}
          transition={{ type: "spring", damping: 25, stiffness: 300 }}
          className="relative w-full max-w-lg bg-background rounded-t-3xl sm:rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
        >
          {/* Header */}
          <div className="px-6 py-4 border-b border-border flex items-center justify-between bg-secondary/30">
            <h2 className="text-xl font-display font-bold">Add Coupon</h2>
            <button
              onClick={onClose}
              className="p-2 -mr-2 text-muted-foreground hover:text-foreground rounded-full hover:bg-secondary/80 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Tabs */}
          <div className="flex p-2 gap-2 bg-secondary/20">
            <button
              onClick={() => setActiveTab("ai")}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                activeTab === "ai"
                  ? "bg-primary text-primary-foreground shadow-md"
                  : "text-muted-foreground hover:bg-secondary"
              }`}
            >
              <Sparkles className="w-4 h-4" />
              AI Parse
            </button>
            <button
              onClick={() => setActiveTab("manual")}
              className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                activeTab === "manual"
                  ? "bg-primary text-primary-foreground shadow-md"
                  : "text-muted-foreground hover:bg-secondary"
              }`}
            >
              <Type className="w-4 h-4" />
              Manual Entry
            </button>
          </div>

          {/* Scrollable Content */}
          <div className="flex-1 overflow-y-auto p-6">
            {activeTab === "ai" ? (
              <div className="space-y-6">
                <div className="text-center space-y-2">
                  <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Sparkles className="w-8 h-8 text-primary" />
                  </div>
                  <h3 className="text-lg font-bold">Smart Import</h3>
                  <p className="text-sm text-muted-foreground">
                    Paste the coupon text, email content, or description. AI will extract the details automatically.
                  </p>
                </div>

                <div className="relative">
                  <textarea
                    value={parseText}
                    onChange={(e) => setParseText(e.target.value)}
                    placeholder="Example: 20% off at Nike with code RUN2024. Expires next Friday."
                    className="w-full h-40 p-4 rounded-xl border-2 border-border bg-card text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all resize-none"
                  />
                  <div className="absolute bottom-3 right-3 text-xs text-muted-foreground bg-background/80 px-2 py-1 rounded-md backdrop-blur-sm">
                    {parseText.length}/500
                  </div>
                </div>

                {/* Future image upload feature placeholder - visually present but disabled for now or simple */}
                {/* <div className="border-2 border-dashed border-border rounded-xl p-6 text-center hover:bg-secondary/50 transition-colors cursor-pointer opacity-50">
                  <UploadCloud className="w-8 h-8 mx-auto text-muted-foreground mb-2" />
                  <p className="text-sm font-medium">Upload Screenshot (Coming Soon)</p>
                </div> */}

                <button
                  onClick={handleParse}
                  disabled={!parseText.trim() || parsing}
                  className="w-full py-3 rounded-xl font-bold bg-primary text-primary-foreground shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
                >
                  {parsing ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-5 h-5" />
                      Extract Details
                    </>
                  )}
                </button>
              </div>
            ) : (
              <form id="coupon-form" onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold ml-1">Title *</label>
                  <input
                    {...form.register("title")}
                    className="w-full px-4 py-2.5 rounded-xl bg-secondary/30 border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                    placeholder="e.g. 20% off Summer Sale"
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
                      placeholder="e.g. Nike"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold ml-1">Discount</label>
                    <input
                      {...form.register("discountAmount")}
                      className="w-full px-4 py-2.5 rounded-xl bg-secondary/30 border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                      placeholder="e.g. 20% or $10"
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
                      placeholder="PROMO2024"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-sm font-semibold ml-1">Description</label>
                  <textarea
                    {...form.register("description")}
                    rows={3}
                    className="w-full px-4 py-2.5 rounded-xl bg-secondary/30 border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all resize-none"
                    placeholder="Any usage restrictions or details..."
                  />
                </div>
                
                {/* Note: In a real app, use a proper date picker component */}
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold ml-1">Expiry Date</label>
                  <input
                    type="date"
                    {...form.register("expiryDate", { 
                        valueAsDate: true,
                        // Fix for parsing ISO string back to date object for input
                        setValueAs: (v) => v ? new Date(v) : undefined
                    })}
                    className="w-full px-4 py-2.5 rounded-xl bg-secondary/30 border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                  />
                </div>
              </form>
            )}
          </div>

          {/* Footer Actions (only for manual tab) */}
          {activeTab === "manual" && (
            <div className="p-4 border-t border-border bg-secondary/30">
              <button
                form="coupon-form"
                type="submit"
                disabled={createCoupon.isPending}
                className="w-full py-3 rounded-xl font-bold bg-primary text-primary-foreground shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 active:scale-[0.98] disabled:opacity-50 transition-all"
              >
                {createCoupon.isPending ? (
                  <span className="flex items-center justify-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin" /> Saving...
                  </span>
                ) : (
                  "Save Coupon"
                )}
              </button>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
