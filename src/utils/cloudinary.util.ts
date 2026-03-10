import cloudinary from "../configs/cloudinary.config";
import { createError } from "../exceptions/error.exception";

export const uploadBufferToCloud = async (bf: Buffer) => {
  return new Promise<any>((resolve, reject) => {
    cloudinary.uploader
      .upload_stream(
        {
          folder: "ta-inventory",
          resource_type: "image",
        },
        (err, result) => {
          if (err) reject(createError("failed", 500, "Gagal upload foto"));
          resolve(result);
        },
      )
      .end(bf);
  });
};
