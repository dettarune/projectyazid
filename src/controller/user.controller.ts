import { Request, Response } from "express";
import { asyncHandler } from "../exceptions/async-handler.exception";
import { validatePayload } from "../utils/validation.util";
import { userSchema } from "../dtos/user.dto";
import { createNewUser, deleteUserById, getUsersList } from "../services/user.service";

export const storeUser = asyncHandler(async (req: Request, res: Response) => {
  const value = validatePayload(userSchema, req.body, "storeUser");
  const result = await createNewUser(value);

  res.status(200).json({
    status: "success",
    statusCode: 200,
    message: "Berhasil menambah pengguna baru",
    data: result,
  });
});

export const deleteUser = asyncHandler(async (req: Request, res: Response) => {
  const userId: string = encodeURIComponent(req.params.userId as string);
  const result = await deleteUserById(userId);

  res.status(200).json({
    status: "success",
    statusCode: 200,
    message: result,
  });
});

export const getUsers = asyncHandler(async (req: Request, res: Response) => {
    const result = await getUsersList();

    res.status(200).json({
        status: "success",
        statusCode: 200,
        message: 'Berhasil mengambil data daftar akun',
        data: result
    });
});