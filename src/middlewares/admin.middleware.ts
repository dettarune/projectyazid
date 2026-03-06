import { NextFunction, Request, Response } from "express";
import logger from "../configs/logger.config";
import { createError } from "../exceptions/error.exception";

export const adminMiddleware = (req: Request, _: Response, next: NextFunction) => {
    // @ts-ignore
    const role: string = req.user.role
    if (role !== 'admin') {
        logger.error('Process failed unauthorized role is not admin');
        next(createError('failed', 401, 'Kamu bukan admin'));
    }
    next();
};