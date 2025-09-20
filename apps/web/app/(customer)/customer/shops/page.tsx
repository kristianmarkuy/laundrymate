"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import ShopCard from "@/components/ShopCard";
import { useSession } from "next-auth/react";
import ShopMap from "@/components/ShopMap";
import { useQuery } from "@tanstack/react-query";
import Loader from "@/components/Loader";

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

export default function LaundryMateApp() {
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
      const res = await fetch("/api/shop");
      if (!res.ok) throw new Error("Failed to fetch shops");
      const json = await res.json();
      return json.data;
    },
    staleTime: 0,
    refetchOnWindowFocus: true,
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

  // Filter only shops with complete info
  const filteredShops = (shopList ?? []).filter(
    (shop) =>
      shop.name?.trim() !== "" &&
      shop.address?.trim() !== "" &&
      (!selectedBrgy ||
        shop.address?.toLowerCase().includes(selectedBrgy.name?.toLowerCase() || ""))
  );

  return (
    <div className="flex min-h-screen bg-gray-50 text-sm">
      <div className="flex-1 p-4">
        {/* Header */}
        <h2 className="text-2xl font-bold text-gray-900">
          Hello, {session?.user?.firstName}
        </h2>
        <p className="text-gray-600 mt-1 mb-2">Have a nice day</p>

        {/* Barangay Filter */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <Card>
            <CardContent className="p-4">
              <h3 className="font-semibold text-gray-900 mb-2">
                Search By Barangay
              </h3>
              <div className="flex space-x-3">
                <div className="relative flex-1">
                  <select
                    value={selectedBrgy?.id ?? ""}
                    onChange={(e) => handleBrgyChange(e.target.value)}
                    className="w-full rounded-md border border-gray-300 bg-white py-2 px-3 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Select Barangay</option>
                    {brgyList?.map((brgy) => (
                      <option key={brgy.id} value={brgy.id}>
                        {brgy.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* View Toggle */}
        <div className="flex space-x-2 mb-4">
          <Button
            variant="default"
            onClick={() => setActiveView("map")}
            className={`${
              activeView === "map"
                ? "bg-purple-600 text-white hover:bg-purple-800"
                : "bg-blue-600 text-white hover:text-white hover:bg-blue-800"
            }`}
          >
            Map View
          </Button>
          <Button
            variant="default"
            onClick={() => setActiveView("list")}
            className={`${
              activeView === "list"
                ? "bg-purple-600 text-white hover:bg-purple-800"
                : "bg-blue-600 text-white hover:text-white hover:bg-blue-800"
            }`}
          >
            List View
          </Button>
        </div>

        {/* Map/List Content */}
        <Card className="h-[600px]">
          <CardContent className="p-0 h-full">
            {isLoading ? (
              <div className="flex items-center justify-center h-full">
                <Loader />
              </div>
            ) : error instanceof Error ? (
              <div className="flex items-center justify-center h-full">
                <p className="text-red-500">Error: {error.message}</p>
              </div>
            ) : activeView === "map" ? (
              <div className="relative w-full h-full rounded-lg overflow-hidden bg-gradient-to-br from-blue-100 to-blue-200">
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
                  shops={filteredShops}
                />
              </div>
            ) : (
              <div className="p-6 h-full overflow-y-auto">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredShops.length > 0 ? (
                    filteredShops.map((shop) => (
                      <ShopCard
                        key={shop.id}
                        shop={{
                          id: shop.id,
                          name: shop.name,
                          image: (shop as any).image, // if image exists
                          address: shop.address,
                          openingHours: shop.openingHours,
                          services: shop.services.length > 0 ? shop.services : [{ id: "0", name: "No services listed", category: "-", price: 0, unit: "" }],
                        }}
                      />
                    ))
                  ) : (
                    <p className="text-gray-500">No shops found.</p>
                  )}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
