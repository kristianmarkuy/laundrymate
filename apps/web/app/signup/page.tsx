"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Eye, EyeOff, Mail, Key, User, MapPin, Users,
  Loader2,
  Phone
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue
} from "@/components/ui/select";
import Image from "next/image";
import HeroImage from "@/public/images/hero.png";
import Link from "next/link";

import {
  registrationSchema,
  RegistrationFormData
} from "@/lib/validation";
import { useRouter } from "next/navigation";
import { toast } from '@/hooks/use-toast';


export default function RegistrationPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>('');

  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm<RegistrationFormData>({
    resolver: zodResolver(registrationSchema),
  });

  const onSubmit = async (data: RegistrationFormData) => {
    setLoading(true);
    try {
      const res = await fetch("/api/registerUser", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const result = await res.json();

      if (res.ok) {
        toast({
          title: "Registration Successful",
          description: "You can now log in with your credentials.",
        });
        reset();
        router.push("/login");
      } else {
        const errorMessage =
          result?.error ||
          "Something went wrong. Please try again.";

        setError(errorMessage);
        toast({
          title: "Registration Failed",
          description: errorMessage,
          variant: "destructive",
        });
      }
    } catch (err) {
      console.error(err);
      toast({
        title: "Network Error",
        description: "Unable to connect to the server. Please try again later.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex">
      {/* Left Side - Image */}
      <div className="hidden lg:flex lg:w-1/2 items-center justify-center p-5">
        <div className="relative w-full max-w-2xl">
          <Image src={HeroImage} alt="Laundry Mate app illustration" />
        </div>
      </div>

      {/* Right Side - Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 lg:p-12">
        <div className="w-full max-w-md p-6 sm:p-12 bg-white rounded-lg shadow-lg space-y-6">
          <div className="mb-8">
            <h1 className="text-lg font-semibold text-gray-800">Sign Up to</h1>
            <h2 className="text-2xl lg:text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Laundry Mate
            </h2>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <div>
              <Label htmlFor="email">Email</Label>
              <div className="relative mt-2">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-gray-400" aria-hidden="true" />
                </div>
                <Input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="Email"
                  {...register("email")}
                  className="pl-10 h-12 bg-gray-50 border-0 focus:ring-2 focus:ring-purple-500"
                />
              </div>
              {errors.email && (
                <p className="text-red-500 text-sm mt-1" role="alert">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div>
              <Label htmlFor="mobileNumber">Mobile Number</Label>
              <div className="relative mt-2">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Phone className="h-5 w-5 text-gray-400" aria-hidden="true" />
                </div>
                <Input
                  id="mobileNumber"
                  type="tel"
                  autoComplete="tel"
                  placeholder="Mobile Number"
                  {...register("mobileNumber")}
                  className="pl-10 h-12 bg-gray-50 border-0 focus:ring-2 focus:ring-purple-500"
                />
              </div>
              {errors.mobileNumber && (
                <p className="text-red-500 text-sm mt-1" role="alert">
                  {errors.mobileNumber.message}
                </p>
              )}
            </div>

            <div>
              <Label htmlFor="password">Password</Label>
              <div className="relative mt-2">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Key className="h-5 w-5 text-gray-400" aria-hidden="true" />
                </div>
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="Password"
                  {...register("password")}
                  className="pl-10 pr-10 h-12 bg-gray-50 border-0 focus:ring-2 focus:ring-purple-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                >
                  {showPassword ? (
                    <EyeOff className="h-5 w-5 text-gray-400 hover:text-gray-600" aria-hidden="true" />
                  ) : (
                    <Eye className="h-5 w-5 text-gray-400 hover:text-gray-600" aria-hidden="true" />
                  )}
                </button>
              </div>
              {errors.password && (
                <p className="text-red-500 text-sm mt-1" role="alert">
                  {errors.password.message}
                </p>
              )}
            </div>

            <div>
              <Label htmlFor="confirmPassword">Confirm Password</Label>
              <div className="relative mt-2">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Key className="h-5 w-5 text-gray-400" aria-hidden="true" />
                </div>
                <Input
                  id="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="Confirm Password"
                  {...register("confirmPassword")}
                  className="pl-10 pr-10 h-12 bg-gray-50 border-0 focus:ring-2 focus:ring-purple-500"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center"
                >
                  {showConfirmPassword ? (
                    <EyeOff className="h-5 w-5 text-gray-400 hover:text-gray-600" aria-hidden="true" />
                  ) : (
                    <Eye className="h-5 w-5 text-gray-400 hover:text-gray-600" aria-hidden="true" />
                  )}
                </button>
              </div>
              {errors.confirmPassword && (
                <p className="text-red-500 text-sm mt-1" role="alert">
                  {errors.confirmPassword.message}
                </p>
              )}
            </div>

            <div>
              <Label htmlFor="firstName">First Name</Label>
              <div className="relative mt-2">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <User className="h-5 w-5 text-gray-400" aria-hidden="true" />
                </div>
                <Input
                  id="firstName"
                  type="text"
                  autoComplete="given-name"
                  placeholder="First Name"
                  {...register("firstName")}
                  className="pl-10 h-12 bg-gray-50 border-0 focus:ring-2 focus:ring-purple-500"
                />
              </div>
              {errors.firstName && (
                <p className="text-red-500 text-sm mt-1" role="alert">
                  {errors.firstName.message}
                </p>
              )}
            </div>
            <div>
              <Label htmlFor="lastName">Last Name</Label>
              <div className="relative mt-2">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <User className="h-5 w-5 text-gray-400" aria-hidden="true" />
                </div>
                <Input
                  id="lastName"
                  type="text"
                  autoComplete="family-name"
                  placeholder="Last Name"
                  {...register("lastName")}
                  className="pl-10 h-12 bg-gray-50 border-0 focus:ring-2 focus:ring-purple-500"
                />
              </div>
              {errors.lastName && (
                <p className="text-red-500 text-sm mt-1" role="alert">
                  {errors.lastName.message}
                </p>
              )}
            </div>

            <div>
              <Label htmlFor="address">Address</Label>
              <div className="relative mt-2">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <MapPin className="h-5 w-5 text-gray-400" aria-hidden="true" />
                </div>
                <Input
                  id="address"
                  type="text"
                  autoComplete="street-address"
                  placeholder="Address"
                  {...register("address")}
                  className="pl-10 h-12 bg-gray-50 border-0 focus:ring-2 focus:ring-purple-500"
                />
              </div>
              {errors.address && (
                <p className="text-red-500 text-sm mt-1" role="alert">
                  {errors.address.message}
                </p>
              )}
            </div>

            <div>
              <Label htmlFor="role">User Type</Label>
              <Select
                onValueChange={(value) =>
                  setValue("role", value as RegistrationFormData["role"], { shouldValidate: true })
                }
              >
                <SelectTrigger id="role" className="mt-2 h-12 bg-gray-50 border-0 focus:ring-2 focus:ring-purple-500">
                  <div className="flex items-center">
                    <Users className="h-5 w-5 text-gray-400 mr-2" aria-hidden="true" />
                    <SelectValue placeholder="User Type" />
                  </div>
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="customer">Customer</SelectItem>
                  <SelectItem value="business">Laundry Shop Owner</SelectItem>
                </SelectContent>
              </Select>
              {errors.role && (
                <p className="text-red-500 text-sm mt-1" role="alert">
                  {errors.role.message}
                </p>
              )}
            </div>

            {/* Register Button */}
            <Button
              disabled={loading}
              type="submit"
              variant="brand"
              className="w-full h-12 font-semibold rounded-lg transition-all duration-200 transform hover:scale-[1.02]"
            >
              {loading ? (
                <div className="flex items-center justify-center">
                  <Loader2 className="animate-spin mr-2 h-5 w-5" />
                  Please wait...
                </div>
              ) : (
                "Register"
              )}
            </Button>
          </form>
          <div className="text-center text-red-500">
            {error && <p>{error}</p>}
          </div>
          <div className="text-center mt-6">
            <p className="text-gray-600">
              Already registered?{' '}
              <Link href="/login" className="text-purple-600 hover:text-purple-700 font-medium transition-colors duration-200">
                Login
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
