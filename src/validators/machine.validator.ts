import { z } from "zod";

export const washingMachineSchema = z.object({
  code: z.string().min(1, "Machine code is required"),
  capacity_kg: z.coerce.number().int().positive("Capacity is required"),
  price_per_use: z.coerce.number().positive("Price per use is required"),
  status: z
    .enum(["AVAILABLE", "BOOKED", "IN_USE", "MAINTENANCE"])
    .optional()
    .default("AVAILABLE"),
  description: z.string().optional(),
});

export const dryingMachineSchema = z.object({
  code: z.string().min(1, "Machine code is required"),
  price_per_use: z.coerce.number().positive("Price per use is required"),
  status: z
    .enum(["AVAILABLE", "BOOKED", "IN_USE", "MAINTENANCE"])
    .optional()
    .default("AVAILABLE"),
  description: z.string().optional(),
});

export const machineStatusSchema = z.object({
  status: z.enum(["AVAILABLE", "BOOKED", "IN_USE", "MAINTENANCE"], {
    message: "Invalid machine status",
  }),
});
