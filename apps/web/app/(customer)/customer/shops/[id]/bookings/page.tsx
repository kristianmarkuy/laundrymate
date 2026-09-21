'use client';

import { useState } from 'react';
import { MapPin, Plus, Minus, ArrowLeftIcon, Info } from 'lucide-react';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { toast } from '@/hooks/use-toast';

// ---------- Types ----------
interface Service {
  id: string;
  name: string;
  description: string;
  price: number;
  unit: string;
  quantity: number;
}

interface OrderSummary {
  subtotal: number;
  serviceFee: number;
  deliveryFee: number;
  total: number;
}

// ---------- API Calls ----------
async function fetchShop(id: string) {
  const res = await fetch(`/api/shop/${id}`);
  if (!res.ok) throw new Error('Failed to fetch shop');
  return res.json();
}

// ---------- Custom Hooks ----------
function useCreateBooking(setSelectedServices: any) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (bookingData: {
      shopId: string;
      services: any[];
      instructions: string;
      total: number;
    }) => {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bookingData),
      });

      if (!res.ok) throw new Error("Failed to create booking");
      return res.json();
    },
    onSuccess: () => {
      toast({
        title: "Booking Successful",
        description: "Booking submitted, please drop off your laundry to the shop.",
      });
      queryClient.invalidateQueries({ queryKey: ["shopBookings"] });
      setSelectedServices([]);
    },
    onError: (error: any) => {
      console.error(error);
      toast({
        title: "Booking Error",
        description: error.message + " Please try again.",
        variant: "destructive",
      });
    },
  });
}

function useOrderSummary(selectedServices: Service[]): OrderSummary {
  const subtotal = selectedServices.reduce(
    (total, service) =>
      total + Number(service.price) * Number(service.quantity),
    0
  );
  const serviceFee = 0;
  const deliveryFee = 0;
  const total = subtotal + serviceFee + deliveryFee;
  return { subtotal, serviceFee, deliveryFee, total };
}

