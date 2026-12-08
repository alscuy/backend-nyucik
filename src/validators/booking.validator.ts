import { z } from "zod";

export const createBookingSchema = z.object({
  machine_type: z.enum(["WASHING", "DRYING"], {
    message: "Machine type must be WASHING or DRYING",
  }),
  machine_id: z.coerce.number().int().positive("Invalid machine ID"),
  weight: z.coerce.number().int().min(1, "Weight must be at least 1 kg"),
});

export const updateStatusSchema = z.object({
  status: z.enum(["PENDING", "CONFIRMED", "IN_PROGRESS", "COMPLETED", "CANCELLED"], {
    message: "Invalid booking status",
  }),
});
