import logger from "../configs/logger.config";
import prisma from "../configs/prisma-client.config";
import {
  ConfirmReturnRes,
  LoanDetailReq,
  LoanDetailRes,
  LoanReq,
  LoanRes,
  LoanStatus,
  RejectLoanReq,
  RejectLoanRes,
} from "../dtos/loan.dto";
import { createError } from "../exceptions/error.exception";
import {
  formatDate,
  getLoanStatus,
  makeLoanCode,
  mapLoanDetail,
} from "../utils/loan.util";
import { sendNotifToAdmin, sendNotifToUser } from "./notif.service";

export const recordLoan = async (payload: LoanReq): Promise<LoanRes> => {
  try {
    const now = new Date();

    const borrowedDate = new Date(payload.borrowedDate);
    const returnDate = new Date(payload.returnDate);

    if (borrowedDate < now) {
      throw createError(
        "failed",
        400,
        "Tanggal pinjam tidak boleh sebelum hari ini",
      );
    }

    if (returnDate < borrowedDate) {
      throw createError("failed", 400, "Tanggal kembali tidak valid");
    }

    const { role, ...anotherData } = payload;
    console.log(role);

    const isUserExist = await prisma.user.findUnique({
      where: {
        id: payload.userId,
      },
    });

    if (!isUserExist) throw createError("failed", 404, "User tidak ditemukan");

    const loanStatus: LoanStatus = role == "admin" ? "dipinjam" : "pending";

    const loan = await prisma.$transaction(async (tx) => {
      const unit = await tx.items_Units.findUnique({
        where: {
          id: payload.unitId,
        },
        select: {
          status: true,
        },
      });

      if (!unit) throw createError("failed", 404, "Unit tidak ditemukan");

      if (unit.status !== "tersedia") {
        throw createError("failed", 400, `Unit sedang dalam ${unit.status}`);
      }

      const conflictLoan = await tx.loan.findFirst({
        where: {
          unitId: payload.unitId,

          status: {
            in: ["pending", "dipinjam"],
          },

          AND: [
            {
              borrowedDate: {
                lte: returnDate,
              },
            },
            {
              returnDate: {
                gte: borrowedDate,
              },
            },
          ],
        },
        select: {
          status: true,
        },
      });

      if (conflictLoan) {
        const status =
          conflictLoan.status == "pending" ? "dibooking" : "dipinjam";
        throw createError(
          "failed",
          400,
          `Unit sudah ${status} pada tanggal tersebut`,
        );
      }

      const createdLoan = await tx.loan.create({
        data: {
          ...anotherData,
          borrowedDate,
          returnDate,
          status: loanStatus,
          loanCode: makeLoanCode(),
        },

        select: {
          id: true,
          loanCode: true,
          status: true,

          user: {
            select: {
              username: true,
              phone: true,
            },
          },

          unit: {
            select: {
              itemUnitCode: true,
              status: true,

              item: {
                select: {
                  name: true,
                },
              },
            },
          },

          borrowedDate: true,
          returnDate: true,
        },
      });

      return createdLoan;
    });

    if (role == "user") {
      console.log("Oke oke");
      await sendNotifToAdmin({
        title: "Pengajuan Pinjaman Baru",

        body: `${loan.user.username} mengajukan pinjam ${
          loan.unit.item.name
        } untuk tanggal ${formatDate(loan.borrowedDate)}`,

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

export const getAllLoanRecord = async (userId?: string): Promise<LoanRes[]> => {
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
            id: true,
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
      borrowedDate: l.borrowedDate.toISOString(),
      returnDate: l.returnDate.toISOString(),
      status: getLoanStatus({ status: l.status, returnDate: l.returnDate }),
    }));
  } catch (err: any) {
    logger.error(`getAllLoanRecord service error: ${err.message}`);
    throw err;
  }
};

export const acceptLoanById = async (loanId: string): Promise<LoanRes> => {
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
    const acceptedLoan = await prisma.loan.update({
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

    const unitLocation = await prisma.location.findUnique({
      where: {
        id: acceptedLoan.unit.item.locationId,
      },
      select: {
        locationName: true,
      },
    });

    sendNotifToUser({
      title: "Pengajuan Disetujui",
      body: `Barang "${acceptedLoan.unit.item.name}" sudah bisa diambil di "${unitLocation?.locationName}"`,
      userId: acceptedLoan.user.id,
      type: "loan",
    });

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
  payload: RejectLoanReq,
): Promise<RejectLoanRes> => {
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

    const rejectedLoan = await prisma.loan.update({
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

    const reason = payload.reason || "Ditolak tanpa alasan";

    sendNotifToUser({
      title: "Pengajuan Ditolak",
      body: reason,
      userId: rejectedLoan.user.id,
      type: "loan",
    });

    return {
      ...rejectedLoan,
      reason: reason,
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
      returnedAt: formatDate(new Date()),
    };
  } catch (err: any) {
    logger.error(`confirmReturnLoan service error: ${err.message}`);
    throw err;
  }
};
