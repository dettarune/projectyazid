import { Request, Response } from "express";
import { asyncHandler } from "../exceptions/async-handler.exception";
import { getUserFromJWT } from "../utils/auth.util";
import { LoanDetailReq, LoanRequest, RejectedLoanReq } from "../dtos/loan.dto";
import {
  acceptLoanById,
  confirmReturnLoan,
  getAllLoanRecord,
  getLoanDetail,
  recordLoan,
  rejectLoanById,
} from "../services/loan.service";
import { createError } from "../exceptions/error.exception";
import { UserRole } from "../dtos/user.dto";

export const createLoan = asyncHandler(async (req: Request, res: Response) => {
  const user = getUserFromJWT(req);

  if (user.role == "admin" && !req.body.userId) {
    throw createError("failed", 400, "userId dibutuhkan");
  }

  const userId = user.role == "admin" ? req.body.userId : user.id;

  const payload: LoanRequest = {
    ...req.body,
    userId,
    role: user.role,
  };

  const result = await recordLoan(payload);
  return res.status(200).json({
    status: "success",
    statusCode: 200,
    message: "Berhasil mencatat data peminjaman baru",
    data: result,
  });
});

export const getLoans = asyncHandler(async (req: Request, res: Response) => {
  const user = getUserFromJWT(req);
  const result = await getAllLoanRecord(
    user.role == "admin" ? undefined : user.id,
  );

  return res.status(200).json({
    status: "success",
    statusCode: 200,
    message: "Berhasil mengambil daftar pinjaman barang",
    data: result,
  });
});

export const acceptLoan = asyncHandler(async (req: Request, res: Response) => {
  const id = encodeURIComponent(req.params?.loanId as string);

  if (!id || id == undefined) {
    throw createError("failed", 400, "id peminjaman wajib diisi");
  }

  const result = await acceptLoanById(id);
  return res.status(200).json({
    status: "success",
    statusCode: 200,
    message: "Peminjaman barang berhasil disetujui",
    data: result,
  });
});

export const rejectLoan = asyncHandler(async (req: Request, res: Response) => {
  const payload: RejectedLoanReq = {
    loanId: encodeURIComponent(req.params?.loanId as string),
    reason: req.body?.reason,
  };

  const result = await rejectLoanById(payload);
  return res.status(200).json({
    status: "success",
    statusCode: 200,
    message: "Peminjaman barang berhasil ditolak",
    data: result,
  });
});

export const getLoan = asyncHandler(async (req: Request, res: Response) => {
  const payload: LoanDetailReq = {
    loanId: encodeURIComponent(req.params?.loanId as string),
    role: getUserFromJWT(req).role as UserRole,
  };

  const result = await getLoanDetail(payload);
  return res.status(200).json({
    status: "success",
    statusCode: 200,
    message: "Berhasil mengambil detail peminjaman",
    data: result,
  });
});

export const confirmReturn = asyncHandler(
  async (req: Request, res: Response) => {
    const loanId = encodeURIComponent(req.params?.loanId as string);

    const result = await confirmReturnLoan(loanId);
    return res.status(200).json({
      status: "success",
      statusCode: 200,
      message: "Pengembalian barang berhasil dikonfirmasi",
      data: result,
    });
  },
);
