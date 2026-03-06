import { ObjectSchema } from "joi";
import logger from "../configs/logger.config";
import { createError } from "../exceptions/error.exception";

export const validatePayload = (
  schema: ObjectSchema,
  payload: any,
  controllerName: string = "Unknown",
) => {
  const { error, value } = schema.validate(payload, {
    abortEarly: false,
    stripUnknown: true,
  });

  if (error) {
    const errors = error.details.map((d) => ({
      field: d.context?.label,
      message: d.message,
    }));

    logger.warn(
      `${controllerName} validation error: ${JSON.stringify(errors)}`,
    );
    throw createError("failed", 400, "Validasi data gagal", errors);
  }

  return value;
};
