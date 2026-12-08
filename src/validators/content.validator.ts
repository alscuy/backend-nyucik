import { z } from "zod";
import { booleanField } from "./common";

export const announcementSchemaBase = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  content: z.string().min(3, "Content is required"),
  start_date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be in YYYY-MM-DD format"),
  end_date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be in YYYY-MM-DD format"),
  is_active: booleanField.optional().default(true),
});

export const announcementSchema = announcementSchemaBase.refine(
  (data) => data.end_date >= data.start_date,
  {
    message: "End date must be on or after start date",
    path: ["end_date"],
  }
);

export const employeeSchema = z.object({
  name: z.string().min(3, "Name must be at least 3 characters"),
  position: z.string().min(3, "Position is required"),
  phone: z.string().optional(),
  is_ready: booleanField.optional().default(true),
});

export const expenseSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  amount: z.coerce
    .number()
    .positive("Amount must be greater than 0"),
  expense_date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be in YYYY-MM-DD format"),
  note: z.string().optional(),
});
