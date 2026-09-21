"use client";

import { useEffect, useRef, useState } from "react";
import { Settings, User } from "lucide-react";
import UserProfileForm, { type UserProfileData } from "@/components/profile/UserProfileForm";
import ShopSettingsForm, { type ShopForm } from "@/components/profile/ShopSettingsForm";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { toast } from "@/hooks/use-toast";
import PageHeader from "@/components/PageHeader";
import { useUpdateShop } from "@/hooks/useShopUpdate";
import { Skeleton } from "@/components/ui/skeleton";
import { profileSchema } from "@/lib/validation";

type UserInfo = UserProfileData & {
  id: string;
  createdAt?: string;
};

export default function ProfilePage() {
  const [user, setUser] = useState<UserInfo | null>(null);
  const [activeTab, setActiveTab] = useState("profile");
  const [isEditing, setIsEditing] = useState(false);
  const [isShopEditing, setIsShopEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [logoUploadLoading, setUploadLogoLoading] = useState(false);
  const [loadingUser, setLoadingUser] = useState(true);

  const [shopForm, setShopForm] = useState<ShopForm>({
    shopName: "",
    ownerName: "",
    address: "",
    contactNumber: "",
    emailAddress: "",
    openingHours: "",
    position: null,
  });
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const savedUserRef = useRef<UserInfo | null>(null);
  const savedShopFormRef = useRef<ShopForm | null>(null);

  useEffect(() => {
    const loadUserAndShop = async () => {
      try {
        setLoadingUser(true);
        const res = await fetch("/api/fetchUserInfo");
        if (!res.ok) return;

        const data = await res.json();
        setUser(data);
        savedUserRef.current = data;

        const shop = data.laundryShop;
        if (shop) {
          const form: ShopForm = {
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
          };
          setShopForm(form);
          savedShopFormRef.current = form;
          setLogoUrl(shop.url ?? null);
        }
      } finally {
        setLoadingUser(false);
      }
    };

    loadUserAndShop();
  }, []);

  const handleSave = async () => {
    if (!user) return;

    const result = profileSchema.safeParse({
      firstName: user.firstName,
      lastName: user.lastName,
      mobileNumber: user.mobileNumber ?? "",
      address: user.address ?? "",
    });

    if (!result.success) {
      const errors: Record<string, string> = {};
      result.error.issues.forEach((issue) => {
        const key = issue.path[0];
        if (typeof key === "string") errors[key] = issue.message;
      });
      setFieldErrors(errors);
      return;
    }

    setFieldErrors({});
    setLoading(true);

    const res = await fetch("/api/updateUserInfo", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(user),
    });

    if (res.ok) {
      const updated = await res.json();
      setUser(updated);
      savedUserRef.current = updated;
      setIsEditing(false);
      toast({
        title: "Profile updated",
        description: "Your account information has been updated successfully.",
        duration: 2000,
      });
    } else {
      const err = await res.json();
      toast({
        title: "Profile Update Failed",
        description: err.error ?? "Your update could not be processed. Please try again.",
        variant: "destructive",
        duration: 2000,
      });
    }
    setLoading(false);
  };

  const handleCancelProfile = () => {
    if (savedUserRef.current) setUser(savedUserRef.current);
    setFieldErrors({});
    setIsEditing(false);
  };

  const handleProfileFieldChange = (field: keyof UserProfileData, value: string) => {
    setUser((prev) => {
      if (!prev) return null;
      if (field === "mobileNumber") {
        return { ...prev, mobileNumber: value === "" ? undefined : value };
      }
      return { ...prev, [field]: value };
    });
  };

  const handleCancelShop = () => {
    if (savedShopFormRef.current) setShopForm(savedShopFormRef.current);
    setLogoFile(null);
    setIsShopEditing(false);
  };

  const updateShop = useUpdateShop(user?.id || "");

  const handleSaveSettings = () => {
    if (!shopForm.shopName.trim() || !shopForm.contactNumber.trim() || !shopForm.emailAddress.trim()) {
      toast({
        title: "Missing fields",
        description: "Shop name, contact number, and email are required.",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    updateShop.mutate(shopForm, {
      onSuccess: () => {
        savedShopFormRef.current = shopForm;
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
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Something went wrong.";
      toast({
        title: "Upload failed",
        description: message,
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
            <div className="flex space-x-4">
              <Skeleton className="h-10 w-32" />
              <Skeleton className="h-10 w-32" />
            </div>
            <Card>
              <CardContent className="p-6 space-y-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <Skeleton className="h-10 w-full" />
                  <Skeleton className="h-10 w-full" />
                </div>
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
              </CardContent>
            </Card>
          </div>
        ) : (
          <div className="w-full p-4">
            <Card className="mb-8">
              <CardContent className="p-6">
                <div className="flex items-center space-x-4">
                  <Avatar className="h-16 w-16">
                    <AvatarFallback className="bg-gray-100 text-gray-600 text-xl">
                      <User size={24} aria-hidden="true" />
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="text-sm text-gray-500 mb-1">Good Day,</p>
                    <h2 className="text-xl font-semibold text-gray-900">
                      {user?.firstName} {user?.lastName}
                    </h2>
                  </div>
                </div>
                <div className="border-b border-gray-200 mt-4">
                  <nav
                    className="flex flex-wrap gap-2 sm:gap-0 sm:space-x-8"
                    role="tablist"
                    aria-label="Profile sections"
                  >
                    {profileTabs.map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={activeTab === tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`flex items-center space-x-2 py-3 px-2 sm:px-4 border-b-4 font-medium text-sm transition-colors ${
                          activeTab === tab.id
                            ? "border-purple-600 text-purple-600"
                            : "border-transparent text-gray-500 hover:text-gray-700"
                        }`}
                      >
                        <tab.icon size={16} aria-hidden="true" />
                        <span>{tab.name}</span>
                      </button>
                    ))}
                  </nav>
                </div>
              </CardContent>
            </Card>

            {activeTab === "profile" && (
              <UserProfileForm
                user={user}
                isEditing={isEditing}
                loading={loading}
                fieldErrors={fieldErrors}
                onFieldChange={handleProfileFieldChange}
                onSave={handleSave}
                onCancel={handleCancelProfile}
                onEdit={() => setIsEditing(true)}
              />
            )}

            {activeTab === "settings" && (
              <ShopSettingsForm
                shopForm={shopForm}
                logoFile={logoFile}
                logoUrl={logoUrl}
                isEditing={isShopEditing}
                loading={loading}
                logoUploadLoading={logoUploadLoading}
                onShopFormChange={setShopForm}
                onLogoFileChange={setLogoFile}
                onSave={handleSaveSettings}
                onCancel={handleCancelShop}
                onEdit={() => setIsShopEditing(true)}
                onLogoUpload={handleLogoUpload}
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
}
