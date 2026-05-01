import logger from "../configs/logger.config";
import prisma from "../configs/prisma-client.config";
import {
  ConfirmReturnRes,
  LoanDetailReq,
  LoanDetailRes,
  LoanRequest,
  LoanResponse,
  RejectedLoanReq,
  RejectedLoanRes,
} from "../dtos/loan.dto";
import { createError } from "../exceptions/error.exception";
import { getLoanStatus, makeLoanCode, mapLoanDetail } from "../utils/loan.util";
import { createNotif } from "./notif.service";

export const recordLoan = async (
  payload: LoanRequest, role: string
): Promise<LoanResponse> => {
  try {
    const isUnitBorrowed = await prisma.items_Units.findUnique({
      where: { id: payload.unitId },
      select: {
        status: true,
      },
    });

    if (!isUnitBorrowed)
      throw createError("failed", 404, "Unit barang tidak ditemukan");

    if (isUnitBorrowed && isUnitBorrowed.status == "dipinjam") {
      throw createError("failed", 409, "Unit barang sedang dipinjam");
    }

    if (isUnitBorrowed.status == "dibooking")
      throw createError("failed", 400, "Unit barang sudah dibooking");

    const now = new Date();
    const borrowedDate = new Date(payload.borrowedDate);
    if (borrowedDate < now) {
      throw createError(
        "failed",
        400,
        "Tanggal pinjam tidak boleh lebih dari hari ini",
      );
    }

    const isUserExist = await prisma.user.findUnique({ where: { id: payload.userId }});
    if (!isUserExist) throw createError('failed', 404, 'User tidak ditemukan');

    const loan = await prisma.$transaction(async (tx) => {
      await tx.items_Units.update({
        where: { id: payload.unitId },
        data: { status: role == 'admin' ? 'dipinjam' : 'dibooking' },
      });
      
      const createdLoan = await tx.loan.create({
        data: {
          ...payload,
          status: role == 'admin' ? 'dipinjam' : 'pending',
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
      return createdLoan;
    });

    if (role == 'user') {
      console.log("NOTIFICATION PROCESS HERE");
    }

    return {
      ...loan,
      borrowedDate: loan.borrowedDate.toLocaleDateString(),
      returnDate: loan.returnDate.toLocaleDateString(),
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
      borrowedDate: l.borrowedDate.toLocaleDateString(),
      returnDate: l.returnDate.toLocaleDateString(),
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

    const unitLocation = await prisma.location.findFirst({
      where: { id: acceptedLoan.unit.item.locationId },
      select: { locationName: true },
    });
    await createNotif({
      user_id: acceptedLoan.user.id,
      title: "Peminjaman Disetujui",
      description: `Permintaan pinjam ${acceptedLoan.unit.item.name} telah disetujui. Silahkan ambil barang di ${unitLocation?.locationName}`,
      type: "inventaris",
    });

    return {
      ...acceptedLoan,
      borrowedDate: acceptedLoan.borrowedDate.toLocaleDateString(),
      returnDate: acceptedLoan.returnDate.toLocaleDateString(),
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

    if (!payload.reason || payload.reason == undefined) {
      payload.reason = "Ditolak tanpa alasan";
    }
    await createNotif({
      user_id: rejectedLoan.user.id,
      title: "Peminjaman ditolak",
      description: payload.reason,
      type: "inventaris",
    });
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
      returnedAt: new Date().toLocaleDateString(),
    };
  } catch (err: any) {
    logger.error(`confirmReturnLoan service error: ${err.message}`);
    throw err;
  }
};