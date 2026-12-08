import { z } from "zod";
import { booleanField } from "./common";

export const purchaseSchema = z.object({
  product_id: z.coerce.number().int().positive("Invalid product ID"),
  quantity: z.coerce
    .number()
    .int()
    .min(1, "Quantity must be at least 1")
    .max(100, "Quantity must be at most 100"),
});

export const productSchema = z.object({
  name: z.string().min(3, "Product name must be at least 3 characters"),
  description: z.string().optional(),
  price: z.coerce.number().positive("Price is required"),
  stock: z.coerce.number().int().min(0, "Stock cannot be negative"),
  is_active: booleanField.optional().default(true),
});
