"use client";

import React from "react";
import { MapPin, Clock, ArrowRight } from "lucide-react";
import { Button } from "./ui/button";
import Link from "next/link";

interface Service {
  id: string;
  name: string;
  category: string;
  price: number;
  unit: string;
}

interface ServiceCardProps {
  id: string;        // shop id
  title: string;       // shop name
  address: string;     // shop address
  hours: string;       // opening hours
  services: Service[]; // array of service objects
}

const ServiceCard: React.FC<ServiceCardProps> = ({
  id,
  title,
  address,
  hours,
  services,
}) => {

  return (
    <div className="overflow-hidden bg-white">
      {/* Title */}
      <h2 className="text-lg font-bold text-gray-900 mb-2">{title}</h2>

      {/* Location */}
      <div className="flex items-center text-gray-600 mb-2">
        <MapPin className="w-4 h-4 mr-2 text-blue-600" />
        <span className="text-xs">{address}</span>
      </div>

      {/* Hours */}
      <div className="flex items-center text-gray-600 mb-2">
        <Clock className="w-4 h-4 mr-2 text-green-600" />
        <span className="text-xs">{hours}</span>
      </div>

      {/* Services */}
      <div className="flex flex-wrap gap-3 mb-4">
        {services?.map((service) => (
          <span
            key={service.id}
            className="px-3 py-2 bg-gray-50 rounded-lg text-sm"
          >
            {service.name}
          </span>
        ))}
      </div>

      {/* Buttons */}
      <div className="flex gap-3">
        <Button asChild variant="outline" className="flex-1 py-1 px-3 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors duration-200 text-sm">
          <Link href={`/customer/shops/${id}`}>View Shop</Link>
        </Button>
        <Button asChild variant="brandPurple" className="flex-1 py-1 px-3 rounded-lg text-sm">
          <Link href={`/customer/shops/${id}/bookings`}>
            Book Now
            <ArrowRight className="w-4 h-4 ml-1" />
          </Link>
        </Button>
      </div>
    </div>
  );
};

export default ServiceCard;
