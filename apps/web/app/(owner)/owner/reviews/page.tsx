"use client";

import React, { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import ReviewCard from "@/components/ReviewCard";
import FilterBar from "@/components/FilterBar";
import ReviewsHeader from "@/components/ReviewsHeader";
import Loader from "@/components/Loader";

interface Review {
  id: string;
  rating: number;
  comment: string | null;
  createdAt: string;
  customer: {
    firstName: string;
    lastName: string;
  };
}

function ReviewsPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedRating, setSelectedRating] = useState<number | null>(null);
  const [sortBy, setSortBy] = useState("newest");

  // ✅ Fetch owner's shop (with nested reviews)
  const { data, isLoading } = useQuery<{
    laundryShop: {
      id: string;
      name: string;
      averageRating: number;
      reviewCount: number;
      Review: Review[];
    };
  }>({
    queryKey: ["shopReviews"],
    queryFn: async () => {
      const res = await fetch(`/api/shopReviews`);
      if (!res.ok) throw new Error("Failed to fetch reviews");
      return res.json();
    },
  });

  const reviews = data?.laundryShop?.Review || [];
  const totalReviews = data?.laundryShop?.reviewCount || 0;
  const averageRating = data?.laundryShop?.averageRating || 0;

  const ratingDistribution = reviews.reduce((acc, review) => {
    acc[review.rating] = (acc[review.rating] || 0) + 1;
    return acc;
  }, {} as { [key: number]: number });

  const filteredAndSortedReviews = useMemo(() => {
    let filtered = reviews.filter((review) => {
      const fullName = `${review.customer.firstName} ${review.customer.lastName}`;
      const matchesSearch =
        fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (review.comment || "").toLowerCase().includes(searchTerm.toLowerCase());

      const matchesRating =
        selectedRating === null || review.rating === selectedRating;

      return matchesSearch && matchesRating;
    });

    filtered.sort((a, b) => {
      switch (sortBy) {
        case "newest":
          return (
            new Date(b.createdAt).getTime() -
            new Date(a.createdAt).getTime()
          );
        case "oldest":
          return (
            new Date(a.createdAt).getTime() -
            new Date(b.createdAt).getTime()
          );
        case "highest":
          return b.rating - a.rating;
        case "lowest":
          return a.rating - b.rating;
        default:
          return 0;
      }
    });

    return filtered;
  }, [reviews, searchTerm, selectedRating, sortBy]);

  if (isLoading) return (
      <div className="flex items-center justify-center h-[calc(100vh-64px)] bg-gray-50">
        <Loader />
      </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <div className=" mx-auto px-4 py-8">
        {/* Header */}
        <ReviewsHeader
          totalReviews={totalReviews}
          averageRating={averageRating}
          ratingDistribution={ratingDistribution}
        />

        {/* Filter Bar */}
        <FilterBar
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          selectedRating={selectedRating}
          onRatingChange={setSelectedRating}
          sortBy={sortBy}
          onSortChange={setSortBy}
        />

        {/* Reviews List */}
        {filteredAndSortedReviews.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredAndSortedReviews.map((review) => (
              <ReviewCard
                key={review.id}
                review={{
                  id: review.id,
                  userName: `${review.customer.firstName} ${review.customer.lastName}`,
                  userInitials:
                    review.customer.firstName[0] +
                    review.customer.lastName[0],
                  rating: review.rating,
                  date: review.createdAt,
                  title: "",
                  content: review.comment || "",
                  helpful: 0,
                  verified: true,
                }}
              />
            ))}
          </div>
        ) : (
          <p className="text-gray-500">No reviews found</p>
        )}
      </div>
    </div>
  );
}

export default ReviewsPage;
