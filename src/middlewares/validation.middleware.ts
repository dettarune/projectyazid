import { NextFunction, Request, Response } from "express";
import { ObjectSchema } from "joi";
import { createError } from "../exceptions/error.exception";
import logger from "../configs/logger.config";

export const validateDTO = (schema: ObjectSchema) => {
    return (req: Request, res: Response, next: NextFunction) => {
        const { error } = schema.validate(req.body, { abortEarly: true, stripUnknown: true });

        if (error) {
            const erorrs = error.details.map((d) => ({
                field: d.context?.label,
                message: d.message
            }));

            logger.error(`Validation error ${JSON.stringify(erorrs)}`);
        
            throw createError('failed', 400, 'Validasi data gagal', erorrs);
        }

        logger.info('Validation success');
        next();
    };
};