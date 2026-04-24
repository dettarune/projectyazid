import { randomUUID } from "crypto";
import path from "path";
import sharp from "sharp";
import fs from "fs/promises";
import logger from "../configs/logger.config";

export const createImage = async (file: Buffer): Promise<string> => {
  const fileName = `${randomUUID()}.jpg`;
  const filePath = path.join(process.cwd(), "public/images", fileName);

  try {
    await sharp(file).resize(800).jpeg({ quality: 70 }).toFile(filePath);
  } catch (err: any) {
    logger.error(`createImage service error: ${err.message}`);
    throw err;
  }

  return `${process.env.BASE_URL}/images/${fileName}`;
};

export const deleteImage = async (imageUrl: string) => {
  const url = new URL(imageUrl);
  const fileName = path.basename(url.pathname);

  const filePath = path.join(process.cwd(), "public", "images", fileName);
  try {
    await fs.unlink(filePath);
  } catch (err: any) {
    logger.error(`deleteImage service error: ${err.message}`);
    throw err;
  }
};

export const updateImage = async (
  oldImageUrl: string,
  file: Buffer,
): Promise<string> => {
  const newImage = createImage(file);
  deleteImage(oldImageUrl);
  return newImage;
};
