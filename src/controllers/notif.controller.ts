import { Request, Response } from "express";
import { asyncHandler } from "../exceptions/async-handler.exception";
import { getUserFromJWT } from "../utils/auth.util";
import { saveFCMToken } from "../services/notif.service";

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