import logger from "../configs/logger.config";
import prisma from "../configs/prisma-client.config";
import { Login } from "../dtos/auth.dto";
import { createError } from "../exceptions/error.exception";
import { createAccesToken } from "../utils/auth.util";
import { verifyHash } from "../utils/hash.util";

export const authLogin = async (payload: Login): Promise<string> => {
  try {
    const { username, password } = payload;

    const findUser = await prisma.user.findFirst({
      where: { username },
    });

    if (!findUser) {
      logger.warn("Process failed user not found");
      throw createError("failed", 404, "Username tidak ditemukan");
    }

    const isPasswordValid = await verifyHash(findUser.password, password);

    if (!isPasswordValid) {
      logger.warn("Process failed password is invalid");
      throw createError("failed", 401, "Password salah");
    }

    const accesToken = createAccesToken(
      findUser.id,
      findUser.username,
      findUser.role,
    );

    return accesToken;
  } catch (err: any) {
    logger.error(`Auth service error ${err.message}`);
    throw err;
  }
};
