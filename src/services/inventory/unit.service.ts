import logger from "../../configs/logger.config";
import prisma from "../../configs/prisma-client.config";
import {
  UnitRes,
  UnitSchedule,
  UpdateUnitReq,
} from "../../dtos/inventory.dtos";
import { createError } from "../../exceptions/error.exception";
import { makeUnitCode } from "../../utils/inventory.util";
import { formatDate } from "../../utils/loan.util";

export const addNewUnit = async (itemId: string): Promise<UnitRes> => {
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

export const updateUnitById = async (
  payload: UpdateUnitReq,
): Promise<UnitRes> => {
  try {
    const isUnitExist = await prisma.items_Units.findUnique({
      where: { id: payload.id },
    });

    if (!isUnitExist)
      throw createError("failed", 404, "Unit barang tidak ditemukan");
    return await prisma.items_Units.update({
      where: { id: payload.id },
      data: {
        status: payload.status,
      },
      select: {
        id: true,
        itemUnitCode: true,
        status: true,
      },
    });
  } catch (err: any) {
    logger.error(`updateUnitById service error: ${err.message}`);
    throw err;
  }
};

export const getUnitSchedule = async (
  unitId: string,
): Promise<UnitSchedule[]> => {
  try {
    const isUnitExist = await prisma.items_Units.findUnique({
      where: {
        id: unitId,
      },
    });

    if (!isUnitExist) throw createError("failed", 404, "Unit tidak ditemukan");

    const schedules = await prisma.loan.findMany({
      where: {
        unitId,
        status: {
          in: ["dipinjam", "pending"],
        },
      },
      select: {
        id: true,
        borrowedDate: true,
        returnDate: true,
        status: true,
      },
    });

    return schedules.map((d) => ({
      id: d.id,
      borrowedDate: formatDate(d.borrowedDate),
      returnDate: formatDate(d.returnDate),
      status: d.status == "pending" ? "dibooking" : "dipinjam",
    }));
  } catch (err: any) {
    logger.error(`getUnitSchedule service error: ${err.message}`);
    throw err;
  }
};
