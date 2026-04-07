import { Request, Response } from "express";
import { asyncHandler } from "../exceptions/async-handler.exception";
import {
  createNewUser,
  deleteUserById,
  getProfileById,
  getUsersList,
} from "../services/user.service";
import { getUserFromJWT } from "../utils/auth.util";
import { CreateUserReq } from "../dtos/user.dto";

export const createUser = asyncHandler(async (req: Request, res: Response) => {
  const result = await createNewUser(req.body as CreateUserReq);

  return res.status(200).json({
    status: "success",
    statusCode: 200,
    message: "Berhasil menambah pengguna baru",
    data: result,
  });
});

export const deleteUser = asyncHandler(async (req: Request, res: Response) => {
  const userId: string = encodeURIComponent(req.params.userId as string);
  const result: string = await deleteUserById(userId);

  return res.status(200).json({
    status: "success",
    statusCode: 200,
    message: `Akun dengan username: ${result} berhasil dihapus`,
  });
});

export const getUsers = asyncHandler(async (req: Request, res: Response) => {
  const result = await getUsersList();

  return res.status(200).json({
    status: "success",
    statusCode: 200,
    message: "Berhasil mengambil data daftar akun",
    data: result,
  });
});

export const getProfileUser = asyncHandler(
  async (req: Request, res: Response) => {
    const currentUser = getUserFromJWT(req);
    const result = await getProfileById(currentUser.id);

    return res.status(200).json({
      status: "success",
      statusCode: 200,
      message: "Berhasil mengambil data profile",
      data: result,
    });
  },
);
