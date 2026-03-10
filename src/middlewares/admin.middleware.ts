import { NextFunction, Request, Response } from "express";
import logger from "../configs/logger.config";
import { createError } from "../exceptions/error.exception";
import { getPayload } from "../utils/auth.util";

export const adminMiddleware = (
  req: Request,
  _: Response,
  next: NextFunction,
) => {
  const currentUser = getPayload(req);
  if (currentUser.role !== "admin") {
    logger.error("Process failed unauthorized role is not admin");
    next(createError("failed", 401, "Kamu bukan admin"));
  }
  next();
};
