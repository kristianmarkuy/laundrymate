'use client';

import React from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { 
  MapPinIcon, 
  ClockIcon,
  ArrowLeftIcon} from 'lucide-react';
import { Button } from '@/components/ui/button';
import Image from 'next/image';
import { Card, CardContent } from '@/components/ui/card';
import Loader from '@/components/Loader';
import LaundryBanner from '@/public/images/jumbo-placeholder.jpg'
import Link from 'next/link';

// Fetch function
async function fetchShop(id: string) {
  const res = await fetch(`/api/shop/${id}`);
  if (!res.ok) throw new Error('Failed to fetch shop');
  return res.json();
}

export default function ShopPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const { data: shop, isLoading, isError } = useQuery({
    queryKey: ['shop', id],
    queryFn: () => fetchShop(id),
    enabled: !!id,
  });

  if (isLoading) return <Loader />;
  if (isError || !shop) return <div className="p-8">Shop not found</div>;

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <div className="flex-1 flex flex-col lg:flex-row">
        {/* Content Area */}
        <div className="flex-1 p-4 lg:p-8">
          {/* Header */}
          <div className="mb-8">
            <button 
              onClick={() => router.push(`/customer/shops`)}
              className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6 transition-colors"
            >
              <ArrowLeftIcon className="w-4 h-4" />
              <span className="text-sm">Back to shops</span>
            </button>

            {/* Hero Section */}
            <div className="relative mb-8">
              <div className="relative h-48 lg:h-64 rounded-2xl overflow-hidden">
                <Image 
                  src={LaundryBanner}
                  alt={shop.name}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-black/30 to-transparent" />
              </div>
            </div>

            {/* Shop Info */}
            <div className="space-y-4">
              <h2 className="text-3xl lg:text-4xl font-bold text-gray-900">
                {shop.name}
              </h2>
              
              <div className="flex flex-col sm:flex-row sm:items-center gap-4 text-gray-600">
                <div className="flex items-center gap-2">
                  <MapPinIcon className="w-4 h-4" />
                  <span className="text-sm">{shop.address}</span>
                </div>
                {shop.openingHours && (
                  <div className="flex items-center gap-2">
                    <ClockIcon className="w-4 h-4" />
                    <span className="text-sm">{shop.openingHours}</span>
                  </div>
                )}
              </div>

              <p className="text-gray-600 text-lg">{shop.description}</p>
            </div>
          </div>

          {/* Services Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {shop.services?.map((service: any) => (
              <Card 
                key={service.id} 
                className="group hover:shadow-lg transition-all duration-300 border-0 shadow-sm overflow-hidden"
              >
                <CardContent className="p-6">
                  <div className="flex justify-between items-start mb-3">
                    <h3 className="text-xl font-semibold text-gray-900">{service.name}</h3>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-purple-600">₱ {service.price}</div>
                      <div className="text-sm text-gray-500">per {service.unit}</div>
                    </div>
                  </div>
                  <p className="text-gray-600 text-sm leading-relaxed">{service.category}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Right Sidebar - Booking */}
        <div className="w-full lg:w-80 border-gray-200 p-6">
          <div className="sticky top-6 bg-white p-6 shadow-lg rounded-lg">
            <h3 className="text-xl font-semibold text-gray-900 mb-4">Book a Service</h3>
            <p className="text-gray-600 text-sm mb-6 leading-relaxed">
              Ready to order? Choose your services and schedule a pickup or drop-off.
            </p>
            <Link href={`/customer/shops/${shop.id}/bookings`} passHref className="flex-1">
              <Button className="w-full bg-purple-600 hover:bg-purple-700 text-white py-3 text-base font-medium transition-colors duration-200">
                Start Booking
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
