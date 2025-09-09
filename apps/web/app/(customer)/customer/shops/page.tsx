"use client";

import { useState } from "react";
import { Search, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
}

export default function LaundryMateApp() {
  const { data: session } = useSession();
  const [activeView, setActiveView] = useState<"map" | "list">("map");
  const [searchShop, setSearchShop] = useState("");
  const [zipCode, setZipCode] = useState("");

  const {
    data: shopList,
    isLoading,
    error,
  } = useQuery<Shop[]>({
    queryKey: ["shops"],
    queryFn: async () => {
      const res = await fetch("/api/shop");
      if (!res.ok) {
        throw new Error("Failed to fetch shops");
      }
      return res.json();
    },
  });

  return (
    <div className="flex min-h-screen bg-gray-50">
      <div className="flex-1 p-8">
        {/* Header */}
        <h2 className="text-2xl font-bold text-gray-900">
          Hello, {session?.user?.firstName}
        </h2>
        <p className="text-gray-600 mt-1 mb-2">Have a nice day</p>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <Card>
            <CardContent className="p-4">
              <h3 className="text-base font-semibold text-gray-900 mb-2">
                Search Laundry Shop
              </h3>
              <div className="relative">
                <Input
                  type="text"
                  placeholder="Search Shop Here"
                  value={searchShop}
                  onChange={(e) => setSearchShop(e.target.value)}
                  className="pr-10"
                />
                <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              </div>
            </CardContent>
          </Card>

          {/* Enter Zip Code */}
          <Card>
            <CardContent className="p-6">
              <h3 className="text-base font-semibold text-gray-900 mb-2">
                Search By Barangay
              </h3>
              <div className="flex space-x-3">
                <div className="relative flex-1">
                  <Input
                    type="text"
                    placeholder="Enter Zip Here"
                    value={zipCode}
                    onChange={(e) => setZipCode(e.target.value)}
                    className="pr-10"
                  />
                  <MapPin className="absolute right-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                </div>
                <Button className="bg-red-500 hover:bg-red-600 text-white px-8">
                  Search
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* View Toggle */}
        <div className="flex space-x-2 mb-4">
          <Button
            variant={activeView === "map" ? "default" : "outline"}
            onClick={() => setActiveView("map")}
            className={`${
              activeView === "map"
                ? "bg-gray-900 text-white hover:bg-gray-800"
                : "border-gray-300 text-gray-700 hover:bg-gray-50"
            }`}
          >
            Map View
          </Button>
          <Button
            variant={activeView === "list" ? "default" : "outline"}
            onClick={() => setActiveView("list")}
            className={`${
              activeView === "list"
                ? "bg-gray-900 text-white hover:bg-gray-800"
                : "border-gray-300 text-gray-700 hover:bg-gray-50"
            }`}
          >
            List View
          </Button>
        </div>

        {/* Map/List Content */}
        <Card className="h-[600px]">
          <CardContent className="p-0 h-full">
            {isLoading ? (
              <Loader />
            ) : error instanceof Error ? (
              <div className="flex items-center justify-center h-full">
                <p className="text-red-500">Error: {error.message}</p>
              </div>
            ) : activeView === "map" ? (
              <div className="relative w-full h-full rounded-lg overflow-hidden bg-gradient-to-br from-blue-100 to-blue-200">
                <ShopMap
                  position={null}
                  setPosition={() => {}}
                  setAddress={() => {}}
                  editable={false}
                  shops={shopList ?? []}
                />
              </div>
            ) : (
              <div className="p-6 h-full overflow-y-auto">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {shopList && shopList.length > 0 ? (
                    shopList.map((shop) => (
                      <ShopCard key={shop.id} shop={shop} />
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
