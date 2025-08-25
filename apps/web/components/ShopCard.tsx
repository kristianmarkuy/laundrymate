import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Star, MapPin, Clock } from "lucide-react";
import Image from "next/image";

interface ShopCardProps {
  shop: {
    name: string;
    image: string;
    rating: number;
    reviews: number;
    address: string;
    openingHours: string;
    services: string[];
  };
}

const placeholderImage = "https://images.pexels.com/photos/5591581/pexels-photo-5591581.jpeg?auto=compress&cs=tinysrgb&w=400"

const ShopCard: React.FC<ShopCardProps> = ({ shop }) => {
  return (
    <Card className="overflow-hidden hover:shadow-lg transition-shadow duration-300">
      <div className="relative">
        <img 
          src={shop.image ? shop.image : placeholderImage} 
          alt={shop.name}
          className="w-full h-48 object-cover"
        />

        <Image src={""} alt={""}        
        />
      </div>
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-2">
          <h3 className="font-semibold text-gray-900 text-lg">{shop?.name}</h3>
          <div className="flex items-center space-x-1">
            {/* <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" /> */}
            {/* <span className="text-sm font-medium text-gray-900">{shop?.rating}</span> */}
            <span className="text-sm text-gray-500">{shop?.reviews}</span>
          </div>
        </div>
        
        <div className="flex items-start space-x-2 mb-2">
          <MapPin className="h-4 w-4 text-gray-400 mt-0.5 flex-shrink-0" />
          <p className="text-sm text-gray-600">{shop?.address}</p>
        </div>
        
        <div className="flex items-center space-x-2 mb-4">
          <Clock className="h-4 w-4 text-gray-400" />
          <p className="text-sm text-gray-600">{shop?.openingHours}</p>
        </div>
        
        <div className="flex flex-wrap gap-2 mb-4">
          {shop.services?.map((service, index) => (
            <span 
              key={index}
              className="text-xs px-2 py-1 bg-gray-100 text-gray-700 rounded-full"
            >
              {service}
            </span>
          ))}
        </div>
        
        <div className="flex items-center justify-between">
          <Button 
            variant="outline" 
            size="sm"
            className="text-gray-600 border-gray-300 hover:bg-gray-50"
          >
            View Services
          </Button>
          <Button 
            size="sm"
            className="bg-purple-600 hover:bg-purple-700 text-white"
          >
            Book Now
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default ShopCard;
