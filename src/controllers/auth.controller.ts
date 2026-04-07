import { Request, Response } from "express";
import { asyncHandler } from "../exceptions/async-handler.exception";
import { LoginRequest, ResetPassRequest } from "../dtos/auth.dto";
import { authLogin, authResetPassword } from "../services/auth.service";
import { getUserFromJWT } from "../utils/auth.util";

export const login = asyncHandler(async (req: Request, res: Response) => {
  const result = await authLogin(req.body as LoginRequest);

  return res.status(200).json({
    status: "success",
    statusCode: 200,
    message: "Login berhasil",
    data: result,
  });
});

export const resetPassword = asyncHandler(
  async (req: Request, res: Response) => {
    const getUserId = getUserFromJWT(req);

    const result = await authResetPassword(
      req.body as ResetPassRequest,
      getUserId.id,
    );

    return res.status(200).json({
      status: "success",
      statusCode: 200,
      message: result,
    });
  },
);