// ---------- Main Component ----------
export default function BookingPage() {
  const { id } = useParams<{ id: string }>();
  const [selectedServices, setSelectedServices] = useState<Service[]>([]);
  const [specialInstructions, setSpecialInstructions] = useState('');

  const { data: shop, isLoading: shopLoading } = useQuery({
    queryKey: ['shop', id],
    queryFn: () => fetchShop(id),
    enabled: !!id,
  });

  const orderSummary = useOrderSummary(selectedServices);
  const { mutate: createBooking, isPending } = useCreateBooking(setSelectedServices);

  const addService = (service: Omit<Service, 'quantity'>) => {
    setSelectedServices((prev) => {
      const existing = prev.find((s) => s.id === service.id);
      if (existing) {
        return prev.map((s) =>
          s.id === service.id ? { ...s, quantity: s.quantity + 1 } : s
        );
      }
      return [...prev, { ...service, quantity: 1 }];
    });
  };

  const removeService = (serviceId: string) => {
    setSelectedServices((prev) =>
      prev
        .map((s) =>
          s.id === serviceId && s.quantity > 0
            ? { ...s, quantity: s.quantity - 1 }
            : s
        )
        .filter((s) => s.quantity > 0)
    );
  };

  const handleConfirm = () => {
    if (!shop) return;
    createBooking({
      shopId: shop.id,
      services: selectedServices,
      instructions: specialInstructions,
      total: orderSummary.total,
    });
  };

  if (shopLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <p className="text-gray-500">Loading shop details...</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <div className="flex-1">
        <div className="flex flex-col xl:flex-row gap-6 p-4 mx-auto">
          {/* Left Column */}
          <div className="flex-1">
            {/* Header */}
            <div className="flex items-center gap-4">
              <Link
                href={`/customer/shops/${shop?.id}`}
                passHref
                className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4 transition-colors"
              >
                <ArrowLeftIcon className="w-4 h-4" />
                <span className="text-sm">Back to {shop?.name}</span>
              </Link>
            </div>

            <div className="space-y-1 mb-6">
              <h1 className="text-xl font-bold text-gray-900">Book a Service</h1>
              <div className="flex items-center gap-2 text-gray-600">
                <MapPin className="w-4 h-4" />
                <span>{shop?.name}</span>
              </div>
              <p className="text-sm text-gray-500">{shop?.address}</p>
            </div>

            {/* Select Services */}
            <Card>
              <CardContent className="p-6">
                <h2 className="text-xl font-semibold mb-6">Select Services</h2>
                <div className="space-y-4">
                  {shop?.services.map((service: any) => {
                    const selected = selectedServices.find((s) => s.id === service.id);
                    const quantity = selected?.quantity || 0;

                    return (
                      <div
                        key={service.id}
                        className="flex flex-col sm:flex-row sm:items-center justify-between p-4 border border-gray-200 rounded-lg hover:border-purple-300 transition-colors"
                      >
                        <div className="flex-1 mb-3 sm:mb-0">
                          <h3 className="font-medium text-gray-900 text-sm">{service.name}</h3>
                          <p className="text-sm text-gray-600 mt-1">{service.description}</p>
                        </div>

                        <div className="flex items-center justify-between sm:justify-end gap-4 pt-2 sm:pt-0 border-t sm:border-t-0 border-gray-100 sm:border-none">
                          <div className="text-right">
                            <div className="font-semibold text-gray-900">₱{service.price.toFixed(2)}</div>
                            <div className="text-xs text-gray-500">{service.unit}</div>
                          </div>

                          <div className="flex items-center gap-2">
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              aria-label={`Decrease ${service.name} quantity`}
                              onClick={() => removeService(service.id)}
                              disabled={quantity === 0}
                              className="w-8 h-8 p-0"
                            >
                              <Minus className="w-3 h-3" aria-hidden="true" />
                            </Button>
                            <span className="w-8 text-center font-medium" aria-live="polite">{quantity}</span>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              aria-label={`Increase ${service.name} quantity`}
                              onClick={() => addService(service)}
                              className="w-8 h-8 p-0"
                            >
                              <Plus className="w-3 h-3" aria-hidden="true" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            {/* Special Instructions */}
            <Card className="mt-6">
              <CardContent className="p-6">
                <h2 className="text-xl font-semibold mb-6">Special Instructions</h2>
                <div>
                  <Label htmlFor="instructions" className="text-sm text-gray-600">
                    Notes for the laundry shop
                  </Label>
                  <Textarea
                    id="instructions"
                    placeholder="E.g., Use fragrance-free detergent, specific stain removal instructions, etc."
                    value={specialInstructions}
                    onChange={(e) => setSpecialInstructions(e.target.value)}
                    className="mt-2 min-h-[100px]"
                  />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Summary */}
          <div className="w-full xl:w-80">
            <Card className="sticky top-6">
              <CardContent className="p-6">
                <h2 className="text-xl font-semibold mb-6">Summary</h2>

                {selectedServices.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-gray-500 mb-2">No services selected yet</p>
                    <p className="text-sm text-gray-400">Add services from the list on the left</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {/* Selected Services */}
                    <div className="space-y-3">
                      {selectedServices.map((service) => (
                        <div key={service.id} className="flex justify-between items-center">
                          <div>
                            <p className="font-medium text-sm">{service.name}</p>
                            <p className="text-xs text-gray-500">
                              {service.quantity} × ₱{service.price.toFixed(2)}
                            </p>
                          </div>
                          <p className="font-medium">
                            ₱{(service.price * service.quantity).toFixed(2)}
                          </p>
                        </div>
                      ))}
                    </div>

                    <hr className="my-4" />

                    {/* Pricing Breakdown */}
                    <div className="space-y-3">
                      <div className="flex items-center justify-between font-semibold text-lg">
                        <div className="flex items-center gap-2">
                          <span>Estimated Total</span>
                          <TooltipProvider>
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <Info />
                              </TooltipTrigger>
                              <TooltipContent className="max-w-xs text-sm">
                                This is just an estimated price. The shop owner will update it once they accept your booking.
                              </TooltipContent>
                            </Tooltip>
                          </TooltipProvider>
                        </div>
                        <span>₱{orderSummary.total.toFixed(2)}</span>
                      </div>
                    </div>

                    <Button
                      variant="brandPurple"
                      className="w-full mt-6"
                      size="lg"
                      disabled={!shop || selectedServices.length === 0 || isPending}
                      onClick={handleConfirm}
                    >
                      {isPending ? 'Submitting...' : 'Confirm Booking'}
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
