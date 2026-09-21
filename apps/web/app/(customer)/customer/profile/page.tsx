"use client";

import { useEffect, useRef, useState } from "react";
import { User } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { toast } from "@/hooks/use-toast";
import PageHeader from "@/components/PageHeader";
import UserProfileForm, { type UserProfileData } from "@/components/profile/UserProfileForm";
import { profileSchema } from "@/lib/validation";

export default function ProfilePage() {
  const [user, setUser] = useState<UserProfileData | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const savedUserRef = useRef<UserProfileData | null>(null);

  useEffect(() => {
    const loadUser = async () => {
      const res = await fetch("/api/fetchUserInfo");
      if (res.ok) {
        const data = await res.json();
        setUser(data);
        savedUserRef.current = data;
      }
    };
    loadUser();
  }, []);

  const handleFieldChange = (field: keyof UserProfileData, value: string) => {
    setUser((prev) => {
      if (!prev) return null;
      if (field === "mobileNumber") {
        return { ...prev, mobileNumber: value === "" ? undefined : value };
      }
      return { ...prev, [field]: value };
    });
  };

  const handleCancel = () => {
    if (savedUserRef.current) setUser(savedUserRef.current);
    setFieldErrors({});
    setIsEditing(false);
  };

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
      });
    } else {
      const err = await res.json();
      toast({
        title: "Update Error",
        description: `${err.error ?? "Update failed."} Please try again.`,
        variant: "destructive",
      });
    }
    setLoading(false);
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <div className="flex-1">
        <PageHeader headerLabel="My Profile" subHeaderLabel="Manage your personal information" />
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
            </CardContent>
          </Card>

          <UserProfileForm
            user={user}
            isEditing={isEditing}
            loading={loading}
            fieldErrors={fieldErrors}
            onFieldChange={handleFieldChange}
            onSave={handleSave}
            onCancel={handleCancel}
            onEdit={() => setIsEditing(true)}
          />
        </div>
      </div>
    </div>
  );
}
