"use client";

import React, { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  MapPinIcon,
  ClockIcon,
  ArrowLeftIcon,
  Star,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import { Card, CardContent } from "@/components/ui/card";
import Loader from "@/components/Loader";
import LaundryBanner from "@/public/images/jumbo-placeholder.jpg";
import Link from "next/link";
import { toast } from "@/hooks/use-toast";

// Fetch shop details
async function fetchShop(id: string) {
  const res = await fetch(`/api/shop/${id}`);
  if (!res.ok) throw new Error("Failed to fetch shop");
  return res.json();
}

// Fetch reviews
async function fetchReviews(shopId: string) {
  const res = await fetch(`/api/review?shopId=${shopId}`);
  if (!res.ok) throw new Error("Failed to fetch reviews");
  return res.json();
}

// Post review
async function createReview(data: {
  shopId: string;
  rating: number;
  comment: string;
}) {
  const res = await fetch(`/api/review`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

  if (!res.ok) {
    const error = await res.json();
    throw new Error(error.error || "Failed to post review");
  }

  return res.json();
}

export default function ShopPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();

  const { data: shop, isLoading, isError } = useQuery({
    queryKey: ["shop", id],
    queryFn: () => fetchShop(id),
    enabled: !!id,
  });

  const { data: reviews = [] } = useQuery({
    queryKey: ["reviews", id],
    queryFn: () => fetchReviews(id),
    enabled: !!id,
  });

  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");

  const reviewMutation = useMutation({
    mutationFn: createReview,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["reviews", id] });
      queryClient.invalidateQueries({ queryKey: ["shop", id] });
      setRating(0);
      setComment("");
      toast({ title: "Review submitted", description: "Thank you for your feedback!" });
    },
  });

  return (
    <div className="min-h-screen bg-gray-50">
      {
        isLoading ? (
          <div className="flex justify-center items-center h-[calc(100vh-64px)] bg-gray-50">
            <Loader />
          </div>
        ) : isError ? (
          <p className="p-4 text-red-500 flex justify-center bg-gray-50">
            Failed to load shop data.
          </p>
        ) : (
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
                  <div className="relative h-48 lg:h-64 rounded-2xl overflow-hidden bg-gradient-to-r from-purple-200 to-blue-200">
                    <Image
                      src={shop.url ? shop.url : LaundryBanner}
                      alt={shop.name}
                      className={`w-full h-full ${shop.url ? `object-contain` : `object-cover`} `}
                      width={800}
                      height={400}
                    />
                    {/* <div className="absolute inset-0 bg-gradient-to-r from-purple-200 to-transparent" /> */}
                  </div>
                </div>

                {/* Shop Info */}
                <div className="space-y-4">
                  <h2 className="text-xl lg:text-3xl font-bold text-gray-900">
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
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-10">
                {shop.services?.map((service: any) => (
                  <Card
                    key={service.id}
                    className="group hover:shadow-lg transition-all duration-300 border-0 shadow-sm overflow-hidden"
                  >
                    <CardContent className="p-6">
                      <div className="flex justify-between items-start mb-3">
                        <h3 className="text-lg font-semibold text-gray-900">
                          {service.name}
                        </h3>
                        <div className="text-right">
                          <div className="text-xl font-bold text-purple-600">
                            ₱ {service.price}
                          </div>
                          <div className="text-sm italic text-gray-500">
                            per {service.unit}
                          </div>
                        </div>
                      </div>
                      <p className="text-gray-600 text-sm leading-relaxed">
                        {service.category}
                      </p>
                    </CardContent>
                  </Card>
                ))}
              </div>

              <div className="mt-10">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  Reviews ({reviews.length})
                </h3>

                {/* Average Rating */}
                <div className="flex items-center mb-6">
                  <div className="flex text-yellow-500">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`w-5 h-5 ${
                          i < Math.round(shop.averageRating || 0)
                            ? "fill-yellow-400"
                            : "fill-gray-200"
                        }`}
                      />
                    ))}
                  </div>
                  <span className="ml-2 text-gray-700">
                    {shop.averageRating?.toFixed(1) || "0.0"} / 5
                  </span>
                </div>

                {/* Write Review Form */}
                <div className="mb-8 p-4 border rounded-lg bg-white">
                  <h4 className="font-medium mb-2">Write a Review</h4>
                  <div className="flex gap-2 mb-3">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`w-6 h-6 cursor-pointer ${
                          i < rating
                            ? "fill-yellow-400 text-yellow-500"
                            : "fill-gray-200 text-gray-400"
                        }`}
                        onClick={() => setRating(i + 1)}
                      />
                    ))}
                  </div>
                  <textarea
                    className="w-full border rounded p-2 text-sm mb-3"
                    rows={3}
                    placeholder="Share your experience..."
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                  />
                  <Button
                    disabled={reviewMutation.isPending}
                    onClick={() =>
                      reviewMutation.mutate({ shopId: id, rating, comment })
                    }
                  >
                    {reviewMutation.isPending ? "Submitting..." : "Submit Review"}
                  </Button>
                  {reviewMutation.isError && (
                    <p className="text-red-500 text-sm mt-2">
                      {(reviewMutation.error as Error).message}
                    </p>
                  )}
                </div>

                {/* Review List */}
                <div className="space-y-4">
                  {reviews.length === 0 && (
                    <p className="text-sm text-gray-500">
                      No reviews yet. Be the first to review this shop!
                    </p>
                  )}
                  {reviews.map((rev: any) => (
                    <div
                      key={rev.id}
                      className="p-4 border rounded-lg bg-white shadow-sm"
                    >
                      <div className="flex items-center mb-1">
                        <span className="font-medium text-gray-800">
                          {rev.customer.firstName}
                        </span>
                        <span className="ml-2 text-xs text-gray-500">
                          {new Date(rev.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <div className="flex text-yellow-500 mb-1">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className={`w-4 h-4 ${
                              i < rev.rating ? "fill-yellow-400" : "fill-gray-200"
                            }`}
                          />
                        ))}
                      </div>
                      <p className="text-gray-700 text-sm">{rev.comment}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Sidebar - Booking */}
            <div className="w-full lg:w-80 border-gray-200 p-6">
              <div className="sticky top-6 bg-white p-6 shadow-lg rounded-lg">
                <h3 className="text-xl font-semibold text-gray-900 mb-4">
                  Book a Service
                </h3>
                <p className="text-gray-600 text-sm mb-6 leading-relaxed">
                  Ready to order? Choose your services now!
                </p>
                <Link
                  href={`/customer/shops/${shop.id}/bookings`}
                  passHref
                  className="flex-1"
                >
                  <Button className="w-full bg-purple-600 hover:bg-purple-700 text-white py-3 text-base font-medium transition-colors duration-200">
                    Start Booking
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        )}
    </div>
  );
}
