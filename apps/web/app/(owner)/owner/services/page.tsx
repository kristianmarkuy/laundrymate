"use client";

import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Shirt, Bed, Home, Edit, Trash2, Plus, Sofa } from "lucide-react";
import Loader from "@/components/Loader";
import { toast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import Link from "next/link";

interface Service {
  id: string | number;
  name: string;
  category: string;
  price: number;
  unit: string;
  description: string
  shopId: string;
  createdAt?: string;
  updatedAt?: string;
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

// fetch services by shopId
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
    description: ""
  });
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | number | null>(null);

  // 1. Get logged-in user
  const { data: user } = useQuery({
    queryKey: ["userInfo"],
    queryFn: fetchUserInfo,
  });

  // 2. Fetch services only if shopId exists
  const { data: services = [], isLoading } = useQuery({
    queryKey: ["services", user?.laundryShop?.id],
    queryFn: () => fetchServices(user!.laundryShop!.id),
    enabled: !!user?.laundryShop?.id,
  });

  // 3. Mutations
  const addService = useMutation({
    mutationFn: async (newService: Partial<Service>) => {
      const res = await fetch("/api/services", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...newService, shopId: user?.laundryShop?.id }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data?.error || "Failed to add service");
      }

      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["services", user?.laundryShop?.id],
      });
      toast({
        title: "Service added successfully",
      });
    },
    onError: (err: any) => {
      toast({
        variant: "destructive",
        title: "Adding Service Failed",
        description: err.message,
      });
    },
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

  // 4. Form Submit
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

  if (isLoading) {
    return <Loader />;
  }

  if (!user?.laundryShop?.id) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <div className="rounded-2xl bg-white shadow-lg p-8 text-center max-w-md">
          <h2 className="text-2xl font-semibold mb-4 text-gray-800">
            No Shop Found
          </h2>
          <p className="text-gray-600 mb-6">
            Please update your shop details in your profile before adding services.
          </p>
          <Link
            href="/owner/profile"
          >
            <Button className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-8 py-2 rounded-lg font-medium transition-colors">
              Go to Profile
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
<div className="p-8 mx-auto bg-gray-50 min-h-screen">
  <h2 className="text-3xl font-bold mb-8 text-gray-800">Services</h2>

  {/* Service Cards */}
  <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-8">
    {services.map((service) => (
      <div
        key={service.id}
        className="bg-white shadow-md rounded-2xl p-5 flex flex-col justify-between border hover:shadow-xl hover:scale-[1.02] transition-transform"
      >
        <div className="flex justify-between items-start">
          <div>
            <h3 className="text-lg font-semibold text-gray-800">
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

        <p className="text-2xl font-bold mt-4 text-gray-900">
          ₱{service.price}{" "}
          <span className="text-sm font-normal text-gray-500">
            {service.unit}
          </span>
        </p>

        <div className="flex space-x-3 mt-5">
          <button
            onClick={() => {
              setEditingId(service.id);
              setFormData({
                name: service.name,
                category: service.category,
                price: String(service.price),
                unit: service.unit,
              });
              setShowForm(true);
            }}
            className="flex items-center space-x-1 px-3 py-1 bg-yellow-100 text-yellow-700 rounded-lg hover:bg-yellow-200"
          >
            <Edit className="w-4 h-4" />
            <span>Edit</span>
          </button>
          <button
            onClick={() => deleteService.mutate(service.id)}
            className="flex items-center space-x-1 px-3 py-1 bg-red-100 text-red-700 rounded-lg hover:bg-red-200"
          >
            <Trash2 className="w-4 h-4" />
            <span>Delete</span>
          </button>
        </div>
      </div>
    ))}

    {/* Add Service Card */}
    <div
      className="bg-gray-100 border-dashed border-2 border-gray-300 rounded-2xl flex flex-col justify-center items-center cursor-pointer hover:bg-gray-200 transition"
      onClick={() => {
        setFormData({ name: "", category: "Clothing", price: "", unit: "" });
        setEditingId(null);
        setShowForm(true);
      }}
    >
      <Plus className="w-10 h-10 text-gray-500" />
      <p className="text-gray-600 font-medium">Add Service</p>
    </div>
  </div>

  {/* Add/Edit Form */}
  {showForm && (
    <form
      onSubmit={handleSubmit}
      className="mt-8 p-6 bg-white rounded-2xl shadow-lg space-y-5 max-w-lg mx-auto border"
    >
      <h3 className="text-xl font-semibold mb-4 text-gray-800">
        {editingId ? "Edit Service" : "Add Service"}
      </h3>

      <div>
        <label className="block text-sm font-medium text-gray-600 mb-1">
          Service name
        </label>
        <input
          type="text"
          placeholder="e.g. Wash & Fold"
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-400"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-600 mb-1">
          Price
        </label>
        <input
          type="number"
          placeholder="₱"
          value={formData.price}
          onChange={(e) => setFormData({ ...formData, price: e.target.value })}
          className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-400"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-600 mb-1">
          Unit
        </label>
        <input
          type="text"
          placeholder="per kg, per piece..."
          value={formData.unit}
          onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
          className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-400"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-600 mb-1">
          Description
        </label>
        <input
          type="text"
          placeholder="Service description"
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-400"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-600 mb-1">
          Category
        </label>
        <div className="relative">
          <select
            value={formData.category}
            onChange={(e) =>
              setFormData({ ...formData, category: e.target.value })
            }
            className="w-full appearance-none p-2 pr-10 border rounded-lg focus:ring-2 focus:ring-blue-400 bg-white text-gray-700"
          >
            <option value="Clothing">Clothing</option>
            <option value="Beddings">Beddings</option>
            <option value="Textiles">Textiles</option>
          </select>
          {/* Custom arrow */}
          <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none">
            <svg
              className="w-4 h-4 text-gray-500"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        </div>
      </div>


      <div className="flex justify-end space-x-3 pt-2">
        <button
          type="button"
          onClick={() => {
            setShowForm(false);
            setEditingId(null);
          }}
          className="px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          {editingId ? "Update" : "Add"}
        </button>
      </div>
    </form>
  )}
</div>

  );
}
