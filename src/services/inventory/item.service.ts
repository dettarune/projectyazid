import logger from "../../configs/logger.config";
import prisma from "../../configs/prisma-client.config";
import {
  CategoryResponse,
  CreateItemReq,
  ItemDetailResponse,
  ItemResponse,
  LocationResponse,
  PutCategoryReq,
  PutItemAvalibleDTO,
  PutLocationReq,
  UpdateItemReq,
} from "../../dtos/inventory.dtos";
import { UserRole } from "../../dtos/user.dto";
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

export const updateCategoryById = async (
  payload: PutCategoryReq,
): Promise<CategoryResponse> => {
  try {
    const isCategoryExist = await prisma.category.findUnique({
      where: { id: payload.id },
    });

    if (!isCategoryExist)
      throw createError("failed", 404, "Category tidak ditemukan");

    return await prisma.category.update({
      where: { id: payload.id },
      data: { categoryName: payload.categoryName },
      select: { id: true, categoryName: true },
    });
  } catch (err: any) {
    logger.error(`updateCategoryById service error: ${err.message}`);
    throw err;
  }
};

export const updateLocationById = async (
  payload: PutLocationReq,
): Promise<LocationResponse> => {
  try {
    const isLocationExist = await prisma.location.findUnique({
      where: { id: payload.id },
    });

    if (!isLocationExist)
      throw createError("failed", 404, "Location tidak ditemukan");

    return await prisma.location.update({
      where: { id: payload.id },
      data: { locationName: payload.locationName },
      select: { id: true, locationName: true },
    });
  } catch (err: any) {
    logger.error(`updateLocationById service error: ${err.message}`);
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
          isAvalible: true,
          category: { select: { id: true, categoryName: true } },
          location: { select: { id: true, locationName: true } },
          image: { select: { imageUrl: true } },
        },
      });
      const units = generateUnits(createdItem.id, itemCode, initialStock);
      await tx.items_Units.createMany({ data: units });
      return createdItem;
    });

    return item;
  } catch (err: any) {
    logger.error(`addNewItem service error ${err.message}`);
    throw err;
  }
};

export const getAllItem = async (role: UserRole): Promise<ItemResponse[]> => {
  try {
    const items = await prisma.item.findMany({
      where: {
        ...(role !== "admin" && { isAvalible: true }),
      },
      select: {
        id: true,
        itemCode: true,
        name: true,
        description: true,
        isAvalible: true,
        category: { select: { id: true, categoryName: true } },
        location: { select: { id: true, locationName: true } },
        image: { select: { imageUrl: true } },
      },
      orderBy: {
        created_at: "desc",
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
        Items_Units: {
          select: {
            id: true,
            itemUnitCode: true,
            status: true,
            isAvalible: true,
          },
        },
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
        isAvalible: true,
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

export const putItemAvalibleById = async (
  payload: PutItemAvalibleDTO,
): Promise<PutItemAvalibleDTO> => {
  try {
    logger.debug(`payload: ${JSON.stringify(payload)}`);
    const isItemExist = await prisma.item.findUnique({
      where: { id: payload.id },
    });

    if (!isItemExist)
      throw createError("failed", 404, "Barang tidak ditemukan");

    const isUnitBorrowed = await prisma.items_Units.findFirst({
      where: {
        id: payload.id,
        status: "dipinjam",
      },
    });

    if (isUnitBorrowed)
      throw createError("failed", 400, "Masih ada unit yang dipinjam");

    await prisma.items_Units.updateMany({
      where: { itemId: payload.id },
      data: { isAvalible: payload.isAvalible },
    });

    return await prisma.item.update({
      where: { id: payload.id },
      data: { isAvalible: payload.isAvalible },
      select: { id: true, isAvalible: true },
    });
  } catch (err: any) {
    logger.error(`putItemAvalibleById service error: ${err.message}`);
    throw err;
  }
};