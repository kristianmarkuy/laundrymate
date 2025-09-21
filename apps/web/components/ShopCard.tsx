import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Star, MapPin, Clock } from "lucide-react";
import Image from "next/image";
import placeholderImage from "@/public/images/jumbo-placeholder.jpg"
import Link from "next/link";


interface Service {
  id: string;
  name: string;
}
interface ShopCardProps {
  shop: {
    id: string;
    name: string;
    url?: string;
    address: string;
    openingHours: string;
    services: Service[];
  };
}

const ShopCard: React.FC<ShopCardProps> = ({ shop }) => {
  if (!shop.name) return null
  return (
    <Card className="overflow-hidden hover:shadow-lg transition-shadow duration-300">
      <div className="relative">
        <Image 
          src={shop.url ? shop.url : placeholderImage} 
          alt={shop.name}
          className={`w-full h-48 ${shop.url ? `object-contain` : `object-cover`} bg-gray-100`}
          width={100}
          height={100}
          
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
            {/* <span className="text-sm text-gray-500">{shop?.reviews}</span> */}
          </div>
        </div>
        
        <div className="flex items-start space-x-2 mb-2">
          <MapPin className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
          <p className="text-sm text-gray-600">{shop?.address}</p>
        </div>
        
        <div className="flex items-center space-x-2 mb-4">
          <Clock className="h-4 w-4 text-green-600" />
          <p className="text-sm text-gray-600">{shop?.openingHours}</p>
        </div>
        
        <div className="flex flex-wrap gap-2 mb-4">
          {shop.services?.map((service, index) => (
            <span 
              key={index}
              className="text-xs px-2 py-1 bg-gray-100 text-gray-700 rounded-sm font-semibold"
            >
              {service.name}
            </span>
          ))}
        </div>
        
        <div className="flex items-center justify-between">
          <Link href={`/customer/shops/${shop.id}`} passHref>
            <Button 
              variant="outline" 
              size="sm"
              className="text-gray-600 border-gray-300 hover:bg-gray-50"
            >
              View Services
            </Button>
          </Link>
          <Link href={`/customer/shops/${shop.id}/bookings`} passHref>
            <Button 
              size="sm"
              className="bg-purple-600 hover:bg-purple-700 text-white"
              >
              Book Now
            </Button>
            </Link>
        </div>
      </CardContent>
    </Card>
  );
};

export default ShopCard;
