import { Request, Response } from "express";
import { asyncHandler } from "../exceptions/async-handler.exception";
import { getSummaryData } from "../services/summary.service";

export const getSummary = asyncHandler(async (req: Request, res: Response) => {
    const result = await getSummaryData();

    return res.status(200).json({
        status: 'success',
        statusCode: 200,
        message: 'Berhasil mengambil ringkasan inventaris',
        data: result
    });
});