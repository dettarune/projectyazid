import logger from "../configs/logger.config";
import prisma from "../configs/prisma-client.config";
import {
  CategoryResponse,
  ItemRequest,
  ItemResponse,
  LocationResponse,
} from "../dtos/inventory.dtos";
import { createError } from "../exceptions/error.exception";
import {
  destroyImageById,
  uploadBufferToCloud,
} from "../utils/cloudinary.util";
import { makeItemCode, makeUnitCode } from "../utils/inventory.util";

export const addNewCategory = async (
  categoryName: string,
): Promise<CategoryResponse> => {
  try {
    const isCategoryExist = await prisma.category.findUnique({
      where: { categoryName },
    });

    if (isCategoryExist) throw createError("failed", 409, "Category sudah ada");

    const newCategory = await prisma.category.create({
      data: { categoryName },
      select: { id: true, categoryName: true },
    });
    return newCategory;
  } catch (err: any) {
    logger.error(`addNewCategory service error: ${err.message}`);
    throw err;
  }
};
export const addNewLocation = async (
  locationName: string,
): Promise<LocationResponse> => {
  try {
    const isLocationExist = await prisma.location.findUnique({
      where: { locationName },
    });

    if (isLocationExist) throw createError("failed", 409, "Lokasi sudah ada");

    const newLocation = await prisma.location.create({
      data: { locationName },
      select: { id: true, locationName: true },
    });
    return newLocation;
  } catch (err: any) {
    logger.error(`addNewLocation service error: ${err.message}`);
    throw err;
  }
};

export const getAllCategory = async (): Promise<CategoryResponse[]> => {
  try {
    const categorys = await prisma.category.findMany({
      select: { id: true, categoryName: true },
    });
    return categorys;
  } catch (err: any) {
    logger.error(`getAllCategory service error: ${err.message}`);
    throw err;
  }
};

export const getAllLocation = async (): Promise<LocationResponse[]> => {
  try {
    const locations = await prisma.location.findMany({
      select: { id: true, locationName: true },
    });
    return locations;
  } catch (err: any) {
    logger.error(`getAllLocation service error: ${err.message}`);
    throw err;
  }
};

export const addNewItem = async (
  payload: ItemRequest,
): Promise<ItemResponse> => {
  const [category, location] = await Promise.all([
    prisma.category.findUnique({ where: { id: payload.categoryId } }),
    prisma.location.findUnique({ where: { id: payload.locationId } }),
  ]);

  if (!category) throw createError("failed", 404, "Category tidak ditemukan");
  if (!location) throw createError("failed", 404, "Location tidak ditemukan");

  const uploadedImage = await uploadBufferToCloud(payload.image);
  try {
    const { name, description, categoryId, locationId, unitAwal } = payload;

    const itemCode = makeItemCode(name);
    const itemTransaction = await prisma.$transaction(async (ts) => {
      const newImage = await ts.image.create({
        data: {
          imageUrl: uploadedImage.publicUrl,
          imagePublicId: uploadedImage.publicId,
        },
      });

      const newItem = await ts.item.create({
        data: {
          itemCode,
          name,
          description,
          imageId: newImage.id,
          categoryId,
          locationId,
        }, select: {
            id: true,
        }
      });

      const unitToCreate = Array.from({ length: unitAwal }, (_, i) => ({
        itemId: newItem.id,
        itemUnitCode: makeUnitCode(itemCode, i + 1),
      }));

      await ts.items_Units.createMany({ data: unitToCreate });

      return newItem;
    });

    return {
      id: itemTransaction.id,
      itemCode: itemCode,
      name,
      description,
      category: category.categoryName,
      location: location.locationName,
      imageUrl: uploadedImage.publicUrl,
    };
  } catch (err: any) {
    if (uploadedImage?.publicId) {
      await destroyImageById(uploadedImage.publicId);
    }
    logger.error(`addNewItem service error: ${err.message}`);
    throw err;
  }
};
