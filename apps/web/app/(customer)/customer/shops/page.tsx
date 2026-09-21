"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import ShopCard from "@/components/ShopCard";
import { useSession } from "next-auth/react";
import { useQuery } from "@tanstack/react-query";
import Loader from "@/components/Loader";
import { Map, List } from "lucide-react";

const ShopMap = dynamic(() => import("@/components/ShopMap"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full items-center justify-center">
      <Loader />
    </div>
  ),
});

type Service = {
  id: string;
  name: string;
  category: string;
  price: number;
  unit: string;
};

interface Shop {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  address: string;
  openingHours: string;
  services: Service[];
  owner: {
    id: string;
    firstName: string;
    lastName: string;
    email: string;
    mobileNumber?: string | null;
  };
}

interface Barangay {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
}

export default function Shops() {
  const { data: session } = useSession();
  const [activeView, setActiveView] = useState<"map" | "list">("map");
  const [selectedBrgy, setSelectedBrgy] = useState<Barangay | null>(null);

  const {
    data: shopList,
    isLoading,
    error,
  } = useQuery<Shop[]>({
    queryKey: ["shops"],
    queryFn: async () => {
      const res = await fetch("/api/shop", { cache: "no-store" });
      if (!res.ok) throw new Error("Failed to fetch shops");
      const json = await res.json();
      return json.data;
    },
    staleTime: 0,
    refetchOnWindowFocus: true,
    refetchOnMount: "always",
    refetchInterval: 5000
  });

  const { data: brgyList } = useQuery<Barangay[]>({
    queryKey: ["brgys"],
    queryFn: async () => {
      const res = await fetch("/api/barangays");
      if (!res.ok) throw new Error("Failed to fetch brgys");
      return res.json();
    },
  });

  const handleBrgyChange = (id: string) => {
    const brgy = brgyList?.find((b) => b.id === Number(id)) || null;
    setSelectedBrgy(brgy);
  };

  const filteredShops = (shopList ?? []).filter(
    (shop) =>
      shop.name?.trim() !== "" &&
      shop.address?.trim() !== "" &&
      (!selectedBrgy ||
        shop.address
          ?.toLowerCase()
          .includes(selectedBrgy.name?.toLowerCase() || ""))
  );

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      <header className="p-4 pr-16 md:pr-4 bg-white sticky top-0 z-10">
        <h2 className="text-xl font-bold text-gray-900">
          Hi, {session?.user?.firstName}
        </h2>
        <p className="text-gray-600 text-sm">Find your nearby laundry shops</p>

        <div className="mt-3">
          <label htmlFor="barangay-filter" className="sr-only">
            Filter by barangay
          </label>
          <select
            id="barangay-filter"
            value={selectedBrgy?.id ?? ""}
            onChange={(e) => handleBrgyChange(e.target.value)}
            className="w-full rounded-lg border border-gray-300 bg-white py-2 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">Select Barangay</option>
            {brgyList?.map((brgy) => (
              <option key={brgy.id} value={brgy.id}>
                {brgy.name}
              </option>
            ))}
          </select>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 relative bg-gray-50">
        {isLoading ? (
          <div className="flex items-center justify-center h-full">
            <Loader />
          </div>
        ) : error instanceof Error ? (
          <div className="flex items-center justify-center h-full">
            <p className="text-red-500">Error: {error.message}</p>
          </div>
        ) : activeView === "map" ? (
          <ShopMap
            center={
              selectedBrgy
                ? [selectedBrgy.latitude, selectedBrgy.longitude]
                : null
            }
            position={null}
            setPosition={() => {}}
            setAddress={() => {}}
            editable={false}
            shops={shopList || []}
          />
        ) : (
          <div className="p-4 h-full overflow-y-auto">
            {filteredShops.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {filteredShops.map((shop) => (
                  <ShopCard
                    key={shop.id}
                    shop={{
                      id: shop.id,
                      name: shop.name,
                      url: (shop as any).url,
                      address: shop.address,
                      openingHours: shop.openingHours,
                      services:
                        shop.services.length > 0
                          ? shop.services
                          : [
                              {
                                id: "0",
                                name: "No services listed",
                                category: "-",
                                price: 0,
                                unit: "",
                              },
                            ],
                    }}
                  />
                ))}
              </div>
            ) : (
              <p className="text-gray-500">No shops found.</p>
            )}
          </div>
        )}
      </main>

      {/* Bottom Navigation */}
      <nav className="flex items-center justify-around p-3 bg-white border-t shadow-md relative bottom-0" aria-label="View toggle">
        <Button
          type="button"
          variant="ghost"
          aria-label="Map view"
          aria-pressed={activeView === "map"}
          className={`flex flex-col items-center ${
            activeView === "map" ? "text-purple-600" : "text-gray-500"
          }`}
          onClick={() => setActiveView("map")}
        >
          <Map size={40} aria-hidden="true" />
          <span className="text-sm">Map</span>
        </Button>
        <Button
          type="button"
          variant="ghost"
          aria-label="List view"
          aria-pressed={activeView === "list"}
          className={`flex flex-col items-center ${
            activeView === "list" ? "text-purple-600" : "text-gray-500"
          }`}
          onClick={() => setActiveView("list")}
        >
          <List size={40} aria-hidden="true" />
          <span className="text-sm">List</span>
        </Button>
      </nav>
    </div>
  );
}
