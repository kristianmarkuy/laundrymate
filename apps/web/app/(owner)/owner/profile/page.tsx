"use client";

import { useEffect, useState } from "react";
import { Settings, Store, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { toast } from "@/hooks/use-toast";
import { Textarea } from "@/components/ui/textarea";
import dynamic from "next/dynamic";
import PageHeader from "@/components/PageHeader";
import Image from "next/image";
import { useUpdateShop } from "@/hooks/useShopUpdate";
import { Skeleton } from "@/components/ui/skeleton";

type UserInfo = {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  mobileNumber?: string;
  address?: string;
  createdAt?: string;
};
const ShopMap = dynamic(() => import("@/components/ShopMap"), { ssr: false });

type ShopForm = {
  shopName: string;
  ownerName: string;
  address?: string;
  emailAddress: string;
  contactNumber: string;
  openingHours: string;
  logoUrl?: string;
  position: [number, number] | null;
};

export default function ProfilePage() {
  const [user, setUser] = useState<UserInfo | null>(null);
  const [activeTab, setActiveTab] = useState("profile");
  const [isEditing, setIsEditing] = useState(false);
  const [isShopEditing, setIsShopEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [logoUploadLoading, setUploadLogoLoading] = useState<boolean>(false);
  const [loadingUser, setLoadingUser] = useState(true);

  const [shopForm, setShopForm] = useState<ShopForm>({
    shopName: "",
    ownerName: "",
    address: "",
    contactNumber: "",
    emailAddress: "",
    openingHours: "",
    position: null as [number, number] | null,
  });
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoUrl, setLogoUrl] = useState<string | null>(null);


  useEffect(() => {
    const loadUserAndShop = async () => {
      try {
        setLoadingUser(true);
        const res = await fetch("/api/fetchUserInfo");
        if (!res.ok) return;

        const data = await res.json();
        setUser(data);

        const shop = data.laundryShop;
        if (shop) {
          setShopForm({
            shopName: shop.name,
            ownerName: shop.ownerName,
            address: shop.address,
            contactNumber: shop.shopPhone,
            emailAddress: shop.shopEmail,
            openingHours: shop.openingHours ?? "",
            position:
              shop.latitude && shop.longitude
                ? [shop.latitude, shop.longitude]
                : null,
          });
          setLogoUrl(shop.url ?? null);
        }
      } finally {
        setLoadingUser(false);
      }
    };

    loadUserAndShop();
  }, []);



  const handleSave = async () => {
    setLoading(true);
    if (!user) return;
    const res = await fetch("/api/updateUserInfo", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(user),
    });

    if (res.ok) {
      const updated = await res.json();
      setUser(updated);
      setIsEditing(false);
      toast({
        title: "Profile updated",
        description: "Your account information has been updated successfully.",
        duration: 2000,
      })

      setLoading(false);
    } else {
      const err = await res.json();
      toast({
        title: "Profile Update Failed",
        description: "Your update could not be processed. Please try again.",
        variant: "destructive",
        duration: 2000,
      })
      setLoading(false);
    }
  };

  const updateShop = useUpdateShop(user?.id || "");

  const handleSaveSettings = () => {
    setLoading(true);
    updateShop.mutate(shopForm, {
      onSuccess: (freshShops) => {
        console.log("Updated shop list in UI:", freshShops);
      },
      onSettled: () => {
        setIsShopEditing(false);
        setLoading(false);
      },
    });
  };

  const handleLogoUpload = async () => {
    if (!logoFile || !user) return;

    setUploadLogoLoading(true);

    try {
      const formData = new FormData();
      formData.append("file", logoFile);

      const res = await fetch(`/api/shop/${user.id}/logo`, {
        method: "PUT",
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.error || "Upload failed");

      setLogoUrl(data.logoUrl);
      toast({
        title: "Logo updated",
        description: "Your shop logo was uploaded successfully.",
      });
    } catch (err: any) {
      toast({
        title: "Upload failed",
        description: err.message || "Something went wrong.",
        variant: "destructive",
      });
    } finally {
      setUploadLogoLoading(false);
      setIsShopEditing(false);
      setLogoFile(null);
    }
  };



  const profileTabs = [
    { id: "profile", name: "Profile Information", icon: User },
    { id: "settings", name: "Shop Settings", icon: Settings },
  ];

  return (
    <div className="flex min-h-screen bg-gray-50">
      <div className="flex-1">
        <PageHeader headerLabel="Profile" subHeaderLabel="Manage your profile and shop settings" />

        {loadingUser ? (
          <div className="p-4 space-y-4">
            {/* Profile header skeleton */}
            <Card>
              <CardContent className="p-6 space-y-4">
                <div className="flex items-center space-x-4">
                  <Skeleton className="h-16 w-16 rounded-full" />
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-40" />
                    <Skeleton className="h-3 w-28" />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Tabs skeleton */}
            <div className="flex space-x-4">
              <Skeleton className="h-10 w-32" />
              <Skeleton className="h-10 w-32" />
            </div>

            {/* Profile content skeleton */}
            <Card>
              <CardContent className="p-6 space-y-6">
                <div className="grid grid-cols-2 gap-6">
                  <Skeleton className="h-10 w-full" />
                  <Skeleton className="h-10 w-full" />
                </div>
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <div className="flex justify-end">
                  <Skeleton className="h-10 w-32" />
                </div>
              </CardContent>
            </Card>
          </div>) : (
            <div className="w-full p-4">
              <Card className="mb-8">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <Avatar className="h-16 w-16">
                        <AvatarFallback className="bg-gray-100 text-gray-600 text-xl">
                          <User size={24} />
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="text-sm text-gray-500 mb-1">Good Day,</p>
                        <h2 className="text-xl font-semibold text-gray-900">{user?.firstName} {user?.lastName}</h2>
                      </div>
                    </div>
                  </div>
                  <div className="border-b border-gray-200 mt-4">
                    <nav className="flex space-x-8">
                      {profileTabs.map((tab) => (
                        <button
                          key={tab.id}
                          onClick={() => setActiveTab(tab.id)}
                          className={`flex items-center space-x-2 py-3 px-4 border-b-4 font-medium text-sm transition-colors ${
                            activeTab === tab.id
                              ? "border-purple-600 text-purple-600"
                              : "border-transparent text-gray-500 hover:text-gray-700"
                          }`}
                        >
                          <tab.icon size={16} />
                          <span>{tab.name}</span>
                        </button>
                      ))}
                    </nav>
                  </div>
                </CardContent>
              </Card>


              {activeTab === "profile" && (
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle>Profile Information</CardTitle>
                        <p className="text-gray-600 text-sm mt-1">Manage your personal information</p>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    <div className="grid grid-cols-2 gap-6">
                      <div>
                        <Label htmlFor="firstName">First Name</Label>
                        <Input
                          id="firstName"
                          value={user?.firstName ?? ""}
                          className="mt-2 bg-gray-50"
                          disabled={!isEditing}
                          onChange={(e) =>
                            setUser((prev) =>
                              prev
                                ? {
                                    ...prev,
                                    firstName: e.target.value,
                                  }
                                : null
                            )
                          }
                        />
                      </div>
                      <div>
                        <Label htmlFor="lastName">Last Name</Label>
                        <Input 
                          id="lastName" 
                          value={user?.lastName ?? ""} 
                          className="mt-2 bg-gray-50" 
                          disabled={!isEditing}
                          onChange={(e) =>
                            setUser((prev) =>
                              prev
                                ? {
                                    ...prev,
                                    lastName: e.target.value,
                                }
                                  : null
                            )}
                        />
                      </div>
                    </div>
                    

                    <div>
                      <Label htmlFor="email">Email</Label>
                      <Input id="email" defaultValue={user?.email} className="mt-2 bg-gray-50" disabled={true}/>
                    </div>
                    
                    <div>
                      <Label htmlFor="phone">Phone Number</Label>
                      <Input
                        id="phone" 
                        type="tel"
                        value={user?.mobileNumber ?? ""} 
                        className="mt-2 bg-gray-50" 
                        disabled={!isEditing}
                        onChange={(e) =>
                          setUser((prev) =>
                            prev
                              ? {
                                  ...prev,
                                  mobileNumber: e.target.value === "" ? undefined : e.target.value,
                                }
                              : null
                          )
                        }
                      />
                    </div>

                    <div>
                      <Label htmlFor="addressName">Address</Label>
                      <Input 
                        id="addressName"
                        placeholder="e.g., Purok, Street, Barangay" 
                        value={user?.address ?? ""} 
                        className="mt-2 bg-gray-50" 
                        disabled={!isEditing}
                        onChange={(e) =>
                          setUser((prev) =>
                            prev
                              ? {
                                  ...prev,
                                  address: e.target.value,
                                }
                              : null
                          )
                        }
                      />

                    </div>
                  </CardContent>
                  <div className="p-6 border-t flex justify-end">
                    { isEditing && (
                        <Button 
                          onClick={() => setIsEditing(!isEditing)}
                          className="bg-accentPink text-white px-8 py-2 rounded-lg font-medium transition-colors mr-4"
                        >
                          Cancel
                        </Button>
                      )
                    }

                    {isEditing ? (
                      <Button
                        disabled={loading}
                        onClick={handleSave}
                        className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-8 py-2 rounded-lg font-medium transition-colors"
                      >
                      {loading ? " Saving..." : "Save Changes"}
                      </Button>
                    ) : (
                      <Button 
                        onClick={() => setIsEditing(!isEditing)}
                        className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-8 py-2 rounded-lg font-medium transition-colors"
                      >
                        Update Info
                      </Button>
                    )}
                  </div>
                </Card>
              )}

              {activeTab === "settings" && (
                <Card>
                  <CardHeader>
                    <CardTitle>Shop Settings</CardTitle>
                    <p className="text-gray-600 text-sm mt-1">Manage your shop settings</p>
                  </CardHeader>
                  <CardContent className="space-y-8">
                    <div className="space-y-6">
                      {/* Shop Logo Upload */}
                      <div className="space-y-2">
                        <Label className="text-sm font-medium text-gray-700">Shop Logo</Label>
                        <div className="flex items-center space-x-4">
                          <label className="relative cursor-pointer w-24">
                            {/* Square container */}
                            <div className="aspect-square relative rounded-lg overflow-hidden border">
                              {logoFile ? (
                                <Image
                                  src={URL.createObjectURL(logoFile)}
                                  alt="Shop Logo Preview"
                                  fill
                                  className="object-cover"
                                />
                              ) : logoUrl || shopForm.logoUrl ? (
                                <Image
                                  src={logoUrl ?? shopForm.logoUrl!}
                                  alt="Shop Logo"
                                  fill
                                  className="object-cover"
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center text-gray-400 bg-gray-100">
                                  No Logo
                                </div>
                              )}

                              {/* Overlay */}
                              {isShopEditing && (
                                <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition">
                                  <span className="text-white text-sm">Change</span>
                                </div>
                              )}
                            </div>

                            {/* Hidden File Input */}
                            <Input
                              type="file"
                              accept="image/*"
                              disabled={!isShopEditing}
                              onChange={(e) => {
                                if (e.target.files && e.target.files[0]) {
                                  setLogoFile(e.target.files[0]);
                                }
                              }}
                              className="hidden"
                            />
                          </label>

                          {/* Upload Button */}
                          {logoFile && (
                            <Button
                              variant="outline"
                              disabled={logoUploadLoading}
                              onClick={handleLogoUpload}
                              className="bg-purple-600 text-white hover:bg-white hover:text-purple-600 hover:border-purple-600"
                            >
                              {logoUploadLoading ? "Uploading..." : "Upload"}
                            </Button>
                          )}
                        </div>
                      </div>


                      {/* Shop Name */}
                      <div className="space-y-2">
                        <Label htmlFor="shopName" className="text-sm font-medium text-gray-700">
                          Shop Name
                        </Label>
                        <Input
                          disabled={!isShopEditing}
                          id="shopName"
                          placeholder="e.g. LaundryMate"
                          value={shopForm.shopName}
                            onChange={(e) =>
                              setShopForm({ ...shopForm, shopName: e.target.value })
                            }
                          className="w-full"
                        />
                      </div>

                      {/* Owner's Name */}
                      <div className="space-y-2">
                        <Label htmlFor="ownerName" className="text-sm font-medium text-gray-700">
                          Owner's Name
                        </Label>
                        <Input
                          disabled={!isShopEditing}
                          id="ownerName"
                          placeholder="e.g. Juan Dela Cruz"
                          value={shopForm.ownerName}
                          onChange={(e) => 
                            setShopForm({ ...shopForm, ownerName: e.target.value })}
                          className="w-full"
                        />
                      </div>

                      {/* Address */}
                      <div className="space-y-2">
                        <Label htmlFor="address" className="text-sm font-medium text-gray-700">
                          Address
                        </Label>
                        <Textarea
                          disabled
                          id="address"
                          placeholder="Shop address here"
                          value={shopForm.address}
                          className="w-full min-h-[80px]"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="latitude" className="text-sm font-medium text-gray-700">
                          Latitude
                        </Label>
                        <Input
                          disabled
                          id="latitude"
                          placeholder="Latitude"
                          value={shopForm.position?.[0]}
                          className="w-full"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="Longitude" className="text-sm font-medium text-gray-700">
                          Longitude
                        </Label>
                        <Input
                          disabled
                          id="Longitude"
                          placeholder="Longitude"
                          value={shopForm.position?.[1]}
                          className="w-full"
                        />
                      </div>

                      {/* Contact Number */}
                      <div className="space-y-2">
                        <Label htmlFor="contactNumber" className="text-sm font-medium text-gray-700">
                          Contact Number
                        </Label>
                        <Input
                          disabled={!isShopEditing}
                          id="contactNumber"
                          placeholder="e.g. 0917-123-4567"
                          value={shopForm.contactNumber}
                          onChange={(e) => 
                            setShopForm({ ...shopForm, contactNumber: e.target.value })
                          }
                          className="w-full"
                        />
                      </div>

                      {/* Email Address */}
                      <div className="space-y-2">
                        <Label htmlFor="emailAddress" className="text-sm font-medium text-gray-700">
                          Email Address
                        </Label>
                        <Input
                          disabled={!isShopEditing}
                          id="emailAddress"
                          type="email"
                          placeholder="e.g. test@gmail.com"
                          value={shopForm.emailAddress}
                          onChange={(e) =>
                            setShopForm({ ...shopForm, emailAddress: e.target.value })
                          }
                          className="w-full"
                        />
                      </div>

                      {/* Opening Hours */}
                      <div className="space-y-2">
                        <Label htmlFor="openingHours" className="text-sm font-medium text-gray-700">
                          Opening Hours
                        </Label>
                        <Input
                          disabled={!isShopEditing}
                          id="openingHours"
                          placeholder="e.g. Mon-Sat, 8am-7pm"
                          value={shopForm.openingHours}
                          onChange={(e) => 
                            setShopForm({ ...shopForm, openingHours: e.target.value })
                          }
                          className="w-full"
                        />
                      </div>

                      {/* Shop Location (Google Maps) */}
                      <div className="space-y-2">
                        <Label className="text-sm font-medium text-gray-700">
                          Shop Location
                        </Label>
                        <div className="w-full h-80 bg-gray-100 rounded-lg border border-gray-200 flex items-center justify-center relative overflow-hidden">
                          {/* MAP HERE */}
                          <div className="w-full h-80 rounded-lg overflow-hidden border border-gray-200">
                            <ShopMap
                              position={shopForm.position}
                              setPosition={(pos) => setShopForm({
                                ...shopForm,
                                position: pos, // only coordinates
                              })}
                              setAddress={(address) => setShopForm((prev) => ({
                                ...prev,
                                address, // full geocoded address
                              }))}
                              editable={isShopEditing}
                              shops={[]}
                              center={null}
                            />
                          </div>
                        </div>
                      </div>

                      {/* Save Button */}
                      <div className="justify-end flex">
                          { isShopEditing && (
                              <Button 
                                onClick={() => setIsShopEditing(!isShopEditing)}
                                className="bg-accentPink text-white px-8 py-2 rounded-lg font-medium transition-colors mr-4"
                              >
                                Cancel
                              </Button>
                            )
                          }

                          {isShopEditing ? (
                            <Button
                              disabled={loading}
                              onClick={handleSaveSettings}
                              className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-8 py-2 rounded-lg font-medium transition-colors"
                            >
                            {loading ? " Saving..." : "Save Changes"}
                            </Button>
                          ) : (
                            <Button 
                              onClick={() => setIsShopEditing(!isShopEditing)}
                              className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-8 py-2 rounded-lg font-medium transition-colors"
                            >
                              Update Shop
                            </Button>
                          )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          )
        }
      </div>
    </div>
  );
}