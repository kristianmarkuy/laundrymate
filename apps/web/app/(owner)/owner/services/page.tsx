"use client";

import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Shirt, Bed, Sofa, Edit, Trash2, Plus } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import PageHeader from "@/components/PageHeader";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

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

async function fetchUserInfo(): Promise<UserInfo> {
  const res = await fetch("/api/fetchUserInfo");
  if (!res.ok) throw new Error("Failed to fetch user info");
  return res.json();
}

async function fetchServices(shopId: string): Promise<Service[]> {
  const res = await fetch(`/api/services?shopId=${shopId}`);
  if (!res.ok) throw new Error("Failed to fetch services");
  return res.json();
}

export default function LaundryServices() {
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState<Partial<Service>>({
    name: "",
    category: "Clothing",
    price: undefined,
    unit: "",
    description: "",
  });
  const [editingId, setEditingId] = useState<string | number | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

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
      toast({
        title: "Service added successfully",
        description: "Your new service has been saved.",
      });
      setIsModalOpen(false);
    },
    onError: (err: any) =>
      toast({
        variant: "destructive",
        title: "Adding Service Failed",
        description: err.message,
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
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["services", user?.laundryShop?.id] });
      toast({ title: "Service updated successfully" });
      setIsModalOpen(false);
    },
  });

  const deleteService = useMutation({
    mutationFn: async (id: string | number) => {
      await fetch("/api/services", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["services", user?.laundryShop?.id] });
      toast({ title: "Service deleted successfully" });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.price || !formData.unit) return;

    const payload = { ...formData, price: Number(formData.price) };

    if (editingId) {
      editService.mutate({ id: editingId, updates: payload });
    } else {
      addService.mutate(payload);
    }

    setFormData({ name: "", category: "Clothing", price: undefined, unit: "", description: "" });
    setEditingId(null);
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
          Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="bg-white shadow-md rounded-2xl p-4 sm:p-5 border flex flex-col justify-between"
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
          ))
        ) : !user?.laundryShop?.id ? (
          <div className="col-span-full flex justify-center items-center">
            <div className="bg-white p-6 rounded-2xl shadow-lg text-center max-w-md">
              <h2 className="text-xl font-semibold mb-3">No Shop Found</h2>
              <p className="text-gray-600 mb-5">
                Please complete your profile with your shop details first.
              </p>
              <Link href="/owner/profile">
                <Button>Go to Profile</Button>
              </Link>
            </div>
          </div>
        ) : (
          services.map((service) => (
            <div
              key={service.id}
              className="bg-white shadow-md rounded-2xl p-4 sm:p-5 border hover:shadow-xl hover:scale-[1.02] transition-transform"
            >
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-base sm:text-lg font-semibold text-gray-800">{service.name}</h3>
                  <span
                    className={`inline-block mt-1 px-2 py-0.5 text-xs rounded-full ${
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
                <div className="p-2 bg-gray-100 rounded-full">{categoryIcons[service.category]}</div>
              </div>

              <p className="text-xl font-bold mt-4 text-gray-900">
                ₱{service.price}{" "}
                <span className="text-sm font-normal text-gray-500">{service.unit}</span>
              </p>

              <div className="flex gap-2 mt-4">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setEditingId(service.id);
                    setFormData({
                      name: service.name,
                      category: service.category,
                      price: service.price,
                      unit: service.unit,
                      description: service.description,
                    });
                    setIsModalOpen(true);
                  }}
                >
                  <Edit className="w-4 h-4 mr-1" />
                  Edit
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => deleteService.mutate(service.id)}
                >
                  <Trash2 className="w-4 h-4 mr-1" />
                  Delete
                </Button>
              </div>
            </div>
          ))
        )}

        {/* Add Service Card */}
        {user?.laundryShop?.id && (
          <div
            className="bg-gray-100 border-dashed border-2 border-gray-300 rounded-2xl flex flex-col justify-center items-center cursor-pointer hover:bg-gray-200 transition p-6"
            onClick={() => {
              setFormData({
                name: "",
                category: "Clothing",
                price: undefined,
                unit: "",
                description: "",
              });
              setEditingId(null);
              setIsModalOpen(true);
            }}
          >
            <Plus className="w-8 h-8 text-gray-500" />
            <p className="text-gray-600 font-medium mt-2">Add Service</p>
          </div>
        )}
      </div>

      {/* Modal Form */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingId ? "Edit Service" : "Add Service"}</DialogTitle>
            <DialogDescription>
              Fill out the form below to {editingId ? "update this" : "create a new"} service.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4 mt-2">
            {["name", "price", "unit", "description"].map((field) => (
              <div key={field}>
                <label className="block text-sm font-medium text-gray-700 capitalize mb-1">
                  {field}
                </label>
                <input
                  type={field === "price" ? "number" : "text"}
                  placeholder={field === "price" ? "₱" : `Enter ${field}`}
                  value={formData[field as keyof Service] || ""}
                  onChange={(e) =>
                    setFormData({ ...formData, [field]: e.target.value })
                  }
                  className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-400 text-sm"
                />
              </div>
            ))}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full p-2 border rounded-lg focus:ring-2 focus:ring-blue-400 bg-white text-sm"
              >
                <option value="Clothing">Clothing</option>
                <option value="Beddings">Beddings</option>
                <option value="Textiles">Textiles</option>
              </select>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsModalOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit">{editingId ? "Update" : "Add"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
