import { Request, Response } from "express";
import { asyncHandler } from "../exceptions/async-handler.exception";
import { getUserFromJWT } from "../utils/auth.util";
import { LoanRequest } from "../dtos/loan.dto";
import { getAllLoanRecord, recordLoan } from "../services/loan.service";

export const createLoan = asyncHandler(async (req: Request, res: Response) => {
  const userId = getUserFromJWT(req).id;
  const payload: LoanRequest = { userId, ...req.body };

  const result = await recordLoan(payload);
  return res.status(200).json({
    status: "success",
    statusCode: 200,
    message: "Berhasil mencatat pinjaman baru",
    data: result,
  });
});

export const getLoans = asyncHandler(async (req: Request, res: Response) => {
    const result = await getAllLoanRecord();

    return res.status(200).json({
        status: "success",
        statusCode: 200,
        message: "Berhasil mengambil daftar pinjaman barang",
        data: result
    });
});
