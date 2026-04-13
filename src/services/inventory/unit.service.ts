import logger from "../../configs/logger.config";
import prisma from "../../configs/prisma-client.config";
import { UnitResponse } from "../../dtos/inventory.dtos";
import { createError } from "../../exceptions/error.exception";
import { makeUnitCode } from "../../utils/inventory.util";

export const addNewUnit = async (itemId: string): Promise<UnitResponse> => {
  try {
    const isItemExist = await prisma.item.findUnique({
      where: { id: itemId },
      select: { itemCode: true },
    });

    if (!isItemExist)
      throw createError("failed", 404, "Barang tidak ditemukan");

    const lastUnit = await prisma.items_Units.findFirst({
      where: { itemId },
      orderBy: {
        sequence: "desc",
      },
      select: {
        sequence: true,
      },
    });

    let nextNumber = lastUnit ? lastUnit.sequence + 1 : 1;
    const itemUnitCode = makeUnitCode(isItemExist.itemCode, nextNumber);

    return await prisma.items_Units.create({
      data: {
        itemId,
        itemUnitCode,
        sequence: nextNumber,
      },
      select: {
        id: true,
        itemUnitCode: true,
        status: true,
      },
    });
  } catch (err: any) {
    logger.error(`addNewUnit service error: ${err.message}`);
    throw err;
  }
};