import logger from "../configs/logger.config";
import prisma from "../configs/prisma-client.config";
import { SummaryRes } from "../dtos/summary.dto";

export const getSummaryData = async (): Promise<SummaryRes> => {
  try {
    const totalItem = await prisma.items_Units.count({
      where: { status: "tersedia" },
    });

    const borrowedItem = await prisma.items_Units.count({
      where: { status: "dipinjam" },
    });

    const damagedItem = await prisma.damageReport.count({
      where: { OR: [{ status: "diproses" }, { status: "pending" }] },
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