import logger from "../../configs/logger.config";
import prisma from "../../configs/prisma-client.config";
import {
  CategoryResponse,
  CreateItemReq,
  ItemDetailResponse,
  ItemResponse,
  LocationResponse,
  UpdateItemReq,
} from "../../dtos/inventory.dtos";
import { createError } from "../../exceptions/error.exception";
import {
  destroyImageById,
  uploadBufferToCloud,
} from "../../utils/cloudinary.util";
import {
  generateUnits,
  makeItemCode,
  mapItemDetailToResponse,
  mapItemToResponse,
} from "../../utils/inventory.util";

export const addNewCategory = async (
  categoryName: string,
): Promise<CategoryResponse> => {
  try {
    const isCategoryExist = await prisma.category.findUnique({
      where: { categoryName },
    });

    if (isCategoryExist) throw createError("failed", 409, "Category sudah ada");

    return await prisma.category.create({
      data: { categoryName },
      select: { id: true, categoryName: true },
    });
  } catch (err: any) {
    logger.error(`addNewCategory service error ${err.message}`);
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

    return await prisma.location.create({
      data: { locationName },
      select: { id: true, locationName: true },
    });
  } catch (err: any) {
    logger.error(`addNewLocation service error: ${err.message}`);
    throw err;
  }
};

export const getAllCategory = async (): Promise<CategoryResponse[]> => {
  try {
    return await prisma.category.findMany({
      select: { id: true, categoryName: true },
    });
  } catch (err: any) {
    logger.error(`getAllCategory service error: ${err.message}`);
    throw err;
  }
};

export const getAllLocation = async (): Promise<LocationResponse[]> => {
  try {
    return await prisma.location.findMany({
      select: { id: true, locationName: true },
    });
  } catch (err: any) {
    logger.error(`getAllLocation service error: ${err.message}`);
    throw err;
  }
};

export const deleteLocationById = async (id: string): Promise<string> => {
  try {
    const isLocationExist = await prisma.location.findUnique({
      where: { id },
      include: { _count: { select: { Items: true } } },
    });

    if (!isLocationExist)
      throw createError("failed", 404, "Location tidak ditemukan");

    if (isLocationExist._count.Items > 0) {
      throw createError(
        "failed",
        409,
        "Location tidak bisa dihapus karena masih digunakan",
      );
    }

    const deletedId = await prisma.location.delete({
      where: { id },
      select: { locationName: true },
    });
    return deletedId.locationName;
  } catch (err: any) {
    logger.error(`deleteLocationById service error: ${err.message}`);
    throw err;
  }
};

export const deleteCategoryById = async (id: string): Promise<string> => {
  try {
    const isCategoryExist = await prisma.category.findUnique({
      where: { id },
      include: { _count: { select: { Items: true } } },
    });

    if (!isCategoryExist)
      throw createError("failed", 404, "Category tidak ditemukan");

    if (isCategoryExist._count.Items > 0) {
      throw createError(
        "failed",
        409,
        "Category tidak bisa dihapus karena masih digunakan",
      );
    }

    const deletedId = await prisma.category.delete({
      where: { id },
      select: { categoryName: true },
    });
    return deletedId.categoryName;
  } catch (err: any) {
    logger.error(`deleteCategoryById service error: ${err.message}`);
    throw err;
  }
};

export const addNewItem = async (
  payload: CreateItemReq,
): Promise<ItemResponse> => {
  try {
    const { name, description, categoryId, locationId, initialStock } = payload;

    const [category, location] = await Promise.all([
      prisma.category.findUnique({ where: { id: categoryId } }),
      prisma.location.findUnique({ where: { id: locationId } }),
    ]);

    if (!category) throw createError("failed", 404, "Category tidak ditemukan");
    if (!location) throw createError("failed", 404, "Location tidak ditemukan");

    const { publicId, publicUrl } = await uploadBufferToCloud(payload.image);
    const itemCode = makeItemCode(name);

    const item = await prisma.$transaction(async (tx) => {
      const imageRecord = await tx.image.create({
        data: {
          imagePublicId: publicId,
          imageUrl: publicUrl,
        },
      });
      const createdItem = await tx.item.create({
        data: {
          itemCode,
          name,
          description,
          categoryId,
          locationId,
          imageId: imageRecord.id,
        },
        select: {
          id: true,
          itemCode: true,
          name: true,
          description: true,
          category: { select: { id: true, categoryName: true } },
          location: { select: { id: true, locationName: true } },
          image: { select: { imageUrl: true } },
        },
      });
      const units = generateUnits(createdItem.id, itemCode, initialStock);
      console.log(units);
      await tx.items_Units.createMany({ data: units });
      return createdItem;
    });

    return item;
  } catch (err: any) {
    logger.error(`addNewItem service error ${err.message}`);
    throw err;
  }
};

export const getAllItem = async (): Promise<ItemResponse[]> => {
  try {
    const items = await prisma.item.findMany({
      select: {
        id: true,
        itemCode: true,
        name: true,
        description: true,
        category: { select: { id: true, categoryName: true } },
        location: { select: { id: true, locationName: true } },
        image: { select: { imageUrl: true } },
      },
    });
    return items;
  } catch (err: any) {
    logger.error(`getAllItem service error: ${err.message}`);
    throw err;
  }
};

export const getItemById = async (id: string): Promise<ItemDetailResponse> => {
  try {
    const isItemExist = await prisma.item.findFirst({
      where: { id },
      select: {
        id: true,
        itemCode: true,
        name: true,
        description: true,
        location: { select: { locationName: true } },
        category: { select: { categoryName: true } },
        image: { select: { imageUrl: true } },
        Items_Units: { select: { id: true, itemUnitCode: true, status: true } },
        _count: { select: { Items_Units: true } },
      },
    });

    if (!isItemExist)
      throw createError("failed", 404, "Barang tidak ditemukan");
    console.log(isItemExist);

    return mapItemDetailToResponse(isItemExist);
  } catch (err: any) {
    logger.error(`getItemById service error: ${err.message}`);
    throw err;
  }
};

export const updateItemByid = async (
  id: string,
  payload: UpdateItemReq,
): Promise<ItemResponse> => {
  try {
    const isItemExisit = await prisma.item.findUnique({
      where: { id },
      include: { image: true },
    });

    if (!isItemExisit)
      throw createError("failed", 404, "Barang tidak ditemukan");

    if (payload.image) {
      await destroyImageById(isItemExisit.image.imagePublicId);
      const { publicId, publicUrl } = await uploadBufferToCloud(payload.image);
      await prisma.image.update({
        where: { id: isItemExisit.image.id },
        data: {
          imagePublicId: publicId,
          imageUrl: publicUrl,
        },
      });
    }

    const { image, ...other } = payload;
    const updatedItem = await prisma.item.update({
      where: { id },
      data: other,
      select: {
        id: true,
        itemCode: true,
        name: true,
        description: true,
        category: { select: { categoryName: true } },
        location: { select: { locationName: true } },
        image: { select: { imageUrl: true } },
      },
    });

    return mapItemToResponse(updatedItem);
  } catch (err: any) {
    logger.error(`updateUnitById service error: ${err.message}`);
    throw err;
  }
};

export const deleteItemById = async (id: string): Promise<string> => {
  try {
    const isItemExist = await prisma.item.findUnique({ where: { id } });

    if (!isItemExist)
      throw createError("failed", 404, "Barang tidak ditemukan");

    const deletedItem = await prisma.item.delete({
      where: { id },
      select: { name: true },
    });
    return deletedItem.name;
  } catch (err: any) {
    logger.error(`deleteItemById service error: ${err.message}`);
    throw err;
  }
};
