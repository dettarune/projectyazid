import { Request, Response } from "express";
import { asyncHandler } from "../exceptions/async-handler.exception";
import { validatePayload } from "../utils/validation.util";
import { userSchema } from "../dtos/user.dto";
import { createNewUser, deleteUserById, getUserProfile, getUsersList } from "../services/user.service";

export const storeUser = asyncHandler(async (req: Request, res: Response) => {
  const value = validatePayload(userSchema, req.body, "storeUser");
  const result = await createNewUser(value);

  return res.status(200).json({
    status: "success",
    statusCode: 200,
    message: "Berhasil menambah pengguna baru",
    data: result,
  });
});

export const deleteUser = asyncHandler(async (req: Request, res: Response) => {
  const userId: string = encodeURIComponent(req.params.userId as string);
  const result = await deleteUserById(userId);

  return res.status(200).json({
    status: "success",
    statusCode: 200,
    message: result,
  });
});

export const getUsers = asyncHandler(async (req: Request, res: Response) => {
    const result = await getUsersList();

    return res.status(200).json({
        status: "success",
        statusCode: 200,
        message: 'Berhasil mengambil data daftar akun',
        data: result
    });
});

export const getProfileUser = asyncHandler(async (req: Request, res: Response) => {
    // @ts-ignore
    const userId: string = req.user?.id;
    const result = await getUserProfile(userId);

    return res.status(200).json({
        status: "success",
        statusCode: 200,
        message: "Berhasil mengambil data profile",
        data: result
    });
});