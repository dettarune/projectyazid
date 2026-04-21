import logger from "../../configs/logger.config";
import prisma from "../../configs/prisma-client.config";
import {
  CreateItemReq,
  ItemAvabilityRes,
  ItemDetailResponse,
  ItemResponse,
  PutItemAvabilityReq,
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
} from "../../utils/inventory.util";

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
  // unit count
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
        _count: { select: { Items_Units: true } },
        category: { select: { id: true, categoryName: true } },
        location: { select: { id: true, locationName: true } },
        image: { select: { imageUrl: true } },
      },
      orderBy: {
        created_at: "desc",
      },
    });
    return items.map((i) => ({
      id: i.id,
      itemCode: i.itemCode,
      name: i.name,
      description: i.description,
      isAvalible: i.isAvalible,
      category: i.category,
      location: i.location,
      image: i.image,
      avalibleUnit: i._count.Items_Units,
    }));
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
        location: { select: { id: true, locationName: true } },
        category: { select: { id: true, categoryName: true } },
        image: { select: { id: true, imageUrl: true } },
        isAvalible: true,
        Items_Units: {
          select: {
            id: true,
            itemUnitCode: true,
            status: true,
            isAvalible: true,
          },
          orderBy: {
            created_at: "desc",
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

export const updateItemById = async (
  id: string,
  payload: UpdateItemReq,
): Promise<ItemResponse> => {
  try {
    const isItemExist = await prisma.item.findUnique({
      where: { id },
      include: { image: true },
    });

    if (!isItemExist)
      throw createError("failed", 404, "Barang tidak ditemukan");

    const { image, ...other } = payload;

    if (image && image != undefined) {
      await destroyImageById(isItemExist.image.imagePublicId);
      const { publicId, publicUrl } = await uploadBufferToCloud(image);
      await prisma.image.update({
        where: { id: isItemExist.image.id },
        data: {
          imagePublicId: publicId,
          imageUrl: publicUrl,
        },
      });
    }

    let updatedItem: any;
    const selectedData = {
      id: true,
      itemCode: true,
      name: true,
      description: true,
      isAvalible: true,
      category: { select: { id: true, categoryName: true } },
      location: { select: { id: true, locationName: true } },
      image: { select: { id: true, imageUrl: true } },
    };

    if (Object.keys(other).length > 0) {
      updatedItem = await prisma.item.update({
        where: { id },
        data: other,
        select: selectedData,
      });
    } else {
      updatedItem = await prisma.item.findFirst({
        where: { id },
        select: selectedData,
      });
    }
    return updatedItem;
  } catch (err: any) {
    logger.error(`updateItemById service error: ${err.message}`);
    throw err;
  }
};

export const putItemAvabilityById = async (
  py: PutItemAvabilityReq,
): Promise<ItemAvabilityRes> => {
  try {
    const isItemExist = await prisma.item.findUnique({
      where: { id: py.itemId },
      include: { Items_Units: true },
    });

    if (!isItemExist)
      throw createError("failed", 404, "Barang tidak ditemukan");

    const isUnitBorrowed = isItemExist.Items_Units.some(
      (u) => u.status == "dipinjam" || u.status == "dibooking",
    );

    if (isUnitBorrowed == true) {
      throw createError("failed", 400, "Masih ada unit barang yang dipinjam");
    }
    5;

    return await prisma.$transaction(async (tx) => {
      await prisma.items_Units.updateMany({
        where: { itemId: py.itemId },
        data: {
          isAvalible: py.isAvalible,
        },
      });

      return prisma.item.update({
        where: { id: py.itemId },
        data: { isAvalible: py.isAvalible },
        select: { id: true, isAvalible: true, updated_at: true },
      });
    });
  } catch (err: any) {
    logger.error(`putItemAvabilityById service error: ${err.message}`);
    throw err;
  }
}