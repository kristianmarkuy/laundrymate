"use client";

import { MapContainer, TileLayer, Marker, useMapEvents, Popup } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useEffect, useState } from "react";
import ServiceCard from "./ServiceCard";
import Image from "next/image";
import PlaceHolderImg from "@/public/images/jumbo-placeholder.jpg"

const customIcon = L.icon({
  iconUrl: "/images/map-pin.png",   // your uploaded image
  iconSize: [42, 42],
  iconAnchor: [21, 42],
  popupAnchor: [0, -32],
});

type Service = {
  id: string;
  name: string;
  category: string;
  price: number;
  unit: string;
}

type Shop = {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  address: string;
  openingHours: string;
  services: Service[];
};

export default function ShopMap({
  position,
  setPosition,
  editable,
  shops,
}: {
  position: [number, number] | null;
  setPosition: (pos: [number, number]) => void;
  editable: boolean;
  shops: Shop[];
}) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  function LocationPicker() {
    useMapEvents({
      click(e) {
        if (editable) {
          setPosition([e.latlng.lat, e.latlng.lng]);
        }
      },
    });
    return position ? <Marker position={position} icon={customIcon} /> : null;
  }

  // const validShops = shops.filter((shop) => shop.name?.trim());
  const validShops = shops.filter(
  (shop) =>
    shop.name?.trim() &&
    typeof shop.latitude === "number" &&
    typeof shop.longitude === "number"
);

  if (!mounted) return null;

  return (
    <MapContainer
      center={position ?? [12.0685024, 124.5908124]}
      zoom={13}
      className="w-full h-full"
    >
      <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

      {position && <Marker position={position} icon={customIcon} />}

      {/* Show all shops */}
      {validShops.map((shop) => (
        <Marker
          key={shop.id}
          position={[shop.latitude, shop.longitude]}
          icon={customIcon}
        >
          <Popup className="m-0 p-0" closeButton={false} >
            <div>
              <Image src={PlaceHolderImg} alt="laundry-mate" className="relative rounded-lg mb-4 mt-4"/>
              <ServiceCard title={shop.name} address={shop.address} hours={shop.openingHours} services={shop.services} id={shop.id} />
            </div>
          </Popup>
        </Marker>
      ))}

      {editable && <LocationPicker />}
    </MapContainer>
  );
}
