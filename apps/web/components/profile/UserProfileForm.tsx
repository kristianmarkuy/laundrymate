"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export type UserProfileData = {
  firstName: string;
  lastName: string;
  email: string;
  mobileNumber?: string;
  address?: string;
};

interface UserProfileFormProps {
  user: UserProfileData | null;
  isEditing: boolean;
  loading: boolean;
  fieldErrors: Record<string, string>;
  onFieldChange: (field: keyof UserProfileData, value: string) => void;
  onSave: () => void;
  onCancel: () => void;
  onEdit: () => void;
}

export default function UserProfileForm({
  user,
  isEditing,
  loading,
  fieldErrors,
  onFieldChange,
  onSave,
  onCancel,
  onEdit,
}: UserProfileFormProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Profile Information</CardTitle>
        <p className="text-gray-600 text-sm mt-1">Manage your personal information</p>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <Label htmlFor="firstName">First Name</Label>
            <Input
              id="firstName"
              value={user?.firstName ?? ""}
              className="mt-2 bg-gray-50"
              disabled={!isEditing}
              onChange={(e) => onFieldChange("firstName", e.target.value)}
            />
            {fieldErrors.firstName && (
              <p className="text-red-500 text-sm mt-1" role="alert">{fieldErrors.firstName}</p>
            )}
          </div>
          <div>
            <Label htmlFor="lastName">Last Name</Label>
            <Input
              id="lastName"
              value={user?.lastName ?? ""}
              className="mt-2 bg-gray-50"
              disabled={!isEditing}
              onChange={(e) => onFieldChange("lastName", e.target.value)}
            />
            {fieldErrors.lastName && (
              <p className="text-red-500 text-sm mt-1" role="alert">{fieldErrors.lastName}</p>
            )}
          </div>
        </div>

        <div>
          <Label htmlFor="email">Email</Label>
          <Input id="email" value={user?.email ?? ""} className="mt-2 bg-gray-50" disabled />
        </div>

        <div>
          <Label htmlFor="phone">Phone Number</Label>
          <Input
            id="phone"
            type="tel"
            value={user?.mobileNumber ?? ""}
            className="mt-2 bg-gray-50"
            disabled={!isEditing}
            onChange={(e) => onFieldChange("mobileNumber", e.target.value)}
          />
          {fieldErrors.mobileNumber && (
            <p className="text-red-500 text-sm mt-1" role="alert">{fieldErrors.mobileNumber}</p>
          )}
        </div>

        <div>
          <Label htmlFor="addressName">Address</Label>
          <Input
            id="addressName"
            placeholder="e.g., Purok, Street, Barangay"
            value={user?.address ?? ""}
            className="mt-2 bg-gray-50"
            disabled={!isEditing}
            onChange={(e) => onFieldChange("address", e.target.value)}
          />
          {fieldErrors.address && (
            <p className="text-red-500 text-sm mt-1" role="alert">{fieldErrors.address}</p>
          )}
        </div>
      </CardContent>
      <div className="p-6 border-t flex flex-col sm:flex-row sm:justify-end gap-3">
        {isEditing && (
          <Button
            type="button"
            variant="brandPurple"
            onClick={onCancel}
            className="bg-accentPink hover:bg-accentPink/90 px-8 py-2 rounded-lg font-medium sm:mr-4"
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
            Update Info
          </Button>
        )}
      </div>
    </Card>
  );
}
