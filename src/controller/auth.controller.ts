import { Request, Response } from "express";
import { asyncHandler } from "../exceptions/async-handler.exception";
import { validatePayload } from "../utils/validation.util";
import { loginSchema } from "../dtos/auth.dto";
import { authLogin } from "../services/auth.service";

export const login = asyncHandler(async (req: Request, res: Response) => {
    const value = validatePayload(loginSchema, req.body, "login");
    const result = await authLogin(value);

    return res.status(200).json({
        status: 'success',
        statusCode: 200,
        message: 'Login berhasil',
        data: {
            accesToken: result
        }
    });
});