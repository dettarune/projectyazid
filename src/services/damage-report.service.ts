import { UnitStatus } from "@prisma/client";
import logger from "../configs/logger.config";
import prisma from "../configs/prisma-client.config";
import {
  CreateReportReq,
  PatchReportStatus,
  ReportRes,
} from "../dtos/damage-report.dto";
import { createError } from "../exceptions/error.exception";
import { sendNotifToAdmin, sendNotifToUser } from "./notif.service";
import { SendNotifReq } from "../dtos/notif.dtos";

export const createDamageReport = async (
  payload: CreateReportReq,
): Promise<ReportRes> => {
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
        title: payload.title,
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

    await sendNotifToAdmin({
      title: "Laporan Kerusakan Baru",
      body: `${createdReport.user?.username ?? "User"} melaporkan ${payload.title ?? "kerusakan"}`,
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
): Promise<ReportRes[]> => {
  try {
    const reports = await prisma.damageReport.findMany({
      where: userId ? { userId } : {},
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
      orderBy: {
        created_at: "desc",
      },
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

export const updateStatus = async (
  payload: PatchReportStatus,
): Promise<ReportRes> => {
  try {
    const isReportExist = await prisma.damageReport.findUnique({
      where: { id: payload.id },
    });

    if (!isReportExist)
      throw createError("failed", 404, "Laporan tidak ditemukan");

    const updatedReport = await prisma.$transaction(async (tx) => {
      const report = await tx.damageReport.update({
        where: {
          id: payload.id,
        },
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

      const status: UnitStatus =
        payload.status == "diproses" ? "perbaikan" : "tersedia";

      await tx.items_Units.update({
        where: {
          itemUnitCode: report.unit.itemUnitCode,
        },
        data: { status },
      });

      return report;
    });

    const notif: SendNotifReq =
      payload.status == "diproses"
        ? {
            title: "Aduan Diproses",
            body: "Laporan sedang dalam proses penanganan",
            userId: updatedReport.user.id,
            type: "damage",
          }
        : {
            title: "Aduan Selesai Ditangani",
            body: "Laporan sudah selesai ditangani",
            userId: updatedReport.user.id,
            type: "damage",
          };

    await sendNotifToUser(notif);

    return {
      ...updatedReport,
      unit: {
        itemName: updatedReport.unit.item.name,
        itemUnitCode: updatedReport.unit.itemUnitCode,
      },
    };
  } catch (err: any) {
    logger.error(`updateStatus service error: ${err.message}`);
    throw err;
  }
};
