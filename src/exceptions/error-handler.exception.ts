import { NextFunction, Request, Response } from "express";
import { isAppError } from "./error.exception";
import logger from "../configs/logger.config";

export function errorHandler(err: any, _: Request, res: Response, next: NextFunction) {
  if (isAppError(err)) {
    logger.error(`${err.status} = ${err.message}`);
    return res.status(err.statusCode || 500).json({
      status: err.status,
      statusCode: err.statusCode,
      message: err.message,
      errors: err.error || null,
    });
  }

  logger.error(`Internal server error - ${err.message}`);
  return res.status(500).json({
    status: "failed",
    statusCode: 500,
    message: "Internal server error",
  });
}
