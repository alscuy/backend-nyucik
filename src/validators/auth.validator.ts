import { z } from "zod";

export const registerSchema = z
  .object({
    full_name: z.string().min(3, "Full name must be at least 3 characters"),
    email: z.string().email("Invalid email format"),
    phone: z
      .string()
      .regex(/^08[0-9]{7,12}$/, "Phone number must start with 08 and be 9-14 digits"),
    password: z.string().min(6, "Password must be at least 6 characters"),
    confirm_password: z.string(),
  })
  .refine((data) => data.password === data.confirm_password, {
    message: "Passwords do not match",
    path: ["confirm_password"],
  });

export const verifyOtpSchema = z.object({
  email: z.string().email("Invalid email format"),
  otp: z.string().regex(/^[0-9]{6}$/, "OTP must be 6 digits"),
});

export const loginSchema = z.object({
  email: z.string().email("Invalid email format"),
  password: z.string().min(1, "Password is required"),
});

export const updateProfileSchema = z.object({
  full_name: z.string().min(3, "Full name must be at least 3 characters").optional(),
  email: z.string().email("Invalid email format").optional(),
  phone: z
    .string()
    .regex(/^08[0-9]{7,12}$/, "Phone number must start with 08 and be 9-14 digits")
    .optional(),
});

export const changePasswordSchema = z
  .object({
    old_password: z.string().min(1, "Old password is required"),
    new_password: z.string().min(6, "New password must be at least 6 characters"),
    confirm_password: z.string(),
  })
  .refine((data) => data.new_password === data.confirm_password, {
    message: "Passwords do not match",
    path: ["confirm_password"],
  });
