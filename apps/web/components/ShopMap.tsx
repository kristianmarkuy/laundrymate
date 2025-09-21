"use client";

import { MapContainer, TileLayer, Marker, useMapEvents, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { useEffect, useState } from "react";
import ServiceCard from "./ServiceCard";
import Image from "next/image";
import PlaceHolderImg from "@/public/images/jumbo-placeholder.jpg";

const customIcon = L.icon({
  iconUrl: "/images/map-pin.png",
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
};

type Shop = {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  address: string;
  openingHours: string;
  services: Service[];
  url?: string;
};

export default function ShopMap({
  position,
  setPosition,
  setAddress,
  editable,
  shops,
  center
}: {
  center: [number, number] | null;
  position: [number, number] | null;
  setPosition: (pos: [number, number]) => void; // ✅ simpler
  setAddress: (address: string) => void;
  editable: boolean;
  shops: Shop[];
}) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  async function fetchAddress(lat: number, lng: number) {
    try {
      const res = await fetch(`/api/geocode?lat=${lat}&lng=${lng}`);
      const data = await res.json();

      if (data?.address) {
        setAddress(data.address);
      }

      console.log("Geocoded Address:", data.address);
      console.log("Barangay:", data.barangay);
    } catch (err) {
      console.error("Geocoding failed:", err);
    }
  }

  function LocationPicker() {
    useMapEvents({
      click(e) {
        if (editable) {
          const newPos: [number, number] = [e.latlng.lat, e.latlng.lng];
          setPosition(newPos);
          fetchAddress(newPos[0], newPos[1]); // ✅ single fetch
        }
      },
    });
    return position ? <Marker position={position} icon={customIcon} /> : null;
  }

function Recenter({ center }: { center: [number, number] | null }) {
  const map = useMap();

  useEffect(() => {
    if (center) {
      map.flyTo(center, map.getZoom(), { duration: 0.5 });
    }
  }, [center, map]);

  return null;
}


  const validShops = shops.filter(
    (shop) =>
      shop.name?.trim() &&
      typeof shop.latitude === "number" &&
      typeof shop.longitude === "number"
  );

  if (!mounted) return null;

  return (
    <MapContainer
      center={center ?? [12.0685024, 124.5908124]}
      zoom={30}
      className="w-full h-full"
    >
      <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
      <Recenter center={center} />
      {position && <Marker position={position} icon={customIcon} />}

      {validShops.map((shop) => (
        <Marker
          key={shop.id}
          position={[shop.latitude, shop.longitude]}
          icon={customIcon}
        >
          <Popup className="m-0 p-0" closeButton={false}>
            <div>
              <Image
                src={shop.url ? shop.url : PlaceHolderImg}
                alt="laundry-mate"
                className={`relative rounded-lg mb-4 mt-4 mx-aut ${shop.url ? `object-contain` : `object-cover`} w-full h-48`}
                width={100}
                height={100}
              />
              <ServiceCard
                title={shop.name}
                address={shop.address}
                hours={shop.openingHours}
                services={shop.services}
                id={shop.id}
              />
            </div>
          </Popup>
        </Marker>
      ))}

      {editable && <LocationPicker />}
    </MapContainer>
  );
}
