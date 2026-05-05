import { UnitStatus } from "@prisma/client";
import logger from "../configs/logger.config";
import prisma from "../configs/prisma-client.config";
import {
  ConfirmReturnRes,
  LoanDetailReq,
  LoanDetailRes,
  LoanRequest,
  LoanResponse,
  LoanStatus,
  RejectedLoanReq,
  RejectedLoanRes,
} from "../dtos/loan.dto";
import { createError } from "../exceptions/error.exception";
import {
  formatDate,
  getLoanStatus,
  getUnitErrMessage,
  makeLoanCode,
  mapLoanDetail,
} from "../utils/loan.util";
import { sendNotifToAdmin, sendNotifToUser } from "./notif.service";

export const recordLoan = async (
  payload: LoanRequest,
): Promise<LoanResponse> => {
  try {
    const now = new Date();
    const borrowedDate = new Date(payload.borrowedDate);

    if (borrowedDate < now) {
      throw createError(
        "failed",
        400,
        "Tanggal pinjam tidak boleh sebelum hari ini",
      );
    }

    const { role, ...anotherData } = payload;

    const unitStatus: UnitStatus =
      payload.role == "admin" ? "dipinjam" : "dibooking";

    const loanStatus: LoanStatus =
      payload.role == "admin" ? "dipinjam" : "pending";

    const isUserExist = await prisma.user.findUnique({
      where: { id: payload.userId },
    });

    if (!isUserExist) throw createError("failed", 404, "User tidak ditemukan");

    const loan = await prisma.$transaction(async (tx) => {
      const update = await tx.items_Units.updateMany({
        where: {
          id: payload.unitId,
          status: "tersedia",
        },
        data: {
          status: unitStatus,
        },
      });

      if (update.count == 0) {
        const currentUnit = await tx.items_Units.findUnique({
          where: { id: payload.unitId },
          select: {
            status: true,
          },
        });
        throw createError(
          "failed",
          400,
          getUnitErrMessage(currentUnit?.status),
        );
      }

      return await tx.loan.create({
        data: {
          ...anotherData,
          status: loanStatus,
          loanCode: makeLoanCode(),
        },
        select: {
          id: true,
          loanCode: true,
          user: {
            select: { username: true, phone: true },
          },
          unit: {
            select: {
              itemUnitCode: true,
              status: true,
              item: { select: { name: true } },
            },
          },
          borrowedDate: true,
          returnDate: true,
          status: true,
        },
      });
    });

    if (role == "user") {
      await sendNotifToAdmin({
        title: "Pengajuan Pinjaman Baru",
        body: `${loan.user.username} mengajukan pinjam "${loan.unit.item.name}" untuk tanggal ${formatDate(loan.borrowedDate)}`,
        loanId: loan.id,
      });
    }

    return {
      ...loan,
      borrowedDate: formatDate(loan.borrowedDate),
      returnDate: formatDate(loan.returnDate),
    };
  } catch (err: any) {
    logger.error(`recordLoan service error: ${err.message}`);
    throw err;
  }
};

export const getAllLoanRecord = async (
  userId?: string,
): Promise<LoanResponse[]> => {
  try {
    const loans = await prisma.loan.findMany({
      where: userId ? { userId } : {},
      select: {
        id: true,
        loanCode: true,
        user: {
          select: { username: true, phone: true },
        },
        unit: {
          select: {
            itemUnitCode: true,
            status: true,
            item: { select: { name: true } },
          },
        },
        borrowedDate: true,
        returnDate: true,
        status: true,
      },
      orderBy: {
        created_at: "desc",
      },
    });

    return loans.map((l) => ({
      ...l,
      borrowedDate: formatDate(l.borrowedDate),
      returnDate: formatDate(l.returnDate),
      status: getLoanStatus({ status: l.status, returnDate: l.returnDate }),
    }));
  } catch (err: any) {
    logger.error(`getAllLoanRecord service error: ${err.message}`);
    throw err;
  }
};

