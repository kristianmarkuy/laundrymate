import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "@/hooks/use-toast";

export function useUpdateShop(ownerId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (shopForm: any) => {
      const res = await fetch(`/api/shop/${ownerId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(shopForm),
      });
      if (!res.ok) throw new Error("Failed to update shop");
      return res.json(); // updated shop from backend
    },
    onSuccess: async () => {
      // 1. Invalidate cache
      await queryClient.invalidateQueries({ queryKey: ["shops"] });

      // 2. Force refetch to get the latest list
      const freshShops = await queryClient.fetchQuery({
        queryKey: ["shops"],
        queryFn: async () => {
          const res = await fetch("/api/shop", { cache: "no-store" });
          if (!res.ok) throw new Error("Failed to fetch shops");
          const json = await res.json();
          return json.data;
        },
      });

      console.log("✅ Fresh shops after update:", freshShops);

      toast({
        title: "Shop updated",
        description: "Your shop details were saved successfully.",
        duration: 2000,
      });

      // 🔑 Return fresh shops so caller can use them immediately if needed
      return freshShops;
    },
    onError: () => {
      toast({
        title: "Update failed",
        description: "Could not save shop details.",
        variant: "destructive",
        duration: 2000,
      });
    },
  });
}
