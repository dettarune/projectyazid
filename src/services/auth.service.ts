import logger from "../configs/logger.config";
import prisma from "../configs/prisma-client.config";
import { LoginReq, LoginRes, ResetPassReq } from "../dtos/auth.dto";
import { createError } from "../exceptions/error.exception";
import { createAccesToken } from "../utils/auth.util";
import { hashPassword, verifyHash } from "../utils/hash.util";

export const authLogin = async (payload: LoginReq): Promise<LoginRes> => {
  try {
    const findUser = await prisma.user.findFirst({
      where: { username: payload.username },
    });

    if (!findUser) {
      logger.warn("Process failed user not found");
      throw createError("failed", 404, "Username tidak ditemukan");
    }

    const isPasswordValid = await verifyHash(
      findUser.password,
      payload.password,
    );

    if (!isPasswordValid) {
      logger.warn("Process failed password is invalid");
      throw createError("failed", 401, "Password salah");
    }

    const accesToken = createAccesToken(
      findUser.id,
      findUser.username,
      findUser.role,
    );

    return {
      accesToken,
      role: findUser.role,
    };
  } catch (err: any) {
    logger.error(`Auth login error: ${err.message}`);
    throw err;
  }
};

export const authResetPassword = async (
  payload: ResetPassReq,
): Promise<string> => {
  try {
    const isUserExist = await prisma.user.findFirst({
      where: {
        id: payload.userId,
      },
    });

    if (!isUserExist) {
      logger.warn("Process failed user not found");
      throw createError("failed", 404, "Akun tidak ditemukan");
    }

    const isPasswordCorect = await verifyHash(
      isUserExist.password,
      payload.passwordLama,
    );

    if (!isPasswordCorect) {
      logger.warn("Process failed password incorect");
      throw createError("failed", 401, "Password lama salah");
    }

    const hashedNewPassword = await hashPassword(payload.passwordBaru);

    await prisma.user.update({
      where: { id: payload.userId },
      data: {
        password: hashedNewPassword,
      },
    });

    return "Password berhasil diubah";
  } catch (err: any) {
    logger.error(`Auth reset password error: ${err.message}`);
    throw err;
  }
};
