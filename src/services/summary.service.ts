import logger from "../configs/logger.config";
import prisma from "../configs/prisma-client.config";
import { SummaryRes } from "../dtos/summary.dto";

export const getSummaryData = async (): Promise<SummaryRes> => {
  try {
    const totalItem = await prisma.items_Units.count({
      where: { status: "tersedia" },
    });

    const borrowedItem = await prisma.items_Units.count({
      where: { status: "tersedia" },
    });

    const damagedItem = await prisma.loan.count({
      where: { OR: [{ status: "dipinjam" }, { status: "pending" }] },
    });

    return {
      totalItem,
      borrowedItem,
      damagedItem,
    };
  } catch (err: any) {
    logger.error(`getSummaryData service error: ${err.message}`);
    throw err;
  }
};