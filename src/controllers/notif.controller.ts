import { Request, Response } from "express";
import { asyncHandler } from "../exceptions/async-handler.exception";
import { getUserFromJWT } from "../utils/auth.util";
import { getNotifByUser, saveFCMToken } from "../services/notif.service";

export const createFCMToken = asyncHandler(
  async (req: Request, res: Response) => {
    const user = getUserFromJWT(req);

    const result = await saveFCMToken({
      token: req.body?.token,
      user_id: user.id,
    });
    return res.status(200).json({
      status: "success",
      statusCode: 200,
      message: "FCM Token succesfully saved",
      data: result
    });
  },
);

export const getNotif = asyncHandler(
  async (req: Request, res: Response) => {
    const user = getUserFromJWT(req);

    const result = await getNotifByUser(user.id, user.role);
    return res.status(200).json({
      status: "success",
      statusCode: 200,
      message: "Data notifikasi berhasil diambil",
      data: result
    });
  }
);