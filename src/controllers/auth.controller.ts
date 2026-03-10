import { Request, Response } from "express";
import { asyncHandler } from "../exceptions/async-handler.exception";
import { validatePayload } from "../utils/validation.util";
import {
  LoginRequest,
  loginSchema,
  ResetPassword,
  resetPasswordSchema,
} from "../dtos/auth.dto";
import { authLogin, authResetPassword } from "../services/auth.service";
import { getPayload } from "../utils/auth.util";

export const login = asyncHandler(async (req: Request, res: Response) => {
  const value: LoginRequest = validatePayload(loginSchema, req.body, "login");
  const result = await authLogin(value);

  return res.status(200).json({
    status: "success",
    statusCode: 200,
    message: "Login berhasil",
    data: {
      accesToken: result.accesToken,
      role: result.role,
    },
  });
});

export const resetPassword = asyncHandler(
  async (req: Request, res: Response) => {
    const getUserId = getPayload(req);
    const value: ResetPassword = validatePayload(
      resetPasswordSchema,
      req.body,
      "resetPassword",
    );

    const result = await authResetPassword(value, getUserId.id);

    return res.status(200).json({
      status: "success",
      statusCode: 200,
      message: result,
    });
  },
);
