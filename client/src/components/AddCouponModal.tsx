import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Sparkles, Loader2, Image as ImageIcon, Type, UploadCloud, Scissors } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertCouponSchema } from "@shared/schema";
import { z } from "zod";
import { useCreateCoupon, useParseCoupon } from "@/hooks/use-coupons";
import { useToast } from "@/hooks/use-toast";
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
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  
  const { toast } = useToast();
  const createCoupon = useCreateCoupon();
  const parseCoupon = useParseCoupon();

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

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleParse = async () => {
    if (!parseText.trim() && !selectedImage) return;
    
    setParsing(true);
    try {
      const formData = new FormData();
      if (selectedImage) {
        formData.append("image", selectedImage);
      } else {
        formData.append("text", parseText);
      }

      const response = await fetch(api.coupons.parse.path, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) throw new Error("Parse failed");
      const result = await response.json();
      
      form.setValue("title", result.title || "");
      form.setValue("code", result.code || "");
      form.setValue("description", result.description || "");
      form.setValue("discountAmount", result.discountAmount || "");
      form.setValue("store", result.store || "");
      form.setValue("category", result.category || "");
      
      if (result.expiryDate) {
        // AI returns YYYY-MM-DD, we need to set it to the input
        form.setValue("expiryDate", result.expiryDate);
      }

      toast({
        title: "Magic! ✨",
        description: "Coupon details extracted successfully. Please review.",
      });
      setActiveTab("manual");
    } catch (error) {
      toast({
        title: "Parsing failed",
        description: "Could not extract details. Please try again or enter manually.",
        variant: "destructive",
      });
    } finally {
      setParsing(false);
    }
  };

  const onSubmit = async (data: FormSchema) => {
    console.log("Submitting form data:", data);
    try {
      const payload = {
        ...data,
        expiryDate: data.expiryDate || null,
      };
      await createCoupon.mutateAsync(payload);
      toast({
        title: "Coupon Saved",
        description: "Your new coupon has been added to the wallet.",
      });
      form.reset({
        title: "",
        code: "",
        description: "",
        discountAmount: "",
        store: "",
        category: "",
        expiryDate: undefined,
      });
      setParseText("");
      setSelectedImage(null);
      setImagePreview(null);
      onClose();
    } catch (error) {
      console.error("Submission error:", error);
      toast({
        title: "Error",
        description: "Failed to save coupon. Please try again.",
        variant: "destructive",
      });
    }
  };

  useEffect(() => {
    if (isOpen) {
      form.reset({
        title: "",
        code: "",
        description: "",
        discountAmount: "",
        store: "",
        category: "",
        expiryDate: undefined,
      });
      setParseText("");
      setSelectedImage(null);
      setImagePreview(null);
      setActiveTab("ai");
    }
  }, [isOpen]); // Removed form from dependencies to avoid loop, reset inside manually

  if (!isOpen) return null;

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
          transition={{ type: "spring", damping: 25, stiffness: 300 }}
          className="relative w-full max-w-lg bg-background rounded-t-3xl sm:rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
        >
          <div className="px-6 py-4 border-b border-border flex items-center justify-between bg-secondary/30">
            <h2 className="text-xl font-display font-bold">Add Coupon</h2>
            <button
              onClick={onClose}
              className="p-2 -mr-2 text-muted-foreground hover:text-foreground rounded-full hover:bg-secondary/80 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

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

          <div className="flex-1 overflow-y-auto p-6" key={activeTab}>
            {activeTab === "ai" ? (
              <div className="space-y-6">
                <div className="text-center space-y-2">
                  <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Sparkles className="w-8 h-8 text-primary" />
                  </div>
                  <h3 className="text-lg font-bold">Smart Import</h3>
                  <p className="text-sm text-muted-foreground">
                    Paste text or upload an image. AI will extract the details automatically.
                  </p>
                </div>

                <div className="relative">
                  <textarea
                    value={parseText}
                    onChange={(e) => setParseText(e.target.value)}
                    placeholder="Paste coupon text or email content here..."
                    className="w-full h-32 p-4 rounded-xl border-2 border-border bg-card text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all resize-none"
                  />
                  <div className="absolute bottom-3 right-3 text-xs text-muted-foreground bg-background/80 px-2 py-1 rounded-md backdrop-blur-sm">
                    {parseText.length}/500
                  </div>
                </div>

                <div className="relative">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="hidden"
                    id="coupon-image-upload"
                  />
                  <label
                    htmlFor="coupon-image-upload"
                    className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-border rounded-xl cursor-pointer hover:bg-secondary/50 transition-all overflow-hidden"
                  >
                    {imagePreview ? (
                      <div className="relative w-full h-full">
                        <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                          <p className="text-white text-xs font-bold">Change Image</p>
                        </div>
                      </div>
                    ) : (
                      <>
                        <UploadCloud className="w-8 h-8 text-muted-foreground mb-2" />
                        <p className="text-sm font-medium">Upload Coupon Image</p>
                        <p className="text-xs text-muted-foreground">Screenshots or photos</p>
                      </>
                    )}
                  </label>
                </div>

                <button
                  type="button"
                  onClick={handleParse}
                  disabled={(!parseText.trim() && !selectedImage) || parsing}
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
              <form 
                id="coupon-form" 
                onSubmit={(e) => {
                  console.log("Form submit event triggered");
                  form.handleSubmit(
                    (data) => {
                      console.log("Form valid, calling onSubmit", data);
                      onSubmit(data);
                    },
                    (errors) => {
                      console.log("Form invalid, errors:", errors);
                    }
                  )(e);
                }} 
                className="space-y-4"
              >
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold ml-1">Title *</label>
                  <input
                    {...form.register("title")}
                    className="w-full px-4 py-2.5 rounded-xl bg-secondary/30 border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                    placeholder="e.g. 20% off Summer Sale"
                    data-testid="input-coupon-title"
                  />
                  {form.formState.errors.title && (
                    <p className="text-xs text-destructive ml-1" data-testid="error-title">{form.formState.errors.title.message}</p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold ml-1">Store</label>
                    <input
                      {...form.register("store")}
                      className="w-full px-4 py-2.5 rounded-xl bg-secondary/30 border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                      placeholder="e.g. Nike"
                      data-testid="input-coupon-store"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-sm font-semibold ml-1">Discount</label>
                    <input
                      {...form.register("discountAmount")}
                      className="w-full px-4 py-2.5 rounded-xl bg-secondary/30 border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                      placeholder="e.g. 20% or $10"
                      data-testid="input-coupon-discount"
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
                      data-testid="input-coupon-code"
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
                    data-testid="input-coupon-description"
                  />
                </div>
                
                <div className="space-y-1.5">
                  <label className="text-sm font-semibold ml-1">Expiry Date</label>
                  <input
                    type="date"
                    {...form.register("expiryDate", {
                      setValueAs: (v) => v === "" ? undefined : new Date(v)
                    })}
                    className="w-full px-4 py-2.5 rounded-xl bg-secondary/30 border border-border focus:border-primary focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                    data-testid="input-coupon-expiry"
                  />
                </div>
              </form>
            )}
          </div>

          {activeTab === "manual" && (
            <div className="p-4 border-t border-border bg-secondary/30">
              <button
                form="coupon-form"
                type="submit"
                disabled={createCoupon.isPending}
                className="w-full py-3 rounded-xl font-bold bg-primary text-primary-foreground shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 active:scale-[0.98] disabled:opacity-50 transition-all"
                data-testid="button-save-coupon"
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
