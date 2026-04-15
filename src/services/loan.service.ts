import logger from "../configs/logger.config";
import prisma from "../configs/prisma-client.config";
import { LoanRequest, LoanResponse } from "../dtos/loan.dto";
import { createError } from "../exceptions/error.exception";
import { getLoanStatus, makeLoanCode } from "../utils/loan.util";

export const recordLoan = async (
  payload: LoanRequest,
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

    const loan = await prisma.$transaction(async (tx) => {
      const createdLoan = await tx.loan.create({
        data: {
          ...payload,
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
              item: { select: { name: true } },
            },
          },
          borrowedDate: true,
          returnDate: true,
          status: true,
        },
      });

      await tx.items_Units.update({
        where: { id: payload.unitId },
        data: { status: "dibooking" },
      });

      return createdLoan;
    });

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

export const getAllLoanRecord = async (): Promise<LoanResponse[]> => {
  try {
    const loans = await prisma.loan.findMany({
      select: {
        id: true,
        loanCode: true,
        user: {
          select: { username: true, phone: true },
        },
        unit: {
          select: {
            itemUnitCode: true,
            item: { select: { name: true } },
          },
        },
        borrowedDate: true,
        returnDate: true,
        status: true,
      },
      orderBy: {
        created_at: 'desc'
      }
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
    const isLoanExist = await prisma.loan.findUnique({ where: { id: loanId } });

    if (!isLoanExist)
      throw createError("failed", 404, "Data peminjaman tidak ditemukan");
    const acceptedLoan = await prisma.$transaction(async (tx) => {
      await tx.items_Units.update({
        where: { id: isLoanExist.unitId },
        data: {
          status: "dipinjam",
        },
      });

      return await tx.loan.update({
        where: { id: isLoanExist.id },
        data: {
          status: "dipinjam",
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
              item: { select: { name: true } },
            },
          },
          borrowedDate: true,
          returnDate: true,
          status: true,
        },
      });
    });

    return {
      ...acceptedLoan,
      borrowedDate: acceptedLoan.borrowedDate.toISOString(),
      returnDate: acceptedLoan.returnDate.toISOString(),
    };
  } catch (err: any) {
    logger.error(`acceptLoanById service error: ${err.message}`);
    throw err;
  }
};
