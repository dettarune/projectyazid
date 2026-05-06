import { Request, Response } from "express";
import { asyncHandler } from "../exceptions/async-handler.exception";
import { getUserFromJWT } from "../utils/auth.util";
import {
  getNotifByUser,
  readNotifById,
  saveFCMToken,
} from "../services/notif.service";
import { UserRole } from "../dtos/user.dto";

export const createFCMToken = asyncHandler(
  async (req: Request, res: Response) => {
    const user = getUserFromJWT(req);

    const result = await saveFCMToken({
      token: req.body?.token,
      userId: user.id,
    });
    return res.status(200).json({
      status: "success",
      statusCode: 200,
      message: "FCM Token succesfully saved",
      data: result,
    });
  },
);

export const getNotif = asyncHandler(async (req: Request, res: Response) => {
  const user = getUserFromJWT(req);

  const result = await getNotifByUser({
    userId: user.id,
    role: user.role as UserRole,
  });

  return res.status(200).json({
    status: "success",
    statusCode: 200,
    message: "Data notifikasi berhasil diambil",
    data: result,
  });
});

export const patchNotif = asyncHandler(async (req: Request, res: Response) => {
  const result = await readNotifById(
    encodeURIComponent(req.params?.id as string),
  );

  return res.status(200).json({
    status: "success",
    statusCode: 200,
    message: "Notif udah dibaca",
    data: result,
  });
});