export const acceptLoanById = async (loanId: string): Promise<LoanResponse> => {
  try {
    const isLoanExist = await prisma.loan.findUnique({
      where: {
        id: loanId,
      },
      select: {
        unitId: true,
      },
    });

    if (!isLoanExist)
      throw createError("failed", 404, "Data peminjaman tidak ditemukan");

    const acceptedLoan = await prisma.$transaction(async (tx) => {
      await tx.items_Units.update({
        where: {
          id: isLoanExist.unitId,
        },
        data: {
          status: "dipinjam",
        },
      });

      return await tx.loan.update({
        where: {
          id: loanId,
        },
        data: {
          status: "dipinjam",
        },
        select: {
          id: true,
          loanCode: true,
          user: {
            select: { id: true, username: true, phone: true },
          },
          unit: {
            select: {
              itemUnitCode: true,
              status: true,
              item: { select: { id: true, name: true, locationId: true } },
            },
          },
          borrowedDate: true,
          returnDate: true,
          status: true,
        },
      });
    });

    const unitLocation = await prisma.location.findUnique({
      where: {
        id: acceptedLoan.unit.item.locationId,
      },
      select: {
        locationName: true,
      },
    });

    sendNotifToUser(
      {
        title: "Pengajuan Disetujui",
        body: `Barang "${acceptedLoan.unit.item.name}" sudah bisa diambil di "${unitLocation?.locationName}"`,
        user_id: acceptedLoan.user.id,
      },
      "loan",
    );

    return {
      ...acceptedLoan,
      borrowedDate: formatDate(acceptedLoan.borrowedDate),
      returnDate: formatDate(acceptedLoan.returnDate),
    };
  } catch (err: any) {
    logger.error(`acceptLoanById service error: ${err.message}`);
    throw err;
  }
};

export const rejectLoanById = async (
  payload: RejectedLoanReq,
): Promise<RejectedLoanRes> => {
  try {
    const isLoanExist = await prisma.loan.findUnique({
      where: {
        id: payload.loanId,
      },
      select: {
        unitId: true,
      },
    });

    if (!isLoanExist)
      throw createError("failed", 404, "Data peminjaman tidak ditemukan");

    const rejectedLoan = await prisma.$transaction(async (tx) => {
      await tx.items_Units.update({
        where: {
          id: isLoanExist.unitId,
        },
        data: {
          status: "tersedia",
        },
      });
      return await tx.loan.update({
        where: {
          id: payload.loanId,
        },
        data: {
          status: "ditolak",
        },
        select: {
          id: true,
          loanCode: true,
          status: true,
          user: { select: { id: true } },
        },
      });
    });

    const reason = payload.reason || "Ditolak tanpa alasan";

    sendNotifToUser(
      {
        title: "Pengajuan Ditolak",
        body: reason,
        user_id: rejectedLoan.user.id,
      },
      "loan",
    );

    return {
      reason: payload.reason,
      ...rejectedLoan,
    };
  } catch (err: any) {
    logger.error(`rejectLoanById service error: ${err.message}`);
    throw err;
  }
};

export const getLoanDetail = async (
  payload: LoanDetailReq,
): Promise<LoanDetailRes> => {
  try {
    const loan = await prisma.loan.findFirst({
      where: { id: payload.loanId },
      select: {
        id: true,
        status: true,
        loanCode: true,
        borrowedDate: true,
        returnDate: true,
        purpose: true,

        user: {
          select: {
            username: true,
            phone: true,
          },
        },

        unit: {
          select: {
            id: true,
            itemUnitCode: true,
            status: true,
            item: {
              select: {
                name: true,
                image: {
                  select: { imageUrl: true },
                },
                location: {
                  select: { locationName: true },
                },
              },
            },
          },
        },
      },
    });

    if (!loan)
      throw createError("failed", 404, "Data peminjaman tidak ditemukan");

    return mapLoanDetail(loan, payload.role);
  } catch (err: any) {
    logger.error(`getLoanDetail service error: ${err.message}`);
    throw err;
  }
};

export const confirmReturnLoan = async (
  loanId: string,
): Promise<ConfirmReturnRes> => {
  try {
    const isLoanExist = await prisma.loan.findUnique({
      where: { id: loanId },
    });

    if (!isLoanExist)
      throw createError("failed", 404, "Data peminjaman tidak ditemukan");

    if (isLoanExist.status !== "dipinjam") {
      throw createError("failed", 400, "Peminjaman ini belum di konfirmasi");
    }

    const confirmed = await prisma.$transaction(async (tx) => {
      await tx.items_Units.update({
        where: { id: isLoanExist.unitId },
        data: {
          status: "tersedia",
        },
      });

      return await tx.loan.update({
        where: { id: loanId },
        data: {
          status: "dikembalikan",
        },
        select: {
          id: true,
          loanCode: true,
        },
      });
    });
    return {
      ...confirmed,
      returnedAt: formatDate(new Date().toLocaleDateString()),
    };
  } catch (err: any) {
    logger.error(`confirmReturnLoan service error: ${err.message}`);
    throw err;
  }
};
