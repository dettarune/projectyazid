import multer, { memoryStorage } from "multer";
import logger from "../configs/logger.config";
import { createError } from "../exceptions/error.exception";

export const uploadImage = multer({
  storage: memoryStorage(),
  fileFilter: (req, file, cb) => {
    const allowedType = ["image/jpeg", "image/png"];

    if (!allowedType.includes(file.mimetype)) {
      logger.warn(`Process failed not allowed file type ${file.mimetype}`);
      cb(createError("failed", 400, "File tidak valid") as any, false);
    } else {
      cb(null, true);
    }
  },
});