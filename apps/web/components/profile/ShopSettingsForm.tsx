"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const ShopMap = dynamic(() => import("@/components/ShopMap"), { ssr: false });

export type ShopForm = {
  shopName: string;
  ownerName: string;
  address?: string;
  emailAddress: string;
  contactNumber: string;
  openingHours: string;
  logoUrl?: string;
  position: [number, number] | null;
};

interface ShopSettingsFormProps {
  shopForm: ShopForm;
  logoFile: File | null;
  logoUrl: string | null;
  isEditing: boolean;
  loading: boolean;
  logoUploadLoading: boolean;
  onShopFormChange: (form: ShopForm) => void;
  onLogoFileChange: (file: File | null) => void;
  onSave: () => void;
  onCancel: () => void;
  onEdit: () => void;
  onLogoUpload: () => void;
}

export default function ShopSettingsForm({
  shopForm,
  logoFile,
  logoUrl,
  isEditing,
  loading,
  logoUploadLoading,
  onShopFormChange,
  onLogoFileChange,
  onSave,
  onCancel,
  onEdit,
  onLogoUpload,
}: ShopSettingsFormProps) {
  const updateField = <K extends keyof ShopForm>(field: K, value: ShopForm[K]) => {
    onShopFormChange({ ...shopForm, [field]: value });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Shop Settings</CardTitle>
        <p className="text-gray-600 text-sm mt-1">Manage your shop settings</p>
      </CardHeader>
      <CardContent className="space-y-8">
        <div className="space-y-6">
          <div className="space-y-2">
            <Label className="text-sm font-medium text-gray-700">Shop Logo</Label>
            <div className="flex items-center space-x-4">
              <label className="relative cursor-pointer w-24">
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

                  {isEditing && (
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition">
                      <span className="text-white text-sm">Change</span>
                    </div>
                  )}
                </div>

                <Input
                  type="file"
                  accept="image/*"
                  disabled={!isEditing}
                  onChange={(e) => {
                    if (e.target.files?.[0]) {
                      onLogoFileChange(e.target.files[0]);
                    }
                  }}
                  className="hidden"
                />
              </label>

              {logoFile && (
                <Button
                  type="button"
                  variant="brandPurple"
                  disabled={logoUploadLoading}
                  onClick={onLogoUpload}
                >
                  {logoUploadLoading ? "Uploading..." : "Upload"}
                </Button>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="shopName">Shop Name</Label>
            <Input
              disabled={!isEditing}
              id="shopName"
              placeholder="e.g. LaundryMate"
              value={shopForm.shopName}
              onChange={(e) => updateField("shopName", e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="ownerName">Owner&apos;s Name</Label>
            <Input
              disabled={!isEditing}
              id="ownerName"
              placeholder="e.g. Juan Dela Cruz"
              value={shopForm.ownerName}
              onChange={(e) => updateField("ownerName", e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="address">Address</Label>
            <Textarea
              disabled
              id="address"
              placeholder="Shop address here"
              value={shopForm.address}
              className="min-h-[80px]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="latitude">Latitude</Label>
              <Input
                disabled
                id="latitude"
                placeholder="Latitude"
                value={shopForm.position?.[0] ?? ""}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="longitude">Longitude</Label>
              <Input
                disabled
                id="longitude"
                placeholder="Longitude"
                value={shopForm.position?.[1] ?? ""}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="contactNumber">Contact Number</Label>
            <Input
              disabled={!isEditing}
              id="contactNumber"
              placeholder="e.g. 0917-123-4567"
              value={shopForm.contactNumber}
              onChange={(e) => updateField("contactNumber", e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="emailAddress">Email Address</Label>
            <Input
              disabled={!isEditing}
              id="emailAddress"
              type="email"
              placeholder="e.g. test@gmail.com"
              value={shopForm.emailAddress}
              onChange={(e) => updateField("emailAddress", e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="openingHours">Opening Hours</Label>
            <Input
              disabled={!isEditing}
              id="openingHours"
              placeholder="e.g. Mon-Sat, 8am-7pm"
              value={shopForm.openingHours}
              onChange={(e) => updateField("openingHours", e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label>Shop Location</Label>
            <div className="w-full h-80 rounded-lg overflow-hidden border border-gray-200">
              <ShopMap
                position={shopForm.position}
                setPosition={(pos) => updateField("position", pos)}
                setAddress={(address) => onShopFormChange({ ...shopForm, address })}
                editable={isEditing}
                shops={[]}
                center={null}
              />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:justify-end gap-3">
            {isEditing && (
              <Button
                type="button"
                onClick={onCancel}
                className="bg-accentPink text-white px-8 py-2 rounded-lg font-medium sm:mr-4"
              >
                Cancel
              </Button>
            )}

            {isEditing ? (
              <Button
                type="button"
                variant="brand"
                disabled={loading}
                onClick={onSave}
                className="px-8 py-2 rounded-lg font-medium"
              >
                {loading ? "Saving..." : "Save Changes"}
              </Button>
            ) : (
              <Button
                type="button"
                variant="brand"
                onClick={onEdit}
                className="px-8 py-2 rounded-lg font-medium"
              >
                Update Shop
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
