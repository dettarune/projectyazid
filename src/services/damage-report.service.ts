import logger from "../configs/logger.config";
import prisma from "../configs/prisma-client.config";
import {
  CreateReportReq,
  PatchReportStatus,
  ReportResponse,
} from "../dtos/damage-report.dto";
import { createError } from "../exceptions/error.exception";
import { createNotif } from "./notif.service";

export const createDamageReport = async (
  payload: CreateReportReq,
): Promise<ReportResponse> => {
  try {
    const [user, unit] = await Promise.all([
      prisma.user.findUnique({ where: { id: payload.userId } }),
      prisma.items_Units.findUnique({ where: { id: payload.unitId } }),
    ]);

    if (!user) throw createError("failed", 404, "User tidak ditemukan");
    if (!unit) throw createError("failed", 404, "Unit tidak ditemukan");

    const createdReport = await prisma.damageReport.create({
      data: {
        userId: payload.userId,
        itemUnitId: payload.unitId,
        title: payload.title
      },
      select: {
        id: true,
        status: true,
        user: {
          select: { username: true, phone: true },
        },
        unit: {
          select: { itemUnitCode: true, item: { select: { name: true } } },
        },
        title: true,
      },
    });
    return {
      ...createdReport,
      unit: {
        itemName: createdReport.unit.item.name,
        itemUnitCode: createdReport.unit.itemUnitCode,
      },
    };
  } catch (err: any) {
    logger.error(`createDamageReport service error: ${err.message}`);
    throw err;
  }
};

export const getAllDamageReport = async (
  userId?: string,
): Promise<ReportResponse[]> => {
  try {
    const reports = await prisma.damageReport.findMany({
      where: userId ? { userId } : {},
      select: {
        id: true,
        status: true,
        user: {
          select: { username: true, phone: true },
        },
        unit: {
          select: { itemUnitCode: true, item: { select: { name: true } } },
        },
        title: true,
      },
      orderBy: {
        created_at: 'desc'
      }
    });
    return reports.map((d) => ({
      id: d.id,
      title: d.title,
      status: d.status,
      user: d.user,
      unit: {
        itemUnitCode: d.unit.itemUnitCode,
        itemName: d.unit.item.name,
      },
    }));
  } catch (err: any) {
    logger.error(`getAllDamageReport service error: ${err.message}`);
    throw err;
  }
};

export const updateReportById = async (
  payload: PatchReportStatus,
): Promise<ReportResponse> => {
  try {
    console.log(payload);
    const isReportExist = await prisma.damageReport.findUnique({
      where: { id: payload.id },
    });
    if (!isReportExist)
      throw createError("failed", 404, "Laporan kerusakan tidak ditemukan");

    const updatedStatus = await prisma.damageReport.update({
      where: { id: payload.id },
      data: {
        status: payload.status,
      },
      select: {
        id: true,
        status: true,
        user: {
          select: { id: true, username: true, phone: true },
        },
        unit: {
          select: { itemUnitCode: true, item: { select: { name: true } } },
        },
        title: true,
      },
    });

    if (payload.status === "diproses") {
      await createNotif({
        user_id: updatedStatus.user.id,
        title: "Laporan sedang diproses",
        description: `Laporan kerusakan untuk unit ${updatedStatus.unit.itemUnitCode} sedang diproses.`,
        type: "damage_report",
      });
    }

    if (payload.status === "selesai") {
      await createNotif({
        user_id: updatedStatus.user.id,
        title: "Laporan telah selesai",
        description: `Laporan kerusakan untuk unit ${updatedStatus.unit.itemUnitCode} telah selesai ditangani.`,
        type: "damage_report",
      });
    }

    return {
      ...updatedStatus,
      unit: {
        itemName: updatedStatus.unit.item.name,
        itemUnitCode: updatedStatus.unit.itemUnitCode,
      },
    };
  } catch (err: any) {
    logger.error(`updateReportById service error: ${err.message}`);
    throw err;
  }
};
