"use client";

import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Shirt, Bed, Sofa, Edit, Trash2, Plus } from "lucide-react";
import Loader from "@/components/Loader";
import { toast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import PageHeader from "@/components/PageHeader";
import { Skeleton } from "@/components/ui/skeleton";

interface Service {
  id: string | number;
  name: string;
  category: string;
  price: number;
  unit: string;
  description: string;
  shopId: string;
}

interface UserInfo {
  id: string;
  email: string;
  laundryShop?: { id: string; name: string };
}

// fetch user info
async function fetchUserInfo(): Promise<UserInfo> {
  const res = await fetch("/api/fetchUserInfo");
  if (!res.ok) throw new Error("Failed to fetch user info");
  return res.json();
}

// fetch services
async function fetchServices(shopId: string): Promise<Service[]> {
  const res = await fetch(`/api/services?shopId=${shopId}`);
  if (!res.ok) throw new Error("Failed to fetch services");
  return res.json();
}

export default function LaundryServices() {
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState<any>({
    name: "",
    category: "Clothing",
    price: "",
    unit: "",
    description: "",
  });
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | number | null>(null);

  const { data: user, isLoading: userLoading } = useQuery({
    queryKey: ["userInfo"],
    queryFn: fetchUserInfo,
  });

  const { data: services = [], isLoading: servicesLoading } = useQuery({
    queryKey: ["services", user?.laundryShop?.id],
    queryFn: () => fetchServices(user!.laundryShop!.id),
    enabled: !!user?.laundryShop?.id,
  });

  const addService = useMutation({
    mutationFn: async (newService: Partial<Service>) => {
      const res = await fetch("/api/services", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...newService, shopId: user?.laundryShop?.id }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error || "Failed to add service");
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["services", user?.laundryShop?.id],
      });
      toast({ title: "Service added successfully", description: "The service has been added.", duration: 2000 });

    },
    onError: (err: any) =>
      toast({
        variant: "destructive",
        title: "Adding Service Failed",
        description: err.message,
        duration: 2000,
      }),
  });

  const editService = useMutation({
    mutationFn: async ({ id, updates }: { id: string | number; updates: Partial<Service> }) => {
      const res = await fetch("/api/services", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, ...updates }),
      });
      return res.json();
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["services", user?.laundryShop?.id] }),
  });

  const deleteService = useMutation({
    mutationFn: async (id: string | number) => {
      await fetch("/api/services", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["services", user?.laundryShop?.id] }),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.price || !formData.unit) return;

    if (editingId) {
      editService.mutate({ id: editingId, updates: { ...formData, price: Number(formData.price) } });
    } else {
      addService.mutate({ ...formData, price: Number(formData.price) });
    }

    setFormData({ name: "", category: "Clothing", price: "", unit: "", description: "" });
    setEditingId(null);
    setShowForm(false);
  };

  const categoryIcons: any = {
    Clothing: <Shirt className="w-6 h-6 text-blue-700" />,
    Beddings: <Bed className="w-6 h-6 text-green-700" />,
    Textiles: <Sofa className="w-6 h-6 text-purple-700" />,
  };

  const loadingAny = userLoading || servicesLoading;

  return (
    <div className="mx-auto bg-gray-50 min-h-screen">
      <PageHeader headerLabel="Services" subHeaderLabel="Manage your laundry services" />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 p-4">
        {loadingAny ? (
          <>
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="bg-white shadow-md rounded-2xl p-4 sm:p-5 flex flex-col justify-between border"
              >
                <div className="flex justify-between items-start">
                  <div className="space-y-2">
                    <Skeleton className="h-5 w-32 rounded-sm" />
                    <Skeleton className="h-4 w-20 rounded-sm" />
                  </div>
                  <Skeleton className="w-10 h-10 rounded-full" />
                </div>

                <div className="mt-4">
                  <Skeleton className="h-7 w-24 mb-1 rounded-sm" />
                  <Skeleton className="h-4 w-16" />
                </div>

                <div className="flex gap-2 mt-6">
                  <Skeleton className="h-8 w-20 rounded-lg" />
                  <Skeleton className="h-8 w-20 rounded-lg" />
                </div>
              </div>
            ))}
          </>
        ) : !user?.laundryShop?.id ? (
          <div className="col-span-full flex items-center justify-center">
            <div className="rounded-2xl bg-white shadow-lg p-6 sm:p-8 text-center w-full max-w-md">
              <h2 className="text-xl sm:text-2xl font-semibold mb-3 sm:mb-4 text-gray-800">
                No Shop Found
              </h2>
              <p className="text-gray-600 mb-4 sm:mb-6">
                Please update your shop details in your profile before adding services.
              </p>
              <Link href="/owner/profile">
                <Button className="w-full sm:w-auto bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-6 sm:px-8 py-2 rounded-lg font-medium transition-colors">
                  Go to Profile
                </Button>
              </Link>
            </div>
          </div>
        ) : (
          services.map((service) => (
            <div
              key={service.id}
              className="bg-white shadow-md rounded-2xl p-4 sm:p-5 flex flex-col justify-between border hover:shadow-xl hover:scale-[1.02] transition-transform"
            >
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-base sm:text-lg font-semibold text-gray-800">
                    {service.name}
                  </h3>
                  <span
                    className={`inline-block mt-1 px-2 py-0.5 text-xs rounded-full 
                      ${
                        service.category === "Clothing"
                          ? "bg-blue-100 text-blue-700"
                          : service.category === "Beddings"
                          ? "bg-green-100 text-green-700"
                          : "bg-purple-100 text-purple-700"
                      }`}
                  >
                    {service.category}
                  </span>
                </div>
                <div className="p-2 bg-gray-100 rounded-full">
                  {categoryIcons[service.category]}
                </div>
              </div>

              <p className="text-xl sm:text-2xl font-bold mt-3 sm:mt-4 text-gray-900">
                ₱{service.price}{" "}
                <span className="text-sm font-normal text-gray-500">{service.unit}</span>
              </p>

              <div className="flex flex-wrap gap-2 mt-4">
                <button
                  onClick={() => {
                    setEditingId(service.id);
                    setFormData({
                      name: service.name,
                      category: service.category,
                      price: String(service.price),
                      unit: service.unit,
                      description: service.description,
                    });
                    setShowForm(true);
                  }}
                  className="flex items-center space-x-1 px-3 py-1 bg-yellow-100 text-yellow-700 rounded-lg hover:bg-yellow-200 text-sm"
                >
                  <Edit className="w-4 h-4" />
                  <span>Edit</span>
                </button>
                <button
                  onClick={() => deleteService.mutate(service.id)}
                  className="flex items-center space-x-1 px-3 py-1 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 text-sm"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Delete</span>
                </button>
              </div>
            </div>
          ))
        )}

        {/* Add Service Card */}
        {user?.laundryShop?.id &&         
        <div
          className="bg-gray-100 border-dashed border-2 border-gray-300 rounded-2xl flex flex-col justify-center items-center cursor-pointer hover:bg-gray-200 transition p-6"
          onClick={() => {
            setFormData({ name: "", category: "Clothing", price: "", unit: "", description: "" });
            setEditingId(null);
            setShowForm(true);
          }}
        >
          <Plus className="w-8 sm:w-10 h-8 sm:h-10 text-gray-500" />
          <p className="text-gray-600 font-medium mt-2 text-sm sm:text-base">Add Service</p>
        </div>}

      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="mt-6 sm:mt-8 p-5 sm:p-6 bg-white rounded-2xl shadow-lg space-y-4 sm:space-y-5 max-w-lg mx-auto border"
        >
          <h3 className="text-lg sm:text-xl font-semibold mb-2 sm:mb-4 text-gray-800">
            {editingId ? "Edit Service" : "Add Service"}
          </h3>

          {["name", "price", "unit", "description"].map((field) => (
            <div key={field}>
              <label className="block text-sm font-medium text-gray-600 mb-1 capitalize">
                {field}
              </label>
              <input
                type={field === "price" ? "number" : "text"}
                placeholder={field === "price" ? "₱" : `Enter ${field}`}
                value={formData[field]}
                onChange={(e) => setFormData({ ...formData, [field]: e.target.value })}
                className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-400 text-sm sm:text-base"
              />
            </div>
          ))}

          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Category</label>
            <select
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-400 bg-white text-sm sm:text-base"
            >
              <option value="Clothing">Clothing</option>
              <option value="Beddings">Beddings</option>
              <option value="Textiles">Textiles</option>
            </select>
          </div>

          <div className="flex justify-end gap-2 sm:gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                setShowForm(false);
                setEditingId(null);
              }}
              className="px-3 sm:px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300 text-sm sm:text-base"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-3 sm:px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 text-sm sm:text-base"
            >
              {editingId ? "Update" : "Add"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
