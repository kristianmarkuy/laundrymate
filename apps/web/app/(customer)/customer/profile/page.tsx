"use client";

import { useEffect, useState } from "react";
import { User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { toast } from "@/hooks/use-toast";

type UserInfo = {
  firstName: string;
  lastName: string;
  email: string;
  mobileNumber?: string;
  address?: string;
  createdAt?: string;
};

export default function ProfilePage() {
  const [user, setUser] = useState<UserInfo | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadUser = async () => {
      const res = await fetch("/api/fetchUserInfo");
      if (res.ok) {
        const data = await res.json();
        setUser(data);
      }
    };
    loadUser();
  }, []);

  const handleSave = async () => {
    setLoading(true);
    if (!user) return;
    const res = await fetch("/api/updateCustomer", {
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
      })

      setLoading(false);
    } else {
      const err = await res.json();
      alert("Update failed: " + err.error);
      toast({
        title: "Update Error",
        description: err.error + "Please Try Again.",
      })
      setLoading(false);
    }
  };
  
  return (
    <div className="flex min-h-screen bg-gray-50">
      <div className="flex-1 p-8">
        <div className="w-full">
          <div className="mb-4">
            <h1 className="text-3xl font-bold text-gray-900">My Profile</h1>
          </div>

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

            </CardContent>
          </Card>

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
        </div>
      </div>
    </div>
  );
}