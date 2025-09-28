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
      return res.json();
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["shops"] });

      const freshShops = await queryClient.fetchQuery({
        queryKey: ["shops"],
        queryFn: async () => {
          const res = await fetch("/api/shop", { cache: "no-store" });
          if (!res.ok) throw new Error("Failed to fetch shops");
          const json = await res.json();
          return json.data;
        },
      });


      toast({
        title: "Shop updated",
        description: "Your shop details were saved successfully.",
        duration: 2000,
      });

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
