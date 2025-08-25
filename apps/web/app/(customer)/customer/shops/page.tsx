"use client";

import { useEffect, useState } from 'react';
import { Search, MapPin, Star, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import ShopCard from '@/components/ShopCard';
import { useSession } from 'next-auth/react';
import ShopMap from '@/components/ShopMap';

export default function LaundryMateApp() {
  const { data: session } = useSession();
  const [activeView, setActiveView] = useState<'map' | 'list'>('map');
  const [searchShop, setSearchShop] = useState('');
  const [zipCode, setZipCode] = useState('');
  const [shopList, setShopList] = useState([]);

    useEffect(() => {
      const loadUser = async () => {
        const res = await fetch("/api/shop");
        if (res.ok) {
          const data = await res.json();
          setShopList(data);
        }
      };
      loadUser();
    }, []);

  return (
    <div className="flex min-h-screen bg-gray-50">
      <div className="flex-1 p-8">
        {/* Header */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900">Hello, {session?.user?.firstName}</h2>
          <p className="text-gray-600 mt-1">Have a nice day</p>
        </div>

        {/* Search Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Search Laundry Shop */}
          <Card>
            <CardContent className="p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Search Laundry Shop</h3>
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
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Enter Zip Code</h3>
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
        <div className="flex space-x-2 mb-6">
          <Button
            variant={activeView === 'map' ? 'default' : 'outline'}
            onClick={() => setActiveView('map')}
            className={`${
              activeView === 'map'
                ? 'bg-gray-900 text-white hover:bg-gray-800'
                : 'border-gray-300 text-gray-700 hover:bg-gray-50'
            }`}
          >
            Map View
          </Button>
          <Button
            variant={activeView === 'list' ? 'default' : 'outline'}
            onClick={() => setActiveView('list')}
            className={`${
              activeView === 'list'
                ? 'bg-gray-900 text-white hover:bg-gray-800'
                : 'border-gray-300 text-gray-700 hover:bg-gray-50'
            }`}
          >
            List View
          </Button>
        </div>

        {/* Map/List Content */}
        <Card className="h-[600px]">
          <CardContent className="p-0 h-full">
            {activeView === 'map' ? (
              <div className="relative w-full h-full rounded-lg overflow-hidden bg-gradient-to-br from-blue-100 to-blue-200">
                <ShopMap
                  position={null}
                  setPosition={() => {}}
                  editable={false}
                  shops={shopList}
                />
              </div>
            ) : (
              <div className="p-6 h-full overflow-y-auto">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {shopList.length === 0 ? (
                    <p className="text-gray-500">No shops found.</p>
                  ) : (
                      shopList.map((shop, index) => (
                        <ShopCard key={index} shop={shop} />
                      ))
                  )
                }
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}