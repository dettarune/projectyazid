import { Request, Response } from "express";
import { asyncHandler } from "../exceptions/async-handler.exception";
import { getUserFromJWT } from "../utils/auth.util";
import { CreateReportReq, PatchReportStatus } from "../dtos/damage-report.dto";
import { createDamageReport, getAllDamageReport, updateReportById } from "../services/damage-report.service";

export const reportCreate = asyncHandler(async (req: Request, res: Response) => {
    const userId = getUserFromJWT(req).id;

    const payload: CreateReportReq = {
        userId,
        ...req.body
    };
    
    const result = await createDamageReport(payload);
    return res.status(200).json({
        status: 'success',
        statusCode: 200,
        message: 'Laporan kerusakan berhasil dibuat',
        data: result
    });
});

export const getDamageReports = asyncHandler(async (req: Request, res: Response) => {
    const user = getUserFromJWT(req);
    
    const result = await getAllDamageReport(
        user.role == 'admin' ? undefined : user.id
    );
    return res.status(200).json({
        status: 'success',
        statusCode: 200,
        message: 'Berhasil mengambil data laporan kerusakan',
        data: result
    });
});

export const patchDamageReportStatus = asyncHandler(async (req: Request, res: Response) => {
    const payload: PatchReportStatus = {
        id: encodeURIComponent(req.params?.id as string),
        status: req.body?.status
    };

    const result = await updateReportById(payload);
    return res.status(200).json({
        status: 'success',
        statusCode: 200,
        message: `Status laporan berhasil di ubah menjadi ${result.status}`,
        data: result
    });
});