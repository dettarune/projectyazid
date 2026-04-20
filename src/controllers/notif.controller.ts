import { Request, Response } from "express";
import { asyncHandler } from "../exceptions/async-handler.exception";
import { getUserFromJWT } from "../utils/auth.util";
import { getNotifByUserId, readNotifById } from "../services/notif.service";

export const getNotifications = asyncHandler(
  async (req: Request, res: Response) => {
    const userId = getUserFromJWT(req).id;

    const result = await getNotifByUserId(userId);
    return res.status(200).json({
      status: "success",
      statusCode: 200,
      message: "Berhasil mengambil daftar notifikasi",
      data: result,
    });
  },
);

export const readNotif = asyncHandler(async (req: Request, res: Response) => {
    const loanId = encodeURIComponent(req.params?.loanId as string);

    const result = await readNotifById(loanId);
    return res.status(200).json({
        status: "success",
        statusCode: 200,
        message: "Notif sudah dibaca",
        data: result
    });
});