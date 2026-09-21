import { z } from "zod";

export const registrationSchema = z
  .object({
    email: z.string().email("Invalid email address"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string(),
    firstName: z.string().min(1, "First name is required"),
    lastName: z.string().min(1, "Last name is required"),
    address: z.string().min(1, "Address is required"),
    mobileNumber: z.string().min(11, "Invalid Mobile Number"),
    role: z.enum(["customer", "business"], {
      errorMap: () => ({ message: "Please select a user type" }),
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export type RegistrationFormData = z.infer<typeof registrationSchema>;

export const loginSchema = z.object({
  email: z
    .string()
    .min(1, "Email is required")
    .email("Invalid email address"),
  password: z
    .string()
    .min(6, "Password must be at least 6 characters"),
});

export type LoginSchema = z.infer<typeof loginSchema>;

export const profileSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  mobileNumber: z
    .string()
    .refine((val) => !val || val.length >= 11, "Invalid mobile number"),
  address: z.string().min(1, "Address is required"),
});

export type ProfileFormData = z.infer<typeof profileSchema>;

export const serviceSchema = z.object({
  name: z.string().min(1, "Service name is required"),
  category: z.enum(["Clothing", "Beddings", "Textiles"]),
  price: z.number().positive("Price must be greater than 0"),
  unit: z.string().min(1, "Unit is required (e.g. kg, piece)"),
  description: z.string().optional(),
});

export type ServiceFormData = z.infer<typeof serviceSchema>;