import logger from "../../configs/logger.config";
import prisma from "../../configs/prisma-client.config";
import { CategoryResponse, PutCategoryReq } from "../../dtos/inventory.dtos";
import { createError } from "../../exceptions/error.exception";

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

export const getAllCategory = async (): Promise<CategoryResponse[]> => {
  try {
    return await prisma.category.findMany({
      select: { id: true, categoryName: true },
      orderBy: {
        created_at: 'desc'
      }
    });
  } catch (err: any) {
    logger.error(`getAllCategory service error: ${err.message}`);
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
