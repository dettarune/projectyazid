import { NextFunction, Request, Response } from "express";
import logger from "../configs/logger.config";
import { createError } from "../exceptions/error.exception";
import { verifyAccesToken } from "../utils/auth.util";

export const authMiddleware = (
  req: Request,
  _: Response,
  next: NextFunction,
) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      logger.warn("Process failed authorization header is not found");
      next(createError("failed", 401, "Token autentikasi dibutuhkan!"));
    }

    if (!authHeader?.startsWith('Bearer ')) {
      logger.warn("Process failed invalid format auth header");
      next(
        createError(
          "failed",
          401,
          "Format token tidak valid gunakan Bearer <token>",
        ),
      );
    }

    const bearerToken = authHeader?.split(" ")[1];

    if (!bearerToken) {
      logger.warn("Process failed token is not found");
      next(createError("failed", 401, "JWT token tidak ditemukan!"));
    }

    const verifiedToken: any = verifyAccesToken(bearerToken as string);

    if (!verifiedToken || verifiedToken == null) {
      logger.warn("Verify token unsuccesfully procesed");
      next(
        createError("failed", 401, "Token tidak valid atau sudah kadaluwarsa"),
      );
    }

    // @ts-ignore
    req.user = verifiedToken;
    logger.info(
      `Verify token succesfully procesed welcome: ${verifiedToken?.username}`,
    );
    next();
  } catch (err: any) {
    logger.error(`Auth middleware error ${err.message}`);
    next(err);
  }
};
