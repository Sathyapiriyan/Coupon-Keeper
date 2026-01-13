import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import { z } from "zod";

// Types derived from schema/routes
type Coupon = z.infer<typeof api.coupons.get.responses[200]>;
type CreateCouponInput = z.infer<typeof api.coupons.create.input>;
type UpdateCouponInput = z.infer<typeof api.coupons.update.input>;
type ParseCouponInput = z.infer<typeof api.coupons.parse.input>;
type ParseCouponResponse = z.infer<typeof api.coupons.parse.responses[200]>;

export function useCoupons(filters?: { search?: string; archived?: boolean }) {
  const queryKey = [api.coupons.list.path, filters];
  return useQuery({
    queryKey,
    queryFn: async () => {
      const url = filters 
        ? `${api.coupons.list.path}?${new URLSearchParams({
            ...(filters.search && { search: filters.search }),
            ...(filters.archived !== undefined && { archived: String(filters.archived) })
          })}`
        : api.coupons.list.path;
        
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch coupons");
      return api.coupons.list.responses[200].parse(await res.json());
    },
  });
}

export function useCoupon(id: number) {
  return useQuery({
    queryKey: [api.coupons.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.coupons.get.path, { id });
      const res = await fetch(url, { credentials: "include" });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch coupon");
      return api.coupons.get.responses[200].parse(await res.json());
    },
    enabled: !!id,
  });
}

export function useCreateCoupon() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: CreateCouponInput) => {
      // Ensure date is ISO string if present (zod expects it, but date picker gives Date)
      const payload = { ...data };
      if (payload.expiryDate && payload.expiryDate instanceof Date) {
        // @ts-expect-error - handling date conversion for API
        payload.expiryDate = payload.expiryDate.toISOString();
      }

      const res = await fetch(api.coupons.create.path, {
        method: api.coupons.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        credentials: "include",
      });
      
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Failed to create coupon");
      }
      return api.coupons.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.coupons.list.path] });
    },
  });
}

export function useUpdateCoupon() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...updates }: { id: number } & UpdateCouponInput) => {
      const url = buildUrl(api.coupons.update.path, { id });
      
      // Ensure date is ISO string if present
      const payload = { ...updates };
      if (payload.expiryDate && payload.expiryDate instanceof Date) {
        // @ts-expect-error - handling date conversion for API
        payload.expiryDate = payload.expiryDate.toISOString();
      }

      const res = await fetch(url, {
        method: api.coupons.update.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        credentials: "include",
      });
      
      if (!res.ok) throw new Error("Failed to update coupon");
      return api.coupons.update.responses[200].parse(await res.json());
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [api.coupons.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.coupons.get.path, variables.id] });
    },
  });
}

export function useDeleteCoupon() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.coupons.delete.path, { id });
      const res = await fetch(url, { 
        method: api.coupons.delete.method,
        credentials: "include" 
      });
      if (!res.ok) throw new Error("Failed to delete coupon");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.coupons.list.path] });
    },
  });
}

export function useParseCoupon() {
  return useMutation({
    mutationFn: async (data: ParseCouponInput) => {
      const res = await fetch(api.coupons.parse.path, {
        method: api.coupons.parse.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "include",
      });
      
      if (!res.ok) throw new Error("Failed to parse coupon");
      return api.coupons.parse.responses[200].parse(await res.json());
    },
  });
}

export function useUploadImage() {
  return useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append("file", file);
      
      // Note: Assuming a simple /api/upload endpoint exists or we mock it for now
      // Since it wasn't in the schema provided, I'll assume we need to implement or mock it.
      // Ideally this would be in routes.ts. For now let's assume standard behavior.
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
        credentials: "include",
      });
      
      if (!res.ok) throw new Error("Failed to upload image");
      const data = await res.json();
      return z.object({ url: z.string() }).parse(data);
    }
  });
}
