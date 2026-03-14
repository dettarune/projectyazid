import cloudinary from "../configs/cloudinary.config";
import logger from "../configs/logger.config";
import { createError } from "../exceptions/error.exception";

type cloudResponse = { publicUrl: string; publicId: string };

export const uploadBufferToCloud = async (
  bf: Buffer,
): Promise<cloudResponse> => {
  return new Promise<any>((resolve, reject) => {
    cloudinary.uploader
      .upload_stream(
        {
          folder: "ta-inv",
          resource_type: "image",
          eager: [{ width: 800, height: 800, crop: "limit" }],
          public_id: `i-${Math.floor(Math.floor(Math.random() * 100000))}`,
          eager_async: true,
          quality: "auto:eco",
          fetch_format: "auto",
        },
        (err, result) => {
          if (err || !result)
            reject(createError("failed", 500, "Gagal upload foto"));
          resolve({
            publicUrl: result?.secure_url,
            publicId: result?.public_id,
          });
        },
      )
      .end(bf);
  });
};

export const destroyImageById = async (publicId: string) => {
  try {
    const res = await cloudinary.uploader.destroy(publicId);
    return res;
  } catch (error) {
    logger.error(`Gagal hapus gambar ${publicId}: ${error}`);
  }
};
