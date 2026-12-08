import { Response } from "express";

export const success = (
  res: Response,
  data: unknown = null,
  message = "Success",
  status = 200
) => res.status(status).json({ success: true, message, data });

export const fail = (
  res: Response,
  message = "Internal server error",
  status = 500
) => res.status(status).json({ success: false, message });
