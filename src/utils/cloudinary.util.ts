import cloudinary from "../configs/cloudinary.config";
import logger from "../configs/logger.config";
import { createError } from "../exceptions/error.exception";

type cloudResponse = {publicUrl: string, publicId: string}

export const uploadBufferToCloud = async (bf: Buffer): Promise<cloudResponse> => {
  return new Promise<any>((resolve, reject) => {
    cloudinary.uploader
      .upload_stream(
        {
          folder: "ta-inv",
          resource_type: "image",
          transformation: [
            { width: 800, height: 800, crop: "limit" },
            { quality: "auto" },
            { fetch_format: "auto" },
          ],
          public_id: `item-${Date.now()}`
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
}